import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react';
import topFloral from './assets/gallery/gallery-floral-top-left.webp';
import bottomFloral from './assets/gallery/gallery-floral-bottom-right.webp';
import './gallery.css';

const featuredSizes = '(min-width: 1100px) 1000px, (min-width: 700px) 86vw, calc(100vw - 36px)';

export function Photo({ photo, className, sizes = '90vw', priority = false, eager = false }) {
  return <img className={className} src={photo.src} srcSet={photo.srcSet} sizes={sizes}
    alt={photo.alt} style={{ objectPosition: photo.objectPosition }}
    loading={priority || eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" />;
}

function preparePhoto(photo) {
  const image = new Image();
  image.sizes = featuredSizes;
  if (photo.srcSet) image.srcset = photo.srcSet;
  image.src = photo.src;
  return image.decode();
}

function GalleryArrow({ direction, move }) {
  const previous = direction === -1;
  const Icon = previous ? ArrowLeft : ArrowRight;
  return <button className="filmstrip-arrow" type="button" onClick={() => move(direction)}
    aria-label={previous ? 'Previous photograph' : 'Next photograph'}><Icon size={19} strokeWidth={1.45} aria-hidden="true" /></button>;
}

export default function Gallery({ photos, video, active, revealed }) {
  const [selection, setSelection] = useState({ index: 0, previous: null });
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [entrance, setEntrance] = useState(() => revealed.current ? 'seen' : 'waiting');
  const section = useRef(null);
  const dialog = useRef(null);
  const expandButton = useRef(null);
  const strip = useRef(null);
  const touchStart = useRef(null);
  const request = useRef({ version: 0, index: 0 });
  const index = Math.min(selection.index, photos.length - 1);
  const photo = photos[index];
  const previous = photos[selection.previous];

  useEffect(() => {
    if (!active || !section.current) return;
    if (!('IntersectionObserver' in window)) {
      revealed.current = true;
      setEntrance('seen');
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && !revealed.current) {
        revealed.current = true;
        setEntrance('playing');
      }
    });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [active, revealed]);

  useEffect(() => {
    const pending = request.current;
    return () => { pending.version += 1; };
  }, [photos]);

  useEffect(() => {
    if (!visible || photos.length < 2) return;
    for (const offset of [-1, 1]) {
      void preparePhoto(photos[(index + offset + photos.length) % photos.length]).catch(() => {});
    }
  }, [photos, index, visible]);

  useEffect(() => {
    const filmstrip = strip.current;
    const thumbnail = filmstrip?.querySelector('[aria-pressed="true"]');
    if (!thumbnail) return;
    const view = filmstrip.getBoundingClientRect();
    const item = thumbnail.getBoundingClientRect();
    if (item.left >= view.left + 3 && item.right <= view.right - 3) return;
    filmstrip.scrollTo({
      left: filmstrip.scrollLeft + (item.left + item.right - view.left - view.right) / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, [index]);

  useEffect(() => {
    if (!expanded) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; };
  }, [expanded]);

  async function select(next) {
    const pending = request.current;
    const version = ++pending.version;
    pending.index = next;
    setError('');
    if (next === index) return;
    try {
      await preparePhoto(photos[next]);
    } catch {
      if (version === pending.version) {
        pending.index = index;
        setError('This photograph could not be loaded.');
      }
      return;
    }
    if (version !== pending.version) return;
    setSelection(({ index: current }) => ({
      index: next,
      previous: matchMedia('(prefers-reduced-motion: reduce)').matches ? null : current,
    }));
  }

  function move(offset) {
    if (photos.length > 1) void select((request.current.index + offset + photos.length) % photos.length);
  }

  function keys(event) {
    if (photos.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  const swipe = {
    onTouchStart: (event) => {
      const { clientX, clientY } = event.changedTouches[0];
      touchStart.current = [clientX, clientY];
    },
    onTouchEnd: (event) => {
      if (!touchStart.current) return;
      const [x, y] = touchStart.current;
      touchStart.current = null;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - x;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(clientY - y) * 1.4) move(dx < 0 ? 1 : -1);
    },
    onTouchCancel: () => { touchStart.current = null; },
  };

  if (!photo && !video) return null;
  const dotCount = Math.min(7, photos.length);
  const page = Math.min(dotCount - 1, Math.floor(index * dotCount / photos.length));

  return <section id="moments" ref={section} className="film-gallery" data-entrance={entrance} data-visible={visible && !expanded}
    aria-labelledby="gallery-heading">
    <div className="film-layout">
      <div className="film-floral film-floral-top" aria-hidden="true"><div>
        <img src={topFloral} width="418" height="304" alt="" loading="lazy" /><span className="film-gold-mask"><i /></span>
      </div></div>
      <header className="film-heading">
        <p>The photo album</p><h2 id="gallery-heading">Captured <em>moments.</em></h2>
        <div className="film-divider" aria-hidden="true"><span>✦</span></div>
      </header>
      {photo && <>
        <div className="film-viewer" onKeyDown={keys}>
          <figure className="film-feature" {...swipe}>
            {[previous, photo].filter(Boolean).map((layer) => {
              const incoming = layer === photo;
              return <div key={layer.id} className={incoming ? 'film-layer film-current' : 'film-layer film-previous'}
                aria-hidden={incoming ? undefined : true} onAnimationEnd={(event) => {
                  if (event.animationName === 'film-crossfade') {
                    setSelection((last) => last.index === index ? { ...last, previous: null } : last);
                  }
                }}>
                <Photo photo={layer} sizes={featuredSizes} eager={!!previous} />
              </div>;
            })}
            <span className="film-border-metal" aria-hidden="true"><i /></span>
            <button type="button" ref={expandButton} className="film-expand" aria-label="Expand photograph" onClick={() => {
              dialog.current.showModal();
              setExpanded(true);
            }}><Maximize2 size={18} strokeWidth={1.45} aria-hidden="true" /></button>
          </figure>
          {photos.length > 1 && <div className="filmstrip-controls">
            <GalleryArrow direction={-1} move={move} />
            <div ref={strip} className="filmstrip" aria-label="Photograph previews">
              {photos.map((item, itemIndex) => <button type="button" className="filmstrip-thumb" key={item.id}
                aria-label={`View photograph ${itemIndex + 1}: ${item.caption || item.alt}`} aria-pressed={itemIndex === index}
                onClick={() => void select(itemIndex)}>
                <img src={item.thumbnailSrc || item.src}
                  alt="" loading="lazy" decoding="async" style={{ objectPosition: item.objectPosition }} />
              </button>)}
            </div>
            <GalleryArrow direction={1} move={move} />
            <div className="film-pagination" aria-hidden="true">{Array.from({ length: dotCount }, (_, dot) =>
              <span key={dot} data-selected={dot === page} />)}</div>
          </div>}
          <p className="sr-only" aria-live="polite">{error || photo.caption || photo.alt}</p>
        </div>
        <dialog ref={dialog} className="lightbox" aria-label="Full screen wedding album" onKeyDown={keys} onClose={() => {
          setExpanded(false);
          expandButton.current?.focus({ preventScroll: true });
        }}>
          <button type="button" className="filmstrip-arrow lightbox-close" aria-label="Close gallery" onClick={() => dialog.current.close()}><X size={22} aria-hidden="true" /></button>
          {expanded && <div className="lightbox-photo" {...swipe}><Photo key={photo.id} photo={photo} sizes="95vw" eager /></div>}
          <div className="lightbox-footer">
            {photo.caption && <p aria-live="polite">{photo.caption}</p>}
            {photos.length > 1 && <div className="lightbox-controls">
              <GalleryArrow direction={-1} move={move} /><GalleryArrow direction={1} move={move} />
            </div>}
          </div>
        </dialog>
      </>}
      {video && <video className="wedding-film" controls playsInline preload="none" src={video.src} poster={video.poster} aria-label="Wedding film">
        {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
      </video>}
      <div className="film-floral film-floral-bottom" aria-hidden="true"><div>
        <img src={bottomFloral} width="419" height="270" alt="" loading="lazy" /><span className="film-gold-mask"><i /></span>
      </div></div>
    </div>
  </section>;
}
