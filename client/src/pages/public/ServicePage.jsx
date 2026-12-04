import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { services } from "../../data/services.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

const servicePages = {
  college: {
    type: "college",
    kicker: "Plan your next study step",
    title: "Choose a college with a clearer plan.",
    description:
      "Compare courses, locations and admission questions with guidance shaped around what matters to you.",
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "A university campus with students walking between buildings",
    imageLabel: "College planning",
    imageCaption: "Start with the course and place that interest you.",
    highlights: ["Course options", "Location fit", "Admission questions"],
    storyEyebrow: "College guidance",
    storyTitle: "Build a shortlist around your goals.",
    story: [
      "Choosing where to study can bring several questions at once. Start with the subject you are interested in, then think about the course level, location and type of institution that could fit your plans.",
      "You can talk through the options you are already considering and the details you still need to compare. You do not need a finished shortlist to begin.",
    ],
    checklistTitle: "A useful place to start",
    checklist: [
      "Subjects or course names you are considering",
      "Your preferred city or study location",
      "Your current education level and timing",
    ],
    note: "Admission decisions and course availability are confirmed by each institution.",
    steps: [
      ["Share your interests", "Tell us about the subject, course level and locations on your mind."],
      ["Compare your options", "Talk through the questions that can help you review published college information."],
      ["Choose a next step", "Use your priorities to decide what to explore or ask about next."],
    ],
    faqs: [
      [
        "Can I ask for guidance before I choose a course?",
        "Yes. Share the subjects or study areas you are considering. You can begin while you are still comparing options.",
      ],
      [
        "Does an enquiry guarantee admission?",
        "No. An enquiry starts a conversation with Unijio. Each institution sets its own admissions criteria and makes its own decisions.",
      ],
      [
        "What information should I include?",
        "A course or subject interest, a preferred location and your study timeline are useful starting details. Only share what is relevant to your question.",
      ],
    ],
    action: "Ask about college options",
    finalTitle: "Ready to talk through your college options?",
    finalText: "Share the course or location you have in mind to start a focused enquiry.",
    finalAction: "Start a college enquiry",
    moreLink: "/colleges",
    moreLabel: "Browse college listings",
  },
  "education-loan": {
    type: "education_loan",
    kicker: "Make room for funding questions",
    title: "Think through education funding one step at a time.",
    description:
      "Organize your questions about study costs, timing and common funding requirements before you speak with a provider.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "A student reviewing study plans and documents at a desk",
    imageLabel: "Education funding",
    imageCaption: "Bring the questions you want to understand first.",
    highlights: ["Study cost context", "Application timing", "Questions for providers"],
    storyEyebrow: "Education loan guidance",
    storyTitle: "Understand the questions behind your study budget.",
    story: [
      "Funding decisions depend on your study plans and the requirements of each lender. A conversation can help you organize the questions you want to ask and the general information you may need to gather.",
      "You can start while you are comparing colleges or planning your timeline. Lenders make their own eligibility, approval and offer decisions.",
    ],
    checklistTitle: "Details that help frame the conversation",
    checklist: [
      "Course and institution you are considering",
      "Your expected study start date",
      "General questions about costs or requirements",
    ],
    note: "Do not send bank details, passwords or financial documents in your first enquiry.",
    steps: [
      ["Describe your study plan", "Share the course, institution or destination you are exploring."],
      ["List your funding questions", "Tell us what you would like to understand about timing, costs or requirements."],
      ["Review possible next steps", "Use the conversation to prepare questions for the relevant funding provider."],
    ],
    faqs: [
      [
        "Do I need a confirmed admission to ask a question?",
        "No. You can ask while you are comparing courses or planning your study timeline. Requirements vary by lender, so confirm them with the provider.",
      ],
      [
        "Can Unijio approve or guarantee a loan?",
        "No. Lenders assess applications and decide eligibility, terms and approval. Unijio can help you organize the questions you want to ask.",
      ],
      [
        "Should I attach financial documents to the enquiry?",
        "No. Start with general study details and your question. Do not include account numbers, passwords, payment card details or sensitive financial documents.",
      ],
    ],
    action: "Ask about education funding",
    finalTitle: "Start with the funding question on your mind.",
    finalText: "Share your course plans and the information you are trying to understand.",
    finalAction: "Start a funding enquiry",
    moreLink: "/counselling/college",
    moreLabel: "Explore college guidance",
  },
  "hostel-pg": {
    type: "hostel_pg",
    kicker: "Plan where you will stay",
    title: "Find a hostel or PG that fits your study plans.",
    description:
      "Talk through your destination, move-in timing, budget and the accommodation details that matter to you.",
    image:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "A bright shared student accommodation room",
    imageLabel: "Hostel and PG support",
    imageCaption: "Plan around your campus, budget and move-in date.",
    highlights: ["City and locality", "Budget and stay type", "Move-in planning"],
    storyEyebrow: "Hostel & PG guidance",
    storyTitle: "Make your accommodation priorities easier to compare.",
    story: [
      "A place to stay is part of planning for college. Start with the city or campus area, your expected move-in date and the kind of stay you prefer.",
      "You can also share practical preferences such as budget range, room sharing and amenities. Availability, fees and terms should always be confirmed with the accommodation provider.",
    ],
    checklistTitle: "Your preferences can guide the search",
    checklist: [
      "City, campus or preferred locality",
      "Move-in date and expected length of stay",
      "Budget range, room type and useful amenities",
    ],
    note: "A guidance enquiry is not a reservation. Confirm availability and terms directly with the provider.",
    steps: [
      ["Choose a location", "Share the city, campus or neighbourhood you want to be near."],
      ["Set your stay preferences", "Add your timing, budget range, room type and other useful needs."],
      ["Review what to confirm", "Check availability, fees, facilities and house rules with the provider."],
    ],
    faqs: [
      [
        "What should I share about my move?",
        "Your destination, approximate move-in date and expected length of stay are helpful. You can add a preferred locality or campus area too.",
      ],
      [
        "Can I request a particular room type?",
        "Yes. Include preferences such as private or shared rooms and any amenities you need. The provider confirms what is available.",
      ],
      [
        "Does submitting an enquiry book a room?",
        "No. The enquiry helps the team understand your request. Confirm availability, fees and any booking terms directly with the accommodation provider.",
      ],
    ],
    action: "Ask about hostels and PGs",
    finalTitle: "Start planning your stay around your campus.",
    finalText: "Tell us your destination, timing and accommodation preferences.",
    finalAction: "Start an accommodation enquiry",
    moreLink: "/counselling/rooms",
    moreLabel: "Explore room rental guidance",
  },
  rooms: {
    type: "room_rental",
    kicker: "Find a place that feels right",
    title: "Explore room rentals around your next campus.",
    description:
      "Share your preferred area, budget and timing to make your room search more focused.",
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "A furnished room with a desk and natural light",
    imageLabel: "Room rental support",
    imageCaption: "Start with the location and features you need.",
    highlights: ["Preferred locality", "Room and amenities", "Budget and timing"],
    storyEyebrow: "Room rental guidance",
    storyTitle: "Focus your search on the details that matter day to day.",
    story: [
      "A room search can involve more than location. Consider your budget, commute, move-in timing, room setup and the amenities you will use regularly.",
      "Tell the team which details are most important to you. Before making an arrangement, confirm rent, deposit, utilities, house rules and lease terms directly with the property provider.",
    ],
    checklistTitle: "The basics to share first",
    checklist: [
      "Preferred city, locality or commute area",
      "Move-in timing and expected stay duration",
      "Budget range, room setup and amenities",
    ],
    note: "Confirm rent, deposit, utilities, availability and agreement terms directly with the provider.",
    steps: [
      ["Name your preferred area", "Share the campus, locality or commute range you have in mind."],
      ["Describe the room you need", "Add your timing, budget range, room setup and useful amenities."],
      ["Confirm the arrangement", "Discuss availability, costs, rules and agreement terms with the property provider."],
    ],
    faqs: [
      [
        "What rental details are useful in an enquiry?",
        "A preferred area, move-in date, budget range and room setup can help describe what you are looking for.",
      ],
      [
        "Can I ask about roommates or amenities?",
        "Yes. Include preferences such as a shared or private room, furnishings, internet or other amenities you consider useful.",
      ],
      [
        "What should I verify before agreeing to rent?",
        "Confirm the property, availability, rent, deposit, utilities, house rules and written agreement directly with the provider before making a commitment.",
      ],
    ],
    action: "Ask about room rentals",
    finalTitle: "Tell us what would make a room work for you.",
    finalText: "Start with your preferred area, budget range and move-in timing.",
    finalAction: "Start a room rental enquiry",
    moreLink: "/counselling/hostel-pg",
    moreLabel: "Explore hostel and PG guidance",
  },
};

