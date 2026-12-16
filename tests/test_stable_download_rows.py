"""Regression checks for stable download-row widgets in 6.58."""
from pathlib import Path
import ast
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor

SOURCE = Path(__file__).resolve().parents[1] / "FDMX_v6_50.py"
TEXT = SOURCE.read_text(encoding="utf-8")


class StableDownloadRowTests(unittest.TestCase):
    def test_unique_path_reserves_names_atomically(self):
        tree = ast.parse(TEXT)
        function = next(node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == "unique_path")
        namespace = {"os": os}
        exec(compile(ast.Module(body=[function], type_ignores=[]), "<unique_path>", "exec"), namespace)
        reserve = namespace["unique_path"]
        with tempfile.TemporaryDirectory() as folder:
            with ThreadPoolExecutor(max_workers=8) as pool:
                paths = list(pool.map(lambda _: reserve(folder, "video.mp4"), range(8)))
            self.assertEqual(len(set(paths)), 8)
            self.assertEqual({os.path.basename(path) for path in paths},
                             {"video.mp4"} | {f"video ({i}).mp4" for i in range(1, 8)})
            self.assertTrue(all(os.path.isfile(path) and os.path.getsize(path) == 0 for path in paths))

    def test_unique_path_preserves_compound_and_extensionless_names(self):
        tree = ast.parse(TEXT)
        function = next(node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == "unique_path")
        namespace = {"os": os}
        exec(compile(ast.Module(body=[function], type_ignores=[]), "<unique_path>", "exec"), namespace)
        with tempfile.TemporaryDirectory() as folder:
            first = namespace["unique_path"](folder, "archive.tar.gz")
            second = namespace["unique_path"](folder, "archive.tar.gz")
            extensionless = namespace["unique_path"](folder, "README")
            self.assertEqual(os.path.basename(first), "archive.tar.gz")
            self.assertEqual(os.path.basename(second), "archive (1).tar.gz")
            self.assertEqual(os.path.basename(extensionless), "README")

    def test_row_widget_cache_is_initialized(self):
        self.assertIn("self._row_widgets = {}", TEXT)
        self.assertIn("self._row_widgets.clear()", TEXT)

    def test_reserved_destination_survives_restart_snapshot(self):
        self.assertIn('"destination_path": entry.get("destination_path", "")', TEXT)
        self.assertIn('"destination_reserved": bool(entry.get("destination_reserved", False))', TEXT)
        self.assertIn('"parts_count", "destination_path", "destination_reserved"', TEXT)

    def test_download_details_show_one_line_url_and_copy_full_value(self):
        self.assertIn('self.url_label = QLineEdit()', TEXT)
        self.assertIn('self.url_label.setReadOnly(True)', TEXT)
        self.assertIn('self.copy_url_btn.clicked.connect(self.copy_url)', TEXT)
        self.assertIn('QApplication.clipboard().setText(str(self.task.get("url", "")))', TEXT)
        self.assertIn('self.url_label.setToolTip(full_url)', TEXT)
        self.assertNotIn('self.url_label.setWordWrap(True)', TEXT)

    def test_paused_workers_are_stopped_without_deleting_resume_data(self):
        self.assertIn("def shutdown_preserving_partial(self):", TEXT)
        self.assertIn("if self._preserve_partial_on_exit:", TEXT)
        self.assertIn('task["status"] = "Paused"', TEXT)
        close_start = TEXT.index("    def closeEvent(self, event):", TEXT.index("class FDMX(QWidget):"))
        close_end = TEXT.index("def register_gns_protocol_handler", close_start)
        close_event = TEXT[close_start:close_end]
        self.assertIn("paused = [", close_event)
        self.assertIn("worker.shutdown_preserving_partial()", close_event)
        self.assertNotIn("self._cleanup_task_artifacts(task.get(\"id\"), task)", close_event.split("for task in paused:", 1)[1].split("for task in metadata_pending:", 1)[0])

    def test_slow_tail_triggers_automatic_range_repartition(self):
        self.assertIn("Automatically rebalancing unfinished byte ranges", TEXT)
        self.assertIn("wait(futures, return_when=FIRST_COMPLETED)", TEXT)
        self.assertIn("self.requested_part_count = min(MAX_PARTS, total)", TEXT)
        self.assertIn("self._interrupt_active_sockets()", TEXT)

    def test_single_instance_lock_and_local_forwarder_exist(self):
        self.assertIn("QLockFile", TEXT)
        self.assertIn("_send_to_existing_instance", TEXT)
        self.assertIn("_start_instance_ipc(window)", TEXT)
        self.assertIn('self.instance_request_received.connect(self.handle_instance_request)', TEXT)
        self.assertIn('_INSTANCE_IPC_HOST = "127.0.0.1"', TEXT)
        self.assertIn("protocol_request or {\"action\": \"open\"}", TEXT)

    def test_progress_update_reuses_existing_widgets(self):
        tree = ast.parse(TEXT)
        fdmx = next(node for node in tree.body if isinstance(node, ast.ClassDef) and node.name == "FDMX")
        fill_row = next(node for node in fdmx.body if isinstance(node, ast.FunctionDef) and node.name == "fill_row")
        source = ast.get_source_segment(TEXT, fill_row)
        self.assertIn('stable = self._row_widgets.get(task["id"])', source)
        self.assertIn('stable["bar"].setValue', source)
        self.assertIn('item = stable["items"][col]', source)
        self.assertIn("item.setText(values[col])", source)
        self.assertIn('self._row_widgets[task["id"]] =', source)
        self.assertNotIn("QProgressBar()", source.split("if stable and file_cell is stable[\"file_cell\"]:", 1)[0])


if __name__ == "__main__":
    unittest.main()
