import { projects } from '../data/portfolio';
import SectionHeading from './SectionHeading';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

function Shot({ project }) {
  return (
    <div className="shot">
      <div className="shot-bar" aria-hidden="true"><i /><i /><i /><span>{project.imageLabel}</span></div>
      {project.image
        ? <img className="shot-body" src={project.image} alt={`Screenshot of ${project.title}`} loading="lazy" />
        : <div className="shot-body">[{project.title.toUpperCase()} SCREENSHOT]</div>}
    </div>
  );
}

export default function Projects() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="work" className="block" aria-labelledby="work-title">
      <SectionHeading id="work-title" waypoint={2} label="Work" title="Featured projects" />

      <div className="cases">
        {featured.map((p, i) => (
          <article key={p.title} className={`case${i % 2 ? ' flip' : ''}${p.image ? '' : ' case-no-shot'}`}>
            <div className="case-copy">
              <span className="label">{p.category}</span>
              <h3>{p.title}</h3>
              {p.stat && <p className="stat">{p.stat.value} <small>{p.stat.label}</small></p>}
              <p>{p.description}</p>
              <div className="chips">
                {p.tech.length
                  ? p.tech.map((t) => <span key={t} className="chip">{t}</span>)
                  : <span className="chip">[TECH STACK]</span>}
              </div>
              {(p.demo || p.github) && (
                <div className="links">
                  {p.demo && <a href={p.demo} {...ext}>Visit live ↗</a>}
                  {p.github && <a href={p.github} {...ext}>{p.demo ? 'Source ↗' : 'View source ↗'}</a>}
                </div>
              )}
            </div>
            {p.image && <Shot project={p} />}
          </article>
        ))}
      </div>

      <h3 className="more-title">More projects</h3>
      <div className="more">
        {rest.map((p) => (
          <article key={p.title} className="mini">
            <span className="label">{p.category}</span>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            {p.github && <a href={p.github} {...ext}>Source ↗</a>}
            {p.demo && <a href={p.demo} {...ext}>Visit live ↗</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
