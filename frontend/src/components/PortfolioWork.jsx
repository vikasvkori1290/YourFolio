import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  Code2,
  Globe,
  X,
  Check,
  Copy,
  Layers,
  ExternalLink,
  CalendarDays,
  GraduationCap,
  BriefcaseBusiness,
  Award,
} from 'lucide-react';
import { isProjects, projectsFor, webUrl, linksIn, splitDatedEntry } from '../data/projects.js';

export function LinkedText({ text }) {
  return text.split(/(https?:\/\/[^\s]+)/gi).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer">
        {part} ↗
      </a>
    ) : (
      part
    ),
  );
}

function Chips({ text }) {
  const values = text
    .split(/[,;|\n•·]+|\s+\/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return values.length ? (
    <div className="folio-chips">
      {values.map((value, i) => (
        <span key={i}>{value}</span>
      ))}
    </div>
  ) : null;
}
function ProjectLinks({ project }) {
  const demo = webUrl(project.demo),
    source = webUrl(project.source);
  if (!demo && !source) return null;
  return (
    <div className="project-links">
      {demo && (
        <a href={demo} target="_blank" rel="noreferrer">
          <Globe /> Live demo <ArrowUpRight />
        </a>
      )}
      {source && (
        <a href={source} target="_blank" rel="noreferrer">
          <Code2 /> Source <ArrowUpRight />
        </a>
      )}
    </div>
  );
}

function Cover({ project, number }) {
  const [failed, setFailed] = useState('');
  const src = webUrl(project.image);
  return (
    <div className={'project-cover composition-' + (number % 3)} aria-hidden="true">
      {src && failed !== src ? (
        <img src={src} onError={() => setFailed(src)} loading="lazy" alt="" />
      ) : (
        <svg viewBox="0 0 500 210" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 24 }, (_, i) =>
            number % 3 === 0 ? (
              <rect
                key={i}
                x={95 + i * 4}
                y={-50 + i * 4}
                width={310 - i * 8}
                height={310 - i * 8}
                rx={60 - i * 2}
                transform={'rotate(' + i * 4 + ' 250 105)'}
              />
            ) : number % 3 === 1 ? (
              <ellipse
                key={i}
                cx={110 + 12 * i}
                cy="105"
                rx="105"
                ry="45"
                transform={'rotate(' + (-52 + i * 4) + ' ' + (110 + 12 * i) + ' 105)'}
              />
            ) : (
              <path
                key={i}
                d={'M-10 ' + (60 + i * 8) + ' Q120 ' + (-125 + i * 10) + ' 250 110 T520 ' + i * 7}
              />
            ),
          )}
        </svg>
      )}
      <span>{String(number + 1).padStart(2, '0')}</span>
    </div>
  );
}

function ProjectCard({ project, number }) {
  const dialog = useRef(null);
  const { name, description, stack } = project;
  return (
    <article className="project-card">
      <Cover project={project} number={number} />
      <div className="project-body">
        <button
          className="project-open"
          aria-haspopup="dialog"
          onClick={() => dialog.current.showModal()}
        >
          {name || 'Project'}
          <ArrowUpRight />
        </button>
        {project.date && <EntryDate date={project.date} />}
        {description && <p>{description}</p>}
        {stack && <Chips text={stack} />}
        <div className="project-bottom">
          <span>
            View details <ArrowRight />
          </span>
          <ProjectLinks project={project} />
        </div>
      </div>
      <dialog
        aria-label={name || 'Project'}
        ref={dialog}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <Cover project={project} number={number} />
          <button
            className="close-project"
            aria-label="Close project"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <div className="project-body">
            <h3>{name || 'Project'}</h3>
            {project.date && <EntryDate date={project.date} />}
            {stack && <Chips text={stack} />}
            {description && (
              <p>
                <LinkedText text={description} />
              </p>
            )}
            <ProjectLinks project={project} />
          </div>
        </div>
      </dialog>
    </article>
  );
}

