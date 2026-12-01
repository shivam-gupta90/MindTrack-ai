import { AlertCircle, RefreshCw, WifiOff } from "lucide-react";
import { ApiError } from "../../lib/api";
import { config } from "../../lib/config";

const titles = {
  network: "Couldn't reach the prediction service",
  timeout: "The service is taking too long",
  validation: "Some answers need another look",
  server: "The prediction service ran into a problem",
  response: "Unexpected response from the service",
} as const;

export default function ErrorState({ error, onRetry, onEdit }: { error: unknown; onRetry: () => void; onEdit: () => void }) {
  const kind = error instanceof ApiError ? error.kind : "network";
  const message = error instanceof Error ? error.message : "Something went wrong.";
  const connection = kind === "network" || kind === "timeout";
  return (
    <div role="alert" className="grid justify-items-center gap-3 px-7 py-14 text-center">
      <div className="mb-1.5 grid h-16 w-16 place-items-center rounded-[20px] bg-rose-50 text-rose-500">{connection ? <WifiOff size={24} /> : <AlertCircle size={24} />}</div>
      <h2 className="text-2xl">{titles[kind]}</h2>
      <p className="max-w-[440px] text-ink-muted">{message}</p>
      {connection && (
        <ol className="max-w-[460px] list-decimal rounded-xl border border-line bg-[#fbfbf7] py-3.5 pl-9 pr-[18px] text-left text-sm text-ink-2">
          <li>Start the backend: <code className="rounded-lg border border-line bg-canvas px-2 py-0.5 text-[13px]">uvicorn main:app --reload</code></li>
          <li className="mt-1.5">Check it's running at <code className="rounded-lg border border-line bg-canvas px-2 py-0.5 text-[13px]">{config.apiUrl + config.predictPath}</code></li>
          <li className="mt-1.5">Make sure CORS is enabled in your FastAPI app.</li>
        </ol>
      )}
      <div className="mt-2.5 flex flex-wrap justify-center gap-2.5">
        <button className="btn btn-primary" onClick={onRetry}><RefreshCw size={16} /> Try again</button>
        <button className="btn btn-secondary" onClick={onEdit}>Edit my answers</button>
      </div>
    </div>
  );
}
