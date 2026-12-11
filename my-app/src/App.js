import React, { useEffect, useRef, useState } from 'react';
import CrownViewer from './CrownViewer';
import usePageTransition from './usePageTransition';
import { projects, industry, university } from './portfolioData';
import './portfolio.css';
import './portfolioSections.css';

const publicAssets = process.env.PUBLIC_URL + '/assets/portfolio/';
const email = 'darsan.qi@mail.utoronto.ca';
const github = 'https://github.com/DarsanQi';
const linkedin = 'https://www.linkedin.com/in/darsan-qi/';
const nav = ['projects', 'experience', 'contact'];
const oldPages = {
  '/': 'top',
  '/about': 'top',
  about: 'top',
  '/projects': 'projects',
  '/background': 'experience',
  '/contact': 'contact',
};

const iconPaths = {
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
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
  const [selected, setSelected] = useState(null);
  return (
    <section id="projects" className="projects block" aria-labelledby="projects-title">
      <div className="wrap">
        <h1 id="projects-title">Projects</h1>
        {['Hardware', 'Software'].map((category) => (
          <section
            className="project-group"
            key={category}
            aria-labelledby={'projects-' + category}
          >
            <h2 id={'projects-' + category}>{category}</h2>
            <div className="project-grid">
              {projects
                .filter((project) => project.category === category)
                .map((project) => (
                  <article className="project-card" key={project.name}>
                    <img
                      className="card-image"
                      src={publicAssets + project.image + '.webp'}
                      alt={project.alt}
                      width="800"
                      height="454"
                      loading="lazy"
                    />
                    <div className="card-copy">
                      <h3>
                        <button
                          className="card-trigger"
                          type="button"
                          aria-haspopup="dialog"
                          onClick={() => setSelected(project)}
                        >
                          {project.name}
                          <span className="card-plus" aria-hidden="true">
                            <Icon name="plus" size={15} />
                          </span>
                        </button>
                      </h3>
                      <p className="card-summary">{project.summary}</p>
                      <Tags values={project.tags} />
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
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

function Introduction() {
  return (
    <header className="home-bio">
      <h1>Darsan Qi</h1>
      <p>
        I study electrical and computer engineering at the University of Toronto, with a minor in
        mechatronics. I expect to graduate in 2027.
      </p>
      <p>
        I built a tilt controller for the Creative Computing Association’s virtual landscape and
        Proxy Cat for playing Magic with friends. I also design objects in Blender.
      </p>
    </header>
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
  contact: Contact,
};

function currentPage() {
  const hash = window.location.hash.slice(1);
  const route = oldPages[hash] || hash;
  return nav.includes(route) ? route : 'top';
}

export default function App() {
  const shell = useRef(null);
  const page = usePageTransition(currentPage, shell);
  const previousPage = useRef(page);
  const navigation = useRef(null);
  const main = useRef(null);
  const home = page === 'top';
  const View = home ? CrownViewer : views[page];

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
    <div ref={shell} className={'portfolio-shell ' + (home ? 'landing' : 'section-view')}>
      <aside className="sidebar">
        {home ? (
          <Introduction />
        ) : (
          <a className="home-link" href="#top">
            Back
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
