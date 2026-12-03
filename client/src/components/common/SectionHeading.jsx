export default function SectionHeading({ eyebrow, title, text, link }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {text && <p className="section-heading__text">{text}</p>}
      </div>
      {link}
    </div>
  );
}
