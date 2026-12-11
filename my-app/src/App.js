import React, { useEffect, useRef, useState } from 'react';
import FloralStudy from './FloralStudy';
import { projects, industry, university } from './portfolioData';
import './portfolio.css';
import './portfolioSections.css';

const publicAssets = process.env.PUBLIC_URL + '/assets/portfolio/';
const email = 'darsan.qi@mail.utoronto.ca';
const github = 'https://github.com/DarsanQi';
const linkedin = 'https://www.linkedin.com/in/darsan-qi/';
const nav = [
  ['Work', 'projects'],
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
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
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
    <svg className="brand-mark" width="59" height="32" viewBox="0 0 76 40" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M9 3h21l9 9-5 14-11 9H0L9 3Zm7 8-5 16h10l6-5 2-7-4-4h-9ZM49 3h21l6 8-6 17-7 5 3 6H55l-2-4H38l-4-8 6-17 9-7Zm3 8-5 4-4 11 2 1h7l-1-5h8l2 3 3-2 4-11-1-1H52Z"
      />
      <path d="m0 38 25-2-1 3H0Z" fill="#ff3444" />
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
          <span className="brand-caption">Portfolio</span>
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
          Contact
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

function Hero() {
  const [playing, toggleMotion] = useMotion();

  return (
    <section className={'hero' + (playing ? '' : ' paused')} aria-labelledby="intro-title">
      <div className="hero-mesh" aria-hidden="true" />
      <div className="wrap hero-inner">
        <div className="intro">
          <p className="intro-kicker">
            <span aria-hidden="true" />
            Engineering &amp; creative code
          </p>
          <h1 id="intro-title" aria-label="Darsan Qi">
            <span>Darsan</span>
            <span className="name-end">
              Qi<span className="name-period">.</span>
              <i className="cut-marks" aria-hidden="true" />
            </span>
          </h1>
          <p className="intro-copy">
            I’m a computer engineering student at the University of Toronto. I build interactive
            tools, experimental hardware, and software for game night.
          </p>
          <div className="intro-actions">
            <a className="poster-button" href="#projects">
              <span>Explore projects</span>
            </a>
            <a className="experience-link" href="#experience">
              View experience
            </a>
          </div>
        </div>
        <FloralStudy playing={playing} toggleMotion={toggleMotion} />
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
            <h2 id="projects-title">
              Selected projects<span className="accent">.</span>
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
        <h2 id="experience-title">
          Experience<span className="accent">.</span>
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
    <section
      id="about"
      className="about block"
      aria-labelledby="about-title"
      style={{
        '--about-flowers': 'url("' + process.env.PUBLIC_URL + '/assets/portfolio/blossom.webp")',
      }}
    >
      <div className="wrap about-grid">
        <div>
          <h2 id="about-title">
            About me<span className="accent">.</span>
          </h2>
        </div>
        <div className="about-copy">
          <p>
            I like making things people can play with. For the Creative Computing Association, I
            built a handheld controller that lets you steer a moving landscape with a tilt of your
            wrist.
          </p>
          <p>
            Game night led to another project, Proxy Cat, where friends can draft cards and play
            Magic online. The floral study on this page borrows from TouchDesigner. You can bend the
            petals with your cursor or redraw the flower as points and contours.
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
            <h2>
              Get in touch<span className="accent">.</span>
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
          <a href="#top" className="brand" aria-label="Darsan Qi, home">
            <Mark />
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
