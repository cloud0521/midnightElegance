import { ChevronRight } from 'lucide-react';
import { preload } from 'react-dom';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useWeddingExperience } from './contexts/WeddingExperienceContext';
import { midnight } from './data/midnight';
import { Countdown } from './Countdown';
import { dateLabel } from './utils/date';
import Gallery, { Photo } from './Gallery';
import Rsvp from './Rsvp';
import InvitationNav from './InvitationNav';
import LoveStory from './LoveStory';
import Entourage from './Entourage';
import WeddingDay from './WeddingDay';
import { AttireGuide, WeddingNotes, Closing } from './FinalSections';
import ScriptureIntro from './ScriptureIntro';

import openingBackground from './assets/opening/midnight-background.webp';
import openingDivider from './assets/opening/gold-star-divider.webp';
import openingButtonFrame from './assets/opening/gold-button-frame.webp';
import './opening.css';
import heroBackground from './assets/hero/hero-midnight-background.webp';
import topFloral from './assets/hero/floral-top-left.webp';
import bottomFloral from './assets/hero/floral-bottom-right.webp';
import './hero.css';

const openingPortraitSizes = '(min-width: 741px) min(72vw, 740px), 100vw';

function HeroFrame() {
  const gold = useId();
  const floralCutout = useId();
  const frameMask = useId();
  return <svg className="hero-frame" viewBox="0 0 400 700" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gold} x1="0%" y1="18%" x2="100%" y2="90%">
        <stop stopColor="#92703F" />
        <stop offset=".26" stopColor="#F3DBAD" />
        <stop offset=".59" stopColor="#C9AB72" />
        <stop offset=".82" stopColor="#E0C99A" />
        <stop offset="1" stopColor="#92703F" />
      </linearGradient>
      <radialGradient id={floralCutout}>
        <stop offset=".42" stopColor="black" />
        <stop offset="1" stopColor="white" />
      </radialGradient>
      <mask id={frameMask} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="700">
        <rect width="400" height="700" fill="white" />
        <ellipse cx="65" cy="47" rx="76" ry="43" fill={`url(#${floralCutout})`} />
        <ellipse cx="301" cy="606" rx="79" ry="47" fill={`url(#${floralCutout})`} />
      </mask>
    </defs>
    <g fill="none" stroke={`url(#${gold})`} strokeLinejoin="round" mask={`url(#${frameMask})`}>
      <polygon points="49,59 256,21 376,154 364,438 318,562 134,614 36,502 20,166"
        strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      <polygon points="67,67 191,24 318,42 387,330 339,520 245,626 82,581 8,326"
        strokeWidth="1.15" vectorEffect="non-scaling-stroke" />
    </g>
  </svg>;
}

function Opening({ experience, portrait, monogram, phase, onOpen, onExit }) {
  const { identity } = experience;
  const heading = useRef(null);

  useEffect(() => {
    if (phase === 'sealed') heading.current?.focus({ preventScroll: true });
  }, [phase]);

  return <div className={`opening${phase === 'opening' ? ' departing' : ''}`} inert={phase !== 'sealed'}
    onAnimationEnd={(event) => {
      if (event.currentTarget === event.target && event.animationName === 'opening-dissolve') onExit();
    }}>
    <img className="opening-sky" src={openingBackground} alt="" width="947" height="1661" />
    <div className="opening-layout">
      <header className="opening-letter">
        {monogram
          ? <span className="opening-monogram opening-foil" style={{ '--foil-image': `url("${monogram}")` }}>
            <img src={monogram} alt="" width="167" height="198" />
          </span>
          : <span className="opening-monogram-text" aria-hidden="true">{identity.shortNames}</span>}
        <p className="opening-kicker">The wedding of</p>
        <h1 tabIndex={-1} ref={heading}>{identity.coupleNames}</h1>
        <img className="opening-divider" src={openingDivider} alt="" width="394" height="36" />
        <time className="invitation-date" dateTime={identity.weddingDate}>{dateLabel(identity.weddingDate)}</time>
      </header>
      <figure className="opening-portrait">
        <Photo photo={portrait} sizes={openingPortraitSizes} priority />
      </figure>
      <button type="button" className="open-button opening-foil" onClick={onOpen} disabled={phase !== 'sealed'}
        style={{ '--foil-image': `url("${openingButtonFrame}")` }}>
        <img src={openingButtonFrame} alt="" width="595" height="143" />
        <span>Open invitation</span>
      </button>
    </div>
  </div>;
}

