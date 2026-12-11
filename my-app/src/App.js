import React, { useEffect, useRef, useState } from 'react';
import CrownViewer from './CrownViewer';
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
            <h1 id="projects-title">Selected projects</h1>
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
                <h2>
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
                </h2>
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
        <h1 id="experience-title">Experience</h1>
        <h2 className="list-name">Industry</h2>
        <ExperienceList entries={industry} />
        <h2 className="list-name">University &amp; leadership</h2>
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
          <h1 id="about-title">About me</h1>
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
    <section id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="footer-main">
          <div>
            <h1 id="contact-title">Get in touch</h1>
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
      </div>
    </section>
  );
}

const views = {
  projects: Projects,
  experience: Experience,
  about: About,
  contact: Contact,
};

function currentPage() {
  const hash = window.location.hash.slice(1);
  const route = oldPages[hash] || hash;
  return nav.includes(route) ? route : 'top';
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const previousPage = useRef(page);
  const navigation = useRef(null);
  const main = useRef(null);
  const home = page === 'top';
  const View = home ? CrownViewer : views[page];

  useEffect(() => {
    const navigate = () => setPage(currentPage());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    document.title = home
      ? 'Darsan Qi — Portfolio'
      : page[0].toUpperCase() + page.slice(1) + ' — Darsan Qi';
    if (previousPage.current === page) return;
    if (home) {
      navigation.current.querySelector('a[href="#' + previousPage.current + '"]')?.focus();
    } else {
      main.current.focus({ preventScroll: true });
    }
    previousPage.current = page;
  }, [home, page]);

  return (
    <div className={'portfolio-shell ' + (home ? 'landing' : 'section-view')}>
      <aside className="sidebar">
        {!home && (
          <a className="home-link" href="#top">
            <span aria-hidden="true">←</span> Back to crown
          </a>
        )}
        <nav className="section-nav" aria-label="Main navigation" ref={navigation}>
          {nav.map((id) => (
            <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined}>
              {id}
            </a>
          ))}
        </nav>
      </aside>
      <main
        key={page}
        ref={main}
        tabIndex={-1}
        aria-label={home ? 'Monkey King crown' : page}
        className={home ? 'crown-stage' : 'page-content'}
      >
        <View />
      </main>
    </div>
  );
}
