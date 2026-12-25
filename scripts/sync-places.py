#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "httpx>=0.28.1",
# ]
# ///
"""Hash-checked Google Places API (New) sync for Bloodroot Tattoo Collective.

Fetches Bloodroot's live Place Details once per day (within Google's 1,000/month
free Enterprise tier), normalizes volatile fields (rounding coordinates to 7
decimals, stripping ephemeral `g_mp` Maps tracking parameters), computes a
canonical SHA-256 hash, and writes `studio/profile.json` to Cloudflare R2 ONLY
when something actually changed. Sends a quiet Discord alert with the field-by-
field diff whenever live Google Business Profile data changes after initial seed.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from typing import Any
from urllib.parse import parse_qs, urlparse

import httpx

CF_ENV_FILE = Path.home() / ".config/cloudflare/api.env"
PLACES_ENV_FILE = Path.home() / ".config/bloodroot-tattoo/places.env"
DEFAULT_STATE_FILE = (
    Path.home() / ".local/state/bloodroot-places-sync/last-run.json"
)
DISCORD_NOTIFY_BIN = Path.home() / ".local/bin/discord-notify"
DEFAULT_BUCKET = "bloodroot-tattoo-media"
DEFAULT_R2_KEY = "studio/profile.json"
DEFAULT_PLACE_ID = "ChIJ9WUIjdF7NYgRSRKyjISOpyA"

PLACE_FIELD_MASK = ",".join(
    [
        "id",
        "displayName",
        "formattedAddress",
        "addressComponents",
        "location",
        "googleMapsUri",
        "nationalPhoneNumber",
        "internationalPhoneNumber",
        "websiteUri",
        "businessStatus",
        "regularOpeningHours.weekdayDescriptions",
    ]
)

TRACKED_FIELDS = (
    "name",
    "businessStatus",
    "phone",
    "phoneHref",
    "addressLine1",
    "addressLine2",
    "formattedAddress",
    "postalCode",
    "latitude",
    "longitude",
    "googleMapsUrl",
    "websiteUrl",
    "weekdayHours",
)


def _read_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.is_file():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].strip()
        if "=" not in line:
            continue
        key, val = line.split("=", 1)
        values[key.strip()] = val.strip().strip('"').strip("'")
    return values


def load_cloudflare_env() -> tuple[str, str]:
    file_vals = _read_env_file(CF_ENV_FILE)
    token = (
        os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
        or file_vals.get("CLOUDFLARE_API_TOKEN", "")
    )
    account_id = (
        os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
        or file_vals.get("CLOUDFLARE_ACCOUNT_ID", "")
    )
    if not token or not account_id:
        raise RuntimeError(
            "Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID"
        )
    return account_id, token


def load_places_api_key() -> str:
    file_vals = _read_env_file(PLACES_ENV_FILE)
    key = (
        os.environ.get("GOOGLE_PLACES_API_KEY", "").strip()
        or file_vals.get("GOOGLE_PLACES_API_KEY", "")
    )
    if not key:
        raise RuntimeError(
            f"Missing GOOGLE_PLACES_API_KEY (checked env and {PLACES_ENV_FILE})"
        )
    return key


def canonicalize_maps_url(raw_url: str | None) -> str | None:
    if not raw_url:
        return None
    parsed = urlparse(raw_url)
    cid = parse_qs(parsed.query).get("cid", [None])[0]
    if cid and cid.isdigit():
        return f"https://www.google.com/maps?cid={cid}"
    return raw_url


def build_phone_href(
    international: str | None, national: str | None
) -> str | None:
    source = (international or "").strip() or (national or "").strip()
    if not source:
        return None
    digits = re.sub(r"\D", "", source)
    if not digits:
        return None
    if source.startswith("+"):
        return f"tel:+{digits}"
    if len(digits) == 10:
        return f"tel:+1{digits}"
    if len(digits) == 11 and digits.startswith("1"):
        return f"tel:+{digits}"
    return f"tel:+{digits}"


def _clean_spaces(text: str) -> str:
    return re.sub(r"[\s\u00a0\u2009\u202f]+", " ", text).strip()


def normalize_place_details(raw: dict[str, Any]) -> dict[str, Any]:
    components: dict[str, dict[str, str]] = {}
    for comp in raw.get("addressComponents") or []:
        for kind in comp.get("types") or []:
            if kind not in components:
                components[kind] = {
                    "long": str(comp.get("longText") or "").strip(),
                    "short": str(comp.get("shortText") or "").strip(),
                }

    street_num = components.get("street_number", {}).get("short", "")
    route = components.get("route", {}).get("short", "")
    subpremise = components.get("subpremise", {}).get("long", "")
    locality = components.get("locality", {}).get("long", "")
    state = components.get("administrative_area_level_1", {}).get("short", "")
    postal_code = components.get("postal_code", {}).get("short", "")

    street = " ".join(part for part in (street_num, route) if part).strip()
    if street and subpremise:
        address_line1 = f"{street}, {subpremise}"
    else:
        address_line1 = street or None

    city_state = ", ".join(part for part in (locality, state) if part).strip()
    address_line2 = (
        f"{city_state} {postal_code}".strip() if city_state else None
    )

    location = raw.get("location") or {}
    lat_raw = location.get("latitude")
    lng_raw = location.get("longitude")
    latitude = round(float(lat_raw), 7) if lat_raw is not None else None
    longitude = round(float(lng_raw), 7) if lng_raw is not None else None

    national_phone = str(raw.get("nationalPhoneNumber") or "").strip() or None
    intl_phone = str(raw.get("internationalPhoneNumber") or "").strip() or None
    phone = national_phone or intl_phone
    phone_href = build_phone_href(intl_phone, national_phone)

    hours_raw = (raw.get("regularOpeningHours") or {}).get(
        "weekdayDescriptions"
    ) or []
    weekday_hours = [_clean_spaces(str(line)) for line in hours_raw if str(line).strip()]

    display_name = raw.get("displayName")
    if isinstance(display_name, dict):
        name = str(display_name.get("text") or "").strip() or None
    else:
        name = str(display_name or "").strip() or None

    profile: dict[str, Any] = {
        "addressLine1": address_line1,
        "addressLine2": address_line2,
        "businessStatus": str(raw.get("businessStatus") or "").strip() or None,
        "formattedAddress": str(raw.get("formattedAddress") or "").strip() or None,
        "googleMapsUrl": canonicalize_maps_url(
            str(raw.get("googleMapsUri") or "").strip() or None
        ),
        "latitude": latitude,
        "longitude": longitude,
        "name": name,
        "phone": phone,
        "phoneHref": phone_href,
        "placeId": str(raw.get("id") or DEFAULT_PLACE_ID).strip(),
        "postalCode": postal_code or None,
        "source": "google-places-api",
        "websiteUrl": str(raw.get("websiteUri") or "").strip() or None,
        "weekdayHours": weekday_hours,
    }
    profile["sha256"] = profile_fingerprint(profile)
    return profile


def profile_fingerprint(profile: dict[str, Any]) -> str:
    canonical = {
        k: profile.get(k)
        for k in sorted(profile.keys())
        if k not in {"sha256", "updatedAt"}
    }
    encoded = json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode(
        "utf-8"
    )
    return hashlib.sha256(encoded).hexdigest()


def diff_profiles(
    previous: dict[str, Any] | None, current: dict[str, Any]
) -> dict[str, dict[str, Any]]:
    if previous is None:
        return {}
    changes: dict[str, dict[str, Any]] = {}
    for field in TRACKED_FIELDS:
        old_val = previous.get(field)
        new_val = current.get(field)
        if old_val != new_val:
            changes[field] = {"from": old_val, "to": new_val}
    return changes


def sync_place_profile(
    raw_place: dict[str, Any],
    existing_profile: dict[str, Any] | None,
    upload_object: Any,
    r2_key: str = DEFAULT_R2_KEY,
    dry_run: bool = False,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Compare normalized Google Places data against R2 by SHA-256 hash.

    Writes to R2 ONLY when the canonical SHA-256 fingerprint differs.
    """
    now_iso = (
        datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z")
    )
    candidate = normalize_place_details(raw_place)
    old_fp = (
        profile_fingerprint(existing_profile)
        if existing_profile is not None
        else None
    )
    changed = old_fp != candidate["sha256"]
    changes = diff_profiles(existing_profile, candidate)

    if changed:
        candidate["updatedAt"] = now_iso
    else:
        candidate["updatedAt"] = (existing_profile or {}).get(
            "updatedAt"
        ) or now_iso

    r2_writes = 0
    if changed and not dry_run:
        payload = (json.dumps(candidate, indent=2, sort_keys=True) + "\n").encode(
            "utf-8"
        )
        upload_object(r2_key, payload, "application/json; charset=utf-8")
        r2_writes = 1

    summary = {
        "changed": changed,
        "changes": changes,
        "initialSeed": existing_profile is None,
        "placeId": candidate["placeId"],
        "r2Writes": r2_writes,
        "sha256": candidate["sha256"],
        "status": "updated" if changed else "unchanged",
    }
    return candidate, summary


