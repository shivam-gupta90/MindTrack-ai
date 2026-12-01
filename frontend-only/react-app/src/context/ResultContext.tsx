import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { PredictionResult } from "../types";

const KEY = "mindtrack:result";

function load(): PredictionResult | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as PredictionResult) : null;
    return parsed && typeof parsed.score === "number" ? parsed : null;
  } catch {
    return null;
  }
}

interface Ctx { result: PredictionResult | null; setResult: (r: PredictionResult | null) => void }
const ResultContext = createContext<Ctx | null>(null);

export function ResultProvider({ children }: { children: ReactNode }) {
  const [result, setState] = useState<PredictionResult | null>(load);
  const setResult = useCallback((r: PredictionResult | null) => {
    setState(r);
    try { r ? sessionStorage.setItem(KEY, JSON.stringify(r)) : sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  }, []);
  const value = useMemo(() => ({ result, setResult }), [result, setResult]);
  return <ResultContext.Provider value={value}>{children}</ResultContext.Provider>;
}

export function useResult() {
  const ctx = useContext(ResultContext);
  if (!ctx) throw new Error("useResult must be used inside <ResultProvider>");
  return ctx;
}
