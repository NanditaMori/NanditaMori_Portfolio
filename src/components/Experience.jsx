import { experience } from '../data/portfolio';
import SectionHeading from './SectionHeading';

export default function Experience() {
  return (
    <section id="experience" className="block" aria-labelledby="exp-title">
      <SectionHeading id="exp-title" waypoint={4} label="Experience" title="Where I've worked" />
      {experience.map((job) => (
        <article key={job.role + job.org} className="exp">
          <div className="exp-head">
            <h3>{job.role} <span>at {job.org}</span></h3>
            <span className="pill">{job.period}{job.current ? ' · Current' : ''}</span>
          </div>
          <p className="exp-summary">{job.summary}</p>
          <div>
            <p className="label">Courses I assist</p>
            <ol className="route">
              {job.courses.map((c, i) => (
                <li key={c.name}><span className="label">Course {i + 1}</span><strong>{c.name}</strong><span>{c.detail}</span></li>
              ))}
            </ol>
          </div>
        </article>
      ))}
    </section>
  );
}
