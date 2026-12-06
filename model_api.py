import os
from io import BytesIO
from pathlib import Path

import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps, UnidentifiedImageError
from torchvision import transforms


PROJECT_ROOT = Path(__file__).resolve().parent
DEFAULT_MODEL_PATH = PROJECT_ROOT / "Indian_Food_Resized" / "checkpoints" / "tiny_vgg.pth"
configured_model_path = Path(os.environ.get("AAHAR_MODEL_PATH", DEFAULT_MODEL_PATH))
MODEL_PATH = configured_model_path if configured_model_path.is_absolute() else PROJECT_ROOT / configured_model_path
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


class TinyVGG(torch.nn.Module):
    def __init__(self, input_shape: int, hidden_units: int, output_shape: int) -> None:
        super().__init__()
        self.conv_block_1 = torch.nn.Sequential(
            torch.nn.Conv2d(input_shape, hidden_units, kernel_size=3, stride=1, padding=1),
            torch.nn.ReLU(),
            torch.nn.Conv2d(hidden_units, hidden_units, kernel_size=3, stride=1, padding=1),
            torch.nn.ReLU(),
            torch.nn.MaxPool2d(kernel_size=2, stride=2),
        )
        self.conv_block_2 = torch.nn.Sequential(
            torch.nn.Conv2d(hidden_units, hidden_units, kernel_size=3, padding=1),
            torch.nn.ReLU(),
            torch.nn.Conv2d(hidden_units, hidden_units, kernel_size=3, padding=1),
            torch.nn.ReLU(),
            torch.nn.MaxPool2d(2),
        )
        self.classifier = torch.nn.Sequential(
            torch.nn.Flatten(),
            torch.nn.Linear(hidden_units * 16 * 16, output_shape),
        )

    def forward(self, image: torch.Tensor) -> torch.Tensor:
        image = self.conv_block_1(image)
        image = self.conv_block_2(image)
        return self.classifier(image)


if not MODEL_PATH.is_file():
    raise RuntimeError(f"Model checkpoint was not found: {MODEL_PATH}")

checkpoint = torch.load(MODEL_PATH, map_location=DEVICE, weights_only=True)
model_config = checkpoint.get("model_config")
CLASS_NAMES = checkpoint.get("class_names")
IMAGE_SIZE = checkpoint.get("image_size")

if not isinstance(model_config, dict) or not isinstance(CLASS_NAMES, list) or not CLASS_NAMES:
    raise RuntimeError("The checkpoint is missing its model configuration or class names.")
if model_config.get("output_shape") != len(CLASS_NAMES):
    raise RuntimeError("The checkpoint output count does not match its saved class names.")
if not isinstance(IMAGE_SIZE, int) or IMAGE_SIZE <= 0:
    raise RuntimeError("The checkpoint has an invalid image size.")

model = TinyVGG(
    input_shape=model_config["input_shape"],
    hidden_units=model_config["hidden_units"],
    output_shape=model_config["output_shape"],
).to(DEVICE)
model.load_state_dict(checkpoint["model_state_dict"])
model.eval()

image_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
])

app = FastAPI(title="Aahar food photo model", docs_url=None, redoc_url=None)
allowed_origins = [
    origin.strip()
    for origin in os.environ.get(
        "AAHAR_CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def prepare_image(image_bytes: bytes) -> torch.Tensor:
    try:
        with Image.open(BytesIO(image_bytes)) as source:
            if source.width * source.height > MAX_IMAGE_PIXELS:
                raise ValueError("Please choose an image smaller than 20 megapixels.")
            image = ImageOps.exif_transpose(source).convert("RGB")
            return image_transform(image).unsqueeze(0)
    except ValueError:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise ValueError("That file could not be read as an image. Try a JPG, PNG, or WebP photo.") from error


def predict_image(image_bytes: bytes) -> dict[str, str | float]:
    image_tensor = prepare_image(image_bytes).to(DEVICE)
    with torch.inference_mode():
        probabilities = torch.softmax(model(image_tensor), dim=1)[0]
        confidence, predicted_index = torch.max(probabilities, dim=0)
    return {
        "class_name": CLASS_NAMES[predicted_index.item()],
        "confidence": round(confidence.item(), 6),
    }


@app.get("/api/health")
def health() -> dict[str, str | int | list[str]]:
    return {
        "status": "ok",
        "device": str(DEVICE),
        "classes": CLASS_NAMES,
        "image_size": IMAGE_SIZE,
    }


@app.post("/api/predict")
def predict(file: UploadFile = File(...)) -> dict[str, str | float]:
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="Please upload an image file.")

    image_bytes = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="The image must be 10 MB or smaller.")
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")

    try:
        return predict_image(image_bytes)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error