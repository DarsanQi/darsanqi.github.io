import React, { useEffect, useRef, useState } from 'react';
import './floralStudy.css';

const sourceUrl = (process.env.PUBLIC_URL || '') + '/assets/portfolio/floral-study.webp';
const modes = ['Raster', 'Points', 'Contour'];

function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function readFlower(image) {
  const scale = Math.min(1, 980 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * scale));
  const h = Math.max(1, Math.round(image.naturalHeight * scale));
  const raster = surface(w, h);
  const ctx = raster.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, w, h);
  } catch {
    // Local files can be drawable while browser origin rules block pixel reads.
    // The render operators below can also work entirely by canvas compositing.
    return {
      w,
      h,
      tone: null,
      crop: { x: 0, y: 0, width: w, height: h },
      views: { Raster: raster },
    };
  }
  const tone = new Uint8Array(w * h);
  const columns = new Uint16Array(w);
  const rows = new Uint16Array(h);
  for (let i = 0; i < tone.length; i++) {
    const k = i * 4;
    const rgb = pixels.data;
    const luminance =
      ((0.2126 * rgb[k] + 0.7152 * rgb[k + 1] + 0.0722 * rgb[k + 2]) * rgb[k + 3]) / 255;
    const value = Math.max(0, Math.min(255, Math.round((luminance - 8) * 1.045)));
    tone[i] = value;
    rgb[k] = rgb[k + 1] = rgb[k + 2] = value;
    rgb[k + 3] = 255;
    if (value > 34) {
      columns[i % w]++;
      rows[Math.floor(i / w)]++;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  function bounds(counts) {
    const first = counts.findIndex((count) => count > 3);
    if (first < 0) return [0, counts.length];
    let last = counts.length - 1;
    while (counts[last] <= 3) last--;
    const pad = Math.ceil(counts.length * 0.032);
    const start = Math.max(0, first - pad);
    return [start, Math.min(counts.length, last + pad + 1) - start];
  }
  const [x, width] = bounds(columns);
  const [y, height] = bounds(rows);
  return { w, h, tone, crop: { x, y, width, height }, views: { Raster: raster } };
}

function pointCloud({ w, h, tone, views }) {
  const output = surface(w, h);
  const ctx = output.getContext('2d');
  const step = Math.max(3, Math.round(Math.max(w, h) / 180));
  if (!tone) {
    const sampled = surface(Math.ceil(w / step), Math.ceil(h / step));
    sampled.getContext('2d').drawImage(views.Raster, 0, 0, sampled.width, sampled.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sampled, 0, 0, w, h);
    const dot = surface(step, step);
    const pen = dot.getContext('2d');
    pen.beginPath();
    pen.arc(step / 2, step / 2, step * 0.35, 0, Math.PI * 2);
    pen.fill();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = ctx.createPattern(dot, 'repeat');
    ctx.fillRect(0, 0, w, h);
    return output;
  }
  // Sample on a staggered grid. Both the area and brightness of each point
  // carry information from the photograph.
  const groups = Array.from({ length: 12 }, () => []);
  for (let y = step; y < h - 1; y += step) {
    const offset = (Math.floor(y / step) % 2) * Math.floor(step / 2);
    for (let x = step + offset; x < w - 1; x += step) {
      const light = tone[y * w + x] / 255;
      if (light < 0.047) continue;
      const size = step * (0.19 + Math.sqrt(light) * 0.54);
      groups[Math.min(11, Math.floor(light * 12))].push([x, y, size]);
    }
  }
  groups.forEach((points, level) => {
    const gray = Math.round(86 + level * 15);
    ctx.fillStyle = 'rgb(' + gray + ',' + gray + ',' + gray + ')';
    points.forEach(([x, y, size]) => {
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    });
  });
  return output;
}

function contours({ w, h, tone, views }) {
  const output = surface(w, h);
  const ctx = output.getContext('2d');
  if (!tone) {
    const gradient = surface(w, h);
    const pen = gradient.getContext('2d');
    pen.drawImage(views.Raster, 0, 0);
    pen.globalCompositeOperation = 'difference';
    pen.drawImage(views.Raster, 1.8, 1.2);
    ctx.drawImage(gradient, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(gradient, 0, 0);
    ctx.drawImage(gradient, 0, 0);
    return output;
  }
  const step = Math.max(2, Math.round(Math.max(w, h) / 230));
  const gridW = Math.ceil(w / step);
  const gridH = Math.ceil(h / step);
  const grid = surface(gridW, gridH).getContext('2d', { willReadFrequently: true });
  grid.imageSmoothingQuality = 'high';
  grid.drawImage(views.Raster, 0, 0, gridW, gridH);
  const values = grid.getImageData(0, 0, gridW, gridH).data;
  // Interpolate crossings of each luminance level along the four cell edges.
  // Tracing the levels retains the petal folds when the filled image disappears.
  ctx.scale(w / gridW, h / gridH);
  for (const level of [15, 31, 52, 77, 104, 135, 168, 202, 236]) {
    ctx.beginPath();
    for (let y = 0; y < gridH - 1; y++) {
      for (let x = 0; x < gridW - 1; x++) {
        const k = (y * gridW + x) * 4;
        const topLeft = values[k];
        const topRight = values[k + 4];
        const bottomRight = values[k + (gridW + 1) * 4];
        const bottomLeft = values[k + gridW * 4];
        const upperLeftBelow = topLeft < level;
        const upperRightBelow = topRight < level;
        const lowerLeftBelow = bottomLeft < level;
        const lowerRightBelow = bottomRight < level;
        const topCrosses = upperLeftBelow !== upperRightBelow;
        const rightCrosses = upperRightBelow !== lowerRightBelow;
        const bottomCrosses = lowerLeftBelow !== lowerRightBelow;
        const leftCrosses = upperLeftBelow !== lowerLeftBelow;
        if (!(topCrosses || rightCrosses || bottomCrosses || leftCrosses)) continue;
        const points = [];
        if (topCrosses) points.push([x + (level - topLeft) / (topRight - topLeft), y]);
        if (rightCrosses) points.push([x + 1, y + (level - topRight) / (bottomRight - topRight)]);
        if (bottomCrosses)
          points.push([x + (level - bottomLeft) / (bottomRight - bottomLeft), y + 1]);
        if (leftCrosses) points.push([x, y + (level - topLeft) / (bottomLeft - topLeft)]);
        for (let i = 1; i < points.length; i += 2) {
          ctx.moveTo(...points[i - 1]);
          ctx.lineTo(...points[i]);
        }
      }
    }
    const gray = Math.round(102 + level * 0.63);
    ctx.strokeStyle = 'rgb(' + gray + ',' + gray + ',' + gray + ')';
    ctx.lineWidth = 0.42;
    ctx.stroke();
  }
  return output;
}

function viewFor(flower, mode) {
  if (!flower.views[mode]) {
    flower.views[mode] = mode === 'Points' ? pointCloud(flower) : contours(flower);
  }
  return flower.views[mode];
}

function imageBox(crop, width, height) {
  const scale = Math.min(width / crop.width, height / crop.height) * 0.97;
  const w = crop.width * scale;
  const h = crop.height * scale;
  return { w, h, originX: (width - w) / 2, originY: (height - h) / 2 };
}

function sampleMarker(ctx, x, y, u, v, width, height) {
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#ff393f';
  ctx.beginPath();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.moveTo(x + sx * 7, y + sy * 2.5);
      ctx.lineTo(x + sx * 7, y + sy * 7);
      ctx.lineTo(x + sx * 2.5, y + sy * 7);
    }
  }
  ctx.stroke();
  ctx.fillStyle = '#ff393f';
  ctx.fillRect(x - 1, y - 1, 2, 2);
  ctx.font = '11px ui-monospace, SFMono-Regular, Consolas, monospace';
  const text = 'UV ' + u.toFixed(2) + ' ' + v.toFixed(2);
  const labelW = ctx.measureText(text).width + 8;
  const left = Math.max(2, x + 10 + labelW < width ? x + 10 : x - labelW - 10);
  const top = Math.max(2, Math.min(height - 17, y - 8));
  ctx.fillStyle = 'rgba(11,11,12,0.82)';
  ctx.fillRect(left, top, labelW, 16);
  ctx.fillStyle = '#e3e3e3';
  ctx.fillText(text, left + 4, top + 11.5);
}

