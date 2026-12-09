import { useId, useState } from 'react';
import { CameraOff, ChevronDown, Clock3, Gift, Heart, Users } from 'lucide-react';
import suit from './assets/attire/attire-suit.webp';
import gown from './assets/attire/attire-gown.webp';
import { Flourish, Foil, StationeryDivider, StationeryFrame } from './FinalOrnaments';
import { useStationeryMotion } from './utils/useStationeryMotion';
import { dateLabel } from './utils/date';
import './final-sections.css';

export function AttireGuide({ dressCode, recommendations, palette, note, active, revealed }) {
  const { root, motion } = useStationeryMotion(active, revealed);
  const attire = [
    { label: 'For Him', key: 'Men', art: suit, width: 126, height: 157, alt: 'Illustration of a navy suit' },
    { label: 'For Her', key: 'Women', art: gown, width: 153, height: 166, alt: 'Illustration of a deep purple gown' },
  ];

  return <section ref={root} id="attire" className="final-stationery attire-guide" aria-labelledby="attire-title">
    <div className="stationery-sheet">
      <StationeryFrame />
      <Flourish section="attire" corner="top-left" width={258} height={230} motion={motion('attire-corner-top')} />
      <Flourish section="attire" corner="bottom-right" width={264} height={240} motion={motion('attire-corner-bottom')} />
      <header className="stationery-heading" {...motion('attire-heading')}>
        <p>Attire guide</p><h2 id="attire-title">Kindly dress for our special day.</h2><StationeryDivider />
      </header>
      <div className="attire-composition">
        <div className="attire-figures">
          {attire.map(({ label, key, art, width, height, alt }) => <figure key={key} className="attire-figure" {...motion(`attire:${key}`)}>
            <div className="attire-drawing"><img src={art} width={width} height={height} alt={alt} loading="lazy" /></div>
            <figcaption><h3>{label}</h3><p>{recommendations.find(([name]) => name === key)?.[1]}</p></figcaption>
          </figure>)}
        </div>
        <div className="attire-color-copy" {...motion('attire-colors')}>
          <div className="attire-message"><h3>{dressCode.name}</h3><p>{dressCode.description}</p>{note && <p>{note}</p>}</div>
          {!!palette.length && <div className="attire-colors">
            <h3>Our wedding colors</h3><StationeryDivider />
            <ul aria-label="Wedding colors">{palette.map(([name, color], index) => <li key={name} style={{ '--swatch-color': color, '--swatch-order': index }}>
              <span className="attire-swatch" aria-hidden="true"><Foil /></span><span>{name}</span>
            </li>)}</ul>
          </div>}
        </div>
      </div>
    </div>
  </section>;
}

const noteIcons = { photos: CameraOff, arrival: Clock3, 'plus-one': Users, children: Users };

export function WeddingNotes({ notes, gifts, active, revealed }) {
  const { root, motion } = useStationeryMotion(active, revealed);
  const [openNote, setOpenNote] = useState(null);
  const prefix = useId();
  const items = [
    ...notes.map((note) => ({ ...note, Icon: noteIcons[note.id] || Heart })),
    ...gifts.map(({ id, title, description, details }) => ({ id: `gift-${id}`, question: title,
      answer: [description, details].filter(Boolean).join(' '), Icon: Gift })),
  ];
  if (!items.length) return null;

  return <section ref={root} id="notes" className="final-stationery wedding-notes" aria-labelledby="notes-title">
    <div className="stationery-sheet">
      <StationeryFrame />
      <Flourish section="notes" corner="top-left" width={229} height={189} motion={motion('notes-corner-top')} />
      <Flourish section="notes" corner="bottom-right" width={179} height={207} motion={motion('notes-corner-bottom')} />
      <header className="stationery-heading" {...motion('notes-heading')}>
        <p>Wedding notes</p><h2 id="notes-title">A few gentle reminders.</h2><StationeryDivider />
      </header>
      <div className="notes-accordion" {...motion('notes-list')}>
        {items.map(({ id, question, answer, Icon }) => {
          const questionId = `${prefix}-question-${id}`;
          const panelId = `${prefix}-answer-${id}`;
          const expanded = openNote === id;
          return <div className="stationery-note" key={id}>
            <h3><button type="button" id={questionId} aria-expanded={expanded} aria-controls={panelId}
              onClick={() => setOpenNote(expanded ? null : id)}>
              <Icon className="note-icon" strokeWidth={1.4} size={20} aria-hidden="true" />
              <span>{question}</span><ChevronDown className="note-chevron" size={17} strokeWidth={1.5} aria-hidden="true" />
            </button></h3>
            <div className="stationery-answer" id={panelId} role="region" aria-labelledby={questionId} aria-hidden={!expanded} inert={!expanded}>
              <div><p>{answer}</p></div>
            </div>
          </div>;
        })}
      </div>
    </div>
  </section>;
}

