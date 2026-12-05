import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { enquirySchema } from "../../schemas/enquiry.js";
import { errorMessage } from "../../lib/api.js";
import { contactFields, formConfig } from "../../data/enquiryForms.js";
import { collegeEnquiryConfig } from "../../features/college/index.js";
import { loanEnquiryConfig } from "../../features/loans/index.js";
import { hostelEnquiryConfig } from "../../features/hostel/index.js";
import { roomEnquiryConfig } from "../../features/rooms/index.js";
import { createEnquiry } from "../../services/enquiryService.js";
import FormField from "./FormField.jsx";

/*
  MOBILE-FIRST NOTES
  - Unprefixed classes are for phones; sm: (640px) and up adds two-column
    fields and side-by-side review rows.
  - On phones the Back / Continue buttons stick to the bottom of the form
    so they are always within thumb reach.
  - Same color theme as the About page: blue-600 accent, slate text/borders.
*/
const t = {
  accentBg: "bg-blue-600",
  accentBgHover: "hover:bg-blue-700",
  accentText: "text-blue-600",
  accentTextDark: "text-blue-800",
  accentBorder: "border-blue-600",
  accentTint: "bg-blue-50",
  accentRing: "focus-visible:outline-blue-600",
  ink: "text-slate-900",
  body: "text-slate-600",
  line: "border-slate-200",
  surface: "bg-slate-50",
  white: "bg-white",
};

const focus = `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${t.accentRing}`;
const btn = `inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold ${focus} disabled:cursor-not-allowed disabled:opacity-50`;
const btnPrimary = `${btn} ${t.accentBg} ${t.accentBgHover} text-white`;
const btnGhost = `${btn} border ${t.line} ${t.white} ${t.ink} hover:border-blue-600`;

const serviceForms = {
  college: collegeEnquiryConfig,
  education_loan: loanEnquiryConfig,
  hostel_pg: hostelEnquiryConfig,
  room_rental: roomEnquiryConfig,
  general: formConfig.general,
};

