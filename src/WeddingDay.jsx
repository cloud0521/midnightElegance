import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { dateLabel } from './utils/date';
import './wedding-day.css';

const artUrls = import.meta.glob('./assets/wedding-day/*.webp', { eager: true, query: '?url', import: 'default' });
function artwork(name, width, height) {
  return { src: artUrls[`./assets/wedding-day/${name}.webp`], mask: artUrls[`./assets/wedding-day/${name}-mask.webp`], width, height };
}

const floral = {
  top: artwork('floral-top', 1024, 130),
  bottom: artwork('floral-bottom', 1024, 198),
  'left-upper': artwork('floral-left-upper', 110, 390),
  'right-upper': artwork('floral-right-upper', 110, 390),
  'left-lower': artwork('floral-left-lower', 105, 315),
  'right-lower': artwork('floral-right-lower', 105, 315),
};
const venueStyles = [
  { id: 'ceremony', label: 'Church ceremony', demo: artwork('church-gold', 464, 273) },
  { id: 'reception', label: 'Reception', demo: artwork('reception-gold', 652, 193) },
];

function Ornament({ art, className, motion }) {
  return <div className={className} {...motion} aria-hidden="true">
    <span className="day-ornament-art">
      <img src={art.src} width={art.width} height={art.height} alt="" loading="lazy" decoding="async" />
      {art.mask && <span className="day-foil" style={{ '--day-mask': `url("${art.mask}")` }}><i /></span>}
    </span>
  </div>;
}

function Vine({ side }) {
  return <svg className={`day-vine day-vine-${side}`} viewBox="0 0 9 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M4.5 0 C4.5 20 3.6 37 3.9 55 S4.5 86 4.5 100" fill="none"
      stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
  </svg>;
}

function Divider({ motion, className = '' }) {
  return <div className={`day-divider ${className}`} {...motion} aria-hidden="true"><i /></div>;
}

function Sprig() {
  return <svg className="day-sprig" viewBox="0 0 27 12" width="25" height="12" fill="none" aria-hidden="true" focusable="false">
    <path d="M1 11C9 11 16 7 25 2M9 10Q4 4 3 3Q10 4 11 9M15 7Q12 1 13 1Q19 3 17 6M15 8Q21 8 26 5Q24 10 17 9"
      stroke="currentColor" strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function directionsUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function Venue({ venue, config, motion }) {
  const link = directionsUrl(venue.mapUrl);
  const date = venue.dateTime ? dateLabel(venue.dateTime) : null;
  const time = venue.timeLabel || (venue.dateTime ? dateLabel(venue.dateTime, { timeStyle: 'short' }) : null);

  return <article className={`day-venue day-venue-${config.id}`} {...motion(config.id)}>
    <div className="day-architecture-slot">
      <Ornament art={venue.artwork || config.demo} className="day-architecture" />
    </div>
    <div className="day-venue-info">
      <h3><Sprig /><span>{config.label}</span><Sprig /></h3>
      {(date || time) && <time className="day-when" dateTime={venue.dateTime || undefined}>
        {date && <span><CalendarDays size={17} strokeWidth={1.4} aria-hidden="true" />{date}</span>}
        {time && <span><Clock3 size={17} strokeWidth={1.4} aria-hidden="true" />{time}</span>}
      </time>}
      {venue.venue && <p className="day-venue-name">{venue.venue}</p>}
      {venue.address && <p className="day-address">{venue.address}</p>}
      {link && <a className="day-directions" href={link} target="_blank" rel="noopener noreferrer"
        aria-label={venue.venue ? `Get directions to ${venue.venue}` : undefined}>
        Get directions <ArrowUpRight size={15} strokeWidth={1.45} aria-hidden="true" />
      </a>}
    </div>
  </article>;
}

export default function WeddingDay({ schedule, active, revealed }) {
  const section = useRef(null);
  const [seenOnMount] = useState(() => new Set(revealed.current));
  const venues = venueStyles.filter(({ id }) => schedule[id]);

  useEffect(() => {
    if (!active || !section.current) return;
    const parts = section.current.querySelectorAll('[data-day-part]');
    if (!('IntersectionObserver' in window)) {
      for (const node of parts) node.dataset.dayEntrance = 'seen';
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.dataset.dayVisible = String(isIntersecting);
        if (!isIntersecting || target.dataset.dayEntrance !== 'waiting') continue;
        revealed.current.add(target.dataset.dayPart);
        target.dataset.dayEntrance = 'playing';
      }
    });
    for (const node of parts) observer.observe(node);
    return () => observer.disconnect();
  }, [active, schedule, revealed]);

  function motion(id) {
    return { 'data-day-part': id, 'data-day-entrance': seenOnMount.has(id) ? 'seen' : 'waiting' };
  }

  if (!venues.length) return null;
  return <section id="details" ref={section} className="wedding-day" aria-labelledby="details-title">
    <div className="day-layout">
      <div className="day-floral-border" aria-hidden="true">
        <Vine side="left" /><Vine side="right" />
        {Object.entries(floral).map(([position, art]) => <Ornament key={position}
          motion={motion(`floral:${position}`)} art={art} className={`day-floral day-floral-${position}`} />)}
      </div>
      <header className="day-heading" {...motion('heading')}>
        <p>Celebrate with us</p><h2 id="details-title">The wedding day.</h2>
      </header>
      <Divider motion={motion('heading-divider')} />
      <div className="day-venues" data-columns={venues.length}>
        <Venue config={venues[0]} venue={schedule[venues[0].id]} motion={motion} />
        {venues[1] && <>
          <Divider motion={motion('between-venues')} className="day-between" />
          <Venue config={venues[1]} venue={schedule[venues[1].id]} motion={motion} />
        </>}
      </div>
      <Divider motion={motion('closing-divider')} />
    </div>
  </section>;
}
