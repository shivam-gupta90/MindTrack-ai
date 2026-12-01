import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmt } from "../../lib/insights";
import type { AssessmentPayload } from "../../types";

export function dayParts(p: AssessmentPayload) {
  const used = p.Sleep_Hours_Per_Night + p.Study_Hours + p.Avg_Daily_Usage_Hours + p.Physical_Activity_Hours;
  return [
    { key: "Sleep", value: p.Sleep_Hours_Per_Night, color: "#5b8fb9" },
    { key: "Study", value: p.Study_Hours, color: "#2b6b52" },
    { key: "Social media", value: p.Avg_Daily_Usage_Hours, color: "#c98a2b" },
    { key: "Physical activity", value: p.Physical_Activity_Hours, color: "#74b895" },
    { key: "Everything else", value: Math.max(0, 24 - used), color: "#cfd6cc" },
  ];
}

/** One stacked horizontal bar = one 24-hour day. */
export default function DayBreakdown({ payload }: { payload: AssessmentPayload }) {
  const parts = dayParts(payload);
  const row = Object.fromEntries(parts.map((x) => [x.key, x.value])) as Record<string, number>;
  return (
    <div>
      <div className="h-14" role="img" aria-label="Breakdown of a 24-hour day">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart layout="vertical" data={[row]} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barCategoryGap={0}>
            <XAxis type="number" domain={[0, 24]} hide />
            <YAxis type="category" hide />
            <Tooltip cursor={false} formatter={(v: number, name: string) => [`${fmt(v)} h`, name]} labelFormatter={() => "A typical day"} />
            {parts.map((x) => <Bar key={x.key} dataKey={x.key} stackId="day" fill={x.color} radius={4} stroke="#fff" strokeWidth={2} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-[18px] grid gap-x-6 gap-y-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {parts.map((x) => (
          <div key={x.key} className="flex items-center gap-2.5 text-sm">
            <i className="h-3 w-3 flex-none rounded" style={{ background: x.color }} />
            <span className="whitespace-nowrap text-ink-2">{x.key}</span>
            <b className="ml-auto whitespace-nowrap tabular-nums">{fmt(x.value)} h</b>
          </div>
        ))}
      </div>
    </div>
  );
}
