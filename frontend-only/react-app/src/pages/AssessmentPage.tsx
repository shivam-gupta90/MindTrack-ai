import { useState, type FocusEvent, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, Lock, Sparkles } from "lucide-react";
import StepProgress from "../components/assessment/StepProgress";
import LoadingState from "../components/assessment/LoadingState";
import ErrorState from "../components/assessment/ErrorState";
import { SegmentedField, SelectField, SliderField, TextField } from "../components/ui/Field";
import { useResult } from "../context/ResultContext";
import { predictScore } from "../lib/api";
import { EMPTY_FORM, NUMERIC_LIMITS, STEP_FIELDS, toPayload, totalHoursError, validateField, validateStep } from "../lib/validation";
import { COUNTRIES, GENDERS, LEVELS, PLATFORMS, PURPOSES, STRESS_LEVELS, type AssessmentPayload, type FormErrors, type FormValues } from "../types";

type Key = keyof AssessmentPayload;
type Status = "form" | "loading" | "error";

export default function AssessmentPage() {
  const navigate = useNavigate();
  const { setResult } = useResult();
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("form");
  const [apiError, setApiError] = useState<unknown>(null);
  const [banner, setBanner] = useState("");

  const set = (key: Key) => (v: string) => {
    setValues((p) => ({ ...p, [key]: v }));
    // re-check live once a field has been flagged, so the message clears as soon as it's fixed
    if (errors[key]) setErrors((e) => ({ ...e, [key]: validateField(key, v) || undefined }));
  };
  const blur = (key: Key) => () => { if (values[key] !== "") setErrors((e) => ({ ...e, [key]: validateField(key, values[key]) || undefined })); };

  const next = () => {
    const errs = validateStep(step, values);
    setErrors((e) => ({ ...e, ...errs }));
    if (Object.keys(errs).length === 0) { setStep((s) => s + 1); setBanner(""); window.scrollTo({ top: 0, behavior: "smooth" }); }
  };

  const run = async () => {
    setStatus("loading");
    try {
      const payload = toPayload(values);
      const score = await predictScore(payload); // the real FastAPI response
      setResult({ payload, score, at: Date.now() });
      navigate("/results");
    } catch (e) {
      setApiError(e);
      setStatus("error");
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step < 2) return next();
    for (let s = 0; s < 3; s++) {
      const errs = validateStep(s, values);
      if (Object.keys(errs).length) { setErrors(errs); setStep(s); return; }
    }
    const msg = totalHoursError(toPayload(values));
    if (msg) return setBanner(msg);
    setBanner("");
    void run();
  };

  const num = (key: Key) => {
    const l = NUMERIC_LIMITS[key];
    return { min: l.min, max: l.sliderMax, hardMax: l.max, step: l.step, value: values[key], onChange: set(key), error: errors[key] };
  };
  const onBlurCapture = (e: FocusEvent<HTMLFormElement>) => {
    const id = (e.target as HTMLElement).id as Key;
    if (STEP_FIELDS.flat().includes(id)) blur(id)();
  };

  return (
    <div className="pt-10">
      <div className="mx-auto w-[min(760px,100%-40px)]">
        <div className="mb-7">
          <h1 className="mb-2 text-[clamp(28px,3.4vw,38px)]">Well-being assessment</h1>
          <p className="text-ink-muted">Answer honestly; there are no right or wrong answers. Nothing leaves your browser except the request to the prediction service.</p>
        </div>

        <div className="card overflow-hidden">
          {status === "loading" && <LoadingState />}
          {status === "error" && <ErrorState error={apiError} onRetry={() => void run()} onEdit={() => setStatus("form")} />}
          {status === "form" && (
            <>
              <StepProgress current={step} />
              <form noValidate onSubmit={submit} onBlurCapture={onBlurCapture}>
                <div className="px-5 pb-2 pt-8 sm:px-7">
                  <div key={step} className="animate-panel">
                    {step === 0 && (
                      <Panel title="About you" sub="A few basics so the model can compare you with similar students.">
                        <TextField id="Age" label="Age" type="number" placeholder="e.g. 21" hint="Between 13 and 60." value={values.Age} onChange={set("Age")} error={errors.Age} min={13} max={60} />
                        <SelectField id="Gender" label="Gender" value={values.Gender} options={GENDERS} onChange={set("Gender")} hint="The model was trained on these two categories." error={errors.Gender} />
                        <TextField id="Country" label="Country" list="countries" placeholder="Start typing…" hint="Where you currently study." value={values.Country} onChange={set("Country")} error={errors.Country} />
                        <datalist id="countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
                        <SelectField id="Academic_Level" label="Academic level" value={values.Academic_Level} options={LEVELS} onChange={set("Academic_Level")} hint="Your current stage of study." error={errors.Academic_Level} />
                      </Panel>
                    )}
                    {step === 1 && (
                      <Panel title="Social media habits" sub="Think about a typical day over the last few weeks.">
                        <SelectField id="Most_Used_Platform" label="Most used platform" value={values.Most_Used_Platform} options={PLATFORMS} onChange={set("Most_Used_Platform")} hint="The app you open most often." error={errors.Most_Used_Platform} />
                        <SelectField id="Purpose_Of_Use" label="Main purpose of use" value={values.Purpose_Of_Use} options={PURPOSES} onChange={set("Purpose_Of_Use")} hint="Why you mostly use it." error={errors.Purpose_Of_Use} />
                        <SliderField id="Avg_Daily_Usage_Hours" label="Average daily usage" unit="hrs" hint="Total hours per day across all social media apps. Your phone's screen-time report is a good guide." {...num("Avg_Daily_Usage_Hours")} />
                        <SliderField id="Daily_Unlocks" label="Daily phone unlocks" unit="×" hint="How many times you pick up and unlock your phone in a day." {...num("Daily_Unlocks")} />
                      </Panel>
                    )}
                    {step === 2 && (
                      <Panel title="Lifestyle" sub="Sleep, study, movement and how stressed you've been feeling.">
                        <SliderField id="Study_Hours" label="Study hours per day" unit="hrs" hint="Classes, homework and self-study on a typical day." {...num("Study_Hours")} />
                        <SliderField id="Physical_Activity_Hours" label="Physical activity per day" unit="hrs" hint="Exercise, sports, walking, anything that gets you moving." {...num("Physical_Activity_Hours")} />
                        <SliderField id="Sleep_Hours_Per_Night" label="Sleep per night" unit="hrs" hint="Average hours of actual sleep, not time in bed." {...num("Sleep_Hours_Per_Night")} />
                        <SegmentedField label="Current stress level" value={values.Stress_Level} options={STRESS_LEVELS} onChange={set("Stress_Level")} hint="Choose what best describes the past few weeks." error={errors.Stress_Level} />
                      </Panel>
                    )}
                  </div>
                </div>

                {banner && (
                  <div role="alert" className="mx-5 mb-2 flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-700 sm:mx-7"><AlertCircle size={18} className="mt-0.5 flex-none" />{banner}</div>
                )}

                <div className="flex items-center justify-between gap-3 px-5 pb-7 pt-5 sm:px-7">
                  <button type="button" className={`btn btn-ghost ${step === 0 ? "invisible" : ""}`} onClick={() => { setStep((s) => s - 1); setBanner(""); }}><ArrowLeft size={16} /> Back</button>
                  {step < 2 ? (
                    <button type="button" className="btn btn-primary group" onClick={next}>Next <ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></button>
                  ) : (
                    <button type="submit" className="btn btn-primary">Submit assessment <Sparkles size={16} /></button>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
        <p className="mt-[18px] flex items-center justify-center gap-2 text-center text-[13.5px] text-ink-muted"><Lock size={16} className="flex-none" /> Your answers are used only to compute your score and aren't stored by this site.</p>
      </div>
    </div>
  );
}

function Panel({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <>
      <h2 className="mb-1.5 text-2xl">{title}</h2>
      <p className="mb-7 text-ink-muted">{sub}</p>
      <div className="grid gap-x-[22px] gap-y-4 sm:grid-cols-2">{children}</div>
    </>
  );
}