export default function App() {
  const experience = useWeddingExperience();
  const { identity, opening, schedule, gallery, entourage = [], gifts = [], faqs = [], rsvp, assets } = experience;
  const [phase, setPhase] = useState('scripture');
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audio = useRef(null);
  const heading = useRef(null);
  const main = useRef(null);
  const countdownRevealed = useRef(false);
  const storyRevealed = useRef(new Set());
  const galleryRevealed = useRef(false);
  const entourageRevealed = useRef(new Set());
  const weddingDayRevealed = useRef(new Set());
  const finalSectionsRevealed = useRef(new Set());
  const rsvpPrompted = useRef(false);
  const date = identity.weddingDate;
  const portrait = gallery.find((photo) => photo.id === midnight.photos.cover) ?? gallery[0] ?? { src: assets.heroNoBorder, alt: identity.coupleNames };
  const openingPortrait = gallery.find((photo) => photo.id === midnight.opening.photoId) ?? portrait;
  const openingMonogram = midnight.opening.monogram;
  const entered = phase === 'entered';
  const showingScripture = phase === 'scripture' || phase === 'scripture-exiting';

  useEffect(() => {
    for (const src of [openingBackground, openingDivider, openingButtonFrame, openingMonogram, heroBackground, topFloral, bottomFloral]) {
      if (src) preload(src, { as: 'image' });
    }
    preload(openingPortrait.src, {
      as: 'image',
      imageSrcSet: openingPortrait.srcSet,
      imageSizes: openingPortrait.srcSet ? openingPortraitSizes : undefined,
    });
  }, [openingMonogram, openingPortrait.src, openingPortrait.srcSet]);

  const continueFromScripture = useCallback(() => {
    setPhase((current) => current === 'scripture' ? 'scripture-exiting' : current);
  }, []);

  function finishScripture() {
    setPhase((current) => current === 'scripture-exiting' ? 'sealed' : current);
  }

  function openInvitation() {
    if (phase !== 'sealed') return;
    if (audio.current) {
      audio.current.volume = 0.3;
      void audio.current.play().catch(() => setAudioError(true));
    }
    setPhase(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'entered' : 'opening');
  }

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  useEffect(() => {
    if (!entered) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = previousOverflow; };
    }
    const target = location.hash.slice(1);
    const anchor = document.getElementById(target === 'verse' ? 'save' : target);
    if (anchor && main.current?.contains(anchor)) {
      anchor.scrollIntoView({ behavior: 'instant' });
    } else {
      heading.current?.focus({ preventScroll: true });
    }
  }, [entered]);

  function returnToOpening() {
    audio.current?.pause();
    setPhase('sealed');
  }

  async function toggleSound() {
    if (!audio.current.paused) {
      audio.current.pause();
      return;
    }
    setAudioError(false);
    try { await audio.current.play(); } catch { setAudioError(true); }
  }

  return <>
    {opening.musicSrc && <audio ref={audio} src={opening.musicSrc} preload="none" loop
      onPlay={() => { setPlaying(true); setAudioError(false); }} onPause={() => setPlaying(false)} onError={() => setAudioError(true)} />}
    {(entered || phase === 'opening') && <div className={`invitation${entered ? '' : ' invitation-entering'}`} inert={!entered}>
      <a className="skip-link" href="#save">Skip to the invitation</a>
      <InvitationNav names={identity.coupleNames} showStory={!!experience.copy.story?.chapters.length}
        showGallery={gallery.length > 0 || !!midnight.galleryVideo} showEntourage={entourage.length > 0}
        showNotes={faqs.length > 0 || gifts.length > 0} hasMusic={!!opening.musicSrc}
        playing={playing} onSound={toggleSound} onBack={returnToOpening} />
      <main ref={main}>
        <section id="home" className="hero" aria-labelledby="hero-title">
          <img className="hero-sky" src={heroBackground} width="800" height="1200" alt="" />
          <div className="hero-stationery">
            <HeroFrame />
            <div className="hero-floral hero-floral-top"><img src={topFloral} width="710" height="565" alt="" /></div>
            <div className="hero-floral hero-floral-bottom"><img src={bottomFloral} width="674" height="675" alt="" /></div>
            <div className="hero-copy">
              <p className="hero-invited">You are warmly invited to<br />the wedding of</p>
              <h1 id="hero-title" tabIndex={-1} ref={heading}>{identity.coupleNames}</h1>
              <div className="hero-divider" aria-hidden="true"><span>✦</span></div>
              <time className="hero-date" dateTime={date}
                aria-label={`${dateLabel(date, { dateStyle: 'full' })} at ${schedule.ceremony.timeLabel}`}>
                <span className="hero-date-side">{dateLabel(date, { weekday: 'long' })}</span>
                <span className="hero-date-middle">
                  <span>{dateLabel(date, { month: 'short' })}</span>
                  <strong>{dateLabel(date, { day: 'numeric' })}</strong>
                  <span>{dateLabel(date, { year: 'numeric' })}</span>
                </span>
                <span className="hero-date-side">At {schedule.ceremony.timeLabel}</span>
              </time>
              <div className="hero-venue">
                <p className="hero-venue-label">Venue</p>
                <p className="hero-venue-name">{schedule.ceremony.venue}</p>
                <p className="hero-location">{midnight.location}</p>
              </div>
              <a className="hero-explore" href="#save">Explore the Invitation <ChevronRight size={19} strokeWidth={1.35} aria-hidden="true" /></a>
            </div>
          </div>
        </section>
        <Countdown date={date} active={entered} revealed={countdownRevealed} />
        {!!experience.copy.story?.chapters.length && <LoveStory chapters={experience.copy.story.chapters}
          gallery={gallery} active={entered} revealed={storyRevealed} />}
        <Gallery photos={gallery} video={midnight.galleryVideo} active={entered} revealed={galleryRevealed} />
        {!!entourage.length && <Entourage people={entourage} active={entered} revealed={entourageRevealed} />}
        <WeddingDay schedule={schedule} active={entered} revealed={weddingDayRevealed} />
        <AttireGuide dressCode={schedule.dressCode} recommendations={midnight.attireGuidance} palette={midnight.palette}
          note={experience.copy.attireNote} active={entered} revealed={finalSectionsRevealed} />
        <WeddingNotes notes={faqs} gifts={gifts} active={entered} revealed={finalSectionsRevealed} />
        <Rsvp identity={identity} config={rsvp} active={entered} revealed={finalSectionsRevealed} prompted={rsvpPrompted} />
      </main>
      <Closing identity={identity} monogram={openingMonogram} message={midnight.closing}
        brand={midnight.brand} active={entered} revealed={finalSectionsRevealed} />
      {audioError && <span className="sr-only" role="status">Background music is unavailable.</span>}
    </div>}
    {!entered && phase !== 'scripture' && <Opening experience={experience} portrait={openingPortrait} monogram={openingMonogram} phase={phase} onOpen={openInvitation} onExit={() => setPhase('entered')} />}
    {showingScripture && <ScriptureIntro config={midnight.scripture} exiting={phase === 'scripture-exiting'}
      onContinue={continueFromScripture} onExit={finishScripture} />}
  </>;
}