function ClosingRibbon({ className }) {
  const gold = useId();
  const shadow = useId();
  return <svg className={className} viewBox="0 0 420 185" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gold}><stop stopColor="#775336" /><stop offset=".52" stopColor="#ebd29a" /><stop offset="1" stopColor="#aa8249" stopOpacity="0" /></linearGradient>
      <linearGradient id={shadow} x2=".8" y2="1"><stop stopColor="#31223c" /><stop offset="1" stopColor="#080f20" stopOpacity=".1" /></linearGradient>
    </defs>
    <path d="M-5 178C55 23 180 7 420 0H-5Z" fill={`url(#${shadow})`} />
    <path d="M-5 178C55 23 180 7 420 0M-5 135C89 15 206 15 420 5"
      fill="none" stroke={`url(#${gold})`} strokeWidth="1.15" vectorEffect="non-scaling-stroke" />
    <path className="closing-ribbon-glint" d="M-5 178C55 23 180 7 420 0" pathLength="100"
      fill="none" stroke="#f5dfaa" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
  </svg>;
}

export function Closing({ identity, monogram, message, brand, active, revealed }) {
  const { root, motion } = useStationeryMotion(active, revealed);
  return <div className="closing-suite" ref={root}>
    <section className="closing-thanks" aria-labelledby="closing-title" {...motion('closing-scene')}>
      <ClosingRibbon className="closing-ribbon closing-ribbon-start" />
      <ClosingRibbon className="closing-ribbon closing-ribbon-end" />
      <Flourish section="closing" corner="top-right" width={211} height={178} motion={motion('closing-leaves-top')} />
      <Flourish section="closing" corner="bottom-left" width={267} height={180} motion={motion('closing-leaves-bottom')} />
      <div className="closing-editorial">
        <div className="closing-mark">
          {monogram ? <span><img src={monogram} width={167} height={198} alt="" loading="lazy" /><Foil image={monogram} /></span>
            : <p aria-hidden="true">{identity.shortNames}</p>}
        </div>
        <div className="closing-letter stationery-heading">
          <p>Thank you</p><h2 id="closing-title">To our dearest guests.</h2>
          <div className="closing-message">{message || 'Your love, support, and presence mean the world to us. Thank you for being a part of our story and for making this celebration even more meaningful.'}</div>
          <p className="closing-signature">{identity.coupleNames} <span aria-hidden="true">·</span> <time dateTime={identity.weddingDate}>{dateLabel(identity.weddingDate)}</time></p>
          <StationeryDivider />
        </div>
      </div>
    </section>
    <footer className="dreamz-footer" {...motion('closing-footer')}>
      <div className="dreamz-brand"><img src={brand.logo} width="200" height="195" alt="" loading="lazy" />
        <div><p>{brand.name}</p><small>Digital wedding invitations</small></div></div>
      <div className="dreamz-credit"><p>Designed with love <Heart size={13} strokeWidth={1.2} aria-hidden="true" /></p>
        <a href={brand.url} target="_blank" rel="noopener noreferrer">{brand.website}</a></div>
      <p className="dreamz-attribution">{brand.signature}</p>
    </footer>
  </div>;
}
