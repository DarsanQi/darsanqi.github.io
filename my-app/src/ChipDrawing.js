import React, { useEffect, useRef } from 'react';

const WIDTH = 600;
const HEIGHT = 450;
const CENTER = 300;
const SLOPE = 0.435;
const INK = '#30332e';
const GRAY = '#787b70';
const PAPER = '#f2f1e9';
const ORANGE = '#cf501c';
const TILE_WIDTH = 448;
const TILE_HEIGHT = 210;
const layers = [
  { type: 'substrate', size: 101, y: 302, depth: 9 },
  { type: 'interposer', size: 79, y: 200, depth: 8 },
  { type: 'die', size: 58, y: 103, depth: 9 },
];

function iso(x, y) {
  return [x - y, (x + y) * SLOPE];
}

function path(ctx, points, stroke, width = 1, fill) {
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    if (i === 0) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  }
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function pad(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}

// Draw in the board's own coordinate system so contacts stay registered
// with the copper traces when the individual layers move.
function routedSignals(ctx, size, spacing, color) {
  ctx.save();
  for (let side = 0; side < 4; side++) {
    ctx.rotate(Math.PI / 2);
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * spacing;
      const shift = Math.sign(x) * (3 + (i % 4) * 1.25);
      const finish = size - 8 - ((i * 3 + side) % 5) * 1.65;
      const mid = size * 0.62 + (i % 3) * 1.5;
      const tone = (i + side * 2) % 6 === 0 ? ORANGE : color;
      path(
        ctx,
        [
          [x * 0.74, size * 0.34],
          [x * 0.74, mid],
          [x + shift, mid + Math.abs(x + shift - x * 0.74)],
          [x + shift, finish],
        ],
        tone,
        0.85,
      );
      pad(ctx, x + shift, finish, 1.65, tone);
      pad(ctx, x + shift, finish, 0.68, PAPER);
    }
  }
  ctx.restore();
}

function drawSubstrate(ctx, size) {
  ctx.strokeStyle = GRAY;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(-size + 5, -size + 5, 2 * size - 10, 2 * size - 10);
  routedSignals(ctx, size, 9.2, GRAY);
  const ring = size - 13;
  for (const x of [-ring, ring]) {
    for (const y of [-ring, ring]) {
      pad(ctx, x, y, 5.4, INK);
      pad(ctx, x, y, 3.8, PAPER);
      pad(ctx, x, y, 1.9, GRAY);
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(-36, -36, 72, 72);
  for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
      pad(ctx, i * 7.4, j * 7.4, 1.2, GRAY);
    }
  }
}

function drawInterposer(ctx, size) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.82;
  ctx.strokeRect(-size + 3, -size + 3, size * 2 - 6, size * 2 - 6);
  routedSignals(ctx, size, 6.4, '#686c60');
  // An array of small plated lands sits directly beneath the die.
  ctx.fillStyle = '#d7d8cc';
  ctx.fillRect(-36, -36, 72, 72);
  ctx.strokeRect(-36, -36, 72, 72);
  for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
      pad(ctx, i * 7.5, j * 7.5, 1.6, INK);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = '#7b7f72';
          ctx.fillRect(sx * (51 + i * 5), sy * (51 + j * 5), 1.8, 1.8);
        }
      }
    }
  }
}

function drawDie(ctx, size) {
  ctx.strokeStyle = '#6d301c';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(-51, -51, 102, 102);
  ctx.strokeRect(-46.5, -46.5, 93, 93);
  // Four blocks of repeated logic cells and a cross-shaped routing channel.
  for (const x of [-43, 4]) {
    for (const y of [-43, 4]) {
      ctx.fillStyle = '#e98144';
      ctx.fillRect(x, y, 39, 39);
      ctx.strokeRect(x, y, 39, 39);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 5; j++) {
          const px = x + 2.5 + i * 8.9;
          const py = y + 2.5 + j * 7.1;
          ctx.fillStyle = (i + j) % 4 ? '#b74c22' : '#813d25';
          ctx.fillRect(px, py, 7.2, 4.8);
          ctx.fillStyle = '#f5aa6a';
          ctx.fillRect(px + 1, py + 0.8, 1, 3);
        }
      }
    }
  }
  ctx.save();
  for (let side = 0; side < 4; side++) {
    ctx.rotate(Math.PI / 2);
    for (let x = -48; x < 50; x += 4.2) {
      ctx.fillStyle = '#79351b';
      ctx.fillRect(x, size - 5, 2, 3);
    }
  }
  ctx.restore();
  pad(ctx, -53, -53, 2.2, '#fbd7a2');
}

