import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import campusHero from "../../assets/campus-hero.svg";
import { services } from "../../data/services.js";
import { faqs } from "../../data/faqs.js";
import { getColleges } from "../../services/collegeService.js";
import SectionHeading from "../../components/common/SectionHeading.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ServiceCard from "../../components/cards/ServiceCard.jsx";
import CoursesSection from "../../components/common/CoursesSection.jsx";
import ReviewCarousel from "../../components/common/ReviewCarousel.jsx";
import CollegeCard from "../../components/cards/CollegeCard.jsx";
import FloatingContactActions from "../../components/common/FloatingContactActions.jsx";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

const steps = [
  [
    "01",
    "Choose a service",
    "Select college, loan or accommodation support.",
  ],
  [
    "02",
    "Share your preferences",
    "Add the course, location or timing that matters to you.",
  ],
  [
    "03",
    "Submit your enquiry",
    "Choose how the team can contact you.",
  ],
];

export default function HomePage() {
  const [colleges, setColleges] = useState([]);
  const [collegeError, setCollegeError] = useState(false);
  const { openEnquiry } = useEnquiryModal();

  useEffect(() => {
    let active = true;
    getColleges({ limit: 3 })
      .then((response) => {
        if (active) setColleges(response.items || []);
      })
      .catch(() => {
        if (active) setCollegeError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="home-hero">
        <div className="container home-hero__grid">
          <div className="home-hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> Guidance for students
            </p>
            <h1>
              Plan your next step <em>with confidence.</em>
            </h1>
            <p className="home-hero__text">
              Get help comparing courses, exploring education funding or
              planning where to stay.
            </p>
            <div className="home-hero__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={() => openEnquiry({ serviceType: "college" })}
              >
                Speak with a counsellor <ArrowRight size={16} />
              </button>
              <Link to="/colleges" className="button button--text">
                Browse colleges <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="home-hero__reassurance">
              <span>
                <Check size={14} /> No account required
              </span>
            </div>
          </div>
          <div className="home-hero__art">
            <div className="home-hero__image-frame">
              <img
                src={campusHero}
                alt="Illustration of a student walking toward a university campus"
              />
            </div>
            <div className="hero-note hero-note--top">
              <span className="hero-note__icon">
                <Compass size={17} />
              </span>
              <span>
                Courses & colleges<small>Explore study options</small>
              </span>
            </div>
            <div className="hero-note hero-note--bottom">
              <span className="hero-note__icon hero-note__icon--gold">
                <HeartHandshake size={18} />
              </span>
              <span>
                Student support
                <small>Funding & accommodation</small>
              </span>
            </div>
          </div>
        </div>
        <div className="container home-hero__bottom">
          <span>COLLEGE · FUNDING · ACCOMMODATION</span>
          <span>Education planning for students</span>
        </div>
      </section>

      <CoursesSection />

      <section className="section section--services">
        <div className="container">
          <SectionHeading
            eyebrow="Student services"
            title="Practical support for your next steps."
            text="Choose a service and share your preferences with the Unijio team."
          />
          <div className="service-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--process">
        <div className="container process-layout">
          <div className="process-intro">
            <p className="eyebrow">How it works</p>
            <h2>A clear process from the start.</h2>
            <p>
              Choose a service, add the details you have and select how the team
              can contact you.
            </p>
            <Link to="/faqs" className="text-link">
              Read common questions <ArrowRight size={15} />
            </Link>
          </div>
          <div className="process-list">
            {steps.map(([number, title, text]) => (
              <article className="process-step" key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
                <ArrowRight size={17} className="process-step__arrow" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--values">
        <div className="container values-layout">
          <div className="values-card">
            <div className="values-card__top">
              <span>UNIJIO / STUDENT SUPPORT</span>
              <ShieldCheck size={18} />
            </div>
            <div className="values-card__line" />
            <div className="values-card__line values-card__line--short" />
            <div className="values-card__footer">
              <span>Personal choices deserve personal guidance.</span>
              <span className="values-card__seal">U</span>
            </div>
          </div>
          <div className="values-copy">
            <p className="eyebrow">A student-first approach</p>
            <h2>Guidance shaped around your priorities.</h2>
            <p>
              Share your priorities and ask questions. The team can help you
              explore options relevant to your plans.
            </p>
            <ul>
              <li>
                <Check size={16} /> Take your time and ask questions
              </li>
              <li>
                <Check size={16} /> Share only the preferences that help
              </li>
              <li>
                <Check size={16} /> Choose how the team contacts you
              </li>
            </ul>
            <Link to="/about" className="text-link">
              More about Unijio <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--colleges">
        <div className="container">
          <SectionHeading
            eyebrow="Universities & colleges"
            title="Browse college listings."
            text="Listings are published by the Unijio team as institution information is added."
            link={
              <Link to="/colleges" className="button button--outline">
                View all colleges <ArrowUpRight size={15} />
              </Link>
            }
          />
          {collegeError ? (
            <EmptyState
              title="Listings are temporarily unavailable"
              text="Please try again shortly or talk to a counsellor about your study plans."
            />
          ) : colleges.length ? (
            <div className="college-grid">
              {colleges.map((college) => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="College listings are being prepared"
              text="Ask the Unijio team about courses, locations and admission planning."
            />
          )}
        </div>
      </section>

      <ReviewCarousel />

      <section className="section section--faq-preview">
        <div className="container faq-preview">
          <div>
            <p className="eyebrow">Frequently asked questions</p>
            <h2>Find answers before you enquire.</h2>
            <p>
              Review common questions about services and the enquiry process.
            </p>
            <Link to="/faqs" className="text-link">
              Visit the FAQ page <ArrowRight size={15} />
            </Link>
          </div>
          <div className="faq-preview__items">
            {faqs.slice(0, 3).map(([category, question, answer]) => (
              <details key={question}>
                <summary>
                  <span>
                    <small>{category}</small>
                    {question}
                  </span>
                  <ArrowUpRight size={16} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="container closing-cta__inner">
          <div>
            <p className="eyebrow">Get started</p>
            <h2>Tell us what support you need.</h2>
            <p>Send a question about a course, loan or accommodation.</p>
          </div>
          <button
            type="button"
            className="button button--light"
            onClick={() => openEnquiry({ serviceType: "general" })}
          >
            Send a general enquiry <ArrowRight size={16} />
          </button>
        </div>
      </section>
      <FloatingContactActions />
    </>
  );
}
