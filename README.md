# Aahar — Indian food, with context

<p align="center"><em>Discover the food. Understand the numbers. Keep the culture on the plate.</em></p>

<p align="center">
  <img alt="Project status: research prototype" src="https://img.shields.io/badge/status-research%20prototype-B86D4B?style=for-the-badge">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-263D32?style=for-the-badge&amp;logo=react&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.7-263D32?style=for-the-badge&amp;logo=typescript&amp;logoColor=white">
  <img alt="PyTorch" src="https://img.shields.io/badge/PyTorch-image%20prototype-B86D4B?style=for-the-badge&amp;logo=pytorch&amp;logoColor=white">
</p>

**Aahar** is an Indian food discovery and nutrition-planning project with an experimental food-photo classifier. It brings regional dishes, transparent nutrition estimates, practical meal tools, and early computer-vision work together in one responsive web experience.

> **Project status:** local prototype in active development. Nutrition values are estimates, and the image classifier is a research/demo model—not a reliable food identifier or health product.

<p align="center">
  <a href="#project-at-a-glance">Project stats</a> ·
  <a href="#what-aahar-is-for">Our goal</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

## Contents

- [Project at a glance](#project-at-a-glance)
- [What Aahar is for](#what-aahar-is-for)
- [What works today](#what-works-today)
- [Food-photo model and dataset](#food-photo-model-and-dataset)
- [Evaluation notes](#evaluation-notes)
- [Nutrition data and sources](#nutrition-data-and-sources)
- [Run locally](#run-locally)
- [Checks](#checks)
- [Project layout](#project-layout)
- [Roadmap](#roadmap)
- [Privacy and limitations](#privacy-and-limitations)
- [Credits](#credits)

## Project at a glance

<details open>
<summary><strong>Current snapshot — click to collapse</strong></summary>

| Area | Current project snapshot |
| --- | --- |
| Food discovery | 26 Indian food entries and 6 sample recipes |
| Model input | RGB images resized to 64 × 64 pixels |
| Held-out API smoke test | An adhirasam image was predicted as `dal_makhani`; softmax score `0.144754` (about 14.5%, not calibrated confidence) |
| Notebook runtime observed | PyTorch `2.15.0+cu132` with an NVIDIA GeForce RTX 5070 Ti Laptop GPU; other machines may use CPU |

</details>

### Automated project stats

<!-- PROJECT_STATS:START -->
**Last refreshed:** `2026-12-06 02:21 UTC` · **Checkpoint:** `tiny_vgg.pth`

| Metric | Result | Visual |
| --- | ---: | --- |
| Train accuracy | 14.3% (40/280) | `███░░░░░░░░░░░░░░░░░` |
| Test accuracy | 14.3% (10/70) | `███░░░░░░░░░░░░░░░░░` |

**Model check:** Test accuracy is at or below the 7-class uniform-random baseline (14.3%); this checkpoint needs retraining and validation before use.

**Dataset:** 350 source images across 7 classes; 280 train and 70 test images.

**Disk use:** 37.68 MB source + 37.68 MB split = 0.075 GB total (decimal units; source and split are separate copies).

`███░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░` **0.075 GB / 1 GB**
<!-- PROJECT_STATS:END -->

The saved checkpoint is evaluated deterministically against the committed train/test split; these are current checkpoint metrics, not live-in-training metrics. GitHub Actions refreshes the figures on pushes and weekly. Local changes appear on GitHub only after their data/checkpoint and the updated repository reference are pushed.

## What Aahar is for

Indian meals are regional, varied, and often prepared differently from one home to another. Aahar aims to make food information easier to explore without pretending that one calorie number describes every recipe or that a model can identify every dish correctly.

The project has two connected goals:

1. **Build a useful food companion:** browse Indian dishes, understand approximate nutrition by serving, plan meals, and compare foods without labeling them as “good” or “bad.”
2. **Learn and improve food-image recognition:** connect an upload experience to a locally served PyTorch model, measure its limitations, and grow toward a better validated classifier.

## What works today

### Food discovery and meal tools

- Search and filter the local food catalog by food, ingredients, region, dietary type, meal, and nutrition tags.
- Open food details with serving options, ingredients, preparation notes, and estimated nutrition.
- Scale calories, protein, carbohydrates, fat, and fiber by serving and quantity in the meal calculator.
- Plan breakfast, lunch, evening snacks, and dinner; the meal plan and calorie target persist in browser `localStorage`.
- Compare foods and explore six sample recipes.
- Use a responsive editorial-style interface with reduced-motion-aware animation.

### Photo recognition

- Select a food photo and send it to the local FastAPI service.
- The service validates the image, preprocesses it, runs the saved PyTorch checkpoint, and returns a class label plus its softmax score.
- The current model has seven output classes only; it does not know when an uploaded image is outside those classes.

## Food-photo model and dataset

The current classifier is a small, custom **TinyVGG-style convolutional network** trained for this project. It is not an official pretrained TinyVGG model. The notebook reads images from `Indian_Food_Resized/well` and uses `Indian_Food_Resized/well_split` for its train/test folders.

| Dataset detail | Current value |
| --- | --- |
| Classes | `adhirasam`, `biryani`, `chapati`, `dal_makhani`, `jalebi`, `kachori`, `kakinada_khaja` |
| Image counts | Automatically measured above from the current source and split folders |
| Split | Seeded 80/20 split (`42`) when the split folder is first created |
| Training augmentation | Random horizontal flip; the live stats use deterministic resize-and-tensor inference preprocessing |
| Checkpoint | `Indian_Food_Resized/checkpoints/tiny_vgg.pth` |

### Evaluation notes

<details>
<summary><strong>How to read the model numbers</strong></summary>

The generated accuracy above evaluates the current saved checkpoint on the committed train and held-out test folders using deterministic inference preprocessing (`Resize` and `ToTensor`). The training score indicates fit to seen images; the held-out score is the more useful generalization check, but this test set is small and should not be treated as a definitive benchmark.

The notebook’s saved epoch-52 snapshot of approximately **74% training accuracy** and **45% test accuracy** is historical only. That notebook evaluation used random horizontal flipping on the test data, so it is not directly comparable to the deterministic figures generated here.

In a separate held-out API smoke test, one adhirasam photo was classified as `dal_makhani` with a softmax score of `0.144754`. This is one example—not an overall accuracy measurement. Softmax scores are not calibrated probabilities, and the API always chooses one of its seven labels, even for an unfamiliar food.

</details>

## Nutrition data and sources

The local catalog contains **26 foods and 6 sample recipes**. Food entries include serving weights and rounded nutrition estimates per 100 g; the calculator scales those estimates to the chosen serving and quantity.

`ICMR–NIN Indian Food Composition Tables 2017` is used as an ingredient-composition reference, not as a claim that the composite-dish values were measured from those tables. Recipes differ by ingredients, oil or ghee, portion size, and preparation, so these numbers are illustrative estimates—not lab-tested medical or dietary advice. No external nutrition API or user account is used.

## Run locally

### 1. Start the website

Install Node.js 20 or newer. From the project root:

```powershell
npm install
npm run dev
```

Open the local address printed by Vite. To create and preview a production build:

```powershell
npm run build
npm run preview
```

### 2. Start the photo-recognition API

In a second PowerShell terminal, install the Python requirements and start the local model service:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn model_api:app --host 127.0.0.1 --port 8000
```

The Vite development server forwards `/api` requests to `http://127.0.0.1:8000`. Check `http://127.0.0.1:8000/api/health` to see whether the checkpoint loaded, which classes it exposes, and which device was selected. The prediction endpoint is `POST /api/predict` with an image in the `file` form field.

<details>
<summary><strong>Configuration and Windows Pillow workaround</strong></summary>

- `AAHAR_MODEL_PATH` selects another compatible checkpoint.
- `VITE_MODEL_API_URL` sets a separately hosted API origin when building the frontend; configure `AAHAR_CORS_ORIGINS` on that API to allow the frontend origin.
- The API selects CUDA when the installed PyTorch build can use it; otherwise it runs on CPU. GPU use depends on the local Python/PyTorch installation.
- If Pillow is locked by an IDE/notebook or `PIL.Image` is missing, install Pillow into an isolated folder and set `PYTHONPATH` in the API terminal:

```powershell
.\.venv\Scripts\python.exe -m pip install --target .\.model-runtime-deps Pillow
$env:PYTHONPATH = (Resolve-Path '.model-runtime-deps').Path
.\.venv\Scripts\python.exe -m uvicorn model_api:app --host 127.0.0.1 --port 8000
```

</details>

## Checks

Run the frontend build and tests, then the Python API tests:

```powershell
npm run build
npm test
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

## Project layout

```text
.
├── src/
│   ├── components/       # Website interface, including photo upload
│   ├── data/             # Indian food and recipe catalog
│   └── utils/            # Nutrition calculations
├── tests/                # Python model API tests
├── Indian_Food_Resized/
│   ├── well/              # Source image folders by class
│   ├── well_split/        # Notebook train/test split
│   ├── checkpoints/       # Saved TinyVGG checkpoint
│   └── 04_pytorch_custom_datasets.ipynb
├── model_api.py           # FastAPI inference service
├── package.json           # Frontend scripts and dependencies
└── requirements.txt       # Python API and model dependencies
```

## Roadmap

- Expand the automated evaluation with per-class metrics and a confusion matrix on a larger, genuinely unseen dataset.
- Collect more varied, correctly labeled images and validate the model on a genuinely unseen dataset.
- Add calibrated confidence and an “I don’t recognize this” outcome for out-of-scope images.
- Improve nutrition sourcing and document uncertainty for homemade and restaurant portions.
- Prepare and document a secure hosted inference deployment; the current setup is local-first.

## Privacy and limitations

- Uploaded images are validated and processed in memory by the API; the API does not save them.
- Meal plans and the user-entered calorie target are stored in that browser’s `localStorage`; there are no accounts or cloud sync.
- Food photography is loaded from Unsplash and Wikimedia Commons and requires an internet connection.
- The classifier has only seven classes, can misclassify familiar dishes, and does not reject unknown foods. Do not rely on its output for health, allergy, or dietary decisions.
- Nutrition estimates vary with ingredients, preparation, and serving size. Aahar is an educational prototype, not medical advice.

## Credits

Food photography is sourced from Unsplash and Wikimedia Commons. The mango-lassi image is by [Kaethe17](https://commons.wikimedia.org/wiki/User:Kaethe17) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); its attribution and license are also shown with the image in the app. Nutrition ingredient context references the [ICMR–NIN Indian Food Composition Tables 2017](https://www.nin.res.in/). Check individual image credits and the applicable licenses before reuse.