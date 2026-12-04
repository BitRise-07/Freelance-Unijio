import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  HeartHandshake,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { services } from "../../data/services.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

const serviceDetails = {
  college: {
    eyebrow: "Study choices",
    detail:
      "Talk through the courses, colleges, locations and admission questions that matter to your plans.",
    points: ["Course and college preferences", "Study location", "Admission questions"],
  },
  education_loan: {
    eyebrow: "Funding questions",
    detail:
      "Share what you are planning to study and ask about education funding options and application requirements.",
    points: ["Course and institution", "Study timeline", "Funding questions"],
  },
  hostel_pg: {
    eyebrow: "A place to stay",
    detail:
      "Explain where and when you need accommodation, along with the preferences you already have.",
    points: ["Preferred city or locality", "Budget and stay preferences", "Move-in timing"],
  },
  room_rental: {
    eyebrow: "Room rental",
    detail:
      "Describe the type of room or property you have in mind, its location and your timing.",
    points: ["Property and room preferences", "Location and amenities", "Move-in timing"],
  },
};

const journeySteps = [
  {
    number: "01",
    title: "Choose a starting point",
    description:
      "Pick the topic closest to your question: college guidance, education funding, a hostel or PG, or room rental.",
    note: "You can start even if you are still comparing options.",
  },
  {
    number: "02",
    title: "Share the details you have",
    description:
      "Answer the questions for that service and add your contact details. Your preferences help the team understand what you need.",
    note: "Choose how you would like the team to contact you.",
  },
  {
    number: "03",
    title: "Keep your enquiry reference",
    description:
      "Submit the form to receive a confirmation and enquiry reference. The team can use your details to follow up on your request.",
    note: "No student account is needed to send an enquiry.",
  },
];

const principles = [
  {
    icon: HeartHandshake,
    title: "Start by listening",
    text: "Begin with your goals and preferences, then work through the questions that can help shape a next step.",
  },
  {
    icon: MessageCircle,
    title: "Keep the conversation clear",
    text: "College, funding and accommodation questions can connect. Share the part you want to discuss first.",
  },
  {
    icon: ShieldCheck,
    title: "Handle details with care",
    text: "Enquiry information is available to authorized Unijio staff so they can review and respond to your request.",
  },
];