class R2Client:
    def __init__(self, account_id: str, token: str, bucket: str) -> None:
        self.base_url = (
            f"https://api.cloudflare.com/client/v4/accounts/{account_id}"
            f"/r2/buckets/{bucket}/objects"
        )
        self.client = httpx.Client(
            headers={"Authorization": f"Bearer {token}"},
            timeout=30.0,
        )

    def close(self) -> None:
        self.client.close()

    def get_json(self, key: str) -> dict[str, Any] | None:
        resp = self.client.get(f"{self.base_url}/{key}")
        if resp.status_code == 404:
            return None
        resp.raise_for_status()
        return resp.json()

    def put_bytes(self, key: str, data: bytes, content_type: str) -> None:
        resp = self.client.put(
            f"{self.base_url}/{key}",
            content=data,
            headers={"Content-Type": content_type},
        )
        resp.raise_for_status()
        payload = resp.json()
        if not payload.get("success", False):
            raise RuntimeError(f"R2 upload failed for {key}: {payload}")


def fetch_place_details(place_id: str, api_key: str) -> dict[str, Any]:
    with httpx.Client(timeout=20.0) as client:
        resp = client.get(
            f"https://places.googleapis.com/v1/places/{place_id}",
            headers={
                "X-Goog-Api-Key": api_key,
                "X-Goog-FieldMask": PLACE_FIELD_MASK,
            },
        )
        resp.raise_for_status()
        return resp.json()


