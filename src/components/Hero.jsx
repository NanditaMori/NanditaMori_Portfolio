import { profile, facts } from '../data/portfolio';

export default function Hero() {
  return (
    <>
      <section id="home" className="hero" aria-labelledby="hero-name">
        <div className="hero-copy">
          <p className="status"><i aria-hidden="true" />{profile.status}</p>
          <h1 id="hero-name" className="name">
            {profile.firstName}<br /><span>{profile.lastName}</span>
          </h1>
          <p className="lede">{profile.intro}</p>
          <div className="row">
            <a className="btn btn-primary" href="#work">See my work</a>
            <a className="btn" href="#contact">Get in touch</a>
          </div>
          <div className="socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </div>
        <div className="stage" id="plane-stage">
          <p className="stage-hint" id="plane-hint">Tap the plane to roll · tap anywhere to call it</p>
        </div>
      </section>

      <div className="facts">
        {facts.map((f) => (
          <div key={f.label}><span className="label">{f.label}</span><strong>{f.value}</strong></div>
        ))}
      </div>
    </>
  );
}
