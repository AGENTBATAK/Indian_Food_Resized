import tempfile
import unittest
from pathlib import Path

from scripts.update_readme_stats import accuracy_table, image_files


class ReadmeStatsTests(unittest.TestCase):
    def test_accuracy_table_shows_percentages_and_sample_counts(self) -> None:
        self.assertEqual(
            accuracy_table(40, 280, 10, 70),
            [
                "| Evaluation | Accuracy | Correct |",
                "| --- | ---: | ---: |",
                "| Training | **14.3%** | 40 / 280 |",
                "| Held-out test | **14.3%** | 10 / 70 |",
            ],
        )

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