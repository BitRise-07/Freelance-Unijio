import { ArrowUpRight } from "lucide-react";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function ServiceCard({ service, index }) {
  const Icon = service.icon;
  const { openEnquiry } = useEnquiryModal();
  return (
    <button
      type="button"
      className="service-card group"
      onClick={() => openEnquiry({ serviceType: service.id })}
    >
      <div className="service-card__top">
        <span className="service-card__number">0{index + 1}</span>
        <span className="service-card__icon">
          <Icon size={23} strokeWidth={1.7} />
        </span>
      </div>
      <h3>{service.title}</h3>
      <p>{service.text}</p>
      <span className="service-card__link">
        Enquire about this service <ArrowUpRight size={15} />
      </span>
    </button>
  );
}
