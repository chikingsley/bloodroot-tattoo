#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "httpx>=0.28.1",
#   "pillow>=11.1.0",
# ]
# ///
"""Incremental, hash-checked Instagram portfolio sync for Bloodroot Tattoo Collective.

Reads each artist's latest Instagram grid via the durable GMK Kasm browser
identity (`bloodroot-instagram`), skips already-synced shortcodes without
downloading, deduplicates new images by SHA-256 hash against both R2 and
bundled static assets, encodes new images to WebP, and writes to Cloudflare R2
ONLY when something actually changed.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from typing import Any

import httpx
from PIL import Image, ImageOps

REPO_ROOT = Path(__file__).resolve().parent.parent
KASM_BIN = Path.home() / ".agents/skills/agent-browser/kasm"
CF_ENV_FILE = Path.home() / ".config/cloudflare/api.env"
DEFAULT_STATE_FILE = (
    Path.home() / ".local/state/bloodroot-ig-sync/last-run.json"
)
DEFAULT_BUCKET = "bloodroot-tattoo-media"
DURABLE_NAME = "bloodroot-instagram"
DURABLE_OWNER = "simon"
DURABLE_PURPOSE = "bloodroot-ig"
MAX_IMAGE_EDGE = 1600
WEBP_QUALITY = 84
MAX_SYNCED_ITEMS = 24


@dataclass(frozen=True)
class ArtistSpec:
    slug: str
    name: str
    handle: str


ARTISTS: tuple[ArtistSpec, ...] = (
    ArtistSpec(slug="kelechi", name="Kelechi", handle="kelech"),
    ArtistSpec(slug="alex", name="Alex", handle="greenewitchtattoo"),
    ArtistSpec(slug="jameson", name="Jameson", handle="inkbyjameson"),
    ArtistSpec(slug="rocky", name="Rocky", handle="rockylovetattoos"),
)

EXTRACT_JS = r"""
(() => {
  const text = document.body?.innerText || "";
  const hasLoginForm = Boolean(document.querySelector('input[name="username"]'));
  const restricted = text.includes("Log in to continue") || text.includes("Restricted profile");
  const seen = new Set();
  const posts = [];
  for (const a of document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]')) {
    const href = a.getAttribute("href") || "";
    const m = href.match(/\/(p|reel)\/([A-Za-z0-9_-]+)/);
    if (!m || seen.has(m[2])) continue;
    seen.add(m[2]);
    const img = a.querySelector("img");
    if (!img || !img.src) continue;
    const icons = [...a.querySelectorAll("svg[aria-label]")]
      .map((s) => s.getAttribute("aria-label") || "")
      .filter(Boolean);
    posts.push({
      kind: m[1],
      shortcode: m[2],
      permalink: `https://www.instagram.com/${m[1]}/${m[2]}/`,
      imgSrc: img.src,
      alt: (img.alt || "").trim(),
      width: img.naturalWidth || 0,
      height: img.naturalHeight || 0,
      isPinned: icons.some((x) => x.toLowerCase().includes("pinned")),
      isVideo: m[1] === "reel" || icons.some((x) => x === "Clip" || x === "Video"),
    });
  }
  return JSON.stringify({
    url: location.href,
    hasLoginForm,
    restricted,
    posts,
  });
})()
""".strip()


def load_cloudflare_env() -> tuple[str, str]:
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "").strip()
    if token and account_id:
        return account_id, token

    if CF_ENV_FILE.is_file():
        for raw in CF_ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("export "):
                line = line[len("export ") :].strip()
            if "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key == "CLOUDFLARE_API_TOKEN" and not token:
                token = val
            elif key == "CLOUDFLARE_ACCOUNT_ID" and not account_id:
                account_id = val

    if not token or not account_id:
        raise RuntimeError(
            "Missing CLOUDFLARE_API_TOKEN or CLOUDFLARE_ACCOUNT_ID"
        )
    return account_id, token


def sanitize_alt(raw_alt: str, artist_name: str, shortcode: str) -> str:
    cleaned = re.sub(r"\s+", " ", raw_alt).strip()
    # Trim verbose ML guesses ("May be an image of...") while preserving clean context.
    cleaned = re.sub(r"\s*May be an? .*$", "", cleaned).strip()
    if cleaned.endswith("."):
        cleaned = cleaned.rstrip(".")
    if len(cleaned) >= 12:
        return cleaned[:200]
    return f"{artist_name} tattoo from Instagram ({shortcode})"


def convert_to_webp(raw_bytes: bytes) -> tuple[bytes, str, str]:
    raw_sha256 = hashlib.sha256(raw_bytes).hexdigest()
    with Image.open(io.BytesIO(raw_bytes)) as opened:
        img = ImageOps.exif_transpose(opened)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")
        if max(img.size) > MAX_IMAGE_EDGE:
            img.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="WEBP", quality=WEBP_QUALITY, method=6)
        webp_bytes = buf.getvalue()
    webp_sha256 = hashlib.sha256(webp_bytes).hexdigest()
    return webp_bytes, raw_sha256, webp_sha256


def compute_static_hashes(slug: str, repo_root: Path = REPO_ROOT) -> set[str]:
    hashes: set[str] = set()
    portfolio_dir = repo_root / "public/artists" / slug / "portfolio"
    if not portfolio_dir.is_dir():
        return hashes
    for path in sorted(portfolio_dir.iterdir()):
        if not path.is_file() or path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        hashes.add(hashlib.sha256(path.read_bytes()).hexdigest())
    return hashes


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


def parse_kasm_eval_json(stdout: str) -> dict[str, Any]:
    """Extract the JSON string returned by agent-browser `eval --stdin`."""
    for line in reversed(stdout.splitlines()):
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith('"') and stripped.endswith('"'):
            try:
                inner = json.loads(stripped)
                if isinstance(inner, str) and inner.startswith("{"):
                    return json.loads(inner)
            except json.JSONDecodeError:
                continue
        if stripped.startswith("{") and stripped.endswith("}"):
            try:
                return json.loads(stripped)
            except json.JSONDecodeError:
                continue
    raise RuntimeError(f"Could not parse JSON from browser eval output: {stdout[-400:]}")


def scrape_artist_grid(artist: ArtistSpec, limit: int) -> list[dict[str, Any]]:
    cmd = [
        str(KASM_BIN),
        "native",
        "durable",
        "run",
        DURABLE_NAME,
        "--",
        "batch",
        "--bail",
        f"open https://www.instagram.com/{artist.handle}/",
        "wait 3500",
        "scroll down 950",
        "wait 1500",
        "eval --stdin",
    ]
    proc = subprocess.run(
        cmd,
        input=EXTRACT_JS,
        text=True,
        capture_output=True,
        timeout=60,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            f"kasm eval failed for @{artist.handle} (rc={proc.returncode}): "
            f"{proc.stderr.strip() or proc.stdout.strip()[-300:]}"
        )

    parsed = parse_kasm_eval_json(proc.stdout)
    posts = parsed.get("posts") or []
    if (parsed.get("hasLoginForm") or parsed.get("restricted")) and not posts:
        raise RuntimeError(
            f"Instagram auth/restriction wall on @{artist.handle}; "
            f"refresh durable identity {DURABLE_NAME}"
        )
    if not posts:
        raise RuntimeError(f"Zero posts parsed for @{artist.handle} (url={parsed.get('url')})")
    return posts[:limit]


def close_durable_browser() -> None:
    subprocess.run(
        [str(KASM_BIN), "native", "close", DURABLE_OWNER, DURABLE_PURPOSE],
        capture_output=True,
        text=True,
        timeout=20,
        check=False,
    )


def manifest_fingerprint(manifest: dict[str, Any]) -> str:
    canonical = {
        "items": manifest.get("items", []),
        "skippedShortcodes": sorted(manifest.get("skippedShortcodes", [])),
        "slug": manifest.get("slug", ""),
    }
    encoded = json.dumps(canonical, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


def sync_artist(
    artist: ArtistSpec,
    discovered: list[dict[str, Any]],
    existing_manifest: dict[str, Any] | None,
    static_hashes: set[str],
    download_bytes: Any,
    upload_object: Any,
    dry_run: bool = False,
    max_items: int = MAX_SYNCED_ITEMS,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Pure-ish incremental sync core: skips known shortcodes & duplicate hashes.

    Returns (updated_manifest, summary_dict). Only calls `upload_object` when
    brand-new unique media is found; caller writes manifest.json only when
    `summary["changed"]` is True.
    """
    existing_items: list[dict[str, Any]] = list(
        (existing_manifest or {}).get("items", [])
    )
    skipped_shortcodes: set[str] = set(
        (existing_manifest or {}).get("skippedShortcodes", [])
    )

    by_shortcode: dict[str, dict[str, Any]] = {}
    known_hashes: set[str] = set(static_hashes)
    for item in existing_items:
        code = item.get("shortcode") or str(item.get("id", "")).removeprefix("ig-")
        if code:
            by_shortcode[code] = item
        for h_key in ("rawSha256", "sha256"):
            if item.get(h_key):
                known_hashes.add(str(item[h_key]))

    added_items: list[dict[str, Any]] = []
    skipped_known = 0
    skipped_duplicate_hash = 0
    r2_media_writes = 0

    for post in discovered:
        shortcode = str(post["shortcode"])
        if shortcode in by_shortcode or shortcode in skipped_shortcodes:
            skipped_known += 1
            continue

        raw_bytes = download_bytes(str(post["imgSrc"]))
        webp_bytes, raw_sha256, webp_sha256 = convert_to_webp(raw_bytes)

        if raw_sha256 in known_hashes or webp_sha256 in known_hashes:
            skipped_shortcodes.add(shortcode)
            skipped_duplicate_hash += 1
            continue

        key = f"artists/{artist.slug}/{shortcode}-{webp_sha256[:8]}.webp"
        if not dry_run:
            upload_object(key, webp_bytes, "image/webp")
            r2_media_writes += 1

        known_hashes.add(raw_sha256)
        known_hashes.add(webp_sha256)

        item = {
            "alt": sanitize_alt(str(post.get("alt", "")), artist.name, shortcode),
            "id": f"ig-{shortcode}",
            "permalink": str(post["permalink"]),
            "rawSha256": raw_sha256,
            "sha256": webp_sha256,
            "shortcode": shortcode,
            "source": "instagram",
            "src": f"/media/{key}",
            "type": "image",
        }
        by_shortcode[shortcode] = item
        added_items.append(item)

    # Order: newly added posts (in profile order) + existing synced posts in
    # current Instagram profile order, followed by older synced posts not in
    # the top grid, capped at max_items so the gallery stays fast & fresh.
    ordered: list[dict[str, Any]] = []
    seen_out: set[str] = set()
    for post in discovered:
        code = str(post["shortcode"])
        if code in by_shortcode and code not in seen_out:
            ordered.append(by_shortcode[code])
            seen_out.add(code)
    for item in existing_items:
        code = item.get("shortcode") or str(item.get("id", "")).removeprefix("ig-")
        if code and code not in seen_out:
            ordered.append(item)
            seen_out.add(code)
    ordered = ordered[:max_items]

    now_iso = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    candidate_manifest: dict[str, Any] = {
        "items": ordered,
        "skippedShortcodes": sorted(skipped_shortcodes),
        "slug": artist.slug,
        "updatedAt": (existing_manifest or {}).get("updatedAt") or now_iso,
    }

    old_fp = manifest_fingerprint(existing_manifest) if existing_manifest else None
    new_fp = manifest_fingerprint(candidate_manifest)
    changed = old_fp != new_fp
    if changed:
        candidate_manifest["updatedAt"] = now_iso

    r2_writes = r2_media_writes
    if changed and not dry_run:
        manifest_bytes = json.dumps(candidate_manifest, indent=2, sort_keys=True).encode("utf-8")
        upload_object(f"artists/{artist.slug}/manifest.json", manifest_bytes, "application/json; charset=utf-8")
        r2_writes += 1

    summary = {
        "added": len(added_items),
        "changed": changed,
        "discovered": len(discovered),
        "r2Writes": r2_writes,
        "skippedDuplicateHash": skipped_duplicate_hash,
        "skippedKnown": skipped_known,
        "slug": artist.slug,
        "status": "updated" if changed else "unchanged",
        "totalSynced": len(ordered),
    }
    return candidate_manifest, summary


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Bloodroot artist Instagram posts to Cloudflare R2.")
    parser.add_argument("--artist", action="append", help="Sync only specified artist slug(s).")
    parser.add_argument("--bucket", default=DEFAULT_BUCKET, help="Cloudflare R2 bucket name.")
    parser.add_argument("--limit", type=int, default=18, help="Max posts to inspect per profile.")
    parser.add_argument("--dry-run", action="store_true", help="Inspect & hash-check without writing to R2.")
    parser.add_argument("--state-file", type=Path, default=DEFAULT_STATE_FILE, help="Local run receipt path.")
    args = parser.parse_args()

    selected = ARTISTS
    if args.artist:
        wanted = set(args.artist)
        selected = tuple(a for a in ARTISTS if a.slug in wanted)
        if not selected:
            print(f"Unknown artist slug(s): {sorted(wanted)}", file=sys.stderr)
            return 2

    account_id, token = load_cloudflare_env()
    r2 = R2Client(account_id=account_id, token=token, bucket=args.bucket)
    http = httpx.Client(
        headers={
            "Referer": "https://www.instagram.com/",
            "User-Agent": (
                "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
            ),
        },
        follow_redirects=True,
        timeout=30.0,
    )

    results: list[dict[str, Any]] = []
    errors: list[dict[str, str]] = []
    started = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")

    try:
        for idx, artist in enumerate(selected):
            if idx > 0:
                time.sleep(2.0)
            try:
                discovered = scrape_artist_grid(artist, limit=args.limit)
                existing = r2.get_json(f"artists/{artist.slug}/manifest.json")
                static_hashes = compute_static_hashes(artist.slug)

                def _download(url: str) -> bytes:
                    resp = http.get(url)
                    resp.raise_for_status()
                    return resp.content

                _, summary = sync_artist(
                    artist=artist,
                    discovered=discovered,
                    existing_manifest=existing,
                    static_hashes=static_hashes,
                    download_bytes=_download,
                    upload_object=r2.put_bytes,
                    dry_run=args.dry_run,
                )
                results.append(summary)
            except Exception as exc:
                errors.append({"error": str(exc), "slug": artist.slug})
                results.append({"error": str(exc), "slug": artist.slug, "status": "error"})
    finally:
        close_durable_browser()
        r2.close()
        http.close()

    finished = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    report = {
        "artists": results,
        "bucket": args.bucket,
        "dryRun": args.dry_run,
        "errors": errors,
        "finishedAt": finished,
        "ok": len(errors) == 0,
        "startedAt": started,
        "totalAdded": sum(r.get("added", 0) for r in results),
        "totalR2Writes": sum(r.get("r2Writes", 0) for r in results),
    }

    if not args.dry_run:
        args.state_file.parent.mkdir(parents=True, exist_ok=True)
        args.state_file.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