export default function EnquiryForm({ serviceType, initialValues = {} }) {
  const config = serviceForms[serviceType] || formConfig.general;
  const stages =
    serviceType === "general"
      ? ["Message", "Contact", "Review"]
      : ["Preferences", "More details", "Contact", "Review"];
  const reviewStep = stages.length;
  const submissionRequest = useRef(null);
  const formRef = useRef(null);
  const firstRender = useRef(true);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [enquiryId, setEnquiryId] = useState("");
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    mode: "onBlur",
    defaultValues: {
      serviceType,
      preferredCourse: initialValues.preferredCourse || "",
      preferredCollege: initialValues.preferredCollege || "",
      preferredState: initialValues.preferredState || "",
      preferredCity: initialValues.preferredCity || "",
      sameWhatsapp: false,
      whatsappNumber: "",
      preferredContactMethod: "phone",
      wifi: false,
      ac: false,
      laundry: false,
      attachedBathroom: false,
      parking: false,
    },
  });

  const sameWhatsapp = watch("sameWhatsapp");
  const contactNumber = watch("contactNumber");
  const values = watch();
  const contactStepFields =
    serviceType === "general"
      ? contactFields.filter((field) => field.name !== "message")
      : contactFields;
  const reviewFields = [...config.steps.flat(), ...contactStepFields];
  const fields =
    step <= config.steps.length
      ? config.steps[step - 1]
      : step === reviewStep - 1
        ? contactStepFields
        : [];

  useEffect(() => {
    if (sameWhatsapp) {
      setValue("whatsappNumber", contactNumber || "", { shouldValidate: true });
    }
  }, [sameWhatsapp, contactNumber, setValue]);

  // On phones, bring the top of the form back into view when the step changes.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step]);

  const next = async () => {
    const valid = await trigger(fields.map((field) => field.name));
    if (valid) setStep((current) => current + 1);
  };

  const submit = async (data) => {
    setBusy(true);
    setFailure("");
    try {
      const payload = JSON.stringify(data);
      if (submissionRequest.current?.payload !== payload) {
        submissionRequest.current = {
          payload,
          idempotencyKey:
            globalThis.crypto?.randomUUID?.() ||
            `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        };
      }
      const result = await createEnquiry(
        data,
        submissionRequest.current.idempotencyKey,
      );
      setEnquiryId(result.enquiryId);
    } catch (error) {
      setFailure(
        !error.response
          ? "Connection lost before we could confirm your enquiry. Please submit again. Duplicates are detected safely."
          : errorMessage(error),
      );
    } finally {
      setBusy(false);
    }
  };

  const labelFor = (key) =>
    reviewFields.find((field) => field.name === key)?.label ||
    key.replace(/([A-Z])/g, " $1");
  const displayValue = (key, value) => {
    if (key === "collegePreference") {
      return (
        {
          government: "Government",
          private: "Private",
          either: "No preference",
        }[value] || value
      );
    }
    if (key === "preferredContactMethod") {
      return (
        {
          phone: "Phone",
          whatsapp: "WhatsApp",
          email: "Email",
        }[value] || value
      );
    }
    return String(value);
  };

  /* Success */
  if (enquiryId) {
    return (
      <div
        className={`mx-auto w-full max-w-xl rounded-xl border px-5 py-8 text-center sm:p-8 ${t.line} ${t.white}`}
        role="status"
        aria-live="polite"
      >
        <span className={`mx-auto grid size-14 place-items-center rounded-full ${t.accentTint} ${t.accentText}`}>
          <Check size={28} />
        </span>
        <h3 className={`mt-4 text-xl font-bold sm:text-2xl ${t.ink}`}>Enquiry sent</h3>
        <p className={`mt-1 text-sm ${t.body}`}>Keep this reference for any follow-up.</p>
        <p className={`mt-5 break-all rounded-lg px-4 py-3 font-mono text-lg font-bold sm:text-xl ${t.surface} ${t.accentTextDark}`}>
          {enquiryId}
        </p>
      </div>
    );
  }

  const progress = (step / reviewStep) * 100;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit(submit)}
      className={`mx-auto w-full max-w-2xl scroll-mt-4 overflow-hidden rounded-xl border ${t.line} ${t.white} ${t.body}`}
      noValidate
    >
      {/* Slim progress bar only */}
      <div className="px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={reviewStep}
            aria-valuenow={step}
            aria-label={`Step ${step} of ${reviewStep}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${t.accentBg}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className={`text-xs font-semibold ${t.ink}`}>
            {step}/{reviewStep}
          </span>
        </div>
      </div>

      {/* Fields or review */}
      <div className="px-4 pb-4 pt-5 sm:px-8 sm:pb-6 sm:pt-6">
        {step < reviewStep ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {fields.map((field) => (
              <div
                key={field.name}
                className={
                  field.type === "textarea" || field.type === "checkbox"
                    ? "sm:col-span-2"
                    : ""
                }
              >
                <FormField
                  field={field}
                  register={register}
                  error={errors[field.name]}
                />
                {field.name === "sameWhatsapp" && sameWhatsapp && (
                  <small className={`mt-1.5 block pl-1 text-xs ${t.accentTextDark}`}>
                    WhatsApp uses your contact number.
                  </small>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div>
            <h4 className={`text-lg font-bold ${t.ink}`}>Review</h4>
            <dl className={`mt-3 divide-y divide-slate-100 overflow-hidden rounded-xl border ${t.line}`}>
              {Object.entries(values)
                .filter(
                  ([key, value]) =>
                    key !== "sameWhatsapp" &&
                    key !== "serviceType" &&
                    value !== "" &&
                    value !== undefined &&
                    typeof value !== "boolean",
                )
                .map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-col gap-0.5 px-4 py-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <dt className="capitalize text-slate-500">{labelFor(key)}</dt>
                    <dd className={`break-words font-semibold sm:text-right ${t.ink}`}>
                      {displayValue(key, value)}
                    </dd>
                  </div>
                ))}
            </dl>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={16} className={`shrink-0 ${t.accentText}`} />
              Only authorised staff can see this.
            </p>
          </div>
        )}

        {failure && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
          >
            {failure}
          </p>
        )}
      </div>

      {/* Actions: sticky at the bottom on phones */}
      <div
        className={`sticky bottom-0 z-10 flex items-center gap-3 border-t px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:px-8 sm:py-5 ${t.line} ${t.white}`}
      >
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((current) => current - 1)}
            className={`${btnGhost} shrink-0 px-4 sm:px-5`}
            aria-label="Previous step"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}
        {step < reviewStep ? (
          <button
            type="button"
            onClick={() => void next()}
            className={`${btnPrimary} flex-1 sm:ml-auto sm:flex-none sm:min-w-[160px]`}
          >
            Continue <ArrowRight size={17} />
          </button>
        ) : (
          <button
            type="submit"
            disabled={busy}
            className={`${btnPrimary} flex-1 sm:ml-auto sm:flex-none sm:min-w-[160px]`}
          >
            {busy && <LoaderCircle className="animate-spin" size={17} />}
            {busy ? "Sending…" : "Submit"}
          </button>
        )}
      </div>
    </form>
  );
}