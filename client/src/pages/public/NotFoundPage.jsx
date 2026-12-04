import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="page-hero page-hero--compact">
      <div className="container page-hero__inner">
        <p className="eyebrow">404 · Page not found</p>
        <h1>This page isn’t available.</h1>
        <p className="page-hero__text">
          The address may be outdated, or the page may have been removed.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/" className="button button--primary">
            <ArrowLeft size={15} /> Home
          </Link>
          <Link to="/contact" className="button button--outline">
            Contact Unijio <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
