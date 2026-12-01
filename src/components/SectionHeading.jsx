/** Waypoint label + section title. */
export default function SectionHeading({ id, waypoint, label, title }) {
  return (
    <>
      <p className="eyebrow">Waypoint {waypoint} · {label}</p>
      {title && <h2 id={id} className="h2">{title}</h2>}
    </>
  );
}
