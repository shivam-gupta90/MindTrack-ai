/** Exactly the JSON shape the FastAPI /predict endpoint expects. */
export interface AssessmentPayload {
  Age: number;
  Gender: string;
  Country: string;
  Academic_Level: string;
  Most_Used_Platform: string;
  Purpose_Of_Use: string;
  Avg_Daily_Usage_Hours: number;
  Daily_Unlocks: number;
  Study_Hours: number;
  Physical_Activity_Hours: number;
  Sleep_Hours_Per_Night: number;
  Stress_Level: string;
}

/** Form state: everything is a string until submit so empty fields can be validated. */
export type FormValues = { [K in keyof AssessmentPayload]: string };
export type FormErrors = Partial<Record<keyof AssessmentPayload, string>>;

export interface PredictionResult {
  payload: AssessmentPayload;
  score: number;
  at: number;
}

export const GENDERS = ["Male", "Female"] as const;
export const LEVELS = ["High School", "Undergraduate", "Graduate"] as const;
export const PLATFORMS = ["Instagram", "TikTok", "YouTube", "WhatsApp", "Facebook", "Snapchat", "Twitter", "LinkedIn", "WeChat", "LINE", "KakaoTalk", "VKontakte"] as const;
export const PURPOSES = ["Entertainment", "Education", "Networking", "News"] as const;
export const STRESS_LEVELS = [
  { value: "Low", hint: "Mostly calm" },
  { value: "Medium", hint: "Manageable" },
  { value: "High", hint: "Often tense" },
  { value: "Very High", hint: "Overwhelmed" },
] as const;

export const COUNTRIES = ["Afghanistan","Albania","Algeria","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahrain","Bangladesh","Belarus","Belgium","Bhutan","Bolivia","Bosnia","Brazil","Bulgaria","Canada","Chile","China","Colombia","Costa Rica","Croatia","Cyprus","Czech Republic","Denmark","Ecuador","Egypt","Estonia","Ethiopia","Finland","France","Georgia","Germany","Ghana","Greece","Hong Kong","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kuwait","Kyrgyzstan","Latvia","Lebanon","Lithuania","Luxembourg","Malaysia","Maldives","Malta","Mexico","Moldova","Monaco","Montenegro","Morocco","Nepal","Netherlands","New Zealand","Nigeria","Norway","Oman","Pakistan","Panama","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Saudi Arabia","Serbia","Singapore","Slovakia","Slovenia","South Africa","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Syria","Taiwan","Thailand","Trinidad","Turkey","UAE","UK","Ukraine","USA","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen"];
