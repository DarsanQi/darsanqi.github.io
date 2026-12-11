import React, { useEffect, useRef, useState } from 'react';
import ChipDrawing from './ChipDrawing';
import { projects, industry, university } from './portfolioData';
import './portfolio.css';

const publicAssets = process.env.PUBLIC_URL + '/assets/portfolio/';
const email = 'darsan.qi@mail.utoronto.ca';
const github = 'https://github.com/DarsanQi';
const linkedin = 'https://www.linkedin.com/in/darsan-qi/';
const nav = [
  ['Projects', 'projects'],
  ['Experience', 'experience'],
  ['About', 'about'],
];
const oldPages = {
  '/': 'top',
  '/about': 'about',
  '/projects': 'projects',
  '/background': 'experience',
  '/contact': 'contact',
};

const iconPaths = {
  pin: (
    <>
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="14" width="6.5" height="6.5" rx="1" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  pause: (
    <>
      <path d="M8 5v14M16 5v14" strokeWidth="3" />
    </>
  ),
  play: <path d="m8 5 11 7-11 7Z" fill="currentColor" strokeWidth="0" />,
  menu: <path d="M3 7h18M3 12h18M3 17h18" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  book: (
    <>
      <path d="m2 8 10-5 10 5-10 5Z" />
      <path d="M6 11v5c3 3 9 3 12 0v-5M21 9v7" />
    </>
  ),
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Mark() {
  return (
    <svg
      className="brand-mark"
      width="31"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="5" fill="currentColor" />
      <path
        d="m4.5 17 5 0 3.7-9 4.3 16 3.7-9 6.3 0"
        stroke="#fff"
        strokeWidth="2.1"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const escape = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open]);
  return (
    <header className="masthead">
      <div className="wrap nav-inner">
        <a
          className="brand"
          href="#top"
          aria-label="Darsan Qi, home"
          onClick={() => setOpen(false)}
        >
          <Mark />
          Darsan Qi
        </a>
        <nav
          id="main-nav"
          className={'main-nav' + (open ? ' open' : '')}
          aria-label="Main navigation"
        >
          {nav.map(([title, id]) => (
            <a key={id} href={'#' + id} onClick={() => setOpen(false)}>
              {title}
            </a>
          ))}
        </nav>
        <a className="contact-button" href="#contact" onClick={() => setOpen(false)}>
          <Icon name="mail" size={16} />
          Get in touch
        </a>
        <button
          type="button"
          className="mobile-menu"
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          ref={toggle}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  );
}

function useMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [playing, setPlaying] = useState(() => !window.matchMedia?.(query)?.matches);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    const change = (e) => setPlaying(!e.matches);
    media?.addEventListener?.('change', change);
    return () => media?.removeEventListener?.('change', change);
  }, []);
  return [playing, () => setPlaying((value) => !value)];
}

// Long routed traces sit at the edges of the drafting sheet. Each one carries
// a short pulse on a different interval, independent of the chip layers.
const traces = [
  ['M-20 93H14l27-27h35', 10, -3],
  ['M-12 105h33l30-30h14', 12, -8],
  ['M440 463h72l49-49v-35l24-24h35', 13, -6],
  ['M471 472h48l51-51v-33l24-24h28', 10, -8],
  ['M766 25h50l34-34h56', 15, -7],
  ['M1455 108h-116l-48 48h-35', 12, -4],
  ['M1460 121h-114l-52 52h-36', 10, -7],
  ['M1450 404h-131l-45-45h-34', 13, -2],
];

function SignalField() {
  return (
    <svg
      className="signal-field"
      viewBox="0 0 1440 500"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {traces.map(([route, duration, delay]) => (
        <g key={route}>
          <path className="wire" d={route} />
          <path
            className="packet"
            d={route}
            pathLength="100"
            style={{ animationDuration: duration + 's', animationDelay: delay + 's' }}
          />
        </g>
      ))}
    </svg>
  );
}

function SignalStrip() {
  return (
    <div className="signal-strip" aria-hidden="true">
      <span className="signal-label">CLK</span>
      <div className="signal-rails">
        <svg width="100%" height="26">
          <defs>
            <pattern id="clock-trace" width="92" height="26" patternUnits="userSpaceOnUse">
              <path d="M0 19h22V7h23v12h47" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect width="100%" height="26" fill="url(#clock-trace)" />
        </svg>
        <span className="signal-scan" />
      </div>
      <span className="signal-end">OUT</span>
    </div>
  );
}

function Hero() {
  const [playing, toggle] = useMotion();
  return (
    <section className={'hero' + (playing ? '' : ' paused')} aria-labelledby="intro-title">
      <SignalField />
      <div className="wrap hero-inner">
        <div className="intro">
          <p className="eyebrow">
            <span className="keyline" />
            Engineering portfolio
          </p>
          <h1 id="intro-title">
            Darsan Qi<span className="orange">.</span>
          </h1>
          <p className="intro-copy">
            I’m a computer engineering student at the University of Toronto. I verify silicon, build
            embedded systems, and make software for game night.
          </p>
          <div className="intro-actions">
            <a className="button primary" href="#projects">
              <Icon name="grid" size={16} />
              Explore projects
            </a>
            <a className="text-link" href="#experience">
              View experience
            </a>
          </div>
          <p className="location">
            <Icon name="pin" size={15} /> Toronto, Canada
          </p>
        </div>
        <figure className="schematic">
          <div className="draft-marks" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <ChipDrawing playing={playing} />
          <figcaption>
            <span className="figure-caption">
              <span className="hatch" aria-hidden="true" />
              Chip package <span className="caption-slash">/</span> Exploded view
            </span>
            <button
              className="motion"
              onClick={toggle}
              type="button"
              aria-label={playing ? 'Pause motion' : 'Play motion'}
            >
              <Icon name={playing ? 'pause' : 'play'} size={13} />
              {playing ? 'Pause' : 'Play'}
            </button>
          </figcaption>
        </figure>
      </div>
      <div className="wrap">
        <SignalStrip />
      </div>
    </section>
  );
}

