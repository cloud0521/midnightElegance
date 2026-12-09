import { useEffect } from 'react';
import background from './assets/scripture/midnight-background.webp';
import topBranch from './assets/scripture/gold-top-branch.webp';
import bottomBranch from './assets/scripture/gold-bottom-branch.webp';
import star from './assets/scripture/gold-celestial-star.webp';
import moon from './assets/scripture/gold-crescent-moon.webp';
import divider from './assets/scripture/gold-star-divider.webp';
import rings from './assets/scripture/gold-wedding-rings.webp';
import frameStar from './assets/scripture/gold-frame-star.webp';
import './scripture.css';

const stars = [[27,19],[35,24],[28,27],[38,30],[65,24],[70,28],[63,31],[77,23],[24,74],[31,78],[35,81]];
const revealTime = 1200;

export default function ScriptureIntro({ config, exiting, onContinue, onExit }) {
  useEffect(() => {
    if (exiting) return;
    const timer = setTimeout(onContinue, revealTime + config.readingMs);
    return () => clearTimeout(timer);
  }, [config.readingMs, exiting, onContinue]);


  return <section className={`scripture-intro${exiting ? ' scripture-exiting' : ''}`}
    aria-label="Wedding scripture"
    onAnimationEnd={(event) => {
      if (event.target === event.currentTarget && event.animationName === 'scripture-dissolve') onExit();
    }}>
    <img className="scripture-sky" src={background} width="914" height="1664" alt="" fetchPriority="high" />
    <div className="scripture-composition">
      <div className="scripture-stars" aria-hidden="true">
        {stars.map(([x, y], index) => <i key={x} style={{
          left: x + '%', top: y + '%', '--sparkle-time': 7 + index % 5 + 's', '--sparkle-phase': index * -1.7 + 's',
        }} />)}
      </div>
      <div className="scripture-frame" aria-hidden="true">
        <img className="scripture-frame-star" src={frameStar} width="65" height="70" alt="" />
        <img className="scripture-frame-star scripture-frame-star-bottom" src={frameStar} width="65" height="70" alt="" />
      </div>
      <img className="scripture-top-branch" src={topBranch} width="330" height="370" alt="" />
      <img className="scripture-bottom-branch" src={bottomBranch} width="410" height="385" alt="" />
      <div className="scripture-star"><img src={star} width="106" height="118" alt="" /></div>
      <div className="scripture-moon"><img src={moon} width="224" height="197" alt="" /></div>
      <figure className="scripture-reading">
        <img className="scripture-divider" src={divider} width="325" height="60" alt="" />
        <blockquote><p>{config.lines.map((line, index) =>
          <span key={index}>{index > 0 && ' '}{line}</span>)}</p></blockquote>
        <figcaption>{config.citation}</figcaption>
        <div className="scripture-rings" aria-hidden="true"><img src={rings} width="168" height="88" alt="" /></div>
      </figure>
    </div>
    <button type="button" className="scripture-skip button filled" disabled={exiting} onClick={onContinue}>
      Skip scripture introduction
    </button>
  </section>;
}