function renderLayer(layer, pixelRatio) {
  const tile = document.createElement('canvas');
  tile.width = Math.ceil(TILE_WIDTH * pixelRatio);
  tile.height = Math.ceil(TILE_HEIGHT * pixelRatio);
  const ctx = tile.getContext('2d');
  ctx.scale(tile.width / TILE_WIDTH, tile.height / TILE_HEIGHT);
  ctx.translate(TILE_WIDTH / 2, TILE_HEIGHT / 2);
  ctx.lineJoin = 'round';
  const s = layer.size;
  const c = layer.type === 'die' ? 1.1 : 4;
  const d = layer.depth;
  const corners = [
    [-s + c, -s],
    [s - c, -s],
    [s, -s + c],
    [s, s - c],
    [s - c, s],
    [-s + c, s],
    [-s, s - c],
    [-s, -s + c],
  ];
  const outline = corners.map(([x, y]) => iso(x, y));
  if (layer.type === 'substrate') {
    // Edge-on contacts on the underside of the package.
    for (let i = -s + 11; i <= s - 9; i += 7) {
      for (const [x, y] of [iso(i, s - 6), iso(s - 6, i)]) {
        path(
          ctx,
          [
            [x - 2, y + d - 1],
            [x + 2, y + d - 1],
            [x + 2, y + d + 4],
            [x, y + d + 5.5],
            [x - 2, y + d + 4],
          ],
          INK,
          0.6,
          '#9c9d8e',
        );
      }
    }
  }
  path(
    ctx,
    outline.map(([x, y]) => [x, y + d]),
    INK,
    1.4,
    INK,
  );
  for (let i = 2; i <= 5; i++) {
    const [ax, ay] = outline[i];
    const [bx, by] = outline[i + 1];
    const dark = layer.type === 'die';
    path(
      ctx,
      [
        [ax, ay],
        [bx, by],
        [bx, by + d],
        [ax, ay + d],
      ],
      INK,
      0.8,
      dark ? '#813d25' : i < 4 ? '#868a7c' : '#babcae',
    );
    const ticks = Math.floor(Math.hypot(bx - ax, by - ay) / 4.6);
    for (let j = 1; j < ticks; j++) {
      const t = j / ticks;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      path(
        ctx,
        [
          [x, y + 0.8],
          [x, y + d - 0.6],
        ],
        dark ? '#df8959' : '#494d43',
        0.75,
      );
    }
  }
  const surface = { substrate: '#e8e8dd', interposer: '#e5e6db', die: '#e97739' };
  path(ctx, outline, INK, 1.5, surface[layer.type]);
  ctx.save();
  ctx.transform(1, SLOPE, -1, SLOPE, 0, 0);
  if (layer.type === 'substrate') drawSubstrate(ctx, s);
  if (layer.type === 'interposer') drawInterposer(ctx, s);
  if (layer.type === 'die') drawDie(ctx, s);
  ctx.restore();
  return tile;
}

function annotation(ctx, text, x, y, elbow, end) {
  path(ctx, [[x, y], elbow, [end, elbow[1]]], '#777b6f', 0.95);
  pad(ctx, x, y, 2.8, ORANGE);
  ctx.font = '12px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillStyle = '#55594e';
  ctx.fillText(text, Math.min(elbow[0], end) + 1, elbow[1] - 6);
}

