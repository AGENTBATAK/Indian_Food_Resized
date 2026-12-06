from io import BytesIO
import unittest

from fastapi.testclient import TestClient
from PIL import Image

import model_api


class ModelApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(model_api.app)

    @staticmethod
    def make_png() -> bytes:
        image_bytes = BytesIO()
        Image.new("RGB", (128, 80), color=(172, 92, 48)).save(image_bytes, format="PNG")
        return image_bytes.getvalue()

    def test_health_reports_checkpoint_classes(self) -> None:
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["classes"], model_api.CLASS_NAMES)
        self.assertEqual(response.json()["image_size"], 64)

    def test_predict_returns_a_known_class_and_valid_score(self) -> None:
        response = self.client.post(
            "/api/predict",
            files={"file": ("meal.png", self.make_png(), "image/png")},
        )

        self.assertEqual(response.status_code, 200)
        result = response.json()
        self.assertIn(result["class_name"], model_api.CLASS_NAMES)
        self.assertGreaterEqual(result["confidence"], 0)
        self.assertLessEqual(result["confidence"], 1)

    def test_predict_rejects_non_image_uploads(self) -> None:
        response = self.client.post(
            "/api/predict",
            files={"file": ("notes.txt", b"not an image", "text/plain")},
        )

        self.assertEqual(response.status_code, 415)

    def test_predict_rejects_corrupt_images(self) -> None:
        response = self.client.post(
            "/api/predict",
            files={"file": ("broken.png", b"not a real image", "image/png")},
        )

        self.assertEqual(response.status_code, 400)

    def test_predict_rejects_oversized_uploads(self) -> None:
        response = self.client.post(
            "/api/predict",
            files={"file": ("large.png", b"x" * (model_api.MAX_UPLOAD_BYTES + 1), "image/png")},
        )

        self.assertEqual(response.status_code, 413)


if __name__ == "__main__":
    unittest.main()