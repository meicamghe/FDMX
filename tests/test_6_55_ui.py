"""Static regression checks for the GNS Downloader 6.57 UI changes."""
from pathlib import Path
import ast
import unittest

SOURCE = Path(__file__).resolve().parents[1] / "FDMX_v6_50.py"
TEXT = SOURCE.read_text(encoding="utf-8")

class Ui656RegressionTests(unittest.TestCase):
    def test_version_and_locales(self):
        tree = ast.parse(TEXT)
        version = next(node.value.value for node in tree.body if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "APP_VERSION" for t in node.targets))
        self.assertEqual(version, "6.57")
        for locale in ("fa", "ar", "fr", "de", "zh_CN", "ja", "es", "ru", "tr"):
            self.assertIn(f'"{locale}"', TEXT)

    def test_translation_rows_match_keys_including_live_connection_controls(self):
        tree = ast.parse(TEXT)
        assignments = {
            target.id: ast.literal_eval(node.value)
            for node in tree.body
            if isinstance(node, ast.Assign)
            for target in node.targets
            if isinstance(target, ast.Name) and target.id in ("_UI_TRANSLATION_KEYS", "_UI_TRANSLATION_ROWS")
        }
        keys = assignments["_UI_TRANSLATION_KEYS"]
        rows = assignments["_UI_TRANSLATION_ROWS"]
        self.assertIn("Active connections (increase up to 16):", keys)
        self.assertIn("Increase connections", keys)
        for locale, values in rows.items():
            self.assertEqual(len(keys), len(values), f"Translation length mismatch: {locale}")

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


    def test_active_download_summary_hides_file_size(self):
        self.assertIn('if status == "Downloading":', TEXT)
        self.assertIn('summary = f"Status: {status}    |    Type: {content_type}"', TEXT)
        self.assertIn('self.progress_bar.setFormat(size_text)', TEXT)

    def test_import_export_preserves_youtube_media_selection(self):
        self.assertIn('"kind", "media_type", "status"', TEXT)
        self.assertIn('media_type = str(row.get("media_type") or "video").strip().lower()', TEXT)
        self.assertIn('if media_type not in ("video", "audio"):', TEXT)
        self.assertIn('except ValueError:', TEXT)

    def test_about_is_clean_and_github_is_in_help(self):
        about_start = TEXT.index("    def show_about(self):")
        about_end = TEXT.index("    def check_for_updates(self):", about_start)
        about = TEXT[about_start:about_end]
        self.assertNotIn("GitHub project", about)
        self.assertIn('help_menu.addAction("GitHub Project"', TEXT)
        self.assertIn("padding: 5px 10px", TEXT)

if __name__ == "__main__":
    unittest.main()
