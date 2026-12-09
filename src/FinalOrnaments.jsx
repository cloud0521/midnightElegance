const florals = import.meta.glob('./assets/{attire,notes,rsvp,closing}/*floral*.webp', { eager: true, query: '?url', import: 'default' });

export function Foil({ image }) {
  return <span className="stationery-foil" style={image ? { '--stationery-mask': `url("${image}")` } : undefined}
    aria-hidden="true"><i /></span>;
}

export function Flourish({ section, corner, width, height, motion }) {
  const src = florals[`./assets/${section}/${section}-floral-${corner}.webp`];
  return <div className={`stationery-floral floral-${corner}`} aria-hidden="true" {...motion}>
    <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />
  </div>;
}

export function StationeryDivider() {
  return <span className="stationery-divider" aria-hidden="true"><i /></span>;
}

export function StationeryFrame({ clipped = false }) {
  return <span className={`stationery-frame${clipped ? ' stationery-frame-clipped' : ''}`} aria-hidden="true"><i /></span>;
}
