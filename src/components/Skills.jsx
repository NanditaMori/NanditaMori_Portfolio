import { skillGroups } from '../data/portfolio';
import SectionHeading from './SectionHeading';

export default function Skills() {
  return (
    <section id="skills" className="block" aria-labelledby="skills-title">
      <SectionHeading id="skills-title" waypoint={3} label="Skills" title="What I build with" />
      <div className="skills">
        {skillGroups.map((g) => (
          <div key={g.title} className="skill-row">
            <span className="label">{g.title}</span>
            <div className="chips">
              {g.skills.map((s) => <span key={s} className="chip">{s}</span>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