function ProjectDialog({ project, close }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    const opener = document.activeElement;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = previous;
      opener?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="project-name"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <article>
        <div className="dialog-image">
          <img src={publicAssets + project.image + '.webp'} alt={project.alt} />
          <button type="button" className="close" onClick={close} aria-label="Close project">
            <Icon name="close" />
          </button>
        </div>
        <div className="dialog-copy">
          <p className="eyebrow">{project.category}</p>
          <h2 id="project-name">{project.name}</h2>
          <p>{project.detail}</p>
          <Tags values={project.tags} />
          {project.url && (
            <a className="button primary" href={project.url} target="_blank" rel="noreferrer">
              {project.action}
            </a>
          )}
        </div>
      </article>
    </dialog>
  );
}

function Tags({ values }) {
  return (
    <ul className="tags" aria-label="Technologies">
      {values.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}

function Projects() {
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter);
  const visible = filter === 'All' && !expanded ? filtered.slice(0, 3) : filtered;
  return (
    <section id="projects" className="projects block" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span className="keyline" />
              Project index
            </p>
            <h2 id="projects-title">
              Selected projects<span className="orange">.</span>
            </h2>
          </div>
          <div className="filters" role="group" aria-label="Filter projects">
            {['All', 'Hardware', 'Software'].map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setExpanded(false);
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="project-grid">
          {visible.map((p) => (
            <article className="project-card" key={p.name}>
              <img
                className="card-image"
                src={publicAssets + p.image + '.webp'}
                alt={p.alt}
                width="800"
                height="454"
                loading="lazy"
              />
              <div className="card-copy">
                <p className="category">{p.category}</p>
                <h3>
                  <button
                    className="card-trigger"
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setSelected(p)}
                  >
                    {p.name}
                    <span className="card-plus" aria-hidden="true">
                      <Icon name="plus" size={15} />
                    </span>
                  </button>
                </h3>
                <p className="card-summary">{p.summary}</p>
                <Tags values={p.tags} />
              </div>
            </article>
          ))}
        </div>
        {filter === 'All' && (
          <div className="more-line">
            <button className="more-projects" type="button" onClick={() => setExpanded(!expanded)}>
              <Icon name={expanded ? 'minus' : 'plus'} size={15} />
              {expanded ? 'Show featured projects' : 'Show all ' + projects.length + ' projects'}
            </button>
          </div>
        )}
        {selected && <ProjectDialog project={selected} close={() => setSelected(null)} />}
      </div>
    </section>
  );
}

function ExperienceList({ entries }) {
  return (
    <div className="timeline">
      {entries.map((job) => (
        <details className="job" key={job.role}>
          <summary>
            <span className="job-meta">
              <span>{job.dates}</span>
              <span>{job.location}</span>
            </span>
            <span className="job-content">
              <span className="job-org">
                {job.organization} <span className="job-type">/ {job.type}</span>
              </span>
              <strong>{job.role}</strong>
              <span className="job-intro">{job.summary}</span>
            </span>
            <span className="job-toggle" aria-hidden="true">
              <Icon name="plus" size={16} />
            </span>
          </summary>
          <p className="job-detail">{job.detail}</p>
        </details>
      ))}
    </div>
  );
}

function Experience() {
  return (
    <section id="experience" className="experience block" aria-labelledby="experience-title">
      <div className="wrap">
        <p className="eyebrow">
          <span className="keyline" />
          Work history
        </p>
        <h2 id="experience-title">
          Experience<span className="orange">.</span>
        </h2>
        <h3 className="list-name">Industry</h3>
        <ExperienceList entries={industry} />
        <h3 className="list-name">University &amp; leadership</h3>
        <ExperienceList entries={university} />
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about block" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div>
          <p className="eyebrow">
            <span className="keyline" />
            About
          </p>
          <h2 id="about-title">
            Away from the
            <br />
            waveforms<span className="orange">.</span>
          </h2>
        </div>
        <div className="about-copy">
          <p>
            I like building things I can test with my hands. That’s led me from wiring an 8-bit CPU
            on a breadboard to building a wireless controller for a room full of people to play
            with.
          </p>
          <p>
            My capstone takes that curiosity inside a neural processor, where I’m checking what
            happens when four clients try to use the same memory. After hours, there’s usually a
            game of Magic in the works.
          </p>
          <div className="education">
            <Icon name="book" size={23} />
            <div>
              <strong>University of Toronto</strong>
              <span>
                B.A.Sc. in Electrical and Computer Engineering
                <br />
                Minor in Mechatronics · Expected 2027
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footer-main">
          <div>
            <p className="eyebrow">
              <span className="keyline" />
              Contact
            </p>
            <h2>
              Get in touch<span className="orange">.</span>
            </h2>
          </div>
          <div className="footer-links">
            <a className="email-link" href={'mailto:' + email}>
              {email}
            </a>
            <div>
              <a href={github}>GitHub</a>
              <a href={linkedin}>LinkedIn</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <a href="#top" className="brand">
            <Mark />
            Darsan Qi
          </a>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    const goToHash = () => {
      const hash = window.location.hash.slice(1);
      const target = oldPages[hash] || hash;
      if (target) document.getElementById(target)?.scrollIntoView?.();
    };
    goToHash();
    window.addEventListener('hashchange', goToHash);
    return () => window.removeEventListener('hashchange', goToHash);
  }, []);
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Projects />
        <Experience />
        <About />
      </main>
      <Contact />
    </div>
  );
}
