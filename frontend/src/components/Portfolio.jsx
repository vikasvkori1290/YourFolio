import { Art } from './Art.jsx';
import { themes } from '../data/portfolio.js';

function LinkedText({ text }) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, index) =>
    index % 2 ? (
      <a key={index} href={part} target="_blank" rel="noreferrer">
        {part} ↗
      </a>
    ) : (
      part
    ),
  );
}

function Work({ sections, index }) {
  return (
    <main id="work">
      {sections.map(({ title, text }, number) => (
        <section key={number}>
          <h2>
            <small>{index === 4 ? '~/' : String(number + 1).padStart(2, '0')}</small>
            {title}
          </h2>
          <div>
            {text
              .trim()
              .split(/\n\s*\n/)
              .map((entry, key) => (
                <p key={key}>
                  <LinkedText text={entry} />
                </p>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}

export function Portfolio({ draft, mini = false }) {
  const index = draft.theme || 0;
  const [, paper, ink, accent] = themes[index];
  const name = draft.name || 'Your name';
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  const sections = draft.sections.filter((section) => section.text.trim());
  const terminal = index === 4,
    press = index === 9;
  const title = <h1>{name}</h1>;
  const role = draft.role && <h3>{draft.role}</h3>;
  const bio = draft.bio && <p className="intro">{draft.bio}</p>;
  const contact = draft.contact && (
    <a className="contact" href={'mailto:' + draft.contact}>
      {terminal ? '$ contact' : 'Get in touch'} ↗
    </a>
  );
  const figure = (
    <figure>{draft.photo ? <img src={draft.photo} alt={name} /> : <Art index={index} />}</figure>
  );
  const header = (
    <header>
      <strong>{press ? 'The Portfolio' : terminal ? '● ● ●' : initials + '.'}</strong>
      <div>
        {sections.length > 0 && <a href="#work">{terminal ? './work' : 'Work'}</a>}
        {draft.contact && (
          <a href={'mailto:' + draft.contact}>{terminal ? './contact' : 'Contact ↗'}</a>
        )}
      </div>
    </header>
  );
  let hero;
  if (terminal)
    hero = (
      <div className="console-window">
        {header}
        <div className="prompt">
          {draft.photo && <img src={draft.photo} alt={name} />}
          <code>$ whoami</code>
          {title}
          {role}
          <code>$ cat about.md</code>
          {bio}
          {contact}
        </div>
      </div>
    );
  else if (press)
    hero = (
      <>
        {header}
        {title}
        <div className="byline">
          {role}
          <span>Personal edition</span>
        </div>
        <div className="columns">
          <div>
            {bio}
            {contact}
          </div>
          {draft.photo ? figure : <blockquote aria-hidden="true">{initials}</blockquote>}
        </div>
      </>
    );
  else if (index === 8)
    hero = (
      <>
        {header}
        <div className="tiles">
          <div>
            {role}
            {title}
          </div>
          {figure}
          <div>{bio}</div>
          {contact}
        </div>
      </>
    );
  else
    hero = (
      <>
        {header}
        <div className="cover">
          {figure}
          <div className="identity">
            {[0, 5, 7, 11].includes(index) ? (
              <>
                {role}
                {title}
              </>
            ) : (
              <>
                {title}
                {role}
              </>
            )}
          </div>
          <div className="summary">
            {bio}
            {contact}
          </div>
        </div>
      </>
    );
  return (
    <div className={'frame' + (mini ? ' mini' : '')}>
      <article
        className={'folio t' + index}
        style={{ '--paper': paper, '--ink': ink, '--a': draft.accent || accent }}
      >
        <div className="folio-inner">
          <div className="mast">{hero}</div>
          {!mini && <Work sections={sections} index={index} />}
        </div>
      </article>
    </div>
  );
}
