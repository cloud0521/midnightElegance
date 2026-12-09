import { useEffect, useRef, useState } from 'react';
import ornament from './assets/countdown/midnight-countdown-floral-divider.webp';
import './countdown.css';

function remaining(target, now = Date.now()) {
  return Number.isFinite(target) ? Math.max(0, Math.ceil((target - now) / 1000)) : 0;
}

function useClock(target) {
  const [clock, setClock] = useState(() => ({ current: remaining(target), previous: null }));
  useEffect(() => {
    let timer;
    function refresh(animate) {
      clearTimeout(timer);
      const now = Date.now();
      const value = remaining(target, now);
      setClock((last) => {
        if (value === last.current && (animate || last.previous === null)) return last;
        return {
          current: value,
          previous: animate && last.current - value === 1 ? last.current : null,
        };
      });
      if (value && !document.hidden) {
        const delay = (target - now) % 1000 || 1000;
        timer = setTimeout(() => refresh(true), delay);
      }
    }
    const sync = () => refresh(false);
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, [target]);
  return clock;
}

const units = [
  ['Days', (seconds) => Math.floor(seconds / 86400)],
  ['Hours', (seconds) => Math.floor(seconds / 3600) % 24],
  ['Minutes', (seconds) => Math.floor(seconds / 60) % 60],
  ['Seconds', (seconds) => seconds % 60],
];

function Digits({ value, previous }) {
  const slots = Math.max(value.length, previous.length);
  const currentDigits = value.padStart(slots);
  const previousDigits = previous.padStart(slots);

  return <span className="countdown-digits" style={{ '--digit-count': slots }} aria-hidden="true">
    {Array.from(currentDigits, (digit, index) => {
      const from = previousDigits[index];
      return <span className="countdown-digit" key={slots - index}>
        {digit === from ? <span className="digit-static">{digit}</span>
          : <span className="digit-roll" key={`${from}-${digit}`}>
            <span className="digit-out">{from}</span>
            <span className="digit-in">{digit}</span>
          </span>}
      </span>;
    })}
  </span>;
}

export function Countdown({ date, active, revealed }) {
  const target = new Date(date).getTime();
  const clock = useClock(target);
  const section = useRef(null);
  const [visible, setVisible] = useState(false);
  const [entrance, setEntrance] = useState(() => revealed.current ? 'seen' : 'waiting');

  useEffect(() => {
    if (!active) return;
    if (!('IntersectionObserver' in window)) {
      revealed.current = true;
      setEntrance('seen');
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && !revealed.current) {
        revealed.current = true;
        setEntrance('playing');
      }
    }, { threshold: 0.14 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [active, revealed]);

  return <section ref={section} className="countdown-section" data-entrance={entrance} data-visible={visible}
    id="save" aria-labelledby="save-title">
    <div className="countdown-content">
      <h2 className="countdown-heading" id="save-title"><span>Countdown to our wedding</span></h2>
      {clock.current ? <dl className="countdown-grid">
        {units.map(([label, read]) => {
          const value = String(read(clock.current)).padStart(2, '0');
          const animate = visible && clock.previous !== null;
          const previous = animate ? String(read(clock.previous)).padStart(2, '0') : value;
          return <div key={label} className="countdown-unit">
            <dt>{label}</dt>
            <dd><span className="sr-only">{value}</span><Digits value={value} previous={previous} /></dd>
          </div>;
        })}
      </dl> : <p className="countdown-finished">Our wedding day has arrived.</p>}
      <figure className="countdown-ornament" aria-hidden="true">
        <img src={ornament} width="1539" height="262" alt="" />
        <span className="countdown-metal"><i /></span>
      </figure>
    </div>
  </section>;
}
