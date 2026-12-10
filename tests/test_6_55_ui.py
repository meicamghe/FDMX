"""Static regression checks for the GNS Downloader 6.56 UI changes."""
from pathlib import Path
import ast
import unittest

SOURCE = Path(__file__).resolve().parents[1] / "FDMX_v6_50.py"
TEXT = SOURCE.read_text(encoding="utf-8")

class Ui656RegressionTests(unittest.TestCase):
    def test_version_and_locales(self):
        tree = ast.parse(TEXT)
        version = next(node.value.value for node in tree.body if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "APP_VERSION" for t in node.targets))
        self.assertEqual(version, "6.56")
        for locale in ("fa", "ar", "fr", "de", "zh_CN", "ja", "es", "ru", "tr"):
            self.assertIn(f'"{locale}"', TEXT)

    def test_simple_theme_selector_and_no_preview(self):
        for theme in ('"light"', '"dark"', '"ubuntu_yaru"', '"fluent"', '"nord"', '"dracula"'):
            self.assertIn(theme, TEXT)
        self.assertNotIn("theme_preview", TEXT)

    def test_completed_detail_dialog_reveals_file(self):
        self.assertIn('QPushButton("Show in Folder")', TEXT)
        self.assertIn('menu.addAction("Show in Folder")', TEXT)
        self.assertIn('self.parent_window.open_folder(self.task.get("id"))', TEXT)
        self.assertIn('def open_folder(self, task_id=None):', TEXT)

    def test_linux_show_in_folder_fallbacks(self):
        self.assertIn("org.freedesktop.FileManager1.ShowItems", TEXT)
        self.assertIn("repr(file_uri)", TEXT)
        self.assertIn("for manager in (\"nautilus\", \"dolphin\", \"thunar\", \"nemo\")", TEXT)
        self.assertIn("[\"xdg-open\", folder]", TEXT)

    def test_about_contains_project_link_and_compact_buttons(self):
        self.assertIn("https://github.com/meicamghe/FDMX", TEXT)
        self.assertIn("padding: 5px 10px", TEXT)

if __name__ == "__main__":
    unittest.main()
