export default function PageHero({ eyebrow, title, text, compact = false }) {
  return (
    <section className={`page-hero${compact ? " page-hero--compact" : ""}`}>
      <div className="container page-hero__inner">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p className="page-hero__text">{text}</p>}
      </div>
    </section>
  );
}