export default function ServicePage() {
  const { slug = "" } = useParams();
  const page = servicePages[slug];
  const service = page && services.find((item) => item.id === page.type);
  const Icon = service?.icon || GraduationCap;
  const { openEnquiry } = useEnquiryModal();

  if (!page || !service) return <NotFoundPage />;

  const relatedServices = services.filter((item) => item.id !== page.type);
  const startEnquiry = () => openEnquiry({ serviceType: page.type });

  return (
    <main className="service-detail-page">
      <section className="service-detail-hero">
        <div className="container service-detail-hero__layout">
          <div className="service-detail-hero__copy">
            <nav className="service-detail-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>Student support</span>
            </nav>
            <p className="service-detail-kicker">
              <Icon size={16} aria-hidden="true" /> {page.kicker}
            </p>
            <h1>{page.title}</h1>
            <p className="service-detail-hero__text">{page.description}</p>
            <div className="service-detail-hero__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={startEnquiry}
              >
                {page.action} <ArrowRight size={17} />
              </button>
              <a className="service-detail-secondary" href="#service-process">
                See how it works <ArrowUpRight size={15} />
              </a>
            </div>
            <p className="service-detail-reassurance">
              <CheckCircle2 size={15} /> No account needed to start an enquiry
            </p>
          </div>

          <figure className="service-detail-visual">
            <img src={page.image} alt={page.imageAlt} fetchPriority="high" />
            <figcaption>
              <span className="service-detail-visual__icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>
                <b>{page.imageLabel}</b>
                <small>{page.imageCaption}</small>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="service-detail-highlights" aria-label="Service highlights">
        <div className="container service-detail-highlights__grid">
          {page.highlights.map((highlight) => (
            <div key={highlight}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>{highlight}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="service-detail-section service-detail-overview">
        <div className="container service-detail-overview__grid">
          <div className="service-detail-story">
            <p className="service-detail-eyebrow">{page.storyEyebrow}</p>
            <h2>{page.storyTitle}</h2>
            {page.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Link to={page.moreLink} className="service-detail-text-link">
              {page.moreLabel} <ArrowRight size={16} />
            </Link>
          </div>

          <aside className="service-detail-checklist">
            <span className="service-detail-checklist__icon">
              <Icon size={22} aria-hidden="true" />
            </span>
            <p className="service-detail-eyebrow">A helpful starting point</p>
            <h3>{page.checklistTitle}</h3>
            <ul>
              {page.checklist.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={16} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <p className="service-detail-checklist__note">{page.note}</p>
          </aside>
        </div>
      </section>

      <section className="service-detail-section service-detail-process" id="service-process">
        <div className="container">
          <div className="service-detail-section-heading">
            <div>
              <p className="service-detail-eyebrow">A simple process</p>
              <h2>Move from a question to a useful next step.</h2>
            </div>
            <p>
              Share what you know now. You can add preferences and ask more
              questions as your plans take shape.
            </p>
          </div>
          <div className="service-detail-steps">
            {page.steps.map(([title, detail], index) => (
              <article key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="service-detail-section service-detail-faq">
        <div className="container service-detail-faq__grid">
          <div>
            <p className="service-detail-eyebrow">Before you enquire</p>
            <h2>Common questions.</h2>
            <p>
              Find out what to prepare and what to expect from a first
              conversation.
            </p>
            <Link to="/faqs" className="service-detail-text-link">
              Visit all FAQs <ArrowRight size={16} />
            </Link>
          </div>
          <div className="service-detail-faq__items">
            {page.faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  <span>{question}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="service-detail-related">
        <div className="container">
          <div className="service-detail-section-heading">
            <div>
              <p className="service-detail-eyebrow">More student support</p>
              <h2>Explore another part of your plan.</h2>
            </div>
          </div>
          <div className="service-detail-related__grid">
            {relatedServices.map((item) => {
              const RelatedIcon = item.icon;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="service-detail-related-card"
                >
                  <span><RelatedIcon size={20} aria-hidden="true" /></span>
                  <b>{item.title}</b>
                  <small>{item.text}</small>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="service-detail-cta">
        <div className="container service-detail-cta__inner">
          <div>
            <p className="service-detail-eyebrow">Start where you are</p>
            <h2>{page.finalTitle}</h2>
            <p>{page.finalText}</p>
          </div>
          <button type="button" className="button button--light" onClick={startEnquiry}>
            {page.finalAction} <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </main>
  );
}
