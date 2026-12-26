import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import { defaults } from './content.js';
import { profile } from './profile.js';
import Admin from './Admin.jsx';

function Welcome() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  return (
    <div className="welcome" role="status">
      <span className="welcome-icon" aria-hidden="true">🎁</span>
      <div>
        <strong>Welcome to my portfolio!</strong>
        <p>Thanks for visiting. Explore my projects and learn more about my journey.</p>
      </div>
      <button type="button" onClick={() => setOpen(false)} aria-label="Close welcome message">×</button>
    </div>
  );
}

function Certificates() {
  const [list, setList] = useState([]);
  useEffect(() => { api.certificates().then(setList).catch(() => {}); }, []);

  if (!list.length) return <p className="note">Certificates will appear here soon.</p>;

  return (
    <ul className="certs">
      {list.map((c) => (
        <li key={c._id}>
          <strong>{c.name}</strong>
          <span>{c.issuer}</span>
      <a
  href={`https://anw-r-portfolio.onrender.com${c.file}`}
  target="_blank"
  rel="noreferrer"
>
  View certificate
</a>
        </li>
      ))}
    </ul>
  );
}

function Projects() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.projects().then(setItems).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="note">{error}</p>;
  if (!items) return <p className="note">Loading projects...</p>;
  if (!items.length) return <p className="note">Projects will appear here as soon as I publish them.</p>;

  return (
    <div className="projects">
      {items.map((p) => (
        <article className="project" key={p._id}>
          {p.image && (
  <img
    src={`https://anw-r-portfolio.onrender.com${p.image}`}
    alt={`Screenshot of ${p.title}`}
    loading="lazy"
  />
)}
          <div className="project-body">
            {p.status && <p className="meta">{p.status}</p>}
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            {p.role && <p className="meta">Role: {p.role}</p>}
            <ul className="tags">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="links">
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
              {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer">Source code</a>}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [state, setState] = useState({ sending: false, done: false, error: '' });
  useEffect(() => {
    if (!state.done) return;
    const timer = setTimeout(() => setState((s) => ({ ...s, done: false })), 5000);
    return () => clearTimeout(timer);
  }, [state.done]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ sending: true, done: false, error: '' });
    try {
      await api.sendMessage(form);
      setForm({ name: '', contact: '', message: '' });
      setState({ sending: false, done: true, error: '' });
    } catch (err) {
      setState({ sending: false, done: false, error: err.message });
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <label>Name (optional)<input value={form.name} onChange={set('name')} /></label>
      <label>Your email or Telegram<input value={form.contact} onChange={set('contact')} required /></label>
      <label>Message<textarea rows="5" value={form.message} onChange={set('message')} required /></label>
      <button disabled={state.sending}>{state.sending ? 'Sending...' : 'Send message'}</button>
      <div role="status">{state.done && <p className="toast">Message sent. I will reply soon.</p>}</div>
      {state.error && <p className="err" role="alert">{state.error}</p>}
    </form>
  );
}

function Home({ theme, toggleTheme }) {
  const [content, setContent] = useState(defaults);
  useEffect(() => { api.content().then((saved) => saved && setContent(saved)).catch(() => {}); }, []);

  return (
    <>
      <Welcome />
      <header className="nav">
        <a href="#top" className="brand">Anwar Buta</a>
        <nav>
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
          <a href="#certificates">Certificates</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
          <button
            type="button"
            className="theme"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
              {theme === 'dark' ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
                </>
              ) : (
                <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" />
              )}
            </svg>
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-content">
            <p className="hero-greeting">Hello, I’m</p>
            <h1>{profile.name}</h1>
            <p className="title">{profile.title}</p>
            <p className="lead">{profile.intro}</p>
            <div className="actions">
              <a className="btn primary" href="#work">Explore my work</a>
              <a className="btn" href="/Anwar_CV.pdf" download>Download CV</a>
              <a className="btn" href="#contact">Contact me</a>
            </div>
          </div>
          <div className="portrait">
            <img src="/profile.jpg" alt={profile.name} />
            <span>Addis Ababa, Ethiopia</span>
          </div>
        </section>

        <section id="about">
          <h2>About</h2>
          {content.about.split(/\n\s*\n/).map((t, i) => <p key={i} className="prose">{t}</p>)}
        </section>

        <section id="work"><h2>Projects</h2><Projects /></section>

        <section id="experience">
          <h2>Experience</h2>
          <ul className="edu">
            {content.experience.map((x, i) => (
              <li key={i}><strong>{x.role}</strong><span>{x.place}</span><em>{x.when}</em><span>{x.what}</span></li>
            ))}
          </ul>
        </section>

        <section id="education">
          <h2>Education</h2>
          <ul className="edu">
            {content.education.map((e, i) => (
              <li key={i}><strong>{e.place}</strong><span>{e.what}</span><em>{e.when}</em></li>
            ))}
          </ul>
        </section>

        <section id="certificates">
          <h2>Certificates</h2>
          <Certificates />
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <dl className="skills">
            {content.skills.map(({ group, items }, i) => (
              <div key={i}><dt>{group}</dt><dd><ul className="tags">{(items || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => <li key={s}>{s}</li>)}</ul></dd></div>
            ))}
          </dl>
        </section>

        <section id="contact">
          <h2>Contact</h2>
          <p className="prose">
            <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{' '}
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a> ·{' '}
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </p>
          <Contact />
        </section>
      </main>

      <footer>© {new Date().getFullYear()} {profile.name}</footer>
    </>
  );
}

function savedTheme() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
  } catch {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('theme', next); } catch {}
  };

  return window.location.pathname.startsWith('/admin')
    ? <Admin />
    : <Home theme={theme} toggleTheme={toggleTheme} />;
}