import { ArrowRight, Lock } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="pb-16 pt-8 md:pt-14">
      <div className="container-x grid items-center gap-10 md:grid-cols-[1.05fr_.95fr] md:gap-14">
        <div>
          <span className="eyebrow">For students, by design</span>
          <h1 className="mb-5 mt-4 text-[clamp(34px,4.6vw,54px)] leading-[1.1]">
            Understand Your Digital Habits. <em className="font-medium text-sage-700">Improve Your Well-being.</em>
          </h1>
          <p className="max-w-[520px] text-lg text-ink-2">
            MindTrack AI looks at how you use social media, sleep, study and move, then offers a gentle, data-informed picture of your well-being along with practical ideas to feel better balanced.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/assessment" className="btn btn-primary btn-lg group">Check My Mental Well-being <ArrowRight size={18} className="transition group-hover:translate-x-0.5" /></Link>
            <Link to="/#how" className="btn btn-secondary btn-lg">How It Works</Link>
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-ink-muted"><Lock size={16} /> Takes about 3 minutes. No sign-up, no account.</p>
        </div>
        <HeroArt />
      </div>
    </section>
  );
}

function HeroArt() {
  return (
    <div className="mx-auto w-full max-w-[460px]" aria-hidden="true">
      <svg viewBox="0 0 520 480" fill="none" className="h-auto w-full drop-shadow-[0_24px_32px_rgba(23,56,45,.12)]" style={{ fontFamily: "DM Sans, sans-serif" }}>
        <path d="M80 250C60 140 160 40 275 55s190 75 175 215-95 170-205 165S100 360 80 250Z" fill="#dceee2" />
        <circle cx="420" cy="92" r="58" fill="#dde9f3" />
        <circle cx="62" cy="402" r="34" fill="#fbf4e6" />
        <g fill="#74b895" opacity=".85">
          <ellipse cx="92" cy="130" rx="9" ry="22" transform="rotate(-35 92 130)" /><ellipse cx="116" cy="108" rx="8" ry="19" transform="rotate(15 116 108)" />
          <ellipse cx="456" cy="388" rx="9" ry="22" transform="rotate(35 456 388)" /><ellipse cx="478" cy="360" rx="7" ry="16" transform="rotate(-10 478 360)" />
        </g>
        <rect x="178" y="58" width="176" height="344" rx="34" fill="#fff" stroke="#cfd6cc" />
        <rect x="190" y="70" width="152" height="320" rx="26" fill="#f6f5ef" />
        <rect x="239" y="82" width="54" height="10" rx="5" fill="#e3e7df" />
        <circle cx="266" cy="170" r="46" stroke="#dceee2" strokeWidth="12" />
        <circle cx="266" cy="170" r="46" stroke="#4e9c77" strokeWidth="12" strokeLinecap="round" strokeDasharray="204 290" transform="rotate(-90 266 170)" />
        <g transform="translate(250 154) scale(1.33)" stroke="#2b6b52" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M7 20h10" /><path d="M10 20c5.5-2.5.8-6.4 3-10" /><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" /><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </g>
        <rect x="204" y="244" width="124" height="38" rx="12" fill="#fff" /><circle cx="224" cy="263" r="8" fill="#a9c8e0" /><rect x="240" y="256" width="60" height="6" rx="3" fill="#dde9f3" /><rect x="240" y="267" width="40" height="6" rx="3" fill="#e3e7df" />
        <rect x="204" y="292" width="124" height="38" rx="12" fill="#fff" /><circle cx="224" cy="311" r="8" fill="#bfe0cb" /><rect x="240" y="304" width="52" height="6" rx="3" fill="#dceee2" /><rect x="240" y="315" width="68" height="6" rx="3" fill="#e3e7df" />
        <rect x="204" y="340" width="124" height="34" rx="17" fill="#2b6b52" /><rect x="240" y="354" width="52" height="6" rx="3" fill="#bfe0cb" />
        {[
          { x: 28, y: 236, bg: "#dde9f3", t: "Rest", s: "Sleep rhythm" },
          { x: 338, y: 148, bg: "#dceee2", t: "Focus", s: "Study balance" },
          { x: 330, y: 322, bg: "#fbf4e6", t: "Movement", s: "Daily activity" },
        ].map((c) => (
          <g key={c.t}>
            <rect x={c.x} y={c.y} width="156" height="62" rx="16" fill="#fff" stroke="#e3e7df" />
            <rect x={c.x + 14} y={c.y + 14} width="34" height="34" rx="10" fill={c.bg} />
            <text x={c.x + 60} y={c.y + 28} fontSize="14" fontWeight="600" fill="#1b2a26">{c.t}</text>
            <text x={c.x + 60} y={c.y + 46} fontSize="12" fill="#62736d">{c.s}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
