import { ArrowRight, Info, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function PrivacySection() {
  return (
    <section id="privacy" className="container-x py-20">
      <div className="mb-12 max-w-[640px]">
        <span className="eyebrow">Privacy &amp; disclaimer</span>
        <h2 className="mt-3 text-[clamp(28px,3.4vw,38px)] leading-tight">Your answers, handled with care</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card flex gap-[18px] p-7">
          <div className="chip-icon"><ShieldCheck size={20} /></div>
          <div>
            <h3 className="mb-2 font-sans text-[19px]">Private by default</h3>
            <p className="text-[15px] text-ink-muted">No account is needed. Your answers are sent only to the prediction service to compute a score, and this website does not store them on any server.</p>
          </div>
        </div>
        <div className="flex gap-[18px] rounded-2xl border border-[#efddb6] bg-sand-50 p-7">
          <div className="chip-icon bg-white/60 text-sand-700"><Info size={20} /></div>
          <div>
            <h3 className="mb-2 font-sans text-[19px]">Not a medical tool</h3>
            <p className="text-[15px] text-[#6f5420]">MindTrack AI is an educational project. The score is a statistical estimate and is not a diagnosis or clinical assessment. If you're struggling, please talk to a counsellor, doctor or someone you trust.</p>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-sage-100 bg-sage-50 p-8 md:p-10">
        <div>
          <h2 className="text-[28px]">Ready for a quick check-in?</h2>
          <p className="mt-1.5 text-ink-muted">Three short steps. Your habits, your pace.</p>
        </div>
        <Link to="/assessment" className="btn btn-primary btn-lg">Check My Mental Well-being <ArrowRight size={18} /></Link>
      </div>
    </section>
  );
}