export default function ChipDrawing({ playing = true, className }) {
  const ref = useRef(null);
  const elapsedRef = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    let visible = true;
    let frame = null;
    let lastFrame = 0;
    let tiles;
    let ctx;

    function moving() {
      return playing && visible && !document.hidden;
    }

    function draw() {
      if (!ctx || !tiles) return;
      const elapsed = elapsedRef.current;
      ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.lineJoin = 'round';
      const y = layers.map((layer, i) => layer.y + i * 1.55 * Math.sin(elapsed * 0.74));
      const ground = layers[0].y + 39;
      const guides = [
        [-84, -84],
        [84, -84],
        [84, 84],
        [-84, 84],
      ];
      ctx.setLineDash([3, 4]);
      path(
        ctx,
        guides.concat([guides[0]]).map(([u, v]) => {
          const [x, h] = iso(u, v);
          return [CENTER + x, ground + h];
        }),
        '#a9ac9d',
        0.85,
      );
      ctx.setLineDash([]);
      for (let i = 0; i < layers.length; i++) {
        if (i > 0) {
          const rail = layers[i].size - 4;
          for (const [u, v] of [
            [-rail, -rail],
            [rail, -rail],
            [-rail, rail],
            [rail, rail],
          ]) {
            const [dx, dy] = iso(u, v);
            const top = y[i] + dy + layers[i].depth;
            const bottom = y[i - 1] + dy;
            ctx.setLineDash([3.3, 4.5]);
            path(
              ctx,
              [
                [CENTER + dx, top],
                [CENTER + dx, bottom],
              ],
              '#c16a40',
              1,
            );
            ctx.setLineDash([]);
            const phase = (elapsed * 0.28 + (u > 0 ? 0.45 : 0) + i / 4) % 1;
            const pulse = bottom + (top - bottom) * phase;
            path(
              ctx,
              [
                [CENTER + dx, pulse],
                [CENTER + dx, pulse - 3.2],
              ],
              ORANGE,
              1.75,
            );
          }
        }
        ctx.drawImage(
          tiles[i],
          CENTER - TILE_WIDTH / 2,
          y[i] - TILE_HEIGHT / 2,
          TILE_WIDTH,
          TILE_HEIGHT,
        );
      }
      annotation(ctx, 'COMPUTE DIE', 388, y[2] - 10, [425, 56], 520);
      annotation(ctx, 'INTERPOSER', 171, y[1] + 2, [132, 170], 45);
      annotation(ctx, 'SUBSTRATE', 449, y[0] + 22, [485, 351], 558);
    }

    function tick(now) {
      frame = null;
      if (!moving() || !ctx) return;
      if (now - lastFrame >= 1000 / 24) {
        if (lastFrame) elapsedRef.current += Math.min((now - lastFrame) / 1000, 0.1);
        lastFrame = now;
        draw();
      }
      frame = window.requestAnimationFrame(tick);
    }

    function sync() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      lastFrame = 0;
      if (!visible || document.hidden || !ctx) return;
      draw();
      if (moving()) frame = window.requestAnimationFrame(tick);
    }

    function resize() {
      const width = canvas.getBoundingClientRect().width;
      if (!width) return;
      const ratio = (Math.min(window.devicePixelRatio || 1, 2) * width) / WIDTH;
      const px = Math.max(1, Math.round(WIDTH * ratio));
      if (canvas.width === px && tiles) return;
      canvas.width = px;
      canvas.height = Math.max(1, Math.round(HEIGHT * ratio));
      ctx = canvas.getContext('2d');
      if (!ctx) return;
      tiles = layers.map((layer) => renderLayer(layer, ratio));
      sync();
    }

    const sizes = window.ResizeObserver ? new ResizeObserver(resize) : null;
    sizes?.observe(canvas);
    const viewport = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          sync();
        })
      : null;
    viewport?.observe(canvas);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    resize();
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      sizes?.disconnect();
      viewport?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [playing]);

  return (
    <canvas
      ref={ref}
      className={className}
      width={WIDTH}
      height={HEIGHT}
      style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '4 / 3' }}
      role="img"
      aria-label="Exploded isometric view of a processor. An orange compute die sits above the interposer and substrate, with dashed signal paths linking the layers."
    >
      Exploded processor with a compute die, interposer, and substrate.
    </canvas>
  );
}
