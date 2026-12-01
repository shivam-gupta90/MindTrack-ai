const rawMax = import.meta.env.VITE_SCORE_MAX as string | undefined;

export const config = {
  /** Backend base URL, set via VITE_API_URL in .env */
  apiUrl: ((import.meta.env.VITE_API_URL as string | undefined) || "https://mindcare-ai-gnt0.onrender.com").replace(/\/+$/, ""),
  predictPath: "/predict",
  timeoutMs: 60000,
  /** Upper bound used ONLY to draw the gauge. null = auto-detect (<=10 -> 10, else 100). */
  scoreMax: rawMax && Number(rawMax) > 0 ? Number(rawMax) : null,
  /** Assumption: a higher score means better well-being. Flip if your model is the other way round. */
  higherIsBetter: true,
};
