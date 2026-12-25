#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "httpx>=0.28.1",
# ]
# ///
"""Unit tests for hash-checked Google Places API sync in sync-places.py."""

from __future__ import annotations

import importlib.util
from pathlib import Path
import sys
import unittest

SCRIPT_PATH = Path(__file__).resolve().parent / "sync-places.py"
SPEC = importlib.util.spec_from_file_location("sync_places", SCRIPT_PATH)
assert SPEC is not None and SPEC.loader is not None
MOD = importlib.util.module_from_spec(SPEC)
sys.modules["sync_places"] = MOD
SPEC.loader.exec_module(MOD)


def sample_raw_place(
    *,
    phone: str | None = None,
    intl_phone: str | None = None,
    g_mp: str = "TOKEN_ONE",
    lat: float = 39.650888699999996,
    postal_code: str = "26508",
) -> dict:
    payload: dict = {
        "id": "ChIJ9WUIjdF7NYgRSRKyjISOpyA",
        "displayName": {"text": "Bloodroot Tattoo Collective", "languageCode": "en"},
        "formattedAddress": f"1315 Airport Blvd Bldg 2, Morgantown, WV {postal_code}, USA",
        "addressComponents": [
            {"longText": "Building 2", "shortText": "Bldg 2", "types": ["subpremise"]},
            {"longText": "1315", "shortText": "1315", "types": ["street_number"]},
            {"longText": "Airport Boulevard", "shortText": "Airport Blvd", "types": ["route"]},
            {"longText": "Morgantown", "shortText": "Morgantown", "types": ["locality"]},
            {"longText": "West Virginia", "shortText": "WV", "types": ["administrative_area_level_1"]},
            {"longText": postal_code, "shortText": postal_code, "types": ["postal_code"]},
        ],
        "location": {"latitude": lat, "longitude": -79.9249438},
        "googleMapsUri": f"https://maps.google.com/?cid=2353006030271681097&g_mp={g_mp}",
        "websiteUri": "https://bloodrootwv.com/",
        "businessStatus": "OPERATIONAL",
        "regularOpeningHours": {
            "weekdayDescriptions": [
                "Monday: Closed",
                "Tuesday: 11:00\u202fAM\u2009\u2013\u20095:00\u202fPM",
            ]
        },
    }
    if phone is not None:
        payload["nationalPhoneNumber"] = phone
    if intl_phone is not None:
        payload["internationalPhoneNumber"] = intl_phone
    return payload


class SyncPlacesTests(unittest.TestCase):
    def test_first_run_writes_and_unchanged_rerun_ignores_volatile_g_mp(self) -> None:
        uploads: list[tuple[str, str]] = []

        def upload(key: str, _data: bytes, ct: str) -> None:
            uploads.append((key, ct))

        profile1, summary1 = MOD.sync_place_profile(
            raw_place=sample_raw_place(g_mp="FIRST_TRACKING_TOKEN"),
            existing_profile=None,
            upload_object=upload,
        )
        self.assertTrue(summary1["changed"])
        self.assertTrue(summary1["initialSeed"])
        self.assertEqual(summary1["r2Writes"], 1)
        self.assertEqual(profile1["googleMapsUrl"], "https://www.google.com/maps?cid=2353006030271681097")
        self.assertEqual(profile1["latitude"], 39.6508887)
        self.assertIsNone(profile1["phone"])
        self.assertEqual(profile1["weekdayHours"][1], "Tuesday: 11:00 AM \u2013 5:00 PM")

        # Re-run with rotated g_mp tracking token and tiny float noise: zero R2 writes.
        uploads.clear()
        profile2, summary2 = MOD.sync_place_profile(
            raw_place=sample_raw_place(
                g_mp="DIFFERENT_TRACKING_TOKEN",
                lat=39.650888700000001,
            ),
            existing_profile=profile1,
            upload_object=upload,
        )
        self.assertFalse(summary2["changed"])
        self.assertFalse(summary2["initialSeed"])
        self.assertEqual(summary2["r2Writes"], 0)
        self.assertEqual(summary2["changes"], {})
        self.assertEqual(uploads, [])
        self.assertEqual(profile2["updatedAt"], profile1["updatedAt"])

    def test_new_phone_number_triggers_update_and_diff(self) -> None:
        uploads: list[str] = []
        profile1, _ = MOD.sync_place_profile(
            raw_place=sample_raw_place(),
            existing_profile=None,
            upload_object=lambda key, _d, _ct: uploads.append(key),
        )
        uploads.clear()

        profile2, summary2 = MOD.sync_place_profile(
            raw_place=sample_raw_place(
                phone="(304) 241-1234",
                intl_phone="+1 304-241-1234",
            ),
            existing_profile=profile1,
            upload_object=lambda key, _d, _ct: uploads.append(key),
        )
        self.assertTrue(summary2["changed"])
        self.assertFalse(summary2["initialSeed"])
        self.assertEqual(summary2["r2Writes"], 1)
        self.assertEqual(uploads, ["studio/profile.json"])
        self.assertEqual(profile2["phone"], "(304) 241-1234")
        self.assertEqual(profile2["phoneHref"], "tel:+13042411234")
        self.assertEqual(
            summary2["changes"]["phone"],
            {"from": None, "to": "(304) 241-1234"},
        )
        self.assertEqual(
            summary2["changes"]["phoneHref"],
            {"from": None, "to": "tel:+13042411234"},
        )


if __name__ == "__main__":
    unittest.main()
