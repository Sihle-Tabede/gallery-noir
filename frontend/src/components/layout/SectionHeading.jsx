/** Section title row: eyebrow and heading, with optional supporting text or link on the right. */
export function SectionHeading({ eyebrow, title, id, children }) {
  return (
    <div className="section-head">
      <div className="section-head__title">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="h2">{title}</h2>
      </div>
      {children}
    </div>
  );
}
