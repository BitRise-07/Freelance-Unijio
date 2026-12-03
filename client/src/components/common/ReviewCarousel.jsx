import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Quote } from "lucide-react";
import { sampleReviews } from "../../data/reviews.js";

const slides = [
  sampleReviews[sampleReviews.length - 1],
  ...sampleReviews,
  sampleReviews[0],
];

export default function ReviewCarousel() {
  const [slideIndex, setSlideIndex] = useState(1);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [isPaused, setIsPaused] = useState(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isPlaying = !isPaused && !isHovered && !hasFocus;

  useEffect(() => {
    if (!transitionEnabled) {
      const frame = window.requestAnimationFrame(() =>
        setTransitionEnabled(true),
      );
      return () => window.cancelAnimationFrame(frame);
    }
  }, [transitionEnabled]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setSlideIndex((current) => current + 1);
      }
    }, 5200);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const handleTransitionEnd = () => {
    if (slideIndex === sampleReviews.length + 1) {
      setTransitionEnabled(false);
      setSlideIndex(1);
    } else if (slideIndex === 0) {
      setTransitionEnabled(false);
      setSlideIndex(sampleReviews.length);
    }
  };

  const goToReview = (index) => setSlideIndex(index + 1);

  return (
    <section className="section review-section">
      <div className="container">
        <div className="review-section__heading">
          <div>
            <p className="eyebrow">Student stories · sample content</p>
            <h2>Every next step starts somewhere.</h2>
            <p>
              A preview of how student feedback can appear here. Replace these
              sample stories and portraits with verified reviews before launch.
            </p>
          </div>
          <div className="review-controls">
            <button
              type="button"
              className="review-control"
              onClick={() =>
                setSlideIndex((current) => (current <= 1 ? 0 : current - 1))
              }
              aria-label="Show previous sample review"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              className="review-control"
              onClick={() =>
                setSlideIndex((current) =>
                  current >= sampleReviews.length
                    ? sampleReviews.length + 1
                    : current + 1,
                )
              }
              aria-label="Show next sample review"
            >
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              className="review-control review-control--play"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={
                isPaused ? "Play automatic reviews" : "Pause automatic reviews"
              }
              aria-pressed={!isPaused}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
          </div>
        </div>

        <div
          className="review-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Sample student reviews"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setHasFocus(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setHasFocus(false);
            }
          }}
        >
          <div
            className="review-carousel__track"
            style={{
              transform: "translateX(-" + slideIndex * 100 + "%)",
              transition: transitionEnabled
                ? "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)"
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
                    <span className="review-card__sample">Sample</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <div className="review-dots" aria-label="Choose a sample review">
          {sampleReviews.map((review, index) => (
            <button
              key={review.initials}
              type="button"
              className={
                (slideIndex - 1 + sampleReviews.length) % sampleReviews.length ===
                index
                  ? "review-dot is-active"
                  : "review-dot"
              }
              aria-label={"Show sample review " + (index + 1)}
              aria-current={
                (slideIndex - 1 + sampleReviews.length) % sampleReviews.length ===
                index
                  ? "true"
                  : undefined
              }
              onClick={() => goToReview(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
