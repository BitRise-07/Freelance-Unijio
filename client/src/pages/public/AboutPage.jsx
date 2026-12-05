import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { services } from "../../data/services.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

/*
  MOBILE-FIRST NOTES
  - Base classes (no prefix) are for phones. sm: (640px), md: (768px) and
    lg: (1024px) add or change things for larger screens. These are the
    Tailwind media queries, so everything stays in this one file.
  - On phones we show less: shorter hero text, no duplicate paragraphs,
    a vertical step list, swipeable cards, 3 FAQs, and a sticky bottom
    "Send an enquiry" bar that appears after the hero scrolls away.

  Core palette colors are grouped below to stay aligned with the public site.
*/
const t = {
  accentBg: "bg-[#1267e8]",
  accentBgHover: "hover:bg-[#0646b9]",
  accentText: "text-[#1267e8]",
  accentTextDark: "text-[#0646b9]",
  accentBorder: "border-[#1267e8]",
  accentTint: "bg-[#eaf3ff]",
  accentRing: "focus-visible:outline-[#1267e8]",
  ink: "text-[#112b58]",
  body: "text-[#586d8d]",
  line: "border-[#dce8f7]",
  surface: "bg-[#f3f8ff]",
  white: "bg-white",
};

const focus = `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${t.accentRing}`;
const btn = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold ${focus} disabled:cursor-not-allowed disabled:opacity-40`;
const btnPrimary = `${btn} ${t.accentBg} ${t.accentBgHover} text-white`;
const btnGhost = `${btn} border ${t.line} ${t.white} ${t.ink} hover:border-[#1267e8]`;
const btnLight = `${btn} bg-white ${t.accentTextDark} hover:bg-[#eaf3ff]`;
const card = `rounded-xl border ${t.line} ${t.white}`;
const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6";
const h2 = `text-xl font-bold sm:text-2xl md:text-3xl ${t.ink}`;
const section = "py-8 sm:py-12 md:py-14";

const serviceDetails = {
  college: {
    detail:
      "Not sure which course or college is right for you? Tell us what you want to study and where, and ask about admissions.",
    short: "Find the right course and college for you.",
    points: [
      "Courses and colleges you are considering",
      "Preferred city or state",
      "Admission dates and eligibility",
    ],
    ready: "Your class 12 stream or latest qualification, and the course you have in mind.",
  },
  education_loan: {
    detail:
      "Planning how to pay for your studies? Ask about education loans and what you need to apply.",
    short: "Ask what you need to apply for a loan.",
    points: [
      "Course and institution",
      "When your course starts",
      "Documents usually needed to apply",
    ],
    ready: "Your course and college name, and a rough idea of the fees.",
  },
  hostel_pg: {
    detail:
      "Looking for a hostel or PG near your college? Tell us the area, your budget and when you plan to move in.",
    short: "Find a hostel or PG near your college.",
    points: [
      "City or area near your college",
      "Budget per month",
      "Move-in date and sharing preference",
    ],
    ready: "Your college or area, and the month you want to move in.",
  },
  room_rental: {
    detail:
      "Want a room or flat of your own? Describe the kind of place you want and where.",
    short: "Tell us the room or flat you want.",
    points: [
      "Type of room or property",
      "Location and facilities you need",
      "Move-in date",
    ],
    ready: "The locality you prefer, your budget and your move-in date.",
  },
};

const steps = [
  {
    title: "Pick a topic",
    text: "Choose the one closest to your question: colleges, education loans, hostel or PG, or room rental. You can start even if you are still comparing options.",
    short: "Choose colleges, loans, hostel or PG, or room rental.",
    note: "One topic is enough to begin.",
  },
  {
    title: "Fill in the form",
    text: "Tell us what you are looking for and how to reach you. Share only what you know for now.",
    short: "Tell us what you need and how to reach you.",
    note: "You choose how we contact you.",
  },
  {
    title: "Get your reference",
    text: "After you submit, you will see a confirmation with an enquiry reference. Our team uses your details to get back to you.",
    short: "You get an enquiry reference. We get back to you.",
    note: "No student account is needed.",
  },
];

const principles = [
  {
    title: "We start with you",
    text: "Tell us your goals and preferences first. We take it from there.",
  },
  {
    title: "One place for related questions",
    text: "Colleges, loans and accommodation often go together. Ask about whichever you need first.",
  },
  {
    title: "Your details are handled with care",
    text: "Only authorised Unijio staff can see your enquiry, and only to respond to it.",
  },
];

const faqs = [
  {
    q: "Do I need an account to send an enquiry?",
    a: "No. You can send an enquiry without creating a student login.",
  },
  {
    q: "What if I have not decided anything yet?",
    a: "That is fine. Pick the topic closest to your question and write what you already know. You can add details later when we get in touch.",
  },
  {
    q: "Can I ask about more than one thing?",
    a: "Yes. Send one enquiry for the topic that matters most right now, and mention the others in your message.",
  },
  {
    q: "How will you contact me?",
    a: "You choose your contact preference in the form. We use only the details you give us.",
  },
  {
    q: "What should I not put in the form?",
    a: "Please do not enter passwords, bank account numbers, card details or financial documents.",
  },
];

const trustPoints = [
  "No account needed",
  "Choose how we contact you",
  "Start with what you know",
];

export default function AboutPage() {
  const { openEnquiry } = useEnquiryModal();
  const [quickId, setQuickId] = useState(services[0]?.id);
  const [activeId, setActiveId] = useState(services[0]?.id);
  const [step, setStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  // Sticky mobile CTA: show only after the hero is gone and before the final CTA.
  const heroRef = useRef(null);
  const ctaRef = useRef(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [ctaVisible, setCtaVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const heroObs = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting));
    const ctaObs = new IntersectionObserver(([e]) => setCtaVisible(e.isIntersecting));
    if (heroRef.current) heroObs.observe(heroRef.current);
    if (ctaRef.current) ctaObs.observe(ctaRef.current);
    return () => {
      heroObs.disconnect();
      ctaObs.disconnect();
    };
  }, []);

  const showStickyBar = !heroVisible && !ctaVisible;

  const quick = services.find((s) => s.id === quickId) || services[0];
  const active = services.find((s) => s.id === activeId) || services[0];
  const activeDetails = serviceDetails[active.id] || {
    detail: active.text,
    short: active.text,
    points: [],
    ready: "",
  };
  const quickDetails = serviceDetails[quick.id] || {};
  const ActiveIcon = active.icon;
  const current = steps[step];

  return (
    <main className={`${t.white} ${t.body} pb-24 leading-relaxed md:pb-0`}>
      {/* Hero */}
      <section ref={heroRef} className={`${t.surface} py-8 sm:py-14 md:py-16`}>
        <div className={`${wrap} grid items-center gap-7 lg:grid-cols-[1.15fr_1fr] lg:gap-12`}>
          <div>
            <h1 className={`max-w-xl text-[1.75rem] font-bold leading-tight sm:text-4xl lg:text-5xl ${t.ink}`}>
              Help with college, loans and a place to stay
            </h1>
            <p className="mt-3 max-w-xl text-base sm:mt-4 sm:text-lg">
              <span className="sm:hidden">
                Ask about colleges, loans, hostels, PGs or rooms. Our team will reply.
              </span>
              <span className="hidden sm:inline">
                Unijio is a student support service. Send us your question about
                colleges, education loans, hostels, PGs or room rentals, and our
                team will get back to you.
              </span>
            </p>

            {/* Hero buttons: stacked and full width on phones */}
            <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                className={`${btnPrimary} w-full sm:w-auto`}
                onClick={() => openEnquiry({ serviceType: "general" })}
              >
                Send an enquiry <ArrowRight size={16} />
              </button>
              <Link to="/colleges" className={`${btnGhost} w-full sm:w-auto`}>
                Browse colleges
              </Link>
            </div>

            {/* Only 2 trust points on phones, all 3 from sm up */}
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm sm:mt-6 sm:gap-x-5">
              {trustPoints.map((text, i) => (
                <li
                  key={text}
                  className={`items-center gap-1.5 ${i > 1 ? "hidden sm:inline-flex" : "inline-flex"}`}
                >
                  <Check size={15} className={t.accentText} /> {text}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick topic picker */}
          <div className={`${card} p-4 shadow-sm sm:p-6`}>
            <h2 className={`mb-3 text-base font-bold sm:mb-4 sm:text-lg ${t.ink}`}>
              What do you need help with?
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5" role="group" aria-label="Choose a topic">
              {services.map((s) => {
                const Icon = s.icon;
                const on = s.id === quick.id;
                return (
                  <button
                    type="button"
                    key={s.id}
                    aria-pressed={on}
                    onClick={() => setQuickId(s.id)}
                    className={`flex min-h-[64px] flex-col items-start justify-center gap-1.5 rounded-lg border p-3 text-left text-[13px] font-semibold leading-snug sm:min-h-0 sm:flex-row sm:items-center sm:gap-2.5 sm:text-sm ${t.ink} ${focus} ${
                      on ? `${t.accentBorder} ${t.accentTint}` : `${t.line} ${t.white}`
                    }`}
                  >
                    <Icon size={18} className={`shrink-0 ${t.accentText}`} />
                    {s.title}
                  </button>
                );
              })}
            </div>

            {/* One-line hint on phones, full text from sm up */}
            <p className="mb-3 mt-3 text-sm sm:mb-4 sm:min-h-[5.5rem]" aria-live="polite">
              <span className="sm:hidden">{quickDetails.short || quick.text}</span>
              <span className="hidden sm:inline">{quickDetails.detail || quick.text}</span>
            </p>
            <button
              type="button"
              className={`${btnPrimary} w-full`}
              onClick={() => openEnquiry({ serviceType: quick.id })}
            >
              Ask about {quick.title.toLowerCase()} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Why: one paragraph on phones, two from sm up */}
      <section className={section}>
        <div className={`${wrap} grid gap-3 md:grid-cols-[1fr_1.4fr] md:gap-12`}>
          <h2 className={h2}>Why we built Unijio</h2>
          <div className="space-y-4">
            <p>
              Choosing a course often leads to other questions: which college,
              how to pay for it, and where to live. We put these services
              together so you do not have to look in several places.
            </p>
            <p className="hidden sm:block">
              You do not need to have everything figured out. Start with the
              question you have today, and we will help with the rest as you go.
            </p>
          </div>
        </div>
      </section>

      {/* Services: swipeable chips on phones, vertical cards on desktop */}
      <section className={`${t.surface} ${section}`} id="about-support">
        <div className={wrap}>
          <h2 className={h2}>What we help with</h2>
          <p className="mb-5 mt-2 max-w-xl text-sm sm:mb-7 sm:text-base">
            Select a topic to see what you can ask.
          </p>

          <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.3fr] lg:gap-6">
            <div
              className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:gap-2.5 lg:overflow-visible lg:px-0 lg:pb-0"
              role="tablist"
              aria-label="Topics"
            >
              {services.map((s) => {
                const Icon = s.icon;
                const on = s.id === active.id;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    key={s.id}
                    onClick={() => setActiveId(s.id)}
                    className={`flex min-h-[44px] shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-left text-sm font-semibold lg:w-full lg:gap-3.5 lg:whitespace-normal lg:rounded-xl lg:p-4 ${focus} ${
                      on
                        ? `${t.accentBorder} ${t.accentBg} text-white lg:bg-white lg:text-slate-600 lg:border-l-4`
                        : `${t.line} ${t.white} ${t.ink}`
                    }`}
                  >
                    {/* Desktop icon tile */}
                    <span
                      className={`hidden h-10 w-10 shrink-0 place-items-center rounded-lg lg:grid ${
                        on ? `${t.accentBg} text-white` : `${t.accentTint} ${t.accentText}`
                      }`}
                    >
                      <Icon size={20} />
                    </span>
                    {/* Mobile small icon */}
                    <Icon size={16} className="shrink-0 lg:hidden" />
                    <span>
                      <b className={`block ${on ? "lg:text-slate-900" : ""}`}>{s.title}</b>
                      <small className="mt-0.5 hidden text-sm font-normal lg:block">{s.text}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <article className={`${card} p-4 sm:p-6 lg:p-7`} role="tabpanel">
              <div className="flex items-center gap-3 sm:block">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:mb-3.5 sm:h-12 sm:w-12 ${t.accentTint} ${t.accentText}`}
                >
                  <ActiveIcon size={22} />
                </span>
                <h3 className={`text-xl font-bold sm:mb-2 sm:text-2xl ${t.ink}`}>{active.title}</h3>
              </div>
              <p className="mt-3 text-sm sm:mt-0 sm:text-base">{activeDetails.detail}</p>

              <h4 className={`mb-2 mt-4 text-sm font-bold sm:mb-2.5 sm:mt-5 sm:text-base ${t.ink}`}>
                You can ask about
              </h4>
              <ul className="grid gap-2 text-sm sm:text-base">
                {activeDetails.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <Check size={15} className={`mt-1 shrink-0 sm:mt-1.5 ${t.accentText}`} /> {p}
                  </li>
                ))}
              </ul>

              {/* "Good to have ready" is hidden on phones to keep the card short */}
              {activeDetails.ready && (
                <div className={`my-5 hidden gap-0.5 rounded-lg px-4 py-3.5 text-sm sm:grid ${t.accentTint}`}>
                  <b className={t.ink}>Good to have ready</b>
                  <span>{activeDetails.ready}</span>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 sm:mt-0 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                <button
                  type="button"
                  className={`${btnPrimary} w-full sm:w-auto`}
                  onClick={() => openEnquiry({ serviceType: active.id })}
                >
                  Ask about this <ArrowRight size={16} />
                </button>
                <Link
                  to={active.to}
                  className={`py-2 text-center text-sm font-semibold hover:underline sm:py-0 sm:text-left sm:text-base ${t.accentText}`}
                >
                  More about this service
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Steps: vertical list on phones, interactive stepper from md up */}
      <section className={section}>
        <div className={wrap}>
          <h2 className={h2}>How it works</h2>
          <p className="mb-5 mt-2 max-w-xl text-sm sm:mb-7 sm:text-base">
            Three short steps from question to reply.
          </p>

          {/* Phone version */}
          <ol className="md:hidden">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                {i < steps.length - 1 && (
                  <span className="absolute bottom-0 left-[15px] top-8 w-px bg-[#dce8f7]" aria-hidden="true" />
                )}
                <span
                  className={`z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white ${t.accentBg}`}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className={`font-bold ${t.ink}`}>{s.title}</h3>
                  <p className="mt-0.5 text-sm">{s.short}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Tablet and desktop version */}
          <div className={`hidden max-w-3xl overflow-hidden md:block ${card}`}>
            <div className={`grid grid-cols-3 border-b ${t.line}`} role="group" aria-label="Steps">
              {steps.map((s, i) => {
                const on = i === step;
                const done = i < step;
                return (
                  <button
                    type="button"
                    key={s.title}
                    aria-current={on ? "step" : undefined}
                    onClick={() => setStep(i)}
                    className={`flex items-center justify-center gap-2.5 border-b-[3px] px-3 py-4 text-sm font-semibold ${focus} ${
                      i > 0 ? `border-l ${t.line}` : ""
                    } ${
                      on
                        ? `${t.white} ${t.ink} ${t.accentBorder}`
                        : `${t.surface} ${t.body} border-b-transparent`
                    }`}
                  >
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full border text-xs ${
                        on || done
                          ? `${t.accentBg} ${t.accentBorder} text-white`
                          : `${t.white} ${t.line}`
                      }`}
                    >
                      {done ? <Check size={13} /> : i + 1}
                    </span>
                    {s.title}
                  </button>
                );
              })}
            </div>

            <div className="min-h-[170px] p-7" aria-live="polite">
              <h3 className={`mb-2 text-xl font-bold ${t.ink}`}>{current.title}</h3>
              <p>{current.text}</p>
              <span className={`mt-3.5 inline-flex items-center gap-1.5 text-sm ${t.ink}`}>
                <Check size={14} className={t.accentText} /> {current.note}
              </span>
            </div>

            <div className={`flex justify-between border-t px-7 py-4 ${t.line} ${t.surface}`}>
              <button
                type="button"
                className={btnGhost}
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                <ArrowLeft size={15} /> Back
              </button>
              {step < steps.length - 1 ? (
                <button type="button" className={btnPrimary} onClick={() => setStep((s) => s + 1)}>
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => openEnquiry({ serviceType: "general" })}
                >
                  Send an enquiry <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Principles: swipeable cards on phones, 3 columns from md up */}
      <section className={`${t.surface} ${section}`}>
        <div className={wrap}>
          <h2 className={h2}>How we work</h2>
          <div className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:mt-6 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
            {principles.map((p) => (
              <article
                key={p.title}
                className={`${card} min-w-[78%] shrink-0 snap-start border-t-4 p-4 sm:min-w-[45%] md:min-w-0 md:p-5 ${t.accentBorder}`}
              >
                <h3 className={`mb-1.5 text-base font-bold sm:text-lg ${t.ink}`}>{p.title}</h3>
                <p className="text-sm sm:text-base">{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ: 3 questions on phones, all 5 from md up */}
      <section className={section}>
        <div className={`${wrap} grid items-start gap-5 md:grid-cols-[1fr_1.6fr] md:gap-12`}>
          <div>
            <h2 className={h2}>Common questions</h2>
            <p className="mt-2 hidden text-sm sm:block sm:text-base">
              Cannot find your answer? See all{" "}
              <Link to="/faqs" className={`font-semibold hover:underline ${t.accentText}`}>
                FAQs
              </Link>
              .
            </p>
          </div>
          <div>
            <div className="grid gap-2.5">
              {faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div
                    key={f.q}
                    className={`rounded-lg border ${t.white} ${open ? t.accentBorder : t.line} ${
                      i > 2 ? "hidden md:block" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? -1 : i)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[15px] font-semibold sm:text-base ${t.ink} ${focus}`}
                    >
                      {f.q}
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform ${t.accentText} ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && <p className="px-4 pb-4 text-sm sm:text-base">{f.a}</p>}
                  </div>
                );
              })}
            </div>
            <Link
              to="/faqs"
              className={`${btnGhost} mt-4 w-full sm:hidden`}
            >
              View all FAQs
            </Link>
          </div>
        </div>
      </section>

      {/* Privacy + CTA */}
      <section className="pb-8 pt-0 sm:pb-16 sm:pt-2">
        <div className={wrap}>
          <div className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3.5 sm:gap-3.5 sm:px-5 sm:py-4 ${t.line} ${t.surface}`}>
            <ShieldCheck size={22} className={`shrink-0 ${t.accentText}`} />
            <p className="min-w-0 flex-1 text-[13px] sm:min-w-[240px] sm:text-sm">
              <b className={t.ink}>Keep your first enquiry simple.</b>{" "}
              <span className="sm:hidden">
                Do not enter passwords, bank or card details.
              </span>
              <span className="hidden sm:inline">
                Please do not enter passwords, bank account numbers, card
                details or financial documents in the form.
              </span>
            </p>
            <Link to="/privacy" className={`text-sm font-semibold hover:underline ${t.accentText}`}>
              Privacy policy
            </Link>
          </div>

          <div
            ref={ctaRef}
            className={`mt-5 flex flex-col gap-4 rounded-2xl p-5 text-white sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6 sm:p-8 ${t.accentBg}`}
          >
            <div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">Have a question?</h2>
              <p className="mt-1 text-sm text-white/90 sm:text-base">
                Send us an enquiry and we will get back to you.
              </p>
            </div>
            <button
              type="button"
              className={`${btnLight} w-full sm:w-auto`}
              onClick={() => openEnquiry({ serviceType: "general" })}
            >
              Send an enquiry <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Sticky bottom CTA, phones only (hidden from md up) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t px-4 pt-3 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] transition-transform duration-200 md:hidden ${t.line} ${t.white} pb-[max(0.75rem,env(safe-area-inset-bottom))] ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showStickyBar}
      >
        <button
          type="button"
          tabIndex={showStickyBar ? 0 : -1}
          className={`${btnPrimary} w-full`}
          onClick={() => openEnquiry({ serviceType: "general" })}
        >
          Send an enquiry <ArrowRight size={16} />
        </button>
      </div>

      {/* Hides scrollbars on swipeable rows */}
      <style>{`
        .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .transition-transform { transition: none !important; }
        }
      `}</style>
    </main>
  );
}
