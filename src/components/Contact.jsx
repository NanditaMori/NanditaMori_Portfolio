import { useState } from 'react';
import { profile, contactConfig } from '../data/portfolio';

const initial = { name: '', email: '', message: '' };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Please enter your name.';
  if (!values.email.trim()) errors.email = 'Please enter your email.';
  else if (!emailPattern.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (values.message.trim().length < 10) errors.message = 'Your message should be at least 10 characters.';
  return errors;
}

const launchPlane = () => window.dispatchEvent(new Event('plane:send'));

export default function Contact() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [copied, setCopied] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('contact-email-text'));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    // No endpoint configured → open the visitor's email app with the message pre-filled.
    if (!contactConfig.endpoint) {
      const body = `${values.message}\n\n— ${values.name} (${values.email})`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio message from ${values.name}`)}&body=${encodeURIComponent(body)}`;
      launchPlane();
      setStatus({ state: 'success', message: 'Your email app should open with the message ready to send.' });
      return;
    }

    setStatus({ state: 'sending', message: 'Folding your message…' });
    try {
      const res = await fetch(contactConfig.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setValues(initial);
      launchPlane();
      setStatus({ state: 'success', message: "Sent! I'll get back to you soon." });
    } catch {
      setStatus({ state: 'error', message: `That didn't go through. Please try again or email ${profile.email}.` });
    }
  };

  const field = (name, label, props = {}) => {
    const { as, ...rest } = props;
    const Tag = as === 'textarea' ? 'textarea' : 'input';
    return (
      <div className="field">
        <label htmlFor={`contact-${name}`}>{label}</label>
        <Tag
          id={`contact-${name}`}
          name={name}
          value={values[name]}
          onChange={onChange}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? `contact-${name}-error` : undefined}
          {...rest}
        />
        {errors[name] && <p id={`contact-${name}-error`} className="field-error">{errors[name]}</p>}
      </div>
    );
  };

  return (
    <section id="contact" className="block" aria-labelledby="contact-title">
      <div className="contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Waypoint 5 · Contact</p>
          <h2 id="contact-title" className="h2">Send me a paper plane.</h2>
          <p>An internship, a project or a quick question. I read every message.</p>
          <div className="email-row">
            <a id="contact-email-text" className="email" href={`mailto:${profile.email}`}>{profile.email}</a>
            <button type="button" className="btn btn-small" onClick={copyEmail}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <div className="socials">
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </div>

        <div className="airmail" id="boarding-pass">
          <div className="pass">
            <form onSubmit={onSubmit} noValidate aria-label="Contact form">
              <div className="pass-title">
                <span className="label">Boarding pass · Message</span>
                <span className="label flight">Flight NM-2028</span>
              </div>
              {field('name', 'Your name', { type: 'text', autoComplete: 'name', placeholder: 'Your name' })}
              {field('email', 'Your email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
              {field('message', 'Message', { as: 'textarea', rows: 5, placeholder: 'Tell me about the role or project' })}
              <div className="row">
                <button type="submit" className="btn btn-primary" disabled={status.state === 'sending'}>
                  {status.state === 'sending' ? 'Sending…' : 'Fold & send'}
                </button>
                <p className={`form-note ${status.state}`} role="status" aria-live="polite">{status.message}</p>
              </div>
            </form>
            <div className="stub" aria-hidden="true">
              <div>From<b>You</b></div>
              <div>To<b>{profile.firstName}</b></div>
              <div>Gate<b>Inbox</b></div>
              <div>Seat<b>1A</b></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
