import { Sprout } from "lucide-react";

export default function LoadingState() {
  return (
    <div role="status" aria-live="polite" className="grid animate-panel justify-items-center gap-3.5 px-7 py-20 text-center">
      <div className="relative h-[84px] w-[84px]">
        {[0, 0.6, 1.2].map((d) => <i key={d} className="absolute inset-0 animate-ripple rounded-full border-2 border-sage-400 opacity-0" style={{ animationDelay: `${d}s` }} />)}
        <b className="absolute inset-6 grid place-items-center rounded-full bg-sage-600 text-white"><Sprout size={24} /></b>
      </div>
      <h2 className="text-[22px]">Analysing your habits…</h2>
      <p className="max-w-[360px] text-ink-muted">Sending your answers to the prediction model. This usually takes a moment.</p>
    </div>
  );
}
