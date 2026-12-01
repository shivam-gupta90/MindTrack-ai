const steps = [
  { n: "01", t: "Tell us about you", d: "Basic details, your most-used platform and how you spend a typical day." },
  { n: "02", t: "The model reads your habits", d: "Your answers are sent to our prediction service, which returns a well-being score." },
  { n: "03", t: "Review and reflect", d: "Explore your score, a breakdown of your day, and a short list of suggestions." },
];

export default function HowItWorks() {
  return (
    <section id="how" className="mx-3 rounded-3xl bg-sage-900 py-20 text-[#e9f2ec] md:mx-5 md:rounded-[32px]">
      <div className="container-x">
        <div className="mb-12 max-w-[640px]">
          <span className="eyebrow !text-sage-200 before:!bg-sage-400">How it works</span>
          <h2 className="mb-3.5 mt-3 text-[clamp(28px,3.4vw,38px)] leading-tight">Three short steps, about three minutes</h2>
          <p className="text-[17px] text-[#b8cfc3]">Answer a few questions, let the model do the math, and read your personalised summary.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-white/10 bg-white/5 p-7">
              <div className="font-display text-[44px] leading-none text-sage-400">{s.n}</div>
              <h3 className="mb-2 mt-4 font-sans text-xl text-white">{s.t}</h3>
              <p className="text-[15px] text-[#b8cfc3]">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
