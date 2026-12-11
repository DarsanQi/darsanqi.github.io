import React, { useEffect, useRef, useState } from 'react';
import {
  createAsciiCrown,
  crownFont,
  crownInk,
  decodeCrownMesh,
  isPortraitStage,
} from './asciiCrown';
import './CrownViewer.css';

const crownAssets = (process.env.PUBLIC_URL || '') + '/assets/crown/';
const motionQuery = '(prefers-reduced-motion: reduce)';

export default function CrownViewer() {
  const canvasRef = useRef(null);
  const refreshRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [paused, setPaused] = useState(() => Boolean(window.matchMedia?.(motionQuery).matches));
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    refreshRef.current?.();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = canvas.parentElement;
    const request = new AbortController();
    const preference = window.matchMedia?.(motionQuery);
    let frame, ctx, frameId, lastTime;
    let width = 0,
      height = 0,
      elapsed = 0;
    let visible = true,
      disposed = false,
      painted = false;

    function paint() {
      if (!frame || !ctx || !width || !height || !visible || document.hidden) return;
      const { rows, cellWidth, cellHeight, fontSize } = frame(width, height, elapsed);
      const ratioX = canvas.width / width,
        ratioY = canvas.height / height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '400 ' + fontSize + 'px ' + crownFont;
      ctx.fontKerning = 'none';
      ctx.fillStyle = crownInk;
      ctx.textBaseline = 'alphabetic';
      const advance = ctx.measureText('M').width || cellWidth;
      ctx.setTransform((ratioX * cellWidth) / advance, 0, 0, ratioY, 0, 0);
      for (let y = 0; y < rows.length; y++) {
        if (rows[y].trim()) ctx.fillText(rows[y], 0, (y + 0.81) * cellHeight);
      }
      if (!painted) {
        painted = true;
        setReady(true);
      }
    }

    function tick(now) {
      frameId = null;
      if (disposed || !visible || document.hidden || pausedRef.current) return;
      if (lastTime == null) lastTime = now;
      if (now - lastTime >= 1000 / 26 - 0.5) {
        elapsed += Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        paint();
      }
      frameId = window.requestAnimationFrame(tick);
    }

    function refresh() {
      if (frameId != null) window.cancelAnimationFrame(frameId);
      frameId = null;
      lastTime = null;
      if (!frame || !ctx || !width || !height || !visible || document.hidden) return;
      paint();
      if (!pausedRef.current) frameId = window.requestAnimationFrame(tick);
    }
    refreshRef.current = refresh;

    function resize() {
      const bounds = viewport.getBoundingClientRect();
      // A page transition can magnify the whole stage while this observer runs.
      width = viewport.clientWidth || bounds.width;
      height = viewport.clientHeight || bounds.height;
      if (width > 0 && height > 0) {
        setPortrait(isPortraitStage(width, height));
        const ratio = Math.min(window.devicePixelRatio || 1, 2, 3200 / Math.max(width, height));
        const w = Math.max(1, Math.round(width * ratio)),
          h = Math.max(1, Math.round(height * ratio));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      }
      refresh();
    }
    function changeMotion(event) {
      setPaused(event.matches);
    }
    const sizes = window.ResizeObserver ? new ResizeObserver(resize) : null;
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        })
      : null;
    sizes?.observe(viewport);
    observer?.observe(viewport);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', refresh);
    preference?.addEventListener?.('change', changeMotion);
    resize();

    async function load() {
      try {
        const response = await fetch(crownAssets + 'crown.bin', { signal: request.signal });
        if (!response.ok) return;
        const data = await response.arrayBuffer();
        if (disposed) return;
        ctx = canvas.getContext('2d');
        if (!ctx) return;
        frame = createAsciiCrown(decodeCrownMesh(data));
        refresh();
      } catch {
        // The SVG contains the same opening frame and is visible from first paint.
      }
    }
    load();
    return () => {
      disposed = true;
      request.abort();
      if (frameId != null) window.cancelAnimationFrame(frameId);
      refreshRef.current = null;
      observer?.disconnect();
      sizes?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', refresh);
      preference?.removeEventListener?.('change', changeMotion);
    };
  }, []);

  return (
    <div className={'crown-viewer' + (ready ? ' crown-live' : '')}>
      <img
        src={crownAssets + (portrait ? 'ascii-crown-portrait.svg' : 'ascii-crown.svg')}
        alt="An angular crown with mirrored hooks, drawn in black ASCII characters."
      />
      <canvas ref={canvasRef} aria-hidden="true" />
      {ready && (
        <button
          type="button"
          className="crown-motion-target"
          aria-label={paused ? 'Play crown animation' : 'Pause crown animation'}
          onClick={() => setPaused((value) => !value)}
        />
      )}
    </div>
  );
}
