"""Regression checks for stable download-row widgets in 6.58."""
from pathlib import Path
import ast
import unittest

SOURCE = Path(__file__).resolve().parents[1] / "FDMX_v6_50.py"
TEXT = SOURCE.read_text(encoding="utf-8")


class StableDownloadRowTests(unittest.TestCase):
    def test_row_widget_cache_is_initialized(self):
        self.assertIn("self._row_widgets = {}", TEXT)
        self.assertIn("self._row_widgets.clear()", TEXT)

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
        self.assertIn('stable["items"][col].setText', source)
        self.assertIn('self._row_widgets[task["id"]] =', source)
        self.assertNotIn("QProgressBar()", source.split("if stable and file_cell is stable[\"file_cell\"]:", 1)[0])


if __name__ == "__main__":
    unittest.main()
