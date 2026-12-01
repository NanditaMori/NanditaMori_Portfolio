import { about, profile } from '../data/portfolio';
import SectionHeading from './SectionHeading';

export default function About() {
  return (
    <section id="about" className="block" aria-labelledby="about-title">
      <SectionHeading waypoint={1} label="About" />
      <div className={profile.photo ? 'two' : 'two two-no-photo'}>
        {profile.photo && (
          <figure className="postcard">
            <img className="photo" src={profile.photo} alt={`${profile.name}, full-stack developer and Computer Engineering student at Darshan University`} width="420" height="525" loading="lazy" />
            <div className="stamp" aria-hidden="true"><b>NM</b>CLASS OF<br />2028</div>
            <figcaption><span>Greetings from</span><span>Darshan University</span></figcaption>
          </figure>
        )}
        <div className="about-text">
          <h2 id="about-title" className="h2">Hi, I&apos;m {profile.firstName}.</h2>
          <p className="big">{about.headline}</p>
          {about.paragraphs.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          <ul className="strengths">
            {about.strengths.map((s) => (
              <li key={s.title} className="strength"><strong>{s.title}</strong><span>{s.detail}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
