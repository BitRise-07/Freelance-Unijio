import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="page-hero page-hero--compact">
      <div className="container page-hero__inner">
        <p className="eyebrow">Page not found · 404</p>
        <h1>This page has moved on.</h1>
        <p className="page-hero__text">
          The link may be out of date. Head back to the homepage or explore the
          services available through Unijio.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/" className="button button--primary">
            <ArrowLeft size={15} /> Back to home
          </Link>
          <Link to="/contact" className="button button--outline">
            Contact the team <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
