import { useState } from "react";
import { ArrowRight, Building2, GraduationCap, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function CollegeCard({ college }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = college.images?.[0];
  const location =
    [college.city, college.state].filter(Boolean).join(", ") ||
    college.location;
  const institutionType = (college.institutionType || "Institution")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  const courses = college.courses || [];
  const detailUrl = `/colleges/${college.slug}`;

  return (
    <article className="college-profile-card">
      <Link
        to={detailUrl}
        className="college-profile-card__cover"
        aria-label={`View ${college.name} details`}
      >
        {image && !imageFailed ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="college-profile-card__placeholder" aria-hidden="true">
            <span className="college-profile-card__placeholder-icon">
              <Building2 size={31} strokeWidth={1.5} />
            </span>
            <span className="college-profile-card__placeholder-label">
              Institution profile
            </span>
            <GraduationCap className="college-profile-card__cap" size={74} />
          </div>
        )}
        <span className="college-profile-card__type">{institutionType}</span>
      </Link>

      <div className="college-profile-card__body">
        <div className="college-profile-card__heading">
          <p className="college-profile-card__eyebrow">College profile</p>
          <h3>
            <Link to={detailUrl}>{college.name}</Link>
          </h3>
        </div>

        {location && (
          <p className="college-profile-card__location">
            <MapPin size={15} aria-hidden="true" />
            <span>{location}</span>
          </p>
        )}

        {college.description && (
          <p className="college-profile-card__description">
            {college.description}
          </p>
        )}

        {courses.length > 0 && (
          <div className="college-profile-card__courses" aria-label="Courses">
            {courses.slice(0, 3).map((course) => (
              <span key={course}>{course}</span>
            ))}
            {courses.length > 3 && (
              <span className="college-profile-card__course-count">
                +{courses.length - 3}
              </span>
            )}
          </div>
        )}

        <Link to={detailUrl} className="college-profile-card__link">
          View institution <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
