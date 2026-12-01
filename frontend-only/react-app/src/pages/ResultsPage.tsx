import { Activity, BarChart3, BedDouble, Check, ClipboardList, Heart, Info, Moon, Printer, BookOpen, RefreshCw, Smartphone, Sparkles, Sprout, Zap, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useResult } from "../context/ResultContext";
import ScoreGauge from "../components/results/ScoreGauge";
import DayBreakdown from "../components/results/DayBreakdown";
import Meter from "../components/results/Meter";
import Section from "../components/results/Section";
import { bandFor, buildInsights, fmt, scaleMax, type InsightIcon, type Tone } from "../lib/insights";

const ICONS: Record<InsightIcon, LucideIcon> = { bed: BedDouble, phone: Smartphone, zap: Zap, book: BookOpen, activity: Activity, heart: Heart, moon: Moon };
const TONES: Record<Tone, string> = { good: "bg-sage-50 text-sage-700", info: "bg-sky-50 text-sky-700", warn: "bg-sand-50 text-sand-700" };
const BAND_STYLE = { good: "bg-sage-100 text-sage-900", mid: "bg-sky-100 text-sky-700", low: "bg-sand-50 text-sand-700" } as const;

export default function ResultsPage() {
  const { result } = useResult();

  // Empty state: nothing has been submitted yet
  if (!result) {
    return (
      <div className="mx-auto w-[min(760px,100%-40px)] pt-10">
        <div className="card grid justify-items-center gap-3 px-7 py-14 text-center">
          <div className="mb-1.5 grid h-16 w-16 place-items-center rounded-[20px] bg-sage-50 text-sage-700"><BarChart3 size={24} /></div>
          <h2 className="text-2xl">No assessment yet</h2>
          <p className="max-w-[440px] text-ink-muted">Your results will appear here once you complete the short questionnaire. It takes about three minutes.</p>
          <Link to="/assessment" className="btn btn-primary mt-2.5">Start assessment</Link>
        </div>
      </div>
    );
  }

  const { payload: p, score } = result;
  const max = scaleMax(score);
  const band = bandFor(score);
  const insights = buildInsights(p);
  const goodCount = insights.filter((i) => i.tone === "good").length;
  const tips = insights.filter((i) => i.tip && i.tone !== "good").map((i) => i.tip as string).slice(0, 5);
  tips.push("If low mood, anxiety or stress persists, reaching out to a counsellor, doctor or someone you trust is a strong, healthy step.");

  const answers: [string, string | number][] = [
    ["Age", p.Age], ["Gender", p.Gender], ["Country", p.Country], ["Academic level", p.Academic_Level], ["Main platform", p.Most_Used_Platform],
    ["Purpose", p.Purpose_Of_Use], ["Stress level", p.Stress_Level], ["Study", `${fmt(p.Study_Hours)} h/day`], ["Activity", `${fmt(p.Physical_Activity_Hours)} h/day`],
  ];

  return (
    <div className="container-x pt-10">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mb-2 text-[clamp(28px,3.4vw,38px)]">Your results</h1>
          <p className="text-ink-muted">Generated from the answers you submitted, using the prediction model.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 print:hidden">
          <button className="btn btn-secondary" onClick={() => window.print()}><Printer size={16} /> Print</button>
          <Link to="/assessment" className="btn btn-primary"><RefreshCw size={16} /> Retake assessment</Link>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[380px_1fr]">
        <aside className="card p-7 pb-7 text-center lg:sticky lg:top-[84px]">
          <span className="eyebrow">Mental health score</span>
          <div className="mt-2"><ScoreGauge score={score} max={max} band={band} /></div>
          <div className="mx-auto mt-1.5 flex max-w-[260px] justify-between text-xs text-ink-muted"><span>0</span><span>{max}</span></div>
          <div className={`mt-2 inline-flex rounded-full px-3.5 py-1.5 text-sm font-semibold ${BAND_STYLE[band.key]}`}>{band.label}</div>
          <h2 className="mb-2 mt-[18px] text-[22px]">What this means</h2>
          <p className="text-left text-[15px] text-ink-2">{band.text} You shared {goodCount} habit{goodCount === 1 ? "" : "s"} that look{goodCount === 1 ? "s" : ""} healthy, and the cards on this page highlight where small changes could help most.</p>
          <div className="mt-[18px] flex gap-2 border-t border-dashed border-line-strong pt-4 text-left text-[13px] text-ink-muted"><Info size={16} className="mt-0.5 flex-none" /><span>This is a machine-learning estimate for self-reflection, <b>not a clinical diagnosis</b> or medical assessment.</span></div>
        </aside>

        <div className="grid gap-5">
          <Section icon={<ClipboardList size={20} />} title="Your answers">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-3">
              {answers.map(([k, v]) => (
                <div key={k} className="bg-white px-4 py-3.5"><dt className="mb-0.5 text-[12.5px] text-ink-muted">{k}</dt><dd className="text-[15px] font-semibold">{v}</dd></div>
              ))}
            </dl>
          </Section>

          <Section icon={<Smartphone size={20} />} tone="bg-sky-50 text-sky-700" title="Social media usage">
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              {[["Per day", `${fmt(p.Avg_Daily_Usage_Hours)} h`], ["Per week", `${fmt(p.Avg_Daily_Usage_Hours * 7)} h`], ["Unlocks per day", fmt(p.Daily_Unlocks, 0)]].map(([k, v]) => (
                <div key={k} className="rounded-[14px] border border-line bg-[#fbfbf7] px-4 py-3.5"><small className="text-[12.5px] text-ink-muted">{k}</small><strong className="mt-0.5 block font-display text-[22px]">{v}</strong></div>
              ))}
            </div>
            <div className="grid gap-[18px]">
              <Meter label="Daily social media time" value={p.Avg_Daily_Usage_Hours} max={12} lo={0} hi={3} note="Shaded area marks light use (up to about 3 hours a day)." />
              <Meter label="Daily phone unlocks" value={p.Daily_Unlocks} max={200} lo={0} hi={50} unit="×" note="Shaded area marks fewer than about 50 pick-ups a day." />
            </div>
          </Section>

          <Section icon={<BedDouble size={20} />} title="Sleep & study pattern" sub="How your 24 hours add up. Activities can overlap, so treat this as a rough picture.">
            <DayBreakdown payload={p} />
            <div className="mt-6 grid gap-[18px]">
              <Meter label="Sleep per night" value={p.Sleep_Hours_Per_Night} max={12} lo={7} hi={9} note="Shaded area marks the commonly suggested 7–9 hours." />
              <Meter label="Study per day" value={p.Study_Hours} max={12} />
              <Meter label="Physical activity per day" value={p.Physical_Activity_Hours} max={3} lo={1} hi={3} note="Shaded area marks about an hour or more." />
            </div>
          </Section>

          <Section icon={<Sparkles size={20} />} tone="bg-sand-50 text-sand-700" title="Lifestyle insights">
            <div className="grid gap-3">
              {insights.map((i) => {
                const Icon = ICONS[i.icon];
                return (
                  <div key={i.title} className="flex gap-3.5 rounded-[14px] border border-line bg-[#fbfbf7] p-4">
                    <div className={`chip-icon !h-[38px] !w-[38px] !rounded-[11px] ${TONES[i.tone]}`}><Icon size={18} /></div>
                    <div><h4 className="mb-0.5 text-[15px] font-semibold">{i.title}</h4><p className="text-[14.5px] text-ink-2">{i.text}</p></div>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section icon={<Sprout size={20} />} title="Suggestions to try">
            <ul className="grid gap-2.5">
              {tips.map((t) => <li key={t} className="flex items-start gap-3 text-[15px] text-ink-2"><Check size={16} className="mt-1 flex-none text-sage-600" />{t}</li>)}
            </ul>
          </Section>

          <div className="flex gap-3 rounded-[14px] border border-[#efddb6] bg-sand-50 px-[18px] py-4 text-sm text-[#6f5420]">
            <Info size={20} className="mt-0.5 flex-none text-sand-500" />
            <p><b>Please note:</b> MindTrack AI is an educational tool. Its score and insights are not a diagnosis, treatment or substitute for professional care. If you're feeling overwhelmed, please contact a mental-health professional or a local helpline.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
