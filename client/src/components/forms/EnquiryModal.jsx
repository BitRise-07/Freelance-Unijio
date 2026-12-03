import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, GraduationCap, ShieldCheck, X } from "lucide-react";
import { formConfig } from "../../data/enquiryForms.js";
import EnquiryForm from "./EnquiryForm.jsx";

export default function EnquiryModal({ request, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const config = formConfig[request.serviceType] || formConfig.general;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  const title = request.courseName
    ? "Enquire about " + request.courseName
    : config.title;

  return createPortal(
    <div
      className="enquiry-modal"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="enquiry-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enquiry-modal-title"
        aria-describedby="enquiry-modal-description"
      >
        <div className="enquiry-modal__header">
          <span className="enquiry-modal__icon" aria-hidden="true">
            <GraduationCap size={22} />
          </span>
          <div className="enquiry-modal__heading">
            <p className="eyebrow">{config.title}</p>
            <h2 id="enquiry-modal-title">{title}</h2>
            <p id="enquiry-modal-description">{config.description}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="enquiry-modal__close"
            onClick={onClose}
            aria-label="Close enquiry form"
          >
            <X size={20} />
          </button>
        </div>
        <div className="enquiry-modal__privacy">
          <ShieldCheck size={16} />
          Your details are shared only with authorized Unijio staff.
          <ArrowUpRight size={13} aria-hidden="true" />
        </div>
        <div className="enquiry-modal__body">
          <EnquiryForm
            key={request.serviceType + ":" + request.courseName}
            serviceType={request.serviceType}
            initialValues={{
              preferredCourse: request.courseName,
              preferredCollege: request.collegeName,
            }}
          />
        </div>
      </section>
    </div>,
    document.body,
  );
}
