import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  const a = "text-sm text-ink-muted hover:text-sage-700";
  return (
    <footer className="mt-24 border-t border-line pb-8 pt-12">
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3.5 max-w-[340px] text-sm text-ink-muted">A student well-being project that turns everyday habits into gentle, practical insight.</p>
          </div>
          <div>
            <h4 className="mb-3.5 text-[13px] font-semibold uppercase tracking-[.08em] text-ink-2">Explore</h4>
            <ul className="grid gap-2.5">
              <li><Link className={a} to="/#features">Features</Link></li>
              <li><Link className={a} to="/#how">How it works</Link></li>
              <li><Link className={a} to="/assessment">Start assessment</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3.5 text-[13px] font-semibold uppercase tracking-[.08em] text-ink-2">Need support?</h4>
            <ul className="grid gap-2.5">
              <li><a className={a} href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">Find a helpline (worldwide)</a></li>
              <li><a className={a} href="https://www.who.int/health-topics/mental-health" target="_blank" rel="noopener noreferrer">WHO mental health resources</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-9 flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-[13px] text-ink-muted">
          <span>© {new Date().getFullYear()} MindTrack AI. Educational use only, not medical advice.</span>
          <span>Built with care for students.</span>
        </div>
      </div>
    </footer>
  );
}
