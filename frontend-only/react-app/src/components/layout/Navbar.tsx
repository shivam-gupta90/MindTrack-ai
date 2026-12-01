import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { to: "/#features", label: "Features" },
  { to: "/#how", label: "How it works" },
  { to: "/#privacy", label: "Privacy" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const item = "rounded-full px-3.5 py-2 text-[15px] font-medium text-ink-2 transition hover:bg-sage-900/5 max-md:py-3.5";

  return (
    <header className={`sticky top-0 z-50 h-[68px] border-b backdrop-blur-md transition-colors ${scrolled ? "border-line" : "border-transparent"} bg-canvas/85`}>
      <div className="container-x flex h-full items-center justify-between gap-4">
        <Logo />
        <button className="grid h-11 w-11 place-items-center rounded-xl border border-line-strong bg-white md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav id="primary-nav" aria-label="Primary"
          className={`items-center gap-1 md:flex ${open ? "absolute left-0 right-0 top-[68px] flex flex-col items-stretch border-b border-line bg-canvas px-5 pb-5 pt-3 shadow-card animate-fadeUp" : "hidden"}`}>
          {links.map((l) => <Link key={l.to} to={l.to} className={item}>{l.label}</Link>)}
          <NavLink to="/results" className={({ isActive }) => `${item} ${isActive ? "bg-sage-50 text-sage-700" : ""}`}>Results</NavLink>
          <Link to="/assessment" className="btn btn-primary md:ml-2 md:px-[18px] md:py-2.5 max-md:mt-2">Start assessment</Link>
        </nav>
      </div>
    </header>
  );
}
