import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const identity = 'perspective(1100px) rotateY(0deg) skewY(0deg) scale(1)';
const folded = 'perspective(1100px) rotateY(67deg) skewY(-7deg) scale(.075, .09)';
const foldPaper = [
  { transform: identity, opacity: 1 },
  {
    transform: 'perspective(1100px) rotateY(34deg) skewY(-4deg) scale(.59, .64)',
    opacity: 0.95,
    offset: 0.48,
  },
  { transform: folded, opacity: 0 },
];

function crownOpening(shell) {
  const rect = shell.querySelector('.crown-stage')?.getBoundingClientRect();
  if (rect) return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.48 };
  const bounds = shell.getBoundingClientRect();
  return { x: bounds.left + bounds.width * 0.64, y: bounds.top + bounds.height * 0.45 };
}

function animateScene(shell, opening, entering, animations) {
  // The navigation and content fold toward the same point in the crown.
  const parts = shell.querySelectorAll('.home-bio, .section-nav, .home-link, .page-content');
  const duration = entering ? 445 : 395;
  function move(element, keyframes) {
    if (!element.getClientRects().length) return;
    const rect = element.getBoundingClientRect();
    const origin = opening.x - rect.left + 'px ' + (opening.y - rect.top) + 'px';
    animations.push(
      element.animate(
        keyframes.map((frame) => ({ ...frame, transformOrigin: origin })),
        {
          duration,
          easing: entering ? 'cubic-bezier(.16,.82,.2,1)' : 'cubic-bezier(.5,0,.72,.42)',
          fill: 'both',
        },
      ),
    );
  }
  const frames = entering
    ? [
        { transform: folded, opacity: 0 },
        { transform: identity, opacity: 1 },
      ]
    : foldPaper;
  parts.forEach((part) => move(part, frames));
  const crown = shell.querySelector('.crown-stage');
  if (crown) {
    // Move through the open band as the page folds. Zooming its glyphs makes
    // the depth visible even against the white background.
    const near = { transform: 'scale(2.35)', opacity: 0 };
    const rest = { transform: 'scale(1)', opacity: 1 };
    move(
      crown,
      entering ? [near, rest] : [rest, { transform: 'scale(1.3)', opacity: 1, offset: 0.62 }, near],
    );
  }
}

export default function usePageTransition(readPage, shell) {
  const [page, setPage] = useState(readPage);
  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let shown = readPage();
    let generation = 0;
    let animations = [];
    let opening = crownOpening(shell.current);
    function clear() {
      animations.forEach((animation) => animation.cancel());
      animations = [];
    }
    async function navigate() {
      const turn = ++generation;
      clear();
      const next = readPage();
      if (next === shown) return;
      const scene = shell.current;
      function showDestination() {
        shown = next;
        flushSync(() => setPage(next));
      }
      if (preference?.matches || document.hidden || typeof scene.animate !== 'function') {
        showDestination();
        return;
      }
      if (shown === 'top' || next !== 'top') opening = crownOpening(scene);
      try {
        animateScene(scene, opening, false, animations);
        await Promise.all(animations.map((animation) => animation.finished));
        if (turn !== generation) return;
        clear();
        showDestination();
        if (next === 'top') opening = crownOpening(scene);
        animateScene(scene, opening, true, animations);
        await Promise.all(animations.map((animation) => animation.finished));
      } catch {
        // A newer hash cancels the older animation. If the browser cannot
        // animate, the newest navigation still gets its destination.
        if (turn === generation && shown !== next) showDestination();
      } finally {
        if (turn === generation) clear();
      }
    }
    window.addEventListener('hashchange', navigate);
    function finishWithoutMotion() {
      if (preference?.matches || document.hidden) navigate();
    }
    preference?.addEventListener?.('change', finishWithoutMotion);
    document.addEventListener('visibilitychange', finishWithoutMotion);
    return () => {
      ++generation;
      clear();
      window.removeEventListener('hashchange', navigate);
      document.removeEventListener('visibilitychange', finishWithoutMotion);
      preference?.removeEventListener?.('change', finishWithoutMotion);
    };
  }, [readPage, shell]);
  return page;
}
