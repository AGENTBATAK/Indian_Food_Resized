from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_ROOT = PROJECT_ROOT / "Indian_Food_Resized"
README_PATH = PROJECT_ROOT / "README.md"
sys.path.insert(0, str(PROJECT_ROOT))
START_MARKER = "<!-- PROJECT_STATS:START -->"
END_MARKER = "<!-- PROJECT_STATS:END -->"
GIGABYTE = 1_000_000_000


def image_files(directory: Path) -> list[Path]:
    if not directory.is_dir():
        raise FileNotFoundError(f"Dataset directory not found: {directory}")
    return sorted(path for path in directory.rglob("*") if path.is_file())


def accuracy_for_split(split_name: str) -> tuple[int, int]:
    import torch
    from torch.utils.data import DataLoader
    from torchvision.datasets import ImageFolder

    import model_api

    dataset_path = DATA_ROOT / "well_split" / split_name
    dataset = ImageFolder(dataset_path, transform=model_api.image_transform)
    if dataset.classes != model_api.CLASS_NAMES:
        raise ValueError(
            f"{split_name} classes do not match the checkpoint: "
            f"{dataset.classes!r} != {model_api.CLASS_NAMES!r}"
        )

    loader = DataLoader(dataset, batch_size=32, shuffle=False, num_workers=0)
    correct = 0
    total = 0
    model_api.model.eval()
    with torch.inference_mode():
        for images, labels in loader:
            predictions = model_api.model(images.to(model_api.DEVICE)).argmax(dim=1)
            correct += int((predictions.cpu() == labels).sum().item())
            total += int(labels.numel())

    if total == 0:
        raise ValueError(f"The {split_name} dataset is empty.")
    return correct, total


def accuracy_table(
    train_correct: int,
    train_total: int,
    test_correct: int,
    test_total: int,
) -> list[str]:
    return [
        "| Evaluation | Accuracy | Correct |",
        "| --- | ---: | ---: |",
        f"| Training | **{train_correct / train_total:.1%}** | {train_correct} / {train_total} |",
        f"| Held-out test | **{test_correct / test_total:.1%}** | {test_correct} / {test_total} |",
    ]


def render_stats() -> str:
    source_files = image_files(DATA_ROOT / "well")
    train_files = image_files(DATA_ROOT / "well_split" / "train")
    test_files = image_files(DATA_ROOT / "well_split" / "test")
    split_files = train_files + test_files
    train_correct, train_total = accuracy_for_split("train")
    test_correct, test_total = accuracy_for_split("test")

    source_bytes = sum(path.stat().st_size for path in source_files)
    split_bytes = sum(path.stat().st_size for path in split_files)
    combined_bytes = source_bytes + split_bytes
    classes = sorted(path.name for path in (DATA_ROOT / "well").iterdir() if path.is_dir())
    refreshed_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    checkpoint_name = Path(__import__("model_api").MODEL_PATH).name
    chance_baseline = 1 / len(classes)
    if test_correct / test_total <= chance_baseline:
        model_note = (
            f"> **Model status: Needs retraining.** Test accuracy is at or below the "
            f"{len(classes)}-class uniform-random baseline ({chance_baseline:.1%}); "
            "validate on a larger unseen dataset before relying on this checkpoint."
        )
    else:
        model_note = (
            "> **Model status: Above baseline.** Test accuracy exceeds the "
            "uniform-random baseline, but the small held-out set is not a definitive benchmark."
        )

    return "\n".join([
        f"**Checkpoint:** `{checkpoint_name}` · **Last refreshed:** `{refreshed_at}`",
        "",
        *accuracy_table(train_correct, train_total, test_correct, test_total),
        "",
        model_note,
        "",
        f"**Dataset** · {len(source_files)} source images · {len(classes)} classes · "
        f"{len(train_files)} train · {len(test_files)} test",
        "",
        f"**Storage** · **{combined_bytes / GIGABYTE:.3f} GB** "
        f"({combined_bytes / 1_000_000:.2f} MB total): "
        f"{source_bytes / 1_000_000:.2f} MB source + {split_bytes / 1_000_000:.2f} MB split. "
        "Source and split are separate copies; sizes use decimal units.",
    ])


def update_readme() -> None:
    content = README_PATH.read_text(encoding="utf-8")
    start = content.find(START_MARKER)
    end = content.find(END_MARKER)
    if start < 0 or end < 0 or end < start:
        raise ValueError("README stats markers are missing or out of order.")

    stats = render_stats()
    updated = content[:start + len(START_MARKER)] + "\n" + stats + "\n" + content[end:]
    README_PATH.write_text(updated, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    update_readme()
    print(f"Updated project stats in {README_PATH}")