export default function AboutPage() {
  const { openEnquiry } = useEnquiryModal();
  const [activeServiceId, setActiveServiceId] = useState("college");
  const [activeStep, setActiveStep] = useState(0);
  const activeService =
    services.find((service) => service.id === activeServiceId) || services[0];
  const activeServiceDetails = serviceDetails[activeService.id];
  const ServiceIcon = activeService.icon;
  const selectedStep = journeySteps[activeStep];

  return (
    <main className="about-redesign">
      <section className="about-redesign-hero">
        <div className="container about-redesign-hero__layout">
          <div className="about-redesign-hero__copy">
            <p className="about-redesign-kicker">
              <span />
              A little more clarity for what comes next
            </p>
            <h1>
              Big choices feel clearer when the <em>steps connect.</em>
            </h1>
            <p className="about-redesign-hero__text">
              Unijio gives students one place to start a conversation about
              college options, education funding and finding a place to stay.
            </p>
            <div className="about-redesign-hero__actions">
              <button
                type="button"
                className="about-redesign-button about-redesign-button--primary"
                onClick={() => openEnquiry({ serviceType: "general" })}
              >
                Start a conversation <ArrowRight size={16} />
              </button>
              <Link
                to="/colleges"
                className="about-redesign-button about-redesign-button--quiet"
              >
                Browse colleges <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="about-redesign-hero__reassurance">
              <span><Check size={14} /> No account required</span>
              <span><Check size={14} /> Choose your contact preference</span>
            </div>
          </div>

          <div
            className="about-redesign-visual"
            aria-label="Unijio support connects study, funding and accommodation questions"
            role="img"
          >
            <div className="about-redesign-visual__glow" />
            <div className="about-redesign-visual__orbit about-redesign-visual__orbit--one" />
            <div className="about-redesign-visual__orbit about-redesign-visual__orbit--two" />
            <div className="about-redesign-visual__center">
              <span className="about-redesign-visual__center-icon">
                <HeartHandshake size={27} strokeWidth={1.7} />
              </span>
              <b>Your next step</b>
              <small>Start with what matters to you</small>
            </div>
            {[
              { className: "study", label: "Study", icon: "01" },
              { className: "funding", label: "Funding", icon: "02" },
              { className: "stay", label: "Where to stay", icon: "03" },
            ].map((item) => (
              <div
                className={`about-redesign-visual__node about-redesign-visual__node--${item.className}`}
                key={item.className}
              >
                <span>{item.icon}</span>
                <b>{item.label}</b>
              </div>
            ))}
            <div className="about-redesign-visual__caption">
              College guidance <i /> Funding questions <i /> Accommodation
            </div>
          </div>
        </div>
      </section>

      <section className="about-redesign-promise" aria-label="What to expect">
        <div className="container about-redesign-promise__grid">
          <div>
            <span className="about-redesign-promise__icon"><MessageCircle size={18} /></span>
            <span><b>A simple place to begin</b><small>Choose one enquiry topic to start.</small></span>
          </div>
          <div>
            <span className="about-redesign-promise__icon"><Check size={18} /></span>
            <span><b>Share what you know</b><small>Your first message can focus on the details you have.</small></span>
          </div>
          <div>
            <span className="about-redesign-promise__icon"><LockKeyhole size={18} /></span>
            <span><b>No account needed</b><small>Send an enquiry without creating a student login.</small></span>
          </div>
        </div>
      </section>

      <section className="about-redesign-section about-redesign-intro">
        <div className="container about-redesign-intro__grid">
          <div>
            <p className="about-redesign-kicker">Why Unijio</p>
            <h2>Education plans are made up of connected decisions.</h2>
          </div>
          <div>
            <p>
              Choosing a course can raise questions about a college, a budget
              or where to live. Unijio brings these student support topics
              together so you can start with the question in front of you.
            </p>
            <p>
              Use the service that fits best, share your preferences and tell
              the team how you would like to hear back. You do not need to have
              every detail figured out before you begin.
            </p>
          </div>
        </div>
      </section>

      <section className="about-redesign-section about-redesign-services" id="about-support">
        <div className="container">
          <div className="about-redesign-section-heading">
            <div>
              <p className="about-redesign-kicker">Explore student support</p>
              <h2>Choose the question you want to work through.</h2>
            </div>
            <p>
              Select a topic to see what you can share and where to continue.
            </p>
          </div>

          <div className="about-service-explorer">
            <div className="about-service-explorer__choices" aria-label="Support topics">
              {services.map((service) => {
                const Icon = service.icon;
                const isActive = service.id === activeService.id;
                return (
                  <button
                    type="button"
                    key={service.id}
                    aria-pressed={isActive}
                    className={
                      "about-service-choice" + (isActive ? " is-active" : "")
                    }
                    onClick={() => setActiveServiceId(service.id)}
                  >
                    <span><Icon size={19} /></span>
                    <span className="about-service-choice__copy">
                      <b>{service.title}</b>
                      <small>{service.text}</small>
                    </span>
                    <ChevronRight size={17} className="about-service-choice__arrow" />
                  </button>
                );
              })}
            </div>

            <article className="about-service-detail" aria-live="polite">
              <div className="about-service-detail__top">
                <span className="about-service-detail__icon"><ServiceIcon size={24} /></span>
                <span>{activeServiceDetails.eyebrow}</span>
              </div>
              <h3>{activeService.title}</h3>
              <p>{activeServiceDetails.detail}</p>
              <ul>
                {activeServiceDetails.points.map((point) => (
                  <li key={point}><Check size={15} /> {point}</li>
                ))}
              </ul>
              <div className="about-service-detail__actions">
                <button
                  type="button"
                  className="about-redesign-button about-redesign-button--primary"
                  onClick={() =>
                    openEnquiry({ serviceType: activeService.id })
                  }
                >
                  Ask about this <ArrowRight size={16} />
                </button>
                <Link to={activeService.to} className="about-service-detail__link">
                  More about this service <ArrowUpRight size={15} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="about-redesign-section about-redesign-journey">
        <div className="container about-journey-layout">
          <div className="about-journey-intro">
            <p className="about-redesign-kicker">A straightforward process</p>
            <h2>From your first question to a useful follow-up.</h2>
            <p>
              An enquiry helps the Unijio team understand what you are looking
              for and how to contact you.
            </p>
            <Link to="/faqs" className="about-redesign-text-link">
              Read frequently asked questions <ArrowRight size={15} />
            </Link>
          </div>

          <div className="about-journey-card">
            <div className="about-journey-steps" role="group" aria-label="Enquiry steps">
              {journeySteps.map((step, index) => (
                <button
                  key={step.number}
                  type="button"
                  aria-pressed={activeStep === index}
                  className={
                    "about-journey-step" + (activeStep === index ? " is-active" : "")
                  }
                  onClick={() => setActiveStep(index)}
                >
                  <span>{step.number}</span>
                  <b>{step.title}</b>
                </button>
              ))}
            </div>
            <div className="about-journey-card__detail" aria-live="polite">
              <span className="about-journey-card__number">{selectedStep.number}</span>
              <div>
                <h3>{selectedStep.title}</h3>
                <p>{selectedStep.description}</p>
                <small><Check size={14} /> {selectedStep.note}</small>
              </div>
            </div>
            <div className="about-journey-card__footer">
              <button
                type="button"
                className="about-journey-card__back"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
              >
                <ArrowLeft size={15} /> Previous
              </button>
              <span>{activeStep + 1} <i>/</i> {journeySteps.length}</span>
              <button
                type="button"
                className="about-journey-card__next"
                disabled={activeStep === journeySteps.length - 1}
                onClick={() =>
                  setActiveStep((step) =>
                    Math.min(journeySteps.length - 1, step + 1),
                  )
                }
              >
                Next <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="about-redesign-section about-redesign-values">
        <div className="container">
          <div className="about-redesign-section-heading">
            <div>
              <p className="about-redesign-kicker">Our approach</p>
              <h2>Practical support, with your choices at the centre.</h2>
            </div>
            <p>
              Clear information and a thoughtful conversation can help make a
              complicated decision feel easier to approach.
            </p>
          </div>
          <div className="about-values-grid">
            {principles.map(({ icon: Icon, title, text }, index) => (
              <article className="about-value-card" key={title}>
                <span className="about-value-card__number">0{index + 1}</span>
                <span className="about-value-card__icon"><Icon size={21} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="about-privacy-note">
            <span><ShieldCheck size={20} /></span>
            <p>
              <b>Share only what is useful for your first enquiry.</b>
              <small>
                Do not include passwords, bank account numbers, payment card
                details or sensitive financial documents in the initial form.
              </small>
            </p>
            <Link to="/privacy">Privacy information <ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="about-redesign-cta">
        <div className="container about-redesign-cta__inner">
          <div>
            <p className="about-redesign-kicker">Start where you are</p>
            <h2>You do not have to figure it all out before you ask.</h2>
            <p>
              Choose a topic, share the preferences you already have and let
              the team know how to follow up.
            </p>
          </div>
          <button
            type="button"
            className="about-redesign-button about-redesign-button--light"
            onClick={() => openEnquiry({ serviceType: "general" })}
          >
            Start an enquiry <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </main>
  );
}
