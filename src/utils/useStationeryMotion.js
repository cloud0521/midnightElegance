import { useEffect, useRef, useState } from 'react';

export function useStationeryMotion(active, revealed) {
  const root = useRef(null);
  const [seen] = useState(() => new Set(revealed.current));

  useEffect(() => {
    if (!active || !root.current) return;
    const parts = root.current.querySelectorAll('[data-stationery-part]');
    if (!('IntersectionObserver' in window)) {
      for (const part of parts) part.dataset.stationeryEntrance = 'seen';
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        target.dataset.stationeryVisible = String(isIntersecting);
        if (!isIntersecting || target.dataset.stationeryEntrance !== 'waiting') continue;
        revealed.current.add(target.dataset.stationeryPart);
        target.dataset.stationeryEntrance = 'playing';
      }
    });
    for (const part of parts) observer.observe(part);
    return () => observer.disconnect();
  }, [active, revealed]);

  return {
    root,
    motion: (id) => ({
      'data-stationery-part': id,
      'data-stationery-entrance': seen.has(id) ? 'seen' : 'waiting',
    }),
  };
}
