import type { ReactNode } from "react";

export default function Section({ icon, tone = "bg-sage-50 text-sage-700", title, sub, children }: { icon: ReactNode; tone?: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="card p-[26px]">
      <div className="mb-[18px] flex items-center gap-3">
        <div className={`chip-icon ${tone}`}>{icon}</div>
        <h3 className="text-xl">{title}</h3>
      </div>
      {sub && <p className="-mt-1.5 mb-5 text-[14.5px] text-ink-muted">{sub}</p>}
      {children}
    </section>
  );
}
