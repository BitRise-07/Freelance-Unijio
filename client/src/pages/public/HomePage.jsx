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
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

const steps = [
  [
    "01",
    "Tell us what you’re planning",
    "Choose the part of student life you want to talk through.",
  ],
  [
    "02",
    "Share the details that matter",
    "A few practical preferences help the team understand your situation.",
  ],
  [
    "03",
    "Continue with a counsellor",
    "The team will follow up using the contact method you choose.",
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
              <span className="eyebrow__dot" /> Student support, all in one
              place
            </p>
            <h1>
              Make your next move <em>with more clarity.</em>
            </h1>
            <p className="home-hero__text">
              College, funding, a place to stay — talk through the practical
              choices that shape student life with the Unijio team.
            </p>
            <div className="home-hero__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={() => openEnquiry({ serviceType: "college" })}
              >
                Explore counselling <ArrowRight size={16} />
              </button>
              <Link to="/colleges" className="button button--text">
                Browse colleges <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="home-hero__reassurance">
              <span>
                <Check size={14} /> No student account
              </span>
              <span>
                <Check size={14} /> Start with an enquiry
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
                One step at a time<small>Start wherever you are</small>
              </span>
            </div>
            <div className="hero-note hero-note--bottom">
              <span className="hero-note__icon hero-note__icon--gold">
                <HeartHandshake size={18} />
              </span>
              <span>
                Built around your plans
                <small>Guidance starts with listening</small>
              </span>
            </div>
          </div>
        </div>
        <div className="container home-hero__bottom">
          <span>Dream. Learn. Grow.</span>
          <span>Thoughtful guidance for the journey ahead</span>
        </div>
      </section>

      <CoursesSection />

      <section className="section section--services">
        <div className="container">
          <SectionHeading
            eyebrow="How we can help"
            title="Support for the parts that matter."
            text="Choose a starting point. You can share your plans and preferences before speaking with a counsellor."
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
            <p className="eyebrow">A simple way to begin</p>
            <h2>Start with what you know.</h2>
            <p>
              You don’t need to have every answer yet. Share what you’re
              considering and the team can help you think through the next step.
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
            <h2>Good guidance begins with listening.</h2>
            <p>
              Every student’s situation is different. Unijio brings common
              planning needs together so it’s easier to ask for help, compare
              options and decide what to do next.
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
            title="Explore verified listings."
            text="Institution information appears here as it is reviewed and added by the Unijio team."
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
              title="Verified listings are being prepared"
              text="You can still talk with a counsellor about courses, locations and admission plans."
            />
          )}
        </div>
      </section>

      <ReviewCarousel />

      <section className="section section--faq-preview">
        <div className="container faq-preview">
          <div>
            <p className="eyebrow">A few helpful answers</p>
            <h2>Questions are a good place to start.</h2>
            <p>
              Find quick information about services and what happens after you
              send an enquiry.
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
            <p className="eyebrow">Whenever you’re ready</p>
            <h2>Let’s talk about what comes next.</h2>
            <p>Choose a service and tell us what you’re looking for.</p>
          </div>
          <button
            type="button"
            className="button button--light"
            onClick={() => openEnquiry({ serviceType: "general" })}
          >
            Start a conversation <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}