function Projects({ section, projectControls }) {
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const projects = projectsFor(section).filter(
    (project) => project.name || project.description || project.demo || project.source,
  );
  const tags = (project) =>
    (project.stack || '')
      .split(/[,;|]+/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  const choices = [...new Set(projects.flatMap(tags))].slice(0, 8);
  const selected = projectControls && choices.includes(filter) ? filter : '';
  const search = projectControls ? query.trim().toLowerCase() : '';
  const results = projects
    .map((project, index) => ({ project, index }))
    .filter(
      ({ project }) =>
        (!selected || tags(project).includes(selected)) &&
        [project.name, project.description, project.stack].some(
          (value) => value?.toLowerCase().includes(search) || !search,
        ),
    );
  return (
    <div>
      {projectControls && projects.length > 2 && (
        <div className="project-search">
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span role="status">
            {results.length} {results.length === 1 ? 'project' : 'projects'}
          </span>
        </div>
      )}
      {projectControls && projects.length > 1 && choices.length > 1 && (
        <div className="project-filters">
          {['', ...choices].map((tag) => (
            <button key={tag} aria-pressed={tag === selected} onClick={() => setFilter(tag)}>
              {tag || 'All projects'}
            </button>
          ))}
        </div>
      )}
      {results.length === 0 && projects.length > 0 && (
        <div className="project-empty">
          <p>No projects match your search and filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('');
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
      <div className="project-grid">
        {results.map(({ project, index }) => (
          <ProjectCard key={index} project={project} number={index} />
        ))}
      </div>
    </div>
  );
}

function EntryDate({ date }) {
  return (
    <span className="folio-entry-date">
      <CalendarDays aria-hidden="true" />
      {date}
    </span>
  );
}

function SkillCards({ text }) {
  const groups = new Map();
  let label = 'Skills';
  for (const line of text
    .trim()
    .split('\n')
    .filter((line) => line.trim())) {
    const grouped = line.match(/^([^:,]{2,40}):\s*(.*)$/);
    if (grouped) label = grouped[1].trim();
    const value = (grouped ? grouped[2] : line).trim();
    if (value) groups.set(label, [...(groups.get(label) || []), value]);
  }
  return (
    <div className="skill-cards">
      {[...groups].map(([name, values]) => (
        <div className="folio-info-card" key={name}>
          {name !== 'Skills' && (
            <strong>
              <Code2 aria-hidden="true" /> {name}
            </strong>
          )}
          <Chips text={values.join('\n')} />
        </div>
      ))}
    </div>
  );
}

function SectionBody({ section, projectControls }) {
  const { title, text } = section;
  if (isProjects(section)) return <Projects section={section} projectControls={projectControls} />;
  if (/skills|technologies|tech stack|languages/i.test(title)) return <SkillCards text={text} />;
  if (/^(links|profiles|socials|linkedin)$/i.test(title) && linksIn(text).length) {
    const rest = text
      .split('\n')
      .filter((line) => !webUrl(line.trim()))
      .join('\n');
    return (
      <div>
        <div className="profile-links">
          {linksIn(text).map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer">
              {new URL(url).hostname.replace(/^www\./, '')} <ExternalLink />
            </a>
          ))}
        </div>
        {rest && (
          <p>
            <LinkedText text={rest} />
          </p>
        )}
      </div>
    );
  }
  const timeline = /experience|education|employment|internships|awards|certifications/i.test(title);
  const Icon = /education/i.test(title)
    ? GraduationCap
    : /awards|certifications/i.test(title)
      ? Award
      : BriefcaseBusiness;
  return (
    <div className={timeline ? 'career-cards' : 'folio-info-card'}>
      {text
        .trim()
        .split(/\n\s*\n/)
        .map((entry, i) => {
          const { title: heading, date, details } = splitDatedEntry(entry);
          return timeline ? (
            <div className="folio-info-card career-card" key={i}>
              <Icon className="career-icon" aria-hidden="true" />
              <div>
                {heading && (
                  <h3>
                    <LinkedText text={heading} />
                  </h3>
                )}
                {date && <EntryDate date={date} />}
                {details && (
                  <p>
                    <LinkedText text={details} />
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p key={i}>
              <LinkedText text={entry} />
            </p>
          );
        })}
    </div>
  );
}

export function PortfolioWork({ sections, index, contact, projectControls }) {
  const reduce = useReducedMotion();
  const [copy, setCopy] = useState('');
  return (
    <>
      <main id="work">
        {sections.map((section, i) => (
          <motion.section
            key={i}
            id={'folio-section-' + i}
            className={isProjects(section) ? 'projects-section' : ''}
            initial={false}
            whileInView={reduce ? undefined : { opacity: [0.45, 1], y: [18, 0] }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.48, ease: 'easeOut' }}
          >
            <h2>
              <small>{index === 4 ? '~/' : String(i + 1).padStart(2, '0')}</small>
              {section.title}
            </h2>
            <SectionBody section={section} projectControls={projectControls} />
          </motion.section>
        ))}
      </main>
      <footer id="folio-contact">
        <div>
          {contact && (
            <>
              <a href={'mailto:' + contact}>
                {contact} <ArrowUpRight />
              </a>
              <button
                aria-label="Copy email"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(contact);
                    setCopy('Copied');
                  } catch {
                    setCopy('Select the email to copy it');
                  }
                }}
              >
                {copy === 'Copied' ? <Check /> : <Copy />}
                <span aria-live="polite">{copy}</span>
              </button>
            </>
          )}
        </div>
        <a href="#folio-top">
          Back to top <ArrowUp />
        </a>
      </footer>
    </>
  );
}

export function ProjectJump({ sections }) {
  const project = sections.findIndex(isProjects);
  return project < 0 ? null : (
    <a className="project-jump" href={'#folio-section-' + project}>
      <Layers /> View projects
    </a>
  );
}
