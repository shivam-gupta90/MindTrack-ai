import type { AssessmentPayload, FormErrors, FormValues } from "../types";

type Key = keyof AssessmentPayload;

export const NUMERIC_LIMITS: Record<string, { min: number; max: number; step: number; sliderMax: number }> = {
  Avg_Daily_Usage_Hours: { min: 0, max: 24, step: 0.5, sliderMax: 16 },
  Daily_Unlocks: { min: 0, max: 500, step: 1, sliderMax: 200 },
  Study_Hours: { min: 0, max: 16, step: 0.5, sliderMax: 16 },
  Physical_Activity_Hours: { min: 0, max: 6, step: 0.5, sliderMax: 6 },
  Sleep_Hours_Per_Night: { min: 2, max: 12, step: 0.5, sliderMax: 12 },
};

export const STEP_FIELDS: Key[][] = [
  ["Age", "Gender", "Country", "Academic_Level"],
  ["Most_Used_Platform", "Purpose_Of_Use", "Avg_Daily_Usage_Hours", "Daily_Unlocks"],
  ["Study_Hours", "Physical_Activity_Hours", "Sleep_Hours_Per_Night", "Stress_Level"],
];

export function validateField(key: Key, v: string): string {
  switch (key) {
    case "Age":
      if (v === "") return "Please enter your age.";
      if (!Number.isInteger(Number(v))) return "Age must be a whole number.";
      return Number(v) < 13 || Number(v) > 60 ? "Age must be between 13 and 60." : "";
    case "Gender": return v ? "" : "Please choose an option.";
    case "Academic_Level": return v ? "" : "Please choose your academic level.";
    case "Most_Used_Platform": return v ? "" : "Please choose a platform.";
    case "Purpose_Of_Use": return v ? "" : "Please choose a purpose.";
    case "Stress_Level": return v ? "" : "Please pick the option closest to how you feel.";
    case "Country": {
      const t = v.trim();
      if (!t) return "Please enter your country.";
      return t.length < 2 || !/^[\p{L}\s.'()-]+$/u.test(t) ? "Enter a valid country name." : "";
    }
    default: {
      const lim = NUMERIC_LIMITS[key];
      if (v === "") return "Please enter a value.";
      if (Number.isNaN(Number(v))) return "Enter a number.";
      return Number(v) < lim.min || Number(v) > lim.max ? `Must be between ${lim.min} and ${lim.max}.` : "";
    }
  }
}

export function validateStep(stepIndex: number, values: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const key of STEP_FIELDS[stepIndex]) {
    const msg = validateField(key, values[key]);
    if (msg) errors[key] = msg;
  }
  return errors;
}

export function toPayload(v: FormValues): AssessmentPayload {
  return {
    Age: Number(v.Age),
    Gender: v.Gender,
    Country: v.Country.trim(),
    Academic_Level: v.Academic_Level,
    Most_Used_Platform: v.Most_Used_Platform,
    Purpose_Of_Use: v.Purpose_Of_Use,
    Avg_Daily_Usage_Hours: Number(v.Avg_Daily_Usage_Hours),
    Daily_Unlocks: Number(v.Daily_Unlocks),
    Study_Hours: Number(v.Study_Hours),
    Physical_Activity_Hours: Number(v.Physical_Activity_Hours),
    Sleep_Hours_Per_Night: Number(v.Sleep_Hours_Per_Night),
    Stress_Level: v.Stress_Level,
  };
}

export const EMPTY_FORM: FormValues = {
  Age: "", Gender: "", Country: "", Academic_Level: "",
  Most_Used_Platform: "", Purpose_Of_Use: "", Avg_Daily_Usage_Hours: "", Daily_Unlocks: "",
  Study_Hours: "", Physical_Activity_Hours: "", Sleep_Hours_Per_Night: "", Stress_Level: "",
};

/** Cross-field check: the day only has 24 hours. */
export function totalHoursError(p: AssessmentPayload): string {
  const total = p.Sleep_Hours_Per_Night + p.Study_Hours + p.Avg_Daily_Usage_Hours + p.Physical_Activity_Hours;
  return total > 24 ? "Sleep, study, activity and social-media hours add up to more than 24 hours a day. Please double-check your numbers." : "";
}
