import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function ServiceCard({ service, index }) {
  const Icon = service.icon;
  return (
    <Link
      to={service.to}
      className={"service-card service-card--" + service.id + " group"}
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
        {service.action} <ArrowUpRight size={15} />
      </span>
    </Link>
  );
}
