import { ConnectedActivity } from './ConnectedActivity.jsx';
import { Art } from './Art.jsx';
import { themes } from '../data/portfolio.js';
import { fonts, layoutOptions } from '../data/appearance.js';

import { PortfolioWork, ProjectJump, LinkedText } from './PortfolioWork.jsx';
import { isProjects } from '../data/projects.js';
export function Portfolio({ draft, mini = false }) {
  const appearance = draft.appearance || {};
  const headingFont = Object.hasOwn(fonts, appearance.headingFont)
    ? fonts[appearance.headingFont].family
    : undefined;
  const bodyFont = Object.hasOwn(fonts, appearance.bodyFont)
    ? fonts[appearance.bodyFont].family
    : undefined;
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
  const sections = draft.sections
    .map((section) => {
      if (
        !/^(?:additional information|contact(?: information| details)?)$/i.test(
          section.title.trim(),
        )
      ) {
        return section;
      }
      return {
        ...section,
        text: section.text
          .split('\n')
          .filter((line) => !/^\s*(?:\[[^\]]*\]\(mailto:[^)\s]+\)|mailto:\S+)\s*$/i.test(line))
          .join('\n'),
      };
    })
    .filter(
      (section) =>
        section.text.trim() ||
        section.projects?.some((p) => p.name || p.description || p.source || p.demo),
    );
  const terminal = index === 4,
    press = index === 9;
  const title = <h1>{name}</h1>;
  const role = draft.role && <h3>{draft.role}</h3>;
  const bio = draft.bio && (
    <p className="intro">
      <LinkedText text={draft.bio} />
    </p>
  );
  const emailAction = draft.contact && (
    <a className="contact" href={'mailto:' + draft.contact}>
      {terminal ? '$ contact' : 'Get in touch'} ↗
    </a>
  );
  const contact = mini ? (
    emailAction
  ) : (
    <div className="hero-actions">
      <ProjectJump sections={sections} />
      {emailAction}
    </div>
  );
  const links = sections
    .map((s, i) => ({
      label: isProjects(s)
        ? 'Projects'
        : /experience/i.test(s.title)
          ? 'Experience'
          : /skills/i.test(s.title)
            ? 'Skills'
            : /links|profiles/i.test(s.title)
              ? 'Profiles'
              : '',
      i,
    }))
    .filter((item) => item.label)
    .filter((item, i, all) => all.findIndex((x) => x.label === item.label) === i)
    .slice(0, 4);
  const figure = (
    <figure>{draft.photo ? <img src={draft.photo} alt={name} /> : <Art index={index} />}</figure>
  );
  const header = (
    <header>
      <strong>{press ? 'The Portfolio' : terminal ? '● ● ●' : initials + '.'}</strong>
      <div>
        {!mini && links.length
          ? links.map(({ label, i }) => (
              <a key={i} href={'#folio-section-' + i}>
                {terminal ? './' : ''}
                {label}
              </a>
            ))
          : sections.length > 0 && <a href="#work">{terminal ? './work' : 'Work'}</a>}
        {!mini && draft.activity?.length > 0 && <a href="#connected-activity">Activity</a>}
        {draft.contact && (
          <a href={mini ? 'mailto:' + draft.contact : '#folio-contact'}>
            {terminal ? './contact' : 'Contact ↗'}
          </a>
        )}
      </div>
    </header>
  );
  const mastHeader = mini ? (
    header
  ) : terminal ? (
    <header aria-hidden="true">
      <strong>● ● ●</strong>
    </header>
  ) : null;
  let hero;
  if (terminal)
    hero = (
      <div className="console-window">
        {mastHeader}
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
        {mastHeader}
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
        {mastHeader}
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
        {mastHeader}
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
        data-heading-font={headingFont ? appearance.headingFont : undefined}
        data-navigation={
          Object.hasOwn(layoutOptions.navigation, appearance.navigation)
            ? appearance.navigation
            : undefined
        }
        data-cards={
          Object.hasOwn(layoutOptions.cards, appearance.cards) ? appearance.cards : undefined
        }
        style={{
          '--paper': paper,
          '--ink': ink,
          '--a': draft.accent || accent,
          '--custom-heading': headingFont,
          fontFamily: bodyFont,
        }}
      >
        <div className="folio-inner" id={mini ? undefined : 'folio-top'}>
          {!mini && (
            <nav className="folio-nav" aria-label="Portfolio navigation">
              {header}
            </nav>
          )}
          <div className="mast">{hero}</div>
          {!mini && draft.activity?.length > 0 && <ConnectedActivity items={draft.activity} />}
          {!mini && (
            <PortfolioWork
              sections={sections}
              index={index}
              contact={draft.contact}
              projectControls={appearance.projectControls !== false}
            />
          )}
        </div>
      </article>
    </div>
  );
}
