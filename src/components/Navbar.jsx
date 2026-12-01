import { useEffect, useState } from 'react';
import { navLinks, profile } from '../data/portfolio';
import useActiveSection from '../hooks/useActiveSection';

const sectionIds = navLinks.map((l) => l.id);

export default function Navbar() {
  const active = useActiveSection(sectionIds);
  const [open, setOpen] = useState(false);

  // Close the phone menu with Escape or when the screen gets wide again
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 861px)');
    const onWide = () => mq.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onWide);
    return () => { window.removeEventListener('keydown', onKey); mq.removeEventListener('change', onWide); };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
    <header className="top">
      <div className="wrap">
        <a className="brand" href="#home" aria-label={`${profile.name}, back to top`}>
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M2 13 L26 3 L17 25 L13 16 Z" fill="#FFFFFF" stroke="#121722" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M13 16 L26 3" stroke="#121722" strokeWidth="1.6" />
          </svg>
          {profile.name}
        </a>
        <nav className="nav" aria-label="Sections">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={link.id === 'contact' ? 'keep' : undefined}
              aria-current={active === link.id ? 'true' : 'false'}
            >
              {link.label}
            </a>
          ))}
          <a className="btn btn-primary btn-small" href={profile.resumeUrl} download={profile.resumeFileName}>
            Résumé
          </a>
        </nav>

        {/* Phone only */}
        <button
          type="button"
          className={`burger${open ? ' is-open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="phone-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>
      </div>

      {open && (
        <>
          <nav id="phone-menu" className="phone-menu" aria-label="Menu">
            <p className="label menu-title">Where to?</p>
            <ol>
              {navLinks.map((link, i) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} onClick={close} aria-current={active === link.id ? 'true' : 'false'}>
                    <span className="menu-num">0{i + 1}</span>
                    {link.label}
                    <span className="menu-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ol>
            <a className="btn btn-primary menu-resume" href={profile.resumeUrl} download={profile.resumeFileName} onClick={close}>
              Download résumé ↓
            </a>
            <div className="socials menu-socials">
              <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            </div>
          </nav>
        </>
      )}
    </header>
    {/* Outside the header: its blur would otherwise trap this fixed layer inside it */}
    {open && <button type="button" className="menu-scrim" aria-label="Close menu" onClick={close} />}
    </>
  );
}
