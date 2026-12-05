import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { sampleReviews } from "../../data/reviews.js";

const slides = [
  sampleReviews[sampleReviews.length - 1],
  ...sampleReviews,
  sampleReviews[0],
];

export default function ReviewCarousel() {
  const [slideIndex, setSlideIndex] = useState(1);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  useEffect(() => {
    if (!transitionEnabled) {
      const frame = window.requestAnimationFrame(() =>
        setTransitionEnabled(true),
      );
      return () => window.cancelAnimationFrame(frame);
    }
  }, [transitionEnabled]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setSlideIndex((current) => current + 1);
      }
    }, 5200);
    return () => window.clearInterval(interval);
  }, []);

  const handleTransitionEnd = () => {
    if (slideIndex === sampleReviews.length + 1) {
      setTransitionEnabled(false);
      setSlideIndex(1);
    } else if (slideIndex === 0) {
      setTransitionEnabled(false);
      setSlideIndex(sampleReviews.length);
    }
  };

  return (
    <section className="section review-section">
      <div className="container">
        <div className="review-section__heading">
          <div>
            <h2>Student experiences.</h2>
            <p>
              Student stories are shown for demonstration.
            </p>
          </div>
        </div>

        <div
          className="review-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Sample student reviews"
        >
          <div
            className="review-carousel__track"
            style={{
              transform: "translateX(-" + slideIndex * 100 + "%)",
              transition: transitionEnabled
                ? "transform 420ms ease"
                : "none",
            }}
            onTransitionEnd={handleTransitionEnd}
          >
            {slides.map((review, index) => {
              const realIndex =
                (index - 1 + sampleReviews.length) % sampleReviews.length;
              return (
                <article
                  className="review-card"
                  key={index}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={
                    (realIndex + 1) + " of " + sampleReviews.length
                  }
                >
                  <div className="review-card__quote-mark" aria-hidden="true">
                    <Quote size={24} />
                  </div>
                  <p className="review-card__quote">“{review.quote}”</p>
                  <div className="review-card__footer">
                    <div className="review-avatar" aria-hidden="true">
                      <span>{review.initials}</span>
                      <img
                        src={review.image}
                        alt=""
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                    <div className="review-card__student">
                      <strong>{review.name}</strong>
                      <span>
                        {review.course} <i /> {review.location}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
