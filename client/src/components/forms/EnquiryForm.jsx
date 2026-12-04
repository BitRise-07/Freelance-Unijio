import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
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
  const idempotencyKey = useMemo(
    () =>
      globalThis.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    [],
  );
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
  const reviewFields = [
    ...config.steps.flat(),
    ...contactStepFields,
  ];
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

  const next = async () => {
    const valid = await trigger(fields.map((field) => field.name));
    if (valid) setStep((current) => current + 1);
  };

  const submit = async (data) => {
    setBusy(true);
    setFailure("");
    try {
      const result = await createEnquiry(data, idempotencyKey);
      setEnquiryId(result.enquiryId);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const labelFor = (key) =>
    reviewFields.find((field) => field.name === key)?.label ||
    key.replace(/([A-Z])/g, " $1");
  const displayValue = (key, value) => {
    if (key === "collegePreference") {
      return {
        government: "Government",
        private: "Private",
        either: "No preference",
      }[value] || value;
    }
    if (key === "preferredContactMethod") {
      return {
        phone: "Phone",
        whatsapp: "WhatsApp",
        email: "Email",
      }[value] || value;
    }
    return String(value);
  };

  if (enquiryId) {
    return (
      <div
        className="card mx-auto max-w-xl p-8 text-center"
        role="status"
        aria-live="polite"
      >
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <Check size={28} />
        </span>
        <h3 className="mt-5 text-2xl font-extrabold">Enquiry submitted</h3>
        <p className="mt-2 text-sm text-slate-500">
          We’ve received your request. Keep this reference if you contact the
          team about your enquiry.
        </p>
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-400">
          Enquiry reference
        </p>
        <p className="font-mono text-xl font-bold text-blue-700">{enquiryId}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="card overflow-hidden">
      <div className="border-b border-slate-100 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="eyebrow">Enquiry details</span>
            <h3 className="mt-1 text-xl font-extrabold">
              Complete the form
            </h3>
          </div>
          <span className="pill">
            Step {step} of {reviewStep}
          </span>
        </div>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${(step / reviewStep) * 100}%` }}
          />
        </div>
        <div
          className="mt-2 flex justify-between gap-2 text-[10px] text-slate-400"
          aria-label="Form steps"
        >
          {stages.map((stage) => (
            <span key={stage}>{stage}</span>
          ))}
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {step < reviewStep ? (
          <div className="grid gap-4 sm:grid-cols-2">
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
                  <small className="mt-2 block pl-7 text-xs text-blue-700">
                    WhatsApp follows your contact number.
                  </small>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div>
            <h4 className="font-bold">Review your details</h4>
            <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100">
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
                    className="flex flex-col justify-between gap-1 px-4 py-3 text-sm sm:flex-row"
                  >
                    <span className="text-slate-500">{labelFor(key)}</span>
                    <b className="text-right">{displayValue(key, value)}</b>
                  </div>
                ))}
            </div>
            <p className="mt-4 flex gap-2 text-xs leading-5 text-slate-500">
              <ShieldCheck size={16} className="shrink-0 text-blue-700" />
              Your information is visible only to authorized staff.
            </p>
          </div>
        )}

        {failure && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          >
            {failure}
          </p>
        )}

        <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((current) => current - 1)}
              className="btn btn-light"
            >
              <ChevronLeft size={17} /> Previous
            </button>
          ) : (
            <span />
          )}
          {step < reviewStep ? (
            <button
              type="button"
              onClick={() => void next()}
              className="btn btn-primary"
            >
              Continue <ChevronRight size={17} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary disabled:opacity-60"
            >
              {busy ? (
                <LoaderCircle className="animate-spin" size={17} />
              ) : (
                <Sparkles size={16} />
              )}
              {busy ? "Sending…" : "Submit enquiry"}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
