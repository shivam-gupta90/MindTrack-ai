// MindTrack AI — runtime configuration.
// Change API_URL if your FastAPI server runs somewhere else (e.g. a deployed URL).
window.MINDTRACK_CONFIG = {
  API_URL: "http://127.0.0.1:8000",
  PREDICT_PATH: "/predict",
  REQUEST_TIMEOUT_MS: 20000,

  // Upper bound of the score your model returns, used ONLY to draw the gauge.
  // The displayed number is always the raw value returned by the API.
  // null = auto (treated as 0–10 if the value is <= 10, otherwise 0–100).
  SCORE_MAX: null,
};
