# Aahar — Food, with context

A responsive Indian-food discovery and meal-planning frontend built with React, TypeScript, Vite, Tailwind CSS, Framer Motion and Lucide icons. The visual system uses a bespoke editorial stylesheet rather than prebuilt dashboard components.

## Run locally

Install Node.js 20 or newer, then from the project root:

```powershell
npm install
npm run dev
```

Create a production build with `npm run build` and serve it with `npm run preview`.

## Local food photo recognition

The photo-recognition section uses the saved TinyVGG checkpoint at `Indian_Food_Resized/checkpoints/tiny_vgg.pth`. Install the Python API dependencies in the project's Python environment, then start the local model service in one terminal:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn model_api:app --host 127.0.0.1 --port 8000
```

Start the website with `npm run dev` in another terminal. Vite forwards `/api` requests to the local model service. To use a separately hosted API later, set `VITE_MODEL_API_URL` to its origin when building the frontend and set `AAHAR_CORS_ORIGINS` on the API to the frontend origin. `AAHAR_MODEL_PATH` can point to a different compatible checkpoint.

If Windows reports that Pillow's native file is locked while installing into an environment used by an IDE or notebook, or the API reports a missing `PIL.Image`, install Pillow in an isolated folder and set `PYTHONPATH` before starting the API:

```powershell
.\.venv\Scripts\python.exe -m pip install --target .\.model-runtime-deps Pillow
$env:PYTHONPATH = (Resolve-Path '.model-runtime-deps').Path
.\.venv\Scripts\python.exe -m uvicorn model_api:app --host 127.0.0.1 --port 8000
```

The checkpoint recognizes only adhirasam, biryani, chapati, dal makhani, jalebi, kachori, and kakinada khaja. The API returns one of those labels and its softmax score even for unfamiliar foods; this score is not calibrated confidence. A held-out adhirasam image was labeled `dal_makhani` with a score of `0.144754` during the local smoke test, so the checkpoint is experimental and should be retrained and validated before relying on it. Images are validated and processed in memory, not saved by the API.

## Nutrition notes

The local database includes 26 Indian foods and six sample recipes. Each food stores a standard portion, common serving weights and illustrative nutrition estimates per 100 g; the calculator scales those estimates to the selected serving and quantity. `ICMR–NIN Indian Food Composition Tables 2017` is linked as an ingredient-composition reference, not as the source of measured composite-dish values. The dish estimates have not been independently verified or lab-tested and will vary with ingredients, oil, ghee, portion size and preparation.

The meal plan and user-entered calorie target are saved in browser `localStorage`; no account or external nutrition API is used. Food photography loads from Unsplash and Wikimedia Commons and requires an internet connection. The mango-lassi image is by Kaethe17 and is shared under CC BY-SA 4.0; its attribution and license link appear with the image.