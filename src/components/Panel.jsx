import { PROFILE, CONTENT } from '../content.js';
import { PANEL_WIDTH, PANEL_MAX_FRACTION, PANEL_GUTTER } from '../constants.js';

/* ============================================================
   The part React makes dramatically nicer.

   In the plain-JS version this was ~60 lines of createElement and
   appendChild. Here the markup is visible in the shape of the code,
   and each content type is its own little component.
   ============================================================ */

function ExternalLink({ href, children }) {
  // mailto: should open the mail client, not a blank tab.
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {children}
    </a>
  );
}

function Paragraphs({ body }) {
  // `key` lets React tell list items apart between renders. Index is fine
  // here only because this list never reorders.
  return body.map((text, i) => <p key={i}>{text}</p>);
}

function ExperienceList({ entries }) {
  return entries.map(entry => (
    <div className="entry" key={entry.role + entry.org}>
      <div className="entry-head">
        <span className="entry-title">{entry.role} · </span>
        <span className="entry-org">{entry.org}</span>
        <span className="entry-period">{entry.period}</span>
      </div>
      <p className="entry-detail">{entry.detail}</p>
    </div>
  ));
}

function ProjectList({ entries }) {
  return entries.map(entry => (
    <div className="entry" key={entry.id}>
      <div className="entry-head">
        {entry.url
          ? <ExternalLink href={entry.url}>{entry.name}</ExternalLink>
          : <>
              <span className="entry-title">{entry.name}</span>
              <span className="entry-period">no link yet</span>
            </>}
      </div>
      <p className="entry-detail">{entry.blurb}</p>
      <div className="path-hint">projects/{entry.id}</div>
    </div>
  ));
}

function ContactList({ links }) {
  return links.map(link => (
    <div className="link-row" key={link.label}>
      <span className="link-label">{link.label}</span>
      <ExternalLink href={link.url}>
        {link.url.replace(/^mailto:/, '')}
      </ExternalLink>
    </div>
  ));
}

function SectionBody({ sectionKey }) {
  const section = CONTENT[sectionKey];

  return (
    <>
      {section.body && <Paragraphs body={section.body} />}

      {section.list && (
        <ul>
          {section.list.map(item => <li key={item}>{item}</li>)}
        </ul>
      )}

      {sectionKey === 'experience' && <ExperienceList entries={section.entries} />}
      {sectionKey === 'projects'   && <ProjectList    entries={section.entries} />}
      {sectionKey === 'contact'    && <ContactList    links={section.links} />}
    </>
  );
}

export default function Panel({ sectionKey, onClose }) {
  const isProfile = sectionKey === PROFILE.id;
  const title = isProfile ? PROFILE.name : CONTENT[sectionKey].label;

  return (
    // Position comes from constants.js rather than CSS, because Graph needs
    // the same numbers to work out how much room it has left.
    <div
      className="panel"
      style={{
        top: PANEL_GUTTER,
        right: PANEL_GUTTER,
        bottom: PANEL_GUTTER,
        width: `min(${PANEL_WIDTH}px, ${PANEL_MAX_FRACTION * 100}%)`,
      }}
    >
      <header className="panel-header">
        <h2 className="panel-title">{title}</h2>
        <button className="panel-close" onClick={onClose} aria-label="Close panel">
          ×
        </button>
      </header>

      <div className="panel-body">
        {isProfile
          ? <>
              <p className="entry-period">{PROFILE.tagline}</p>
              <Paragraphs body={PROFILE.body} />
            </>
          : <SectionBody sectionKey={sectionKey} />}
      </div>
    </div>
  );
}
