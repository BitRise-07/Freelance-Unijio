import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function CollegeCard({ college }) {
  return (
    <article className="college-card">
      <div className="college-card__mark" aria-hidden="true">
        <span>{(college.name || "U").slice(0, 1)}</span>
      </div>
      <div className="college-card__body">
        <span className="eyebrow">
          {college.institutionType || "Institution"}
        </span>
        <h3>
          <Link to={`/colleges/${college.slug}`}>{college.name}</Link>
        </h3>
        {(college.city || college.state || college.location) && (
          <p className="college-card__location">
            <MapPin size={14} />
            {[college.city, college.state].filter(Boolean).join(", ") ||
              college.location}
          </p>
        )}
        <p className="college-card__description">
          {college.description ||
            "Explore courses and speak with a counsellor about your study plans."}
        </p>
        <Link to={`/colleges/${college.slug}`} className="college-card__link">
          View details <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
