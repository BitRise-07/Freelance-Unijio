import { useEffect, useState } from "react";
import {
  BedDouble,
  BookOpenCheck,
  Compass,
  HeartHandshake,
  WalletCards,
} from "lucide-react";
import guidanceHero from "../../assets/hero-guidance.jpg";
import fundingHero from "../../assets/hero-funding.jpg";
import accommodationHero from "../../assets/hero-accommodation.jpg";
import studyHero from "../../assets/hero-study.jpg";

const slides = [
  {
    image: guidanceHero,
    alt: "A student discussing study plans with an education adviser",
    title: "Get personal guidance",
    detail: "Explore courses and study options",
    icon: Compass,
  },
  {
    image: fundingHero,
    alt: "A student planning education costs at a desk",
    title: "Plan your funding",
    detail: "Understand the options available",
    icon: WalletCards,
  },
  {
    image: accommodationHero,
    alt: "A student working in a bright, comfortable room",
    title: "Plan where you’ll stay",
    detail: "Explore accommodation support",
    icon: BedDouble,
  },
  {
    image: studyHero,
    alt: "A student writing notes while studying",
    title: "Make a clear study plan",
    detail: "Explore your options at your pace",
    icon: BookOpenCheck,
  },
];

export default function HomeHeroVisual() {
  const [activeSlide, setActiveSlide] = useState(0);
  const currentSlide = slides[activeSlide];
  const SlideIcon = currentSlide.icon;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="home-hero__art">
      <div
        className="home-hero__image-frame"
        role="region"
        aria-label="Unijio student support highlights"
        aria-roledescription="carousel"
      >
        {slides.map((slide, index) => (
          <img
            key={slide.title}
            className={`home-hero__slide${index === activeSlide ? " is-active" : ""}`}
            src={slide.image}
            alt={index === activeSlide ? slide.alt : ""}
            aria-hidden={index !== activeSlide}
          />
        ))}
      </div>

      <div className="hero-note hero-note--top" aria-live="off">
        <span className="hero-note__icon">
          <SlideIcon size={17} aria-hidden="true" />
        </span>
        <span>
          {currentSlide.title}
          <small>{currentSlide.detail}</small>
        </span>
      </div>
      <div className="hero-note hero-note--bottom">
        <span className="hero-note__icon hero-note__icon--gold">
          <HeartHandshake size={18} aria-hidden="true" />
        </span>
        <span>
          Support when you need it
          <small>Guidance for your next step</small>
        </span>
      </div>

    </div>
  );
}
