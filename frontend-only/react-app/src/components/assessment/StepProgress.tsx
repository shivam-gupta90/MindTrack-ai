import { Check } from "lucide-react";

const steps = [
  { t: "About you", s: "Personal info" },
  { t: "Social media", s: "Your habits" },
  { t: "Lifestyle", s: "Sleep, study, stress" },
];

export default function StepProgress({ current }: { current: number }) {
  return (
    <div className="border-b border-line bg-[#fbfbf7] px-5 pb-5 pt-5 sm:px-7">
      <ol className="grid grid-cols-3 gap-3">
        {steps.map((st, i) => {
          const done = i < current, active = i === current;
          return (
            <li key={st.t} className={`flex items-center gap-2.5 text-sm font-medium ${active ? "text-ink" : done ? "text-sage-700" : "text-ink-muted"}`} aria-current={active ? "step" : undefined}>
              <span className={`grid h-[30px] w-[30px] flex-none place-items-center rounded-full border-[1.5px] text-[13px] font-bold transition ${done ? "border-sage-600 bg-sage-600 text-white" : active ? "border-sage-600 bg-white text-sage-700 ring-4 ring-sage-100" : "border-line-strong bg-white"}`}>
                {done ? <Check size={16} /> : i + 1}
              </span>
              <span className={`leading-tight ${active ? "" : "max-sm:hidden"}`}>{st.t}<small className="block text-xs font-normal text-ink-muted">{st.s}</small></span>
            </li>
          );
        })}
      </ol>
      <div className="mt-[18px] h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={3} aria-valuenow={current + 1} aria-label="Assessment progress">
        <div className="h-full rounded-full bg-gradient-to-r from-sage-400 to-sage-600 transition-all duration-500" style={{ width: `${((current + 1) / 3) * 100}%` }} />
      </div>
    </div>
  );
}
