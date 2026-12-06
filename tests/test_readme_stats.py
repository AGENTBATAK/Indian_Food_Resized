import tempfile
import unittest
from pathlib import Path

from scripts.update_readme_stats import accuracy_bar, image_files, storage_bar


class ReadmeStatsTests(unittest.TestCase):
    def test_accuracy_bar_reflects_fraction(self) -> None:
        self.assertEqual(accuracy_bar(5, 10, width=10), "█████░░░░░")
        self.assertEqual(accuracy_bar(0, 0, width=4), "░░░░")

    def test_storage_bar_caps_at_reference_size(self) -> None:
        self.assertEqual(storage_bar(0, width=5), "░░░░░")
        self.assertEqual(storage_bar(1_000_000_000, width=5), "█████")
        self.assertEqual(storage_bar(2_000_000_000, width=5), "█████")

    def test_image_files_counts_nested_files_and_rejects_missing_directory(self) -> None:
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            (root / "class_a").mkdir()
            (root / "class_a" / "image.png").write_bytes(b"image")
            (root / "class_a" / "notes.txt").write_text("metadata", encoding="utf-8")
            self.assertEqual(len(image_files(root)), 2)

            with self.assertRaises(FileNotFoundError):
                image_files(root / "missing")


if __name__ == "__main__":
    unittest.main()