import { ArrowRight, Building2 } from "lucide-react";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function EmptyState({
  title = "No college listings available",
  text = "Try another search or send an enquiry for help with your options.",
}) {
  const { openEnquiry } = useEnquiryModal();
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Building2 size={24} strokeWidth={1.6} />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <button
        type="button"
        className="text-link"
        onClick={() => openEnquiry({ serviceType: "college" })}
      >
        Ask about colleges <ArrowRight size={15} />
      </button>
    </div>
  );
}
