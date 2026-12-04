import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getCollege } from "../../services/collegeService.js";
import PageHero from "../../components/common/PageHero.jsx";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function CollegeDetailPage() {
  const { slug = "" } = useParams();
  const { openEnquiry } = useEnquiryModal();
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getCollege(slug)
      .then((item) => {
        if (active) setCollege(item);
      })
      .catch(() => {
        if (active) setCollege(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading)
    return (
      <div className="container listing-loading" role="status">
        Loading institution details…
      </div>
    );
  if (!college)
    return (
      <>
        <PageHero
          eyebrow="Universities & colleges"
          title="Institution details aren’t available."
          text="The listing may have been unpublished or the link may be out of date."
        />
        <div className="container section--listing">
          <Link to="/colleges" className="button button--outline">
            <ArrowLeft size={15} /> Back to colleges
          </Link>
        </div>
      </>
    );

  return (
    <>
      <PageHero
          eyebrow="College"
        title={college.name}
        text={
          college.description ||
            "Review the published details and send an enquiry about your course preferences."
        }
      />
      <section className="section section--listing">
        <div className="container detail-layout">
          <article className="institution-details">
            <p className="eyebrow">Institution information</p>
            {(college.city || college.state || college.location) && (
              <p className="institution-location">
                <MapPin size={16} />
                {[college.city, college.state].filter(Boolean).join(", ") ||
                  college.location}
              </p>
            )}
            {college.institutionType && (
              <div className="institution-detail-row">
                <span>Institution type</span>
                <strong>{college.institutionType}</strong>
              </div>
            )}
            {college.courses?.length > 0 && (
              <div className="institution-detail-row institution-detail-row--courses">
                <span>Courses</span>
                <div className="course-tags">
                  {college.courses.map((course) => (
                    <span key={course}>{course}</span>
                  ))}
                </div>
              </div>
            )}
            {college.website && (
              <a
                className="institution-website"
                href={college.website}
                target="_blank"
                rel="noreferrer"
              >
                Visit official website <ArrowUpRight size={15} />
              </a>
            )}
          </article>
          <aside className="detail-cta">
            <span className="eyebrow">College enquiry</span>
            <h2>Ask about this college.</h2>
            <p>Share your course and college preferences with the team.</p>
            <button
              type="button"
              className="button button--primary"
              onClick={() =>
                openEnquiry({
                  serviceType: "college",
                  collegeName: college.name,
                })
              }
            >
              Enquire about this college <ArrowUpRight size={15} />
            </button>
            <Link to="/colleges" className="text-link">
              <ArrowLeft size={14} /> Back to all colleges
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
