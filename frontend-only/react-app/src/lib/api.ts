import axios, { AxiosError } from "axios";
import { config } from "./config";
import type { AssessmentPayload } from "../types";

export type ApiErrorKind = "network" | "timeout" | "validation" | "server" | "response";

export class ApiError extends Error {
  kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, message: string) {
    super(message);
    this.kind = kind;
  }
}

const client = axios.create({
  baseURL: config.apiUrl,
  timeout: config.timeoutMs,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

interface ValidationDetail { loc?: (string | number)[]; msg?: string }

/** Fire-and-forget ping to wake a sleeping Render free-tier backend while the user fills the form. */
export function warmupBackend(): void {
  fetch(`${config.apiUrl}/`, { method: "GET", mode: "cors" }).catch(() => {});
}

/** POST /predict. Returns the model score exactly as the backend sent it. */
export async function predictScore(payload: AssessmentPayload): Promise<number> {
  try {
    const { data } = await client.post(config.predictPath, payload);
    const raw: unknown = data?.predict_mental_health_score;
    const score = typeof raw === "string" && raw.trim() !== "" ? Number(raw) : raw;
    if (typeof score !== "number" || !Number.isFinite(score)) {
      throw new ApiError("response", "The server replied, but the response didn't contain a valid predict_mental_health_score.");
    }
    return score;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    const err = e as AxiosError<{ detail?: string | ValidationDetail[] }>;
    if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
      throw new ApiError("timeout", "The prediction service took too long to respond.");
    }
    if (err.response) {
      const { status, data } = err.response;
      if (status === 422 && Array.isArray(data?.detail)) {
        const first = data.detail[0] ?? {};
        const where = (first.loc ?? []).filter((x) => x !== "body").join(".");
        throw new ApiError("validation", `The server rejected the input${where ? ` (${where})` : ""}: ${first.msg ?? "invalid value"}.`);
      }
      const detail = typeof data?.detail === "string" ? ` ${data.detail}` : "";
      throw new ApiError("server", `The server returned an error (HTTP ${status}).${detail}`);
    }
    // No response at all: server offline or the browser blocked it (CORS)
    throw new ApiError("network", "The browser couldn't connect to the prediction service. It may be offline, or CORS may be blocking the request.");
  }
}
