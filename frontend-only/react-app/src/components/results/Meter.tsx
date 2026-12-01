import { fmt } from "../../lib/insights";

interface Props { label: string; value: number; max: number; lo?: number; hi?: number; unit?: string; note?: string }

export default function Meter({ label, value, max, lo, hi, unit = "h", note }: Props) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="mb-2 flex justify-between text-[14.5px]"><span>{label}</span><b className="tabular-nums">{fmt(value)} {unit}</b></div>
      <div className="relative h-2.5 overflow-hidden rounded-full bg-line">
        {lo !== undefined && <i className="absolute inset-y-0 border-x-2 border-sage-200 bg-sage-100" style={{ left: `${(lo / max) * 100}%`, width: `${(((hi ?? max) - lo) / max) * 100}%` }} />}
        <i className="absolute inset-y-0 left-0 rounded-full bg-sky-500 ring-2 ring-white transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      {note && <small className="mt-1.5 block text-[12.5px] text-ink-muted">{note}</small>}
    </div>
  );
}
