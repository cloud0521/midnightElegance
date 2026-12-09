import { Fragment, useEffect, useRef, useState } from 'react';
import topLeaves from './assets/entourage/entourage-gold-top-left.webp';
import bottomLeaves from './assets/entourage/entourage-gold-bottom-right.webp';
import './entourage.css';

const rolesByRow = [
  ['Parents of the Bride', 'Parents of the Groom'],
  ['Principal Sponsors', 'Secondary Sponsors'],
  ['Maid of Honor', 'Best Man'],
  ['Bridesmaids', 'Groomsmen'],
  ['Candle Sponsors', 'Veil Sponsors', 'Cord Sponsors'],
];

function arrangeRoles(people) {
  const groups = new Map();
  for (const person of people) {
    const key = person.role.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, { key, name: person.role, members: [] });
    groups.get(key).members.push(person);
  }

  const rows = rolesByRow.map((roles) => roles.flatMap((role) => {
    const key = role.toLowerCase();
    const group = groups.get(key);
    groups.delete(key);
    return group ? [group] : [];
  })).filter((row) => row.length);
  return [...rows, ...Array.from(groups.values(), (group) => [group])];
}

function ProgramFrame() {
  return <div className="program-frame" aria-hidden="true">
    {['tl', 'tr', 'bl', 'br'].map((corner) => <svg className={`program-corner program-corner-${corner}`} key={corner}
      width="48" height="48" viewBox="0 0 48 48" fill="none" focusable="false">
      <path d="M.55 48V33Q27 30 33 .55H48 M5 48V37Q31 35 37 5H48"
        stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>)}
    {['top', 'bottom', 'left', 'right'].map((side) => <span className={`program-edge program-edge-${side}`} key={side}>
      <i className="frame-diamond" />
      {side === 'top' && <span className="program-edge-glint"><i /></span>}
    </span>)}
  </div>;
}

function Foliage({ corner, art, width, height, motion }) {
  return <div className={`program-foliage program-foliage-${corner}`} {...motion} aria-hidden="true">
    <img src={art} width={width} height={height} alt="" loading="lazy" />
    <span className="program-foil" style={{ '--program-mask': `url("${art}")` }}><i /></span>
  </div>;
}

function DiamondDivider({ motion }) {
  return <div className="program-divider" {...motion} aria-hidden="true"><i /></div>;
}

export default function Entourage({ people, active, revealed }) {
  const section = useRef(null);
  const [seenOnMount] = useState(() => new Set(revealed.current));
  const rows = arrangeRoles(people);

  useEffect(() => {
    if (!active) return;
    const parts = section.current.querySelectorAll('[data-program-part]');
    if (!('IntersectionObserver' in window)) {
      for (const part of parts) part.dataset.programEntrance = 'seen';
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.dataset.programVisible = String(isIntersecting);
        if (!isIntersecting || target.dataset.programEntrance !== 'waiting') continue;
        revealed.current.add(target.dataset.programPart);
        target.dataset.programEntrance = 'playing';
      }
    });
    for (const part of parts) observer.observe(part);
    return () => observer.disconnect();
  }, [active, people, revealed]);

  function motion(id) {
    return {
      'data-program-part': id,
      'data-program-entrance': seenOnMount.has(id) ? 'seen' : 'waiting',
    };
  }

  return <section ref={section} className="entourage-program" id="entourage" aria-labelledby="entourage-title">
    <div className="program-sheet">
      <div className="program-frame-layer" {...motion('frame')}><ProgramFrame /></div>
      <Foliage corner="top" art={topLeaves} width={265} height={260} motion={motion('top-leaves')} />
      <header className="program-heading" {...motion('heading')}>
        <p>Our wedding entourage</p><h2 id="entourage-title">By our side.</h2>
      </header>
      <div className="program-groups">
        {rows.map((row) => {
          const key = row[0].key;
          return <Fragment key={key}>
            <DiamondDivider motion={motion(`divider:${key}`)} />
            <div className="program-row" data-columns={row.length} {...motion(`row:${key}`)}>
              {row.map(({ key, name, members }) => <section className="program-role" key={key}>
                <h3>{name}</h3>
                <ul>{members.map((member) => <li key={member.id}>{member.name}</li>)}</ul>
              </section>)}
            </div>
          </Fragment>;
        })}
        <DiamondDivider motion={motion('closing-divider')} />
      </div>
      <Foliage corner="bottom" art={bottomLeaves} width={295} height={290} motion={motion('bottom-leaves')} />
    </div>
  </section>;
}
