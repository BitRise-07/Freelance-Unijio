import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import { useParams } from "react-router-dom";
import { services } from "../../data/services.js";
import { collegeEnquiryConfig } from "../../features/college/index.js";
import { loanEnquiryConfig } from "../../features/loans/index.js";
import { hostelEnquiryConfig } from "../../features/hostel/index.js";
import { roomEnquiryConfig } from "../../features/rooms/index.js";
import { useEnquiryModal } from "../../contexts/EnquiryModalContext.jsx";

const servicePages = {
  college: {
    type: "college",
    config: collegeEnquiryConfig,
    benefits: [
      "Compare courses and degree options",
      "Discuss study locations",
      "Share your course and college preferences",
      "Plan your admission steps",
    ],
  },
  "education-loan": {
    type: "education_loan",
    config: loanEnquiryConfig,
    benefits: [
      "Discuss study destinations and timelines",
      "Share course and college information",
      "Understand common application steps",
    ],
  },
  "hostel-pg": {
    type: "hostel_pg",
    config: hostelEnquiryConfig,
    benefits: [
      "Share city, locality and budget",
      "Compare stay and room preferences",
      "Plan around your move-in date",
    ],
  },
  rooms: {
    type: "room_rental",
    config: roomEnquiryConfig,
    benefits: [
      "Share property and budget preferences",
      "Tell us about locations and amenities",
      "Plan around your move-in date",
    ],
  },
};

const steps = ["Share your goals", "Review your details", "Hear from the team"];

export default function ServicePage() {
  const { slug = "college" } = useParams();
  const page = servicePages[slug] || servicePages.college;
  const Icon =
    services.find((service) => service.id === page.type)?.icon || GraduationCap;
  const { openEnquiry } = useEnquiryModal();

  return (
    <>
      <section className="hero-bg">
        <div className="container grid items-center gap-9 py-16 lg:grid-cols-[1fr_.8fr]">
          <div>
            <span className="pill">Unijio counselling</span>
            <h1 className="mt-5 text-4xl font-extrabold text-[#082b70] sm:text-5xl">
              {page.config.title}
              <span className="text-blue-600">, shaped around you.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-8 text-slate-600">
              {page.config.description}
            </p>
            <button
              type="button"
              className="btn btn-primary mt-6"
              onClick={() => openEnquiry({ serviceType: page.type })}
            >
              Enquire now <ArrowRight size={17} />
            </button>
          </div>
          <div className="card p-7 sm:p-9">
            <span className="grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
              <Icon size={27} />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-[#082b70]">
              A clearer way to get started
            </h2>
            <ul className="mt-4 grid gap-3">
              {page.benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2 text-sm text-slate-600">
                  <CheckCircle2
                    size={17}
                    className="shrink-0 text-emerald-500"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="py-12">
        <div className="container grid gap-3 md:grid-cols-3">
          {steps.map((title, index) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-100 bg-white p-5"
            >
              <span className="pill">0{index + 1}</span>
              <h3 className="mt-3 font-bold">{title}</h3>
              <p className="mt-2 text-sm text-slate-500">
                A simple next step, shaped around your plans.
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