function drawFrame(ctx, flower, mode, width, height, time, pointer, strength) {
  const texture = viewFor(flower, mode);
  const crop = flower.crop;
  const { w, h, originX, originY } = imageBox(crop, width, height);
  const sway = Math.sin(time * 0.59) * width * 0.005;
  const fraction = Math.max(0.001, Math.min(0.999, pointer.x));
  const cut = crop.width * fraction;
  const span = w * fraction;
  const displacement = (u) => {
    const distance = (u - pointer.y) / 0.13;
    const wind = sway * Math.sin((1 - u) * 1.45) + Math.sin(u * 4.1 + time * 0.8) * width * 0.0028;
    const field = Math.exp(-distance * distance) * (0.16 + pointer.weight) * w * 0.035;
    const wave = (field * Math.sin(distance * 2.1 + time * 2) * strength) / 50;
    const push = Math.min((w - span) * 0.9, Math.max(-span * 0.9, wave));
    return { wind: (wind * strength) / 50, push };
  };
  ctx.clearRect(0, 0, width, height);
  const strips = 42;
  for (let i = 0; i < strips; i++) {
    const u = i / strips;
    const dy = originY + u * h;
    const { wind, push } = displacement(u);
    const dx = originX + wind;
    const sy = crop.y + u * crop.height;
    const destinationH = h / strips + 0.5;
    ctx.drawImage(
      texture,
      crop.x,
      sy,
      cut,
      crop.height / strips,
      dx,
      dy,
      span + push + 0.4,
      destinationH,
    );
    ctx.drawImage(
      texture,
      crop.x + cut,
      sy,
      crop.width - cut,
      crop.height / strips,
      dx + span + push,
      dy,
      w - span - push,
      destinationH,
    );
  }
  const focus = displacement(pointer.y);
  sampleMarker(
    ctx,
    originX + span + focus.wind + focus.push,
    originY + h * pointer.y,
    fraction,
    pointer.y,
    width,
    height,
  );
}

