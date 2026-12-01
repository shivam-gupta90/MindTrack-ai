import { Activity, BedDouble, ClipboardList, Smartphone, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

const items: { icon: ReactNode; tone: string; title: string; text: string; wide?: boolean }[] = [
  { icon: <Smartphone size={20} />, tone: "bg-sky-50 text-sky-700", title: "Social media patterns", text: "See how your platform, purpose and daily screen time stack up against the rest of your day." },
  { icon: <BedDouble size={20} />, tone: "bg-sage-50 text-sage-700", title: "Sleep & study balance", text: "A visual breakdown of your 24 hours, so trade-offs between sleep, study and scrolling are easy to spot." },
  { icon: <Activity size={20} />, tone: "bg-sand-50 text-sand-700", title: "Lifestyle insights", text: "Movement, stress and unlock habits translated into short, specific observations." },
  { icon: <Sparkles size={20} />, tone: "bg-sage-50 text-sage-700", title: "A model-generated well-being score", text: "Your answers are sent to a trained machine learning model that returns a score. It's a conversation starter about your habits, not a verdict about you.", wide: true },
  { icon: <ClipboardList size={20} />, tone: "bg-sky-50 text-sky-700", title: "Practical next steps", text: "Small, realistic suggestions tailored to what you actually entered, not generic wellness advice.", wide: true },
];

export default function Features() {
  return (
    <section id="features" className="container-x py-20">
      <div className="mb-12 max-w-[640px]">
        <span className="eyebrow">What you'll get</span>
        <h2 className="mb-3.5 mt-3 text-[clamp(28px,3.4vw,38px)] leading-tight">A calmer look at the habits shaping your days</h2>
        <p className="text-[17px] text-ink-muted">Not another dashboard full of noise. Just the handful of habits that research and our model both point to, explained in plain language.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {items.map((f) => (
          <article key={f.title} className={`card p-6 transition hover:-translate-y-0.5 hover:shadow-lift ${f.wide ? "lg:col-span-3" : "lg:col-span-2"}`}>
            <div className={`chip-icon ${f.tone}`}>{f.icon}</div>
            <h3 className="mb-2 mt-[18px] font-sans text-[19px]">{f.title}</h3>
            <p className="text-[15px] text-ink-muted">{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
