import { ChevronDown } from "lucide-react";
import { faqs } from "../../data/faqs.js";
import PageHero from "../../components/common/PageHero.jsx";

export default function FAQsPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQs"
        title="Good questions make good beginnings."
        text="A few starting answers about services and the enquiry process."
      />
      <section className="section pt-0">
        <div className="container max-w-3xl">
          {faqs.map(([category, question, answer]) => (
            <details key={question} className="card group mb-3 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-bold text-[#082b70]">
                <span>
                  <small className="mb-1 block text-[10px] uppercase tracking-widest text-blue-600">
                    {category}
                  </small>
                  {question}
                </span>
                <ChevronDown
                  size={18}
                  className="transition group-open:rotate-180"
                />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
