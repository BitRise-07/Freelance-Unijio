import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Headphones,
  Landmark,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { services } from "../../data/services.js";
import { faqs } from "../../data/faqs.js";
import { getColleges } from "../../services/collegeService.js";
import SectionHeading from "../../components/common/SectionHeading.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ServiceCard from "../../components/cards/ServiceCard.jsx";
import CoursesSection from "../../components/common/CoursesSection.jsx";
import ReviewCarousel from "../../components/common/ReviewCarousel.jsx";
import CollegeCard from "../../components/cards/CollegeCard.jsx";
import HomeHeroVisual from "../../components/common/HomeHeroVisual.jsx";
import FloatingContactActions from "../../components/common/FloatingContactActions.jsx";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";
import EnquiryForm from "../../components/forms/EnquiryForm.jsx";

const steps = [
  [
    "01",
    "Choose what you need",
    "Explore college options, education funding or accommodation support.",
  ],
  [
    "02",
    "Tell us about your plans",
    "Share your contact details and course choice, or your accommodation location and budget.",
  ],
  [
    "03",
    "Connect with the team",
    "Submit once for an email confirmation, then the team can follow up by phone.",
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
        <HomeHeroVisual />
        <div className="container home-hero__layout">
          <div className="home-hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> YOUR EDUCATION JOURNEY STARTS HERE
            </p>
            <h1>
              Make your next education decision <em>with clarity.</em>
            </h1>
            <p className="home-hero__text">
              Explore courses, colleges, funding options, and accommodation with
              guidance from the Unijio team.
            </p>
            <EnquiryForm serviceType="college" variant="hero" />
            <Link to="/colleges" className="home-hero__explore">
              Explore colleges <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="home-hero__bottom" aria-label="Unijio support highlights">
          <div className="home-hero__trust-item">
            <ShieldCheck size={30} aria-hidden="true" />
            <span><strong>Student first</strong><small>Support you can trust</small></span>
          </div>
          <div className="home-hero__trust-item">
            <Landmark size={30} aria-hidden="true" />
            <span><strong>Course discovery</strong><small>Explore college options</small></span>
          </div>
          <div className="home-hero__trust-item">
            <Headphones size={30} aria-hidden="true" />
            <span><strong>Personal guidance</strong><small>Help at every step</small></span>
          </div>
          <div className="home-hero__trust-item">
            <Trophy size={30} aria-hidden="true" />
            <span><strong>Future focused</strong><small>Choose with clarity</small></span>
          </div>
        </div>
      </section>

      <CoursesSection />

      <section className="section section--services">
        <div className="container">
          <SectionHeading
            eyebrow="What we help with"
            title="Explore your options. Get the support you need."
            text="Whether you are choosing a college, looking into education funding, or planning your stay, start with the service that matches your needs."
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
            <p className="eyebrow">Getting started</p>
            <h2>From your first question to your next step.</h2>
            <p>
              You do not need to have everything figured out. Tell us what you
              are exploring, and the Unijio team can help you understand the
              options and what to do next.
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
            <p className="eyebrow">Why use Unijio</p>
            <h2>Make informed choices, one step at a time.</h2>
            <p>
              Finding the right path after school or during college can feel
              overwhelming. Unijio brings useful starting points and student
              support together, so you can ask questions and explore options
              that fit your goals.
            </p>
            <ul>
              <li>
                <Check size={16} /> Get clarity before making a decision
              </li>
              <li>
                <Check size={16} /> Explore options based on your priorities
              </li>
              <li>
                <Check size={16} /> Connect with the team on your terms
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
            eyebrow="Explore institutions"
            title="Discover colleges to consider."
            text="Browse the college listings available on Unijio. Review the information provided and contact our team if you need help exploring a course or institution."
            link={
              <Link to="/colleges" className="button button--outline">
                View all colleges <ArrowUpRight size={15} />
              </Link>
            }
          />
          {collegeError ? (
            <EmptyState
              title="College listings are temporarily unavailable"
              text="Please check back soon. You can also contact the Unijio team for help with your college or course search."
            />
          ) : colleges.length ? (
            <div className="college-grid">
              {colleges.map((college) => (
                <CollegeCard key={college._id} college={college} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="College information is coming soon"
              text="We are preparing the listings. In the meantime, send an enquiry and tell us which course, location or institution you are interested in."
            />
          )}
        </div>
      </section>

      <ReviewCarousel />

      <section className="section section--faq-preview">
        <div className="container faq-preview">
          <div>
            <p className="eyebrow">Frequently asked questions</p>
            <h2>Have a question? Start here.</h2>
            <p>
              Find helpful answers about Unijio’s services, college exploration
              and how to submit an enquiry.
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
            <h2>Not sure where to begin?</h2>
            <p>Tell us what you are planning, and our team will help you identify a useful next step.</p>
          </div>
          <button
            type="button"
            className="button button--light"
            onClick={() => openEnquiry({ serviceType: "general" })}
          >
            Talk to the Unijio team <ArrowRight size={16} />
          </button>
        </div>
      </section>
      <FloatingContactActions />
    </>
  );
}
