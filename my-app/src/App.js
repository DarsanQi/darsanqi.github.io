import React, { useEffect, useRef, useState } from 'react';
import CrownViewer from './CrownViewer';
import TorontoClock from './TorontoClock';
import { projects, industry, university } from './portfolioData';
import './portfolio.css';
import './portfolioSections.css';

const publicAssets = process.env.PUBLIC_URL + '/assets/portfolio/';
const email = 'darsan.qi@mail.utoronto.ca';
const github = 'https://github.com/DarsanQi';
const linkedin = 'https://www.linkedin.com/in/darsan-qi/';
const nav = ['projects', 'experience', 'about', 'contact'];
const oldPages = {
  '/': 'top',
  '/about': 'about',
  '/projects': 'projects',
  '/background': 'experience',
  '/contact': 'contact',
};

const iconPaths = {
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
      width="48"
      height="48"
      viewBox="0 0 52 52"
      fill="none"
      aria-hidden="true"
    >
      <path d="M26 3 48 25 26 48 4 26Z" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="m9 30 4 4 10-10L14 15v10m29 5-4 4-10-10 9-9v10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function Wordmark() {
  return (
    <svg className="wordmark" viewBox="0 0 266 48" fill="none" aria-hidden="true">
      <g
        transform="matrix(1 0 -.16 1 7 0)"
        stroke="currentColor"
        strokeWidth="3.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6h14c11 0 15 5 15 14s-5 16-16 16H4V6Z" />
        <path d="M38 36 54 6h3l13 30M44 25h20" />
        <path d="M77 36V6h17c7 0 11 3 11 8s-4 8-11 8H78m14 0 14 14" />
        <path d="M141 9c-4-3-8-4-14-4-8 0-14 3-14 9 0 10 29 3 29 14 0 5-6 9-15 9-7 0-12-2-16-6" />
        <path d="m148 36 16-30h3l13 30m-26-11h20" />
        <path d="M187 36V6l25 30V6" />
        <path d="M251 21c0 10-5 16-14 16s-14-6-14-16 5-16 14-16 14 6 14 16Zm-13 7 12 13" />
        <path d="M259 6v30" />
      </g>
    </svg>
  );
}

function Header() {
  return (
    <header className="masthead">
      <div className="masthead-info">
        <a href="#top" aria-label="Darsan Qi, home">
          Darsan Qi
        </a>
        <span>personal portfolio</span>
        <span>Toronto, Canada</span>
      </div>
      <nav className="main-nav" aria-label="Main navigation">
        {nav.map((id) => (
          <a key={id} href={'#' + id}>
            {id}
          </a>
        ))}
      </nav>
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
  return [playing, setPlaying];
}

function Hero() {
  const [playing, setPlaying] = useMotion();
  const [status, setStatus] = useState('loading');
  function updateViewerStatus(next) {
    setStatus(next);
    if (next === 'blocked') setPlaying(false);
  }

  return (
    <section className="hero" aria-labelledby="intro-title">
      <div className="gallery">
        <div className="identity">
          <h1 id="intro-title" aria-label="Darsan Qi">
            <Mark />
            <Wordmark />
          </h1>
          <p>Computer engineering, software &amp; objects.</p>
          <a className="index-link" href="#projects">
            view projects
          </a>
        </div>
        <div className="crown-stage">
          <CrownViewer playing={playing} onStatusChange={updateViewerStatus} />
          <span className="vertical-title" lang="zh-Hant" aria-label="Sun Wukong">
            孫悟空
          </span>
        </div>
      </div>
      <div className="gallery-legend">
        <TorontoClock />
        <div className="object-legend">
          <div className="object-title">
            <span className="object-symbol" aria-hidden="true">
              ◈
            </span>
            <div>
              <h2>Monkey King crown</h2>
              <p>Blender model{status === 'ready' && ' · drag to rotate'}</p>
            </div>
          </div>
          <button
            type="button"
            className="motion-button"
            disabled={status === 'poster'}
            onClick={() => setPlaying((value) => !value)}
            aria-label={
              status === 'poster' ? 'Still view' : playing ? 'Pause rotation' : 'Play rotation'
            }
          >
            <span
              aria-hidden="true"
              className={playing && status !== 'poster' ? 'pause-glyph' : 'play-glyph'}
            />
            {status === 'poster' ? 'still view' : playing ? 'pause' : 'rotate'}
          </button>
        </div>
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
            <h2 id="projects-title">Selected projects</h2>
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
        <h2 id="experience-title">Experience</h2>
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
          <h2 id="about-title">About me</h2>
        </div>
        <div className="about-copy">
          <p>
            I like making things people can play with. For the Creative Computing Association, I
            built a handheld controller that lets you steer a moving landscape with a tilt of your
            wrist.
          </p>
          <p>
            Game night led to Proxy Cat, a tabletop where friends can draft cards and play Magic
            online. My other projects move between code, physical controls, and objects designed in
            Blender.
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
            <h2>Get in touch</h2>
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
          <a href="#top" className="brand" aria-label="Darsan Qi, home">
            <Mark />
            <span>Darsan Qi</span>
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