export default function FloralStudy({ playing, toggleMotion }) {
  const [mode, setMode] = useState('Raster');
  const [strength, setStrength] = useState(50);
  const [available, setAvailable] = useState(true);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const previewRefs = useRef([]);
  const controller = useRef(null);
  const settings = useRef({ playing, mode, strength });
  useEffect(() => {
    settings.current = { playing, mode, strength };
    controller.current?.();
  }, [playing, mode, strength]);

  useEffect(() => {
    const image = imgRef.current;
    const canvas = canvasRef.current;
    const stage = canvas.parentElement;
    const rest = { x: 0.69, y: 0.42, weight: 0 };
    const target = { ...rest };
    const pointer = { ...target };
    let ctx, flower, frame, timer, previewTimer;
    let previewIndex = 0;
    let width = 0,
      height = 0,
      time = 0,
      previousTime = 0;
    let visible = true;
    function stop() {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      previousTime = 0;
    }
    function paint(stamp) {
      if (!flower || !width || !visible || document.hidden) return;
      if (previousTime && settings.current.playing) {
        const dt = Math.min((stamp - previousTime) / 1000, 0.08);
        time += dt;
        const damping = 1 - Math.exp(-dt * 11);
        for (const k of ['x', 'y', 'weight']) pointer[k] += (target[k] - pointer[k]) * damping;
      }
      previousTime = stamp;
      drawFrame(
        ctx,
        flower,
        settings.current.mode,
        width,
        height,
        time,
        pointer,
        settings.current.strength,
      );
      if (settings.current.playing) {
        timer = window.setTimeout(() => {
          frame = window.requestAnimationFrame(paint);
        }, 23);
      }
    }
    function refresh() {
      stop();
      if (flower && width && visible && !document.hidden) paint(performance.now());
    }
    controller.current = refresh;
    function resize() {
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !ctx) return;
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75, 1200 / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      refresh();
    }
    function makePreview() {
      const thumbnail = previewRefs.current[previewIndex];
      if (!thumbnail || !flower) return;
      const pen = thumbnail.getContext('2d');
      if (pen) {
        const { x, y, width, height } = flower.crop;
        const side = Math.min(width, height) * 0.53;
        const sampleX = x + width * 0.46 - side / 2;
        const sampleY = y + height * 0.46 - side / 2;
        pen.drawImage(
          viewFor(flower, modes[previewIndex]),
          sampleX,
          sampleY,
          side,
          side,
          0,
          0,
          thumbnail.width,
          thumbnail.height,
        );
        thumbnail.parentElement.classList.add('floral-thumb-ready');
      }
      previewIndex++;
      // Yield between operators. The resulting textures also serve the main viewer.
      if (previewIndex < modes.length) previewTimer = window.setTimeout(makePreview, 32);
    }
    function load() {
      if (!image.naturalWidth || flower) return;
      try {
        ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        flower = readFlower(image);
        resize();
        stage.classList.add('floral-view-ready');
        previewTimer = window.setTimeout(makePreview, 0);
      } catch {
        flower = null;
        setAvailable(false);
      }
    }
    function move(event) {
      if (!settings.current.playing || !flower || !width) return;
      const box = stage.getBoundingClientRect();
      const { w, h, originX, originY } = imageBox(flower.crop, width, height);
      target.x = Math.max(0.001, Math.min(0.999, (event.clientX - box.left - originX) / w));
      target.y = Math.max(0, Math.min(1, (event.clientY - box.top - originY) / h));
      target.weight = 1;
    }
    function leave() {
      Object.assign(target, rest);
    }
    function lift(event) {
      if (event.pointerType !== 'mouse') leave();
    }
    const sizes = window.ResizeObserver ? new ResizeObserver(resize) : null;
    const viewport = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        })
      : null;
    sizes?.observe(stage);
    viewport?.observe(stage);
    image.addEventListener('load', load);
    stage.addEventListener('pointerdown', move);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('pointerup', lift);
    stage.addEventListener('pointercancel', leave);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', refresh);
    if (image.complete) load();
    return () => {
      stop();
      window.clearTimeout(previewTimer);
      controller.current = null;
      sizes?.disconnect();
      viewport?.disconnect();
      image.removeEventListener('load', load);
      stage.removeEventListener('pointerdown', move);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('pointerup', lift);
      stage.removeEventListener('pointercancel', leave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', refresh);
      stage.classList.remove('floral-view-ready');
    };
  }, []);

  return (
    <figure className="floral-study">
      <div className="floral-view">
        <img
          ref={imgRef}
          src={sourceUrl}
          alt="A translucent white lily with luminous, finely veined petals."
          decoding="async"
        />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <figcaption className="floral-transport">
        <div className="floral-transport-head">
          <span className="floral-title">Floral study</span>
          {playing && (
            <span className="floral-hint">
              <span>Move</span>
              <span>Touch</span> to displace
            </span>
          )}
          <span className="floral-rule" aria-hidden="true" />
          <button
            type="button"
            className="floral-motion"
            onClick={toggleMotion}
            aria-label={playing ? 'Pause motion' : 'Play motion'}
          >
            <span className={playing ? 'floral-pause' : 'floral-play'} aria-hidden="true" />
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
        <div className="floral-transport-body">
          <div className="floral-operators" role="group" aria-label="Render mode">
            {modes.map((item, index) => (
              <button
                key={item}
                type="button"
                className="floral-operator"
                aria-pressed={item === mode}
                disabled={!available}
                onClick={() => setMode(item)}
              >
                <span className="floral-thumb" aria-hidden="true">
                  <i className={'floral-mode-icon floral-icon-' + item.toLowerCase()} />
                  <canvas
                    ref={(element) => {
                      previewRefs.current[index] = element;
                    }}
                    width="56"
                    height="56"
                  />
                </span>
                {item}
              </button>
            ))}
          </div>
          <label className="floral-strength">
            <span>Displace</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={strength}
              disabled={!available}
              aria-label="Displacement strength"
              aria-valuetext={strength + ' percent'}
              onChange={(event) => setStrength(Number(event.target.value))}
            />
          </label>
        </div>
      </figcaption>
    </figure>
  );
}
