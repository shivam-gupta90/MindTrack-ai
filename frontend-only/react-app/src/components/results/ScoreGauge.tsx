import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import { fmt, type Band } from "../../lib/insights";

interface Props { score: number; max: number; band: Band }

/** Semi-circular gauge drawn with Recharts. The number shown is the raw API value. */
export default function ScoreGauge({ score, max, band }: Props) {
  const clamped = Math.min(Math.max(score, 0), max);
  return (
    <div className="relative mx-auto aspect-[260/150] w-[260px] max-w-full" role="img" aria-label={`Score ${fmt(score, 2)} out of ${max}`}>
      <ResponsiveContainer width="100%" height="200%">
        <RadialBarChart data={[{ v: clamped }]} startAngle={180} endAngle={0} cx="50%" cy="50%" innerRadius="78%" outerRadius="100%" barSize={18}>
          <PolarAngleAxis type="number" domain={[0, max]} angleAxisId={0} tick={false} />
          <RadialBar dataKey="v" cornerRadius={9} fill={band.color} background={{ fill: "#e3e7df" }} isAnimationActive animationDuration={1200} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 bottom-0.5 flex flex-col items-center">
        <strong className="font-display text-[56px] leading-none tracking-tight tabular-nums">{fmt(score, 2)}</strong>
        <span className="mt-1.5 text-[13px] text-ink-muted">out of {max}</span>
      </div>
    </div>
  );
}
