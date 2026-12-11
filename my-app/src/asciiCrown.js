const radians = Math.PI / 180;
const glyphs = ['.,', ':-', ';~', 'i!/', '+/=', 'x*o', 'zXk', 'AKH', 'M#%', '@BW'];
export const crownInk = '#171717';
export const crownFont = 'Menlo, Consolas, "Liberation Mono", monospace';
export const isPortraitStage = (width, height) => height > 0 && width / height <= 0.6;

export function decodeCrownMesh(bytes) {
  if (bytes.byteLength < 12) throw new Error('Incomplete crown mesh');
  const header = new DataView(bytes);
  if (header.getUint32(0) !== 0x43524e31) throw new Error('Unknown crown mesh');
  const vertices = header.getUint32(4, true);
  const triangles = header.getUint32(8, true);
  const vectorBytes = vertices * 6;
  if (
    !vertices ||
    vertices > 65535 ||
    !triangles ||
    triangles % 3 ||
    bytes.byteLength !== 12 + vectorBytes * 2 + triangles * 2
  ) {
    throw new Error('Invalid crown geometry');
  }
  const indices = new Uint16Array(bytes, 12 + vectorBytes * 2, triangles);
  if (indices.some((i) => i >= vertices)) throw new Error('Invalid crown index');
  // CRN1 stores signed-normalized positions and per-corner normals, Y up.
  function unpack(offset) {
    return Float32Array.from(new Int16Array(bytes, offset, vertices * 3), (n) => n / 32767);
  }
  return { positions: unpack(12), normals: unpack(12 + vectorBytes), indices };
}

function pose(time, portrait) {
  const yaw = 10 * radians;
  const pitch = (27 + 1.25 * Math.sin(time * 0.81) + 0.45 * Math.sin(time * 1.37)) * radians;
  const roll =
    (6 + (portrait ? 60 : 0) + 1.55 * Math.sin(time * 0.69) - 0.55 * Math.sin(time * 1.14)) *
    radians;
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const cr = Math.cos(roll),
    sr = Math.sin(roll);
  return [
    cr * cy + sr * sp * sy,
    -sr * cp,
    -cr * sy + sr * sp * cy,
    sr * cy - cr * sp * sy,
    cr * cp,
    -sr * sy - cr * sp * cy,
    cp * sy,
    sp,
    cp * cy,
  ];
}

