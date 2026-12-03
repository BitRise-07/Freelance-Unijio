import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHero from "../../components/common/PageHero.jsx";

const principles = [
  [
    HeartHandshake,
    "Start with listening",
    "Understand a student’s plans before suggesting a next step.",
  ],
  [
    Sparkles,
    "Make choices clearer",
    "Break big decisions into questions that are easier to work through.",
  ],
  [
    ShieldCheck,
    "Treat details with care",
    "Keep enquiry information available only to authorized staff.",
  ],
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Unijio"
        title="A little more clarity for the journey ahead."
        text="Unijio brings education planning and everyday student needs into one place to ask for guidance."
      />
      <section className="section">
        <div className="container about-intro">
          <div>
            <p className="eyebrow">Why we’re here</p>
            <h2>Student life is a series of connected decisions.</h2>
          </div>
          <div>
            <p>
              Choosing a course can affect where you live. Planning a move can
              affect your budget. When these decisions arrive together, it helps
              to have a place to talk them through.
            </p>
            <p>
              Unijio offers a starting point for college and admission
              counselling, education loan assistance, hostel and PG support, and
              room rental guidance. Students can browse and send an enquiry
              without creating an account.
            </p>
          </div>
        </div>
      </section>
      <section className="section section--about-principles">
        <div className="container">
          <div className="about-principles__heading">
            <p className="eyebrow">Our approach</p>
            <h2>Useful guidance, at your pace.</h2>
          </div>
          <div className="about-principles">
            {principles.map(([Icon, title, text]) => (
              <article className="about-principle" key={title}>
                <span>
                  <Icon size={21} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container about-next">
          <div>
            <p className="eyebrow">A clear first step</p>
            <h2>Tell us what you’re considering.</h2>
            <p>
              Share the details you have. A counsellor can follow up using your
              preferred contact method.
            </p>
          </div>
          <Link to="/contact" className="button button--primary">
            Get in touch <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
