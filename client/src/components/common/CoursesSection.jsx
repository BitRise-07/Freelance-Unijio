import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, Sparkles, X } from "lucide-react";
import campusHero from "../../assets/campus-hero.svg";
import { courseCategories } from "../../data/courses.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

export default function CoursesSection() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All courses");
  const { openEnquiry } = useEnquiryModal();
  const categories = [
    "All courses",
    ...courseCategories.map((category) => category.title),
  ];
  const visibleCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return courseCategories.filter((category) => {
      const categoryMatches =
        activeCategory === "All courses" ||
        category.title === activeCategory;
      const queryMatches =
        !normalizedQuery ||
        category.title.toLowerCase().includes(normalizedQuery) ||
        category.courses.some((course) =>
          course.toLowerCase().includes(normalizedQuery),
        );
      return categoryMatches && queryMatches;
    });
  }, [activeCategory, query]);

  const useFallbackImage = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = campusHero;
  };

  return (
    <section className="section courses-section" id="courses">
      <div className="container">
        <div className="courses-banner">
          <div className="courses-banner__copy">
            <p className="eyebrow">
              <Sparkles size={14} /> Find a path that fits
            </p>
            <h2>
              Explore courses.
              <span>Picture what’s next.</span>
            </h2>
            <p>
              Browse popular study areas and send an enquiry about a course.
              A counsellor can help you explore colleges and next steps.
            </p>
          </div>
          <div className="courses-banner__art">
            <img
              src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=85"
              alt="University campus building in daylight"
              onError={useFallbackImage}
            />
            <span className="courses-banner__note">
              Dream <i /> Learn <i /> Grow
            </span>
          </div>
        </div>

        <div className="courses-controls">
          <label className="courses-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search courses</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a course or field"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear course search"
              >
                <X size={16} />
              </button>
            )}
          </label>
          <div className="course-filters" aria-label="Filter course fields">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  activeCategory === category
                    ? "course-filter is-active"
                    : "course-filter"
                }
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {visibleCategories.length ? (
          <div className="course-grid" aria-live="polite">
            {visibleCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <article
                  className="course-card"
                  key={category.title}
                  style={{ "--course-order": index }}
                >
                  <div className="course-card__image">
                    <img
                      src={category.image}
                      alt={category.alt}
                      loading="lazy"
                      onError={useFallbackImage}
                    />
                    <span className="course-card__image-shade" />
                    <span className="course-card__icon">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="course-card__image-label">
                      {category.title}
                    </span>
                  </div>
                  <div className="course-card__body">
                    <h3>{category.title}</h3>
                    <p>Explore course options</p>
                    <div className="course-card__options">
                      {category.courses.map((course) => (
                        <button
                          type="button"
                          key={course}
                          onClick={() =>
                            openEnquiry({
                              serviceType: "college",
                              courseName: course,
                            })
                          }
                        >
                          {course} <ArrowUpRight size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="course-empty">
            <p>No course areas match “{query}”.</p>
            <button
              className="text-link"
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("All courses");
              }}
            >
              Show all courses <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
