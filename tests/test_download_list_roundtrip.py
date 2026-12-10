"""Real CSV/JSON round-trip tests for saved GNS Downloader task records."""
import json
import runpy
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP = runpy.run_path(str(ROOT / "FDMX_v6_50.py"), run_name="fdmx_roundtrip_test")
download_list_records = APP["download_list_records"]
read_download_list = APP["read_download_list"]
write_download_list = APP["write_download_list"]
DownloadWorker = APP["DownloadWorker"]


class DownloadListRoundTripTests(unittest.TestCase):
    def setUp(self):
        self.tasks = [
            {
                "name": "گزارش نهایی.pdf",
                "url": "https://example.test/files/report.pdf?token=a%2Fb",
                "kind": "http",
                "media_type": "video",
                "status": "Queued",
                "category": "Documents",
                "downloaded": 0,
                "total": 12345,
                "speed": 0.0,
                "eta": -1.0,
                "path": "",
                "folder": "/tmp/downloads",
                "content_type": "application/pdf",
            },
            {
                "name": "sample audio",
                "url": "https://www.youtube.com/watch?v=abc123",
                "kind": "youtube",
                "media_type": "audio",
                "status": "Completed",
                "category": "Audio",
                "downloaded": 987654,
                "total": 987654,
                "speed": 0.0,
                "eta": 0.0,
                "path": "/tmp/downloads/sample.m4a",
                "folder": "/tmp/downloads",
                "content_type": "audio/mp4",
            },
        ]

    def test_csv_and_json_round_trip_saved_tasks(self):
        records = download_list_records(self.tasks)
        with tempfile.TemporaryDirectory() as directory:
            for extension in ("csv", "json"):
                with self.subTest(format=extension):
                    path = Path(directory) / f"saved-downloads.{extension}"
                    written = write_download_list(str(path), records)
                    loaded = read_download_list(written)
                    self.assertEqual(len(loaded), 2)
                    self.assertEqual(loaded[0]["url"], self.tasks[0]["url"])
                    self.assertEqual(loaded[0]["name"], self.tasks[0]["name"])
                    self.assertEqual(loaded[1]["kind"], "youtube")
                    self.assertEqual(loaded[1]["media_type"], "audio")
                    self.assertEqual(loaded[1]["folder"], self.tasks[1]["folder"])

    def test_json_downloads_wrapper_is_accepted(self):
        records = download_list_records(self.tasks)
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "wrapped.json"
            path.write_text(json.dumps({"downloads": records}), encoding="utf-8")
            self.assertEqual(read_download_list(str(path)), records)

    def test_active_connection_repartition_preserves_downloaded_prefixes(self):
        with tempfile.TemporaryDirectory() as directory:
            worker = DownloadWorker(
                "scale-test", "https://example.test/file.bin", directory, parts_count=2
            )
            parts_dir = Path(directory) / ".fdmx_scale-test.parts"
            parts_dir.mkdir()
            # Old map: [0..49], [50..99]. Both workers have durable prefixes.
            (parts_dir / "part_00.tmp").write_bytes(bytes(range(30)))
            (parts_dir / "part_01.tmp").write_bytes(bytes(range(50, 70)))

            worker._repartition_parts(str(parts_dir), 100, 2, 4)

            self.assertEqual((parts_dir / "part_00.tmp").read_bytes(), bytes(range(25)))
            self.assertEqual((parts_dir / "part_01.tmp").read_bytes(), bytes(range(25, 30)))
            self.assertEqual((parts_dir / "part_02.tmp").read_bytes(), bytes(range(50, 70)))
            self.assertFalse((parts_dir / "part_03.tmp").exists())
            self.assertEqual(worker.downloaded, 50)
            manifest = json.loads((parts_dir / "parts.json").read_text(encoding="utf-8"))
            self.assertEqual(manifest["count"], 4)
            self.assertEqual(manifest["total"], 100)

    def test_live_connection_request_only_increases_and_serializes_changes(self):
        with tempfile.TemporaryDirectory() as directory:
            worker = DownloadWorker(
                "setter-test", "https://example.test/file.bin", directory, parts_count=4
            )
            worker.part_count = 4
            self.assertFalse(worker.set_connection_count(8))
            worker._segmented_download_active = True
            self.assertTrue(worker.set_connection_count(8))
            self.assertTrue(worker._reconfigure_event.is_set())
            self.assertEqual(worker.requested_part_count, 8)
            self.assertFalse(worker.set_connection_count(12))
            worker._reconfigure_event.clear()
            worker._segmented_download_active = False

    def test_interrupted_repartition_rolls_back_to_previous_manifest(self):
        with tempfile.TemporaryDirectory() as directory:
            worker = DownloadWorker(
                "recovery-test", "https://example.test/file.bin", directory, parts_count=2
            )
            parts_dir = Path(directory) / ".fdmx_recovery-test.parts"
            backup = parts_dir / ".repartition-old"
            backup.mkdir(parents=True)
            (backup / "part_00.tmp").write_bytes(b"old-part-zero")
            (parts_dir / "part_00.tmp").write_bytes(b"new-part-zero")
            (parts_dir / "part_01.tmp").write_bytes(b"old-part-one-not-moved")
            (parts_dir / "part_02.tmp").write_bytes(b"new-part-two")
            (parts_dir / "parts.json").write_text(
                json.dumps({"total": 100, "count": 2, "version": 1}),
                encoding="utf-8",
            )
            (parts_dir / "repartition.json").write_text(
                json.dumps({
                    "total": 100,
                    "old_count": 2,
                    "new_count": 4,
                    "old_existing": [0, 1],
                }),
                encoding="utf-8",
            )

            worker._recover_interrupted_repartition(str(parts_dir))

            self.assertEqual((parts_dir / "part_00.tmp").read_bytes(), b"old-part-zero")
            self.assertEqual((parts_dir / "part_01.tmp").read_bytes(), b"old-part-one-not-moved")
            self.assertFalse((parts_dir / "part_02.tmp").exists())
            self.assertFalse((parts_dir / "repartition.json").exists())
            self.assertFalse(backup.exists())

    def test_invalid_json_shape_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "invalid.json"
            path.write_text(json.dumps({"unexpected": []}), encoding="utf-8")
            with self.assertRaises(ValueError):
                read_download_list(str(path))


if __name__ == "__main__":
    unittest.main(verbosity=2)
