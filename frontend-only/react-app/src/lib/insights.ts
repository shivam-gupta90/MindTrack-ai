import { config } from "./config";
import type { AssessmentPayload } from "../types";

export type Tone = "good" | "info" | "warn";
export type InsightIcon = "bed" | "phone" | "zap" | "book" | "activity" | "heart" | "moon";
export interface Insight { tone: Tone; icon: InsightIcon; title: string; text: string; tip: string | null }

export const fmt = (n: number, d = 1) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d });

export function scaleMax(score: number): number {
  if (config.scoreMax) return config.scoreMax;
  return score <= 10 ? 10 : 100;
}

export interface Band { key: "good" | "mid" | "low"; label: string; color: string; text: string }

export function bandFor(score: number): Band {
  let ratio = Math.min(Math.max(score / scaleMax(score), 0), 1);
  if (!config.higherIsBetter) ratio = 1 - ratio;
  if (ratio >= 0.7) return { key: "good", label: "Positive range", color: "#4e9c77", text: "The model places your habits in a comparatively positive range. That suggests your current routine has some real strengths worth protecting." };
  if (ratio >= 0.4) return { key: "mid", label: "Moderate range", color: "#5b8fb9", text: "The model places your habits in a middle range. That's common, and it usually means a few small adjustments could make a noticeable difference." };
  return { key: "low", label: "Worth some attention", color: "#c98a2b", text: "The model places your habits in a lower range. That doesn't say anything definitive about you, but it's a good moment to look at the areas below and be kind to yourself." };
}

/** Rule-based observations about the submitted habits (not model output). */
export function buildInsights(p: AssessmentPayload): Insight[] {
  const out: Insight[] = [];
  const add = (tone: Tone, icon: InsightIcon, title: string, text: string, tip: string | null = null) => out.push({ tone, icon, title, text, tip });

  const s = p.Sleep_Hours_Per_Night;
  if (s < 6) add("warn", "bed", "Sleep is on the low side", `You report ${fmt(s)} hours a night. Most young people do best with about 7–9 hours.`, "Try moving bedtime 15 minutes earlier each night until you reach 7 hours.");
  else if (s < 7) add("info", "bed", "Sleep is close to the target", `At ${fmt(s)} hours you're just under the 7–9 hour range commonly suggested.`, "Protect a consistent wake-up time, even on weekends.");
  else if (s <= 9) add("good", "bed", "Sleep looks healthy", `${fmt(s)} hours a night sits within the commonly suggested 7–9 hour range.`);
  else add("info", "bed", "You're sleeping longer than usual", `${fmt(s)} hours is above the typical range. Sometimes that reflects a need for recovery, or a disrupted routine.`, "If you often feel tired despite long sleep, consider mentioning it to a doctor.");

  const h = p.Avg_Daily_Usage_Hours;
  if (h >= 6) add("warn", "phone", "Heavy social media time", `${fmt(h)} hours a day is a large share of your waking hours (about ${fmt((h / Math.max(24 - s, 1)) * 100, 0)}%).`, "Set app timers, and try one phone-free block a day, such as meals or the first hour after waking.");
  else if (h >= 3) add("info", "phone", "Moderate social media time", `${fmt(h)} hours a day is typical, though it can add up quickly.`, "Turn off non-essential notifications so you choose when to check in.");
  else add("good", "phone", "Light social media use", `${fmt(h)} hours a day leaves plenty of room for everything else.`);

  if (p.Purpose_Of_Use === "Entertainment" && h >= 3) add("info", "zap", "Mostly passive scrolling?", "Your main purpose is entertainment. Passive scrolling tends to feel less restorative than active or social use.", "Swap one scroll session for messaging a friend or a hobby you enjoy.");
  if (p.Purpose_Of_Use === "Education" && h >= 1) add("good", "book", "Learning-focused use", "Using social media mainly for education is a purposeful use of your time.");

  const u = p.Daily_Unlocks;
  if (u >= 100) add("warn", "zap", "Frequent phone pick-ups", `${fmt(u, 0)} unlocks a day is roughly once every ${fmt((16 * 60) / u, 0)} minutes of your waking time. That can fragment focus.`, "Keep your phone out of reach while studying, or use a focus mode.");
  else if (u >= 50) add("info", "zap", "Quite a few pick-ups", `${fmt(u, 0)} unlocks a day. Many are likely habit checks rather than real needs.`, "Notice the urge before you unlock. Even a 5-second pause helps.");

  const a = p.Physical_Activity_Hours;
  if (a < 0.5) add("warn", "activity", "Very little movement", `You report ${fmt(a)} hours of activity a day. Regular movement is closely linked with mood and energy.`, "Start tiny: a 10-minute walk after class counts.");
  else if (a < 1) add("info", "activity", "Some movement, room to grow", `${fmt(a)} hours a day is a good base. Around an hour daily is often recommended for young people.`, "Add a short walk or stretch between study blocks.");
  else add("good", "activity", "Active routine", `${fmt(a)} ${a === 1 ? "hour" : "hours"} of activity a day is a real strength.`);

  const st = p.Study_Hours;
  if (st >= 9 && s < 7) add("warn", "book", "Heavy study load, short sleep", `${fmt(st)} study hours with ${fmt(s)} hours of sleep leaves little recovery time. Rest strongly supports learning.`, "Use focused 50-minute blocks with breaks, and stop screens 30 minutes before bed.");
  else if (st >= 9) add("info", "book", "Long study days", `${fmt(st)} hours a day is a heavy load.`, "Schedule real downtime so study doesn't crowd out rest.");

  if (h >= 5 && s < 7) add("warn", "moon", "Screens may be eating into sleep", "High social media use together with short sleep often points to late-night scrolling.", "Charge your phone outside the bedroom.");

  if (p.Stress_Level === "High" || p.Stress_Level === "Very High") add("warn", "heart", `${p.Stress_Level} stress`, "Sustained stress can affect sleep, focus and mood. You're not alone in this.", "Talk with someone you trust or a campus counsellor, especially if stress feels constant.");
  else if (p.Stress_Level === "Medium") add("info", "heart", "Moderate stress", "A manageable level of stress is normal, but it helps to have outlets.", "Try 5 minutes of slow breathing or a short walk when you notice tension rising.");
  else add("good", "heart", "Low stress", "Feeling mostly calm is a great foundation. Keep the routines that help.");

  return out;
}
