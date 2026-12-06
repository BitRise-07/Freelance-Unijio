import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Headphones, LoaderCircle } from "lucide-react";
import { enquirySchema } from "../../schemas/enquiry.js";
import { errorMessage } from "../../lib/api.js";
import {
  enquiryFields,
  serviceEnquiryFields,
} from "../../data/enquiryForms.js";
import { createEnquiry } from "../../services/enquiryService.js";
import FormField from "./FormField.jsx";

export default function EnquiryForm({
  serviceType,
  initialValues = {},
  variant = "default",
}) {
  const fields = serviceEnquiryFields[serviceType] || enquiryFields;
  const submissionRequest = useRef(null);
  const [busy, setBusy] = useState(false);
  const [enquiryId, setEnquiryId] = useState("");
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    mode: "onBlur",
    defaultValues: {
      serviceType,
      fullName: "",
      contactNumber: "",
      email: "",
      preferredCourse: initialValues.preferredCourse || "",
      preferredCity: initialValues.preferredCity || "",
      monthlyBudget: "",
      rentBudget: "",
    },
  });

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
            Date.now() + "-" + Math.random().toString(16).slice(2),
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
          ? "Connection lost before we could confirm your enquiry. Please submit again."
          : errorMessage(error),
      );
    } finally {
      setBusy(false);
    }
  };

  if (enquiryId) {
    return (
      <div className={"enquiry-form__success enquiry-form__success--" + variant} role="status" aria-live="polite">
        <span className="enquiry-form__success-icon">
          <Check size={25} />
        </span>
        <h3>Enquiry sent</h3>
        <p>Keep this reference for any follow-up.</p>
        <strong>{enquiryId}</strong>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className={"enquiry-form enquiry-form--" + variant}
      noValidate
    >
      {variant === "hero" && (
        <div className="enquiry-form__hero-heading">
          <span className="enquiry-form__hero-icon">
            <Headphones size={27} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <h2>Get Free Counselling</h2>
          <span className="enquiry-form__required-note">All fields required</span>
        </div>
      )}

      <div className="enquiry-form__fields">
        {fields.map((field) => (
          <FormField
            key={field.name}
            field={field}
            register={register}
            error={errors[field.name]}
            variant={variant}
          />
        ))}
      </div>

      {failure && (
        <p role="alert" className="enquiry-form__failure">
          {failure}
        </p>
      )}

      <button type="submit" disabled={busy} className="enquiry-form__submit">
        {busy ? <LoaderCircle className="animate-spin" size={18} /> : null}
        {busy ? "Sending…" : variant === "hero" ? "Submit" : "Submit enquiry"}
        {!busy && <ArrowRight size={18} />}
      </button>
    </form>
  );
}