def notify_discord(changes: dict[str, dict[str, Any]], profile: dict[str, Any]) -> bool:
    if not changes or not DISCORD_NOTIFY_BIN.is_file():
        return False
    lines = ["Bloodroot Tattoo Collective Google Business Profile changed:"]
    for field, delta in changes.items():
        lines.append(f"- **{field}**: `{delta['from']}` -> `{delta['to']}`")
    if profile.get("googleMapsUrl"):
        lines.append(f"Maps: {profile['googleMapsUrl']}")
    proc = subprocess.run(
        [
            str(DISCORD_NOTIFY_BIN),
            "--username",
            "Bloodroot Places Sync",
            "--card",
            "--title",
            "Bloodroot Google Business Profile Updated",
            "--status",
            "info",
            "--text",
            "\n".join(lines),
        ],
        capture_output=True,
        text=True,
        timeout=20,
        check=False,
    )
    return proc.returncode == 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Sync Bloodroot Google Business Profile via Places API (New) to R2."
    )
    parser.add_argument("--place-id", default=DEFAULT_PLACE_ID, help="Google Place ID.")
    parser.add_argument("--bucket", default=DEFAULT_BUCKET, help="Cloudflare R2 bucket.")
    parser.add_argument("--r2-key", default=DEFAULT_R2_KEY, help="R2 object key.")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Fetch and hash-check without writing to R2 or notifying Discord.",
    )
    parser.add_argument(
        "--no-notify",
        action="store_true",
        help="Skip Discord notifications on changes.",
    )
    parser.add_argument(
        "--state-file",
        type=Path,
        default=DEFAULT_STATE_FILE,
        help="Local JSON run receipt path.",
    )
    args = parser.parse_args()

    started = (
        datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z")
    )

    api_key = load_places_api_key()
    account_id, cf_token = load_cloudflare_env()
    r2 = R2Client(account_id=account_id, token=cf_token, bucket=args.bucket)

    notified = False
    try:
        raw_place = fetch_place_details(args.place_id, api_key)
        existing = r2.get_json(args.r2_key)
        profile, summary = sync_place_profile(
            raw_place=raw_place,
            existing_profile=existing,
            upload_object=r2.put_bytes,
            r2_key=args.r2_key,
            dry_run=args.dry_run,
        )
        if (
            summary["changed"]
            and not summary["initialSeed"]
            and not args.dry_run
            and not args.no_notify
        ):
            notified = notify_discord(summary["changes"], profile)
    finally:
        r2.close()

    finished = (
        datetime.now(timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z")
    )
    report = {
        **summary,
        "bucket": args.bucket,
        "dryRun": args.dry_run,
        "finishedAt": finished,
        "notified": notified,
        "ok": True,
        "phone": profile.get("phone"),
        "postalCode": profile.get("postalCode"),
        "r2Key": args.r2_key,
        "startedAt": started,
    }

    if not args.dry_run:
        args.state_file.parent.mkdir(parents=True, exist_ok=True)
        args.state_file.write_text(
            json.dumps(report, indent=2) + "\n", encoding="utf-8"
        )

    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
