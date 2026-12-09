import { ChevronLeft, Menu, Music2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import './navigation.css';

const ribbonPath = 'M0 15 C90 14 119 4 230 4 S403 17 600 17 S862 4 970 4 S1110 14 1200 15';

function Ribbon() {
  const gold = useId();
  const shine = useId();
  const mask = useId();

  return <svg className="header-ribbon" viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gold}>
        <stop stopColor="#C9AB72" stopOpacity="0" />
        <stop offset=".14" stopColor="#C9AB72" stopOpacity=".78" />
        <stop offset=".30" stopColor="#E0C99A" />
        <stop offset=".50" stopColor="#B59861" />
        <stop offset=".70" stopColor="#E0C99A" />
        <stop offset=".86" stopColor="#C9AB72" stopOpacity=".78" />
        <stop offset="1" stopColor="#C9AB72" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={shine}>
        <stop stopColor="#F5EFE5" stopOpacity="0" />
        <stop offset=".5" stopColor="#F5EFE5" stopOpacity=".72" />
        <stop offset="1" stopColor="#F5EFE5" stopOpacity="0" />
      </linearGradient>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="22">
        <path d={ribbonPath} fill="none" stroke="white" strokeWidth="1.65" vectorEffect="non-scaling-stroke" />
      </mask>
    </defs>
    <path d={ribbonPath} fill="none" stroke={`url(#${gold})`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    <g mask={`url(#${mask})`}>
      <rect className="ribbon-reflection" x="-170" y="0" width="170" height="22" fill={`url(#${shine})`} />
    </g>
  </svg>;
}

function focusDestination(event, id) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const section = document.getElementById(id);
  if (section) {
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  }
}

export default function InvitationNav({ names, showStory, showGallery, showEntourage, showNotes, hasMusic, playing, onSound, onBack }) {
  const [expanded, setExpanded] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();
  const links = [
    showStory && ['story', 'Our Story', true],
    showGallery && ['moments', 'Captured Moments', true],
    showEntourage && ['entourage', 'Wedding Entourage'],
    ['details', 'Wedding Day', true],
    ['attire', 'Attire Guide'],
    showNotes && ['notes', 'Wedding Notes'],
    ['rsvp', 'RSVP'],
  ].filter(Boolean);

  useEffect(() => {
    if (!expanded) return;
    const dismissOutside = (event) => {
      if (!container.current?.contains(event.target)) setExpanded(false);
    };
    const dismissWithEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setExpanded(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissWithEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissWithEscape);
    };
  }, [expanded]);

  return <header className="site-header" ref={container} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
  }}>
    <div className="header-bar">
      <div className="header-start">
        <button className="header-icon" type="button" aria-label="Back to opening invitation" onClick={onBack}>
          <ChevronLeft size={22} strokeWidth={1.55} aria-hidden="true" />
        </button>
        <nav className="header-desktop-links" aria-label="Invitation highlights">
          {links.filter(([, , desktop]) => desktop).map(([id, label]) =>
            <a key={id} href={`#${id}`} onClick={(event) => focusDestination(event, id)}>{label}</a>)}
        </nav>
      </div>
      <span className="header-names" title={names}>{names}</span>
      <div className="header-end">
        <a className="header-rsvp" href="#rsvp" onClick={(event) => focusDestination(event, 'rsvp')}>RSVP</a>
        {hasMusic && <button className="header-icon header-music" type="button" data-playing={playing}
          aria-label={playing ? 'Pause music' : 'Play music'} onClick={onSound}>
          <Music2 size={20} strokeWidth={1.55} aria-hidden="true" />
        </button>}
        <button className="header-icon" ref={trigger} type="button" aria-label={expanded ? 'Close navigation' : 'Open navigation'}
          aria-controls={panelId} aria-expanded={expanded} onClick={() => setExpanded((open) => !open)}>
          {expanded ? <X size={22} strokeWidth={1.55} aria-hidden="true" />
            : <Menu size={22} strokeWidth={1.55} aria-hidden="true" />}
        </button>
      </div>
    </div>
    <Ribbon />
    <nav id={panelId} className="header-menu" aria-label="Invitation sections" hidden={!expanded}>
      <ul>{links.map(([id, label]) => <li key={id}>
        <a href={`#${id}`} onClick={(event) => {
          focusDestination(event, id);
          setExpanded(false);
        }}>{label}</a>
      </li>)}</ul>
    </nav>
  </header>;
}
