#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "httpx>=0.28.1",
#   "pillow>=11.1.0",
# ]
# ///
"""Unit tests for incremental shortcode & SHA-256 hash checking in sync-instagram.py."""

from __future__ import annotations

import hashlib
import importlib.util
import io
from pathlib import Path
import unittest

from PIL import Image

SCRIPT_PATH = Path(__file__).resolve().parent / "sync-instagram.py"
SPEC = importlib.util.spec_from_file_location("sync_instagram", SCRIPT_PATH)
assert SPEC is not None and SPEC.loader is not None
MOD = importlib.util.module_from_spec(SPEC)
import sys

sys.modules["sync_instagram"] = MOD
SPEC.loader.exec_module(MOD)


def make_jpeg(color: tuple[int, int, int], size: tuple[int, int] = (64, 64)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, format="JPEG", quality=92)
    return buf.getvalue()


class SyncInstagramTests(unittest.TestCase):
    def test_first_run_uploads_and_second_run_is_complete_noop(self) -> None:
        artist = MOD.ArtistSpec(slug="kelechi", name="Kelechi", handle="kelech")
        img_a = make_jpeg((12, 160, 100))
        img_b = make_jpeg((190, 40, 70))
        downloads: list[str] = []
        uploads: list[tuple[str, str]] = []

        def download(url: str) -> bytes:
            downloads.append(url)
            return img_a if "aaa" in url else img_b

        def upload(key: str, _data: bytes, content_type: str) -> None:
            uploads.append((key, content_type))

        discovered = [
            {
                "alt": "Photo by Kelechi on Dec 23, 2026. May be an image of tattoo",
                "imgSrc": "https://cdn.example/aaa.jpg",
                "permalink": "https://www.instagram.com/p/AAA111/",
                "shortcode": "AAA111",
            },
            {
                "alt": "Photo by Kelechi on Dec 20, 2026.",
                "imgSrc": "https://cdn.example/bbb.jpg",
                "permalink": "https://www.instagram.com/p/BBB222/",
                "shortcode": "BBB222",
            },
        ]

        manifest1, summary1 = MOD.sync_artist(
            artist=artist,
            discovered=discovered,
            existing_manifest=None,
            static_hashes=set(),
            download_bytes=download,
            upload_object=upload,
        )
        self.assertEqual(summary1["status"], "updated")
        self.assertEqual(summary1["added"], 2)
        self.assertEqual(summary1["r2Writes"], 3)  # 2 images + 1 manifest
        self.assertEqual(len(downloads), 2)
        self.assertNotIn("May be an image", manifest1["items"][0]["alt"])

        # Re-run with identical grid: 0 downloads, 0 uploads, manifest untouched.
        downloads.clear()
        uploads.clear()
        manifest2, summary2 = MOD.sync_artist(
            artist=artist,
            discovered=discovered,
            existing_manifest=manifest1,
            static_hashes=set(),
            download_bytes=download,
            upload_object=upload,
        )
        self.assertEqual(summary2["status"], "unchanged")
        self.assertEqual(summary2["added"], 0)
        self.assertEqual(summary2["r2Writes"], 0)
        self.assertEqual(summary2["skippedKnown"], 2)
        self.assertEqual(downloads, [])
        self.assertEqual(uploads, [])
        self.assertEqual(manifest2["updatedAt"], manifest1["updatedAt"])

    def test_duplicate_sha256_hash_is_skipped_and_recorded(self) -> None:
        artist = MOD.ArtistSpec(slug="rocky", name="Rocky", handle="rockylovetattoos")
        img = make_jpeg((50, 90, 210))
        static_sha = hashlib.sha256(img).hexdigest()
        uploads: list[str] = []

        manifest, summary = MOD.sync_artist(
            artist=artist,
            discovered=[
                {
                    "alt": "Reposted tattoo already bundled",
                    "imgSrc": "https://cdn.example/dup.jpg",
                    "permalink": "https://www.instagram.com/p/DUP999/",
                    "shortcode": "DUP999",
                }
            ],
            existing_manifest=None,
            static_hashes={static_sha},
            download_bytes=lambda _url: img,
            upload_object=lambda key, _data, _ct: uploads.append(key),
        )
        self.assertEqual(summary["added"], 0)
        self.assertEqual(summary["skippedDuplicateHash"], 1)
        self.assertEqual(manifest["items"], [])
        self.assertIn("DUP999", manifest["skippedShortcodes"])
        # Only manifest recorded skippedShortcodes; zero image blobs uploaded.
        self.assertEqual(uploads, ["artists/rocky/manifest.json"])

        # Subsequent run skips DUP999 immediately with zero downloads and zero uploads.
        downloads: list[str] = []
        uploads.clear()
        _, summary2 = MOD.sync_artist(
            artist=artist,
            discovered=[
                {
                    "alt": "Reposted tattoo already bundled",
                    "imgSrc": "https://cdn.example/dup.jpg",
                    "permalink": "https://www.instagram.com/p/DUP999/",
                    "shortcode": "DUP999",
                }
            ],
            existing_manifest=manifest,
            static_hashes={static_sha},
            download_bytes=lambda url: downloads.append(url) or img,
            upload_object=lambda key, _data, _ct: uploads.append(key),
        )
        self.assertEqual(summary2["status"], "unchanged")
        self.assertEqual(summary2["r2Writes"], 0)
        self.assertEqual(downloads, [])
        self.assertEqual(uploads, [])


if __name__ == "__main__":
    unittest.main()
