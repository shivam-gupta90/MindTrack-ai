import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight" aria-label="MindTrack AI home">
      <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-sage-700 text-white"><Sprout size={20} /></span>
      <span>MindTrack <b className="text-sage-600">AI</b></span>
    </Link>
  );
}