function fillTriangle(a, b, c, vertices, ink, columns, rows, depths, samples) {
  const p = a * 3,
    q = b * 3,
    r = c * 3;
  const ax = vertices[p],
    ay = vertices[p + 1],
    az = vertices[p + 2];
  const bx = vertices[q],
    by = vertices[q + 1],
    bz = vertices[q + 2];
  const cx = vertices[r],
    cy = vertices[r + 1],
    cz = vertices[r + 2];
  const ux = bx - ax,
    uy = by - ay,
    vx = cx - ax,
    vy = cy - ay;
  const area = ux * vy - uy * vx;
  if (Math.abs(area) < 0.001) return;
  const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
  const right = Math.min(columns - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
  const top = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
  const bottom = Math.min(rows - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
  const stepB = vy / area,
    stepC = -uy / area;
  for (let y = top; y <= bottom; y++) {
    const dy = y + 0.5 - ay,
      dx = left + 0.5 - ax;
    let wb = (dx * vy - dy * vx) / area,
      wc = (ux * dy - uy * dx) / area;
    for (let x = left; x <= right; x++, wb += stepB, wc += stepC) {
      if (wb < 0 || wc < 0 || wb + wc > 1) continue;
      const index = y * columns + x;
      const z = az + wb * (bz - az) + wc * (cz - az);
      if (z <= depths[index]) continue;
      depths[index] = z;
      samples[index] =
        1 + Math.round(250 * (ink[a] + wb * (ink[b] - ink[a]) + wc * (ink[c] - ink[a])));
    }
  }
}

export function createAsciiCrown({ positions, normals, indices }) {
  const vertices = new Float32Array(positions.length);
  const ink = new Float32Array(positions.length / 3);
  let depths, samples;

  return function frame(width, height, seconds = 0) {
    const portrait = isPortraitStage(width, height);
    const columns = portrait
      ? Math.max(45, Math.min(160, Math.round(width / 5.4)))
      : Math.max(72, Math.min(184, Math.round(width / 6)));
    const cellWidth = width / columns;
    const rowCount = Math.max(1, Math.round(height / (cellWidth * 1.515)));
    const cellHeight = height / rowCount;
    const m = pose(seconds, portrait);
    let left = Infinity,
      top = -Infinity,
      right = -Infinity,
      bottom = Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i],
        y = positions[i + 1],
        z = positions[i + 2];
      const px = m[0] * x + m[1] * y + m[2] * z;
      const py = m[3] * x + m[4] * y + m[5] * z;
      const pz = m[6] * x + m[7] * y + m[8] * z;
      vertices[i] = px;
      vertices[i + 1] = py;
      vertices[i + 2] = pz;
      left = Math.min(left, px);
      right = Math.max(right, px);
      bottom = Math.min(bottom, py);
      top = Math.max(top, py);
      const a = normals[i],
        b = normals[i + 1],
        c = normals[i + 2];
      const nx = m[0] * a + m[1] * b + m[2] * c;
      const ny = m[3] * a + m[4] * b + m[5] * c;
      const nz = m[6] * a + m[7] * b + m[8] * c;
      // Shade the broad metal faces with a reflected studio stripe. The exported
      // bevel normals give adjacent edges their own character density.
      const rx = 2 * nz * nx,
        ry = 2 * nz * ny,
        rz = 2 * nz * nz - 1;
      const reflection = 0.5 + 0.5 * Math.sin(6.8 * ry - 2.1 * rx + 0.67 * rz + 0.63 * px);
      ink[i / 3] = Math.max(
        0.05,
        Math.min(
          0.99,
          0.11 + 0.62 * Math.abs(ny * 0.93 - nx * 0.29) + 0.3 * reflection + 0.035 * pz,
        ),
      );
    }
    const scale = portrait
      ? Math.min(
          (width * 0.92) / Math.max(1.05, right - left),
          (height * 0.78) / Math.max(1.05, top - bottom),
        )
      : Math.min(
          (width * 0.88) / Math.max(2, right - left),
          (height * 0.82) / Math.max(1.02, top - bottom),
        );
    const centerX = (left + right) / 2,
      centerY = (top + bottom) / 2;
    // Four visibility samples per glyph keep thin bevels intact at phone sizes.
    const sampleWidth = columns * 2,
      sampleHeight = rowCount * 2;
    const heave = scale * (0.036 * Math.sin(seconds * 0.94) + 0.012 * Math.sin(seconds * 0.53));
    const originY = rowCount - (2 * heave) / cellHeight;
    for (let i = 0; i < vertices.length; i += 3) {
      vertices[i] = columns + ((vertices[i] - centerX) * 2 * scale) / cellWidth;
      vertices[i + 1] = originY - ((vertices[i + 1] - centerY) * 2 * scale) / cellHeight;
    }
    const count = sampleWidth * sampleHeight;
    if (!samples || samples.length !== count) {
      samples = new Uint8Array(count);
      depths = new Float32Array(count);
    }
    samples.fill(0);
    depths.fill(-Infinity);
    for (let i = 0; i < indices.length; i += 3) {
      fillTriangle(
        indices[i],
        indices[i + 1],
        indices[i + 2],
        vertices,
        ink,
        sampleWidth,
        sampleHeight,
        depths,
        samples,
      );
    }
    const rows = [];
    for (let y = 0; y < rowCount; y++) {
      let line = '';
      for (let x = 0; x < columns; x++) {
        const at = 2 * (y * sampleWidth + x);
        const a = samples[at],
          b = samples[at + 1],
          c = samples[at + sampleWidth],
          d = samples[at + sampleWidth + 1];
        const hits = Number(!!a) + Number(!!b) + Number(!!c) + Number(!!d);
        if (!hits) {
          line += ' ';
          continue;
        }
        const tone = ((a + b + c + d) / (hits * 251)) * (0.23 + (0.77 * hits) / 4);
        const options = glyphs[Math.min(glyphs.length - 1, Math.floor(tone * glyphs.length))];
        const seed = ((x + 23) * (y + 31) * 13) ^ (x * 97 + y * 53);
        const phase = Math.floor(seconds * (1.35 + (seed % 7) / 5) + (seed % 373) / 17);
        line += options[(seed + phase) % options.length];
      }
      rows.push(line);
    }
    return { rows, cellWidth, cellHeight, fontSize: cellWidth * 1.6 };
  };
}
