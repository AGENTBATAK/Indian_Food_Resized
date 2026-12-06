import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, ImagePlus, LoaderCircle, Sparkles } from 'lucide-react';

const apiBaseUrl = (import.meta.env.VITE_MODEL_API_URL ?? '').replace(/\/+$/, '');

type ModelStatus = 'checking' | 'ready' | 'offline';

interface ModelHealth {
  status: string;
  classes: string[];
  image_size: number;
}

interface Prediction {
  class_name: string;
  confidence: number;
}

function displayDishName(label: string): string {
  return label
    .split(/[_-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function PhotoClassifier() {
  const reducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [modelStatus, setModelStatus] = useState<ModelStatus>('checking');
  const [modelClasses, setModelClasses] = useState<string[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBaseUrl}/api/health`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Model service is not ready');
        const health = await response.json() as ModelHealth;
        if (health.status !== 'ok' || !Array.isArray(health.classes) || !health.classes.every((name) => typeof name === 'string')) {
          throw new Error('Model service returned invalid status');
        }
        setModelClasses(health.classes);
        setModelStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setModelStatus('offline');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!photoPreview) return;
    return () => URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Choose an image file to continue.');
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setErrorMessage('Choose a non-empty image that is 10 MB or smaller.');
      return;
    }

    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setPrediction(null);
    setErrorMessage('');
  };

  const handlePredict = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPhoto || modelStatus !== 'ready') return;

    setIsPredicting(true);
    setPrediction(null);
    setErrorMessage('');
    const formData = new FormData();
    formData.append('file', selectedPhoto);

    try {
      const response = await fetch(`${apiBaseUrl}/api/predict`, { method: 'POST', body: formData });
      const result = await response.json().catch(() => ({})) as {
        class_name?: unknown;
        confidence?: unknown;
        detail?: unknown;
      };
      if (!response.ok) {
        throw new Error(typeof result.detail === 'string' ? result.detail : 'The model could not analyze that photo.');
      }
      if (typeof result.class_name !== 'string' || typeof result.confidence !== 'number' || !Number.isFinite(result.confidence)) {
        throw new Error('The model service returned an unexpected result.');
      }
      setPrediction({ class_name: result.class_name, confidence: result.confidence });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not reach the local model service.');
    } finally {
      setIsPredicting(false);
    }
  };

  const clearPhoto = () => {
    setSelectedPhoto(null);
    setPhotoPreview('');
    setPrediction(null);
    setErrorMessage('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <motion.section
      className="photo-ai-section"
      id="photo-ai"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reducedMotion ? 0 : 0.45 }}
    >
      <div className="section-wrap">
        <div className="section-heading heading-inline">
          <div><p className="eyebrow">A first taste of food recognition</p><h2>One photo.<br className="mobile-break" /> <em>A little more context.</em></h2></div>
          <p className="section-intro">Try Aahar’s saved TinyVGG model on a food photo. It runs through a local Python service while you test the experience.</p>
        </div>

        <div className="photo-ai-panel">
          <div className="photo-ai-intro">
            <span className={`photo-model-status status-${modelStatus}`} role="status">
              <span className="photo-status-dot" />
              {modelStatus === 'checking' ? 'Checking local model…' : modelStatus === 'ready' ? 'Local model connected' : 'Local model is offline'}
            </span>
            <h3>What’s on your plate?</h3>
            <p>Choose a clear photo of one dish and let the saved model make its best match.</p>
            {modelStatus === 'offline' && <p className="photo-model-offline">Start the Python model API, then refresh this page to connect.</p>}
            <div className="photo-class-note">
              <strong>Trained to recognize</strong>
              <span>{modelClasses.length ? modelClasses.map(displayDishName).join(' · ') : 'Seven dishes from the training set'}</span>
            </div>
            <p className="photo-ai-disclaimer">This saved checkpoint is experimental and may misclassify even these seven dishes. It always picks one of its trained labels, and its score is not calibrated confidence. Uploaded images are processed in memory and not saved by this API.</p>
          </div>

          <form className="photo-ai-form" onSubmit={handlePredict}>
            <input
              ref={inputRef}
              className="sr-only"
              id="dish-photo-upload"
              type="file"
              accept="image/*"
              aria-label="Choose a food photo"
              onChange={handlePhotoChange}
            />
            <label className={`photo-dropzone ${photoPreview ? 'has-preview' : ''}`} htmlFor="dish-photo-upload">
              {photoPreview ? <img src={photoPreview} alt="Preview of the selected food" /> : <span className="photo-drop-icon"><ImagePlus size={25} strokeWidth={1.6} /></span>}
              <span className="photo-drop-copy">
                <strong>{selectedPhoto ? selectedPhoto.name : 'Choose a food photo'}</strong>
                <span>{selectedPhoto ? 'Select another image by clicking here' : 'Browse your device or take a photo'}</span>
                <small>JPG, PNG or WebP · up to 10 MB</small>
              </span>
            </label>

            <div className="photo-ai-actions">
              <button className="button button-dark photo-predict-button" type="submit" disabled={!selectedPhoto || modelStatus !== 'ready' || isPredicting}>
                {isPredicting ? <LoaderCircle className="photo-spinner" size={16} /> : <Sparkles size={16} />}
                {isPredicting ? 'Reading your photo…' : 'Recognize this dish'}
              </button>
              {selectedPhoto && <button className="photo-clear-button" type="button" onClick={clearPhoto} disabled={isPredicting}>Remove photo</button>}
            </div>

            {errorMessage && <p className="photo-ai-error" role="alert">{errorMessage}</p>}
            {prediction && (
              <div className="photo-prediction" aria-live="polite">
                <span className="prediction-check"><Check size={16} /></span>
                <div><small>MODEL PREDICTION</small><strong>{displayDishName(prediction.class_name)}</strong></div>
                <span className="prediction-score">Score {Math.round(prediction.confidence * 100)}%</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </motion.section>
  );
}

export default PhotoClassifier;