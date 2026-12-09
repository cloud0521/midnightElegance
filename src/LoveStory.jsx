import { useEffect, useRef, useState } from 'react';
import { Photo } from './Gallery';
import leftLeaves from './assets/love-story/gold-leaves-top-left.webp';
import rightLeaves from './assets/love-story/gold-leaves-top-right.webp';
import hearts from './assets/love-story/gold-intertwined-hearts.webp';
import meeting from './assets/love-story/story-how-we-met.webp';
import journey from './assets/love-story/story-our-journey.webp';
import forever from './assets/love-story/story-forever.webp';
import './love-story.css';

const chapterSizes = '(min-width: 1024px) min(31vw, 370px), (min-width: 650px) 260px, 43vw';
const demoPhotos = [
  { src: meeting, alt: 'Silhouettes of a couple watching the sunset' },
  { src: journey, alt: 'Two people holding hands' },
  { src: forever, alt: 'Two gold wedding rings' },
];

export default function LoveStory({ chapters, gallery, active, revealed }) {
  const section = useRef(null);
  const [seenOnMount] = useState(() => new Set(revealed.current));

  useEffect(() => {
    if (!active) return;
    const parts = section.current.querySelectorAll('[data-story-part]');
    if (!('IntersectionObserver' in window)) {
      for (const part of parts) part.dataset.storyEntrance = 'seen';
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.dataset.storyVisible = String(isIntersecting);
        if (!isIntersecting || target.dataset.storyEntrance !== 'waiting') continue;
        revealed.current.add(target.dataset.storyPart);
        target.dataset.storyEntrance = 'playing';
      }
    }, { threshold: 0.08 });
    for (const part of parts) observer.observe(part);
    return () => observer.disconnect();
  }, [active, chapters, revealed]);

  function revealProps(id) {
    return {
      'data-story-part': id,
      'data-story-entrance': seenOnMount.has(id) ? 'seen' : 'waiting',
    };
  }

  return <section className="love-story" id="story" ref={section} aria-labelledby="story-title">
    <div className="love-story-layout">
      <header className="love-story-header" {...revealProps('heading')}>
        <div className="story-leaves story-leaves-left"><img src={leftLeaves} width="271" height="224" alt="" loading="lazy" /></div>
        <div className="story-leaves story-leaves-right"><img src={rightLeaves} width="277" height="234" alt="" loading="lazy" /></div>
        <h2 id="story-title"><span>Our</span>Love Story</h2>
        <div className="story-divider" aria-hidden="true"><i>✦</i></div>
      </header>
      <ol className="chapter-cards">
        {chapters.map(({ id, title, description, photoId, photoPosition, photoAlt }, index) => {
          const original = gallery.find((photo) => photo.id === photoId);
          const photo = original ? { ...original, objectPosition: photoPosition ?? original.objectPosition, alt: photoAlt ?? original.alt }
            : demoPhotos[index % demoPhotos.length];
          return <li className="chapter-card" key={id} {...revealProps(`chapter:${id}`)}>
            <div className="chapter-photo"><Photo photo={photo} sizes={chapterSizes} /></div>
            <span className="chapter-number" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span></span>
            <div className="chapter-copy"><h3>{title}</h3><p>{description}</p></div>
          </li>;
        })}
      </ol>
      <figure className="story-hearts" {...revealProps('hearts')} aria-hidden="true">
        <img src={hearts} width="925" height="148" alt="" loading="lazy" />
        <span className="story-heart-metal"><i /></span>
      </figure>
    </div>
  </section>;
}
