import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

interface ShellProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
  id?: string;
}

/** Label + control + hint/error. The error replaces the hint so the layout never jumps. */
export function FieldShell({ label, htmlFor, hint, error, className = "", children, id }: ShellProps) {
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      {htmlFor ? <label htmlFor={htmlFor} id={id} className="text-[14.5px] font-semibold">{label}</label> : <span id={id} className="text-[14.5px] font-semibold">{label}</span>}
      {children}
      {error ? (
        <p role="alert" className="flex min-h-5 items-center gap-1.5 text-[13.5px] text-rose-700"><AlertCircle size={16} />{error}</p>
      ) : (
        <p className="min-h-5 text-[13.5px] leading-snug text-ink-muted">{hint}</p>
      )}
    </div>
  );
}

interface SelectProps { id: string; label: string; value: string; options: readonly string[]; onChange: (v: string) => void; hint?: string; error?: string }

export function SelectField({ id, label, value, options, onChange, hint, error }: SelectProps) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} error={error}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
        className={`input appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2362736d' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10 ${error ? "input-invalid" : ""}`}>
        <option value="">Select…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </FieldShell>
  );
}

interface TextProps { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; placeholder?: string; type?: "text" | "number"; list?: string; min?: number; max?: number }

export function TextField({ id, label, value, onChange, hint, error, placeholder, type = "text", list, min, max }: TextProps) {
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} error={error}>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} list={list} min={min} max={max}
        inputMode={type === "number" ? "numeric" : undefined} autoComplete="off" aria-invalid={!!error} className={`input ${error ? "input-invalid" : ""}`} />
    </FieldShell>
  );
}

interface SliderProps { id: string; label: string; value: string; onChange: (v: string) => void; min: number; max: number; hardMax: number; step: number; unit: string; hint?: string; error?: string }

export function SliderField({ id, label, value, onChange, min, max, hardMax, step, unit, hint, error }: SliderProps) {
  const n = value === "" || Number.isNaN(Number(value)) ? min : Math.min(Math.max(Number(value), min), max);
  const fill = `${((n - min) / (max - min)) * 100}%`;
  return (
    <FieldShell label={label} htmlFor={id} hint={hint} error={error} className="col-span-full">
      <div className="grid grid-cols-[1fr_92px] items-center gap-4 max-sm:grid-cols-[1fr_84px]">
        <div>
          <input type="range" aria-label={`${label} slider`} min={min} max={max} step={step} value={n} style={{ ["--fill" as string]: fill }} onChange={(e) => onChange(e.target.value)} className="w-full" />
          <div className="mt-1.5 flex justify-between text-xs text-ink-muted"><span>{min} {unit === "×" ? "" : "h"}</span><span>{max} {unit === "×" ? "" : "h"}</span></div>
        </div>
        <div className="relative">
          <input id={id} type="number" inputMode="decimal" min={min} max={hardMax} step={step} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
            className={`input pr-9 text-right tabular-nums ${error ? "input-invalid" : ""}`} />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-ink-muted">{unit}</span>
        </div>
      </div>
    </FieldShell>
  );
}

interface SegProps { label: string; value: string; options: readonly { value: string; hint: string }[]; onChange: (v: string) => void; hint?: string; error?: string }

export function SegmentedField({ label, value, options, onChange, hint, error }: SegProps) {
  return (
    <FieldShell label={label} hint={hint} error={error} className="col-span-full" id="stress-label">
      <div role="radiogroup" aria-labelledby="stress-label" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map((o) => (
          <label key={o.value} className="relative">
            <input type="radio" name="Stress_Level" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer absolute inset-0 cursor-pointer opacity-0" />
            <span className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl border bg-white px-1.5 py-3 text-center text-sm font-semibold transition hover:border-sage-400 peer-checked:border-sage-600 peer-checked:bg-sage-50 peer-checked:text-sage-900 peer-checked:ring-[3px] peer-checked:ring-sage-100 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-300 ${error ? "border-rose-500" : "border-line-strong"}`}>
              {o.value}<small className="text-xs font-normal text-ink-muted">{o.hint}</small>
            </span>
          </label>
        ))}
      </div>
    </FieldShell>
  );
}
