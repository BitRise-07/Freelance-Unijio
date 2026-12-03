import { useEffect, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { getColleges } from "../../services/collegeService.js";
import PageHero from "../../components/common/PageHero.jsx";
import CollegeCard from "../../components/cards/CollegeCard.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function CollegesPage() {
  const { openEnquiry } = useEnquiryModal();
  const [filters, setFilters] = useState({
    q: "",
    city: "",
    course: "",
    type: "",
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    const timer = setTimeout(() => {
      getColleges({ ...filters, page, limit: 12 })
        .then((response) => {
          if (!active) return;
          setItems(response.items || []);
          setPages(response.pages || 1);
          setTotal(response.total || 0);
        })
        .catch(() => {
          if (active) {
            setItems([]);
            setError(true);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, page]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return (
    <>
      <PageHero
        eyebrow="Universities & colleges"
        title="Find a place to begin."
        text="Search institution information reviewed by the Unijio team, or ask a counsellor to help you explore."
      />
      <section className="section section--listing">
        <div className="container">
          <div className="listing-filters">
            <label className="listing-search">
              <span className="sr-only">Institution name</span>
              <Search size={17} />
              <input
                value={filters.q}
                onChange={(event) => updateFilter("q", event.target.value)}
                placeholder="Search by institution name"
              />
            </label>
            <label>
              <span className="sr-only">City</span>
              <input
                value={filters.city}
                onChange={(event) => updateFilter("city", event.target.value)}
                placeholder="City"
              />
            </label>
            <label>
              <span className="sr-only">Course</span>
              <input
                value={filters.course}
                onChange={(event) => updateFilter("course", event.target.value)}
                placeholder="Course"
              />
            </label>
            <label>
              <span className="sr-only">Institution type</span>
              <select
                value={filters.type}
                onChange={(event) => updateFilter("type", event.target.value)}
              >
                <option value="">All types</option>
                <option value="government">Government</option>
                <option value="private">Private</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>
          {loading ? (
            <div className="listing-loading" role="status">
              Updating institution listings…
            </div>
          ) : error ? (
            <EmptyState
              title="Listings are temporarily unavailable"
              text="Please try again shortly, or speak with a counsellor about your plans."
            />
          ) : items.length ? (
            <>
              <div className="listing-result-count">
                {total} verified {total === 1 ? "institution" : "institutions"}
              </div>
              <div className="college-grid">
                {items.map((college) => (
                  <CollegeCard key={college._id} college={college} />
                ))}
              </div>
              {pages > 1 && (
                <nav
                  className="pagination"
                  aria-label="Institution listing pages"
                >
                  <span>
                    Page {page} of {pages}
                  </span>
                  <div>
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((value) => value - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= pages}
                      onClick={() => setPage((value) => value + 1)}
                    >
                      Next <ArrowRight size={14} />
                    </button>
                  </div>
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              title={
                Object.values(filters).some(Boolean)
                  ? "No matching institutions"
                  : "Verified listings are being prepared"
              }
              text="You can still talk with a counsellor about courses, locations and admission plans."
            />
          )}
          <div className="listing-help">
            <span>Need help comparing options?</span>
            <button
              type="button"
              onClick={() => openEnquiry({ serviceType: "college" })}
            >
              Talk with a counsellor <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
