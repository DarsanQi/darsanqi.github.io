import React, { useEffect, useRef, useState } from 'react';
import './CrownViewer.css';

const assetRoot = (process.env.PUBLIC_URL || '') + '/assets/crown/';
const radians = Math.PI / 180;
const openingAngle = 10 * radians;
const elevation = 24 * radians;
const pitch = [Math.cos(elevation), Math.sin(elevation)];

const vertexShader = `
  attribute vec3 position;
  attribute vec3 normal;
  uniform vec2 yaw;
  uniform mediump vec2 pitch;
  uniform vec2 framing;
  uniform vec2 center;
  varying mediump vec3 viewPosition;
  varying mediump vec3 viewNormal;

  vec3 orient(vec3 p) {
    float depth = yaw.y * p.x + yaw.x * p.z;
    return vec3(yaw.x * p.x - yaw.y * p.z,
                pitch.x * p.y - pitch.y * depth,
                pitch.y * p.y + pitch.x * depth);
  }
  void main() {
    viewPosition = orient(position);
    viewNormal = orient(normal);
    gl_Position = vec4((viewPosition.xy - center) * framing, -viewPosition.z * 0.45, 1.0);
  }
`;

const fragmentShader = `
  precision mediump float;
  uniform mediump vec2 pitch;
  varying mediump vec3 viewPosition;
  varying mediump vec3 viewNormal;

  float panel(vec3 ray, vec3 direction, vec2 extent, float edge) {
    vec3 forward = normalize(direction);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
    vec3 up = cross(forward, right);
    float front = dot(ray, forward);
    vec2 uv = abs(vec2(dot(ray, right), dot(ray, up))) / max(front, 0.001);
    vec2 box = 1.0 - smoothstep(extent - edge, extent + edge, uv);
    return box.x * box.y * step(0.0, front);
  }
  vec3 level(vec3 p) {
    return vec3(p.x, pitch.x * p.y + pitch.y * p.z, pitch.x * p.z - pitch.y * p.y);
  }
  void main() {
    vec3 n = normalize(viewNormal);
    vec3 eye = normalize(vec3(0.0, 0.0, 6.0) - viewPosition);
    if (dot(n, eye) < 0.0) n = -n;
    vec3 reflected = level(reflect(-eye, n));
    // A finite studio gives even broad, flat facets a changing reflection.
    vec3 ray = normalize(reflected + level(viewPosition) * 0.29);
    float belt = smoothstep(-0.38, -0.02, ray.y) * (1.0 - smoothstep(0.18, 0.62, ray.y));
    float silver = 0.78 + 0.09 * ray.x - 0.52 * belt;
    float lowerFlag = 1.0 - smoothstep(0.01, 0.20, abs(ray.y + 0.50 + 0.08 * ray.x - 0.12 * ray.z));
    silver = mix(silver, 0.37, lowerFlag * 0.78);
    silver = mix(silver, 0.13, panel(ray, vec3(0.16, 0.18, 1.0), vec2(0.65,0.37), 0.16));
    silver = mix(silver, 0.23, panel(ray, vec3(0.04, 0.36, -0.97), vec2(0.96,0.34), 0.18));
    silver = mix(silver, 0.20, panel(ray, vec3(0.82, 0.11, -0.63), vec2(0.53,0.78), 0.19));
    silver = mix(silver, 0.98, panel(ray, vec3(-0.84, 0.53, 0.45), vec2(0.32,1.22), 0.15));
    silver = mix(silver, 1.00, panel(ray, vec3(0.34, 0.82, -0.90), vec2(0.76,0.32), 0.11));
    silver = mix(silver, 0.97, panel(ray, vec3(0.78,-0.10, 0.54), vec2(0.09,0.87), 0.07));
    float edge = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
    silver = mix(silver, 0.82, 0.12 * edge);
    gl_FragColor = vec4(vec3(silver), 1.0);
  }
`;

function decodeModel(bytes) {
  // CRN1 contains XYZ positions and normals as signed normalized shorts,
  // followed by unsigned 16-bit triangle indices. The exporter uses Y up.
  if (bytes.byteLength < 12) throw new Error('Incomplete crown mesh');
  const header = new DataView(bytes);
  if (header.getUint32(0, false) !== 0x43524e31) throw new Error('Unknown crown mesh');
  const vertexCount = header.getUint32(4, true);
  const indexCount = header.getUint32(8, true);
  const size = vertexCount * 6;
  if (
    !vertexCount ||
    vertexCount > 65535 ||
    !indexCount ||
    indexCount % 3 ||
    bytes.byteLength !== 12 + size * 2 + indexCount * 2
  )
    throw new Error('Invalid crown geometry');
  const indices = new Uint16Array(bytes, 12 + size * 2, indexCount);
  if (indices.some((i) => i >= vertexCount)) throw new Error('Invalid crown index');
  return {
    positions: new Int16Array(bytes, 12, vertexCount * 3),
    normals: new Int16Array(bytes, 12 + size, vertexCount * 3),
    indices,
  };
}

function makeShadow(canvas, mesh) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const points = new Float32Array((mesh.positions.length / 3) * 2);
  let floor = Infinity;
  for (let i = 1; i < mesh.positions.length; i += 3)
    floor = Math.min(floor, mesh.positions[i] / 32767);
  floor -= 0.012;
  return (cosine, sine, centerX, centerY, span) => {
    const { width, height } = canvas;
    const scale = width / span;
    const pos = mesh.positions;
    // Project the mesh onto the floor from an off-axis studio light. Work at
    // low resolution and soften the silhouette to approximate a large softbox.
    for (let i = 0, j = 0; i < pos.length; i += 3, j += 2) {
      const lift = pos[i + 1] / 32767 - floor;
      const x = (cosine * pos[i] - sine * pos[i + 2]) / 32767 + lift * 0.36;
      const z = (sine * pos[i] + cosine * pos[i + 2]) / 32767 - lift * 0.48;
      const y = pitch[0] * floor - pitch[1] * z;
      points[j] = width / 2 + (x - centerX) * scale;
      points[j + 1] = height / 2 - (y - centerY) * scale;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    for (let i = 0; i < mesh.indices.length; i += 3) {
      const a = mesh.indices[i] * 2,
        b = mesh.indices[i + 1] * 2,
        c = mesh.indices[i + 2] * 2;
      const x = points[a],
        y = points[a + 1];
      if ((points[b] - x) * (points[c + 1] - y) <= (points[c] - x) * (points[b + 1] - y)) continue;
      ctx.moveTo(x, y);
      ctx.lineTo(points[b], points[b + 1]);
      ctx.lineTo(points[c], points[c + 1]);
      ctx.closePath();
    }
    ctx.fill();
  };
}

function makeRenderer(gl, mesh, shadowCanvas) {
  const program = gl.createProgram();
  const shaders = [];
  const buffers = [];
  function dispose() {
    buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteProgram(program);
  }
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ]) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error('Crown shader unavailable');
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error('Crown shader link failed');
    gl.useProgram(program);
    function upload(target, data) {
      const buffer = gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(target, buffer);
      gl.bufferData(target, data, gl.STATIC_DRAW);
    }
    for (const [name, data] of [
      ['position', mesh.positions],
      ['normal', mesh.normals],
    ]) {
      upload(gl.ARRAY_BUFFER, data);
      const attribute = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, 3, gl.SHORT, true, 0, 0);
    }
    upload(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
    const center = gl.getUniformLocation(program, 'center');
    const framing = gl.getUniformLocation(program, 'framing');
    const yaw = gl.getUniformLocation(program, 'yaw');
    gl.uniform2fv(gl.getUniformLocation(program, 'pitch'), pitch);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    const pos = mesh.positions;
    const drawShadow = makeShadow(shadowCanvas, mesh);
    function draw(angle) {
      const cosine = Math.cos(angle),
        sine = Math.sin(angle);
      let left = Infinity,
        right = -Infinity,
        top = -Infinity,
        bottom = Infinity;
      for (let i = 0; i < pos.length; i += 3) {
        const x = cosine * pos[i] - sine * pos[i + 2];
        const y = pitch[0] * pos[i + 1] - pitch[1] * (sine * pos[i] + cosine * pos[i + 2]);
        left = Math.min(left, x);
        right = Math.max(right, x);
        bottom = Math.min(bottom, y);
        top = Math.max(top, y);
      }
      const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      const span = Math.max(2.318861, ((top - bottom) / 32767) * aspect * 1.1);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(framing, 2 / span, (2 * aspect) / span);
      const centerX = (left + right) / 65534,
        centerY = (top + bottom) / 65534;
      gl.uniform2f(center, centerX, centerY);
      gl.uniform2f(yaw, cosine, sine);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
      drawShadow(cosine, sine, centerX, centerY, span);
    }
    return { draw, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

function Turntable({ playing, statusRef }) {
  const videoRef = useRef(null);
  const refreshRef = useRef(null);
  const playingRef = useRef(playing);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    playingRef.current = playing;
    refreshRef.current?.();
  }, [playing]);
  useEffect(() => {
    const video = videoRef.current;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let visible = true,
      ready = false,
      disposed = false;
    function refresh() {
      if (!ready) return;
      if (!visible || document.hidden || !(playingRef.current ?? !motion?.matches)) {
        video.pause();
        return;
      }
      video
        .play()
        .then(() => {
          if (!disposed && ready) statusRef.current?.('video');
        })
        .catch((error) => {
          if (disposed || error.name === 'AbortError') return;
          if (error.name === 'NotAllowedError') statusRef.current?.('blocked');
          else failed();
        });
    }
    function load() {
      ready = true;
      setLoaded(true);
      video.playbackRate = 0.8;
      statusRef.current?.('video');
      refresh();
    }
    function failed() {
      ready = false;
      setLoaded(false);
      statusRef.current?.('poster');
    }
    refreshRef.current = refresh;
    video.addEventListener('loadeddata', load);
    video.addEventListener('error', failed);
    document.addEventListener('visibilitychange', refresh);
    motion?.addEventListener?.('change', refresh);
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        })
      : null;
    observer?.observe(video);
    if (video.readyState >= 2) load();
    else if (video.error) failed();
    return () => {
      disposed = true;
      refreshRef.current = null;
      video.pause();
      observer?.disconnect();
      video.removeEventListener('loadeddata', load);
      video.removeEventListener('error', failed);
      document.removeEventListener('visibilitychange', refresh);
      motion?.removeEventListener?.('change', refresh);
    };
  }, [statusRef]);
  return (
    <video
      ref={videoRef}
      className={loaded ? 'crown-video-visible' : ''}
      src={assetRoot + 'turntable.mp4'}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
    />
  );
}

export default function CrownViewer({ playing, onStatusChange }) {
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const canvasRef = useRef(null);
  const shadowRef = useRef(null);
  const refreshRef = useRef(null);
  const playingRef = useRef(playing);
  const statusRef = useRef(onStatusChange);
  useEffect(() => {
    statusRef.current = onStatusChange;
  }, [onStatusChange]);
  useEffect(() => {
    playingRef.current = playing;
    refreshRef.current?.();
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = canvas.parentElement;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const fetchController = new AbortController();
    let angle = openingAngle,
      renderer,
      model,
      gl,
      frame,
      previousTime,
      activePointer,
      lastX;
    let visible = true,
      focused = false,
      disposed = false,
      live = false;
    function report(available) {
      live = available;
      setReady(available);
      setFallback(!available);
      statusRef.current?.(available ? 'ready' : 'poster');
    }
    function autoRotating() {
      return (playingRef.current ?? !motion?.matches) && activePointer == null && !focused;
    }
    function render() {
      if (!renderer || !visible || document.hidden) return;
      renderer.draw(angle);
      const degrees = Math.round((((angle / radians) % 360) + 360) % 360) % 360;
      if (canvas.getAttribute('aria-valuenow') !== String(degrees)) {
        canvas.setAttribute('aria-valuenow', String(degrees));
      }
      if (!live) report(true);
    }
    function tick(time) {
      frame = null;
      if (!visible || document.hidden || !renderer || !autoRotating()) return;
      if (previousTime == null || time - previousTime >= 1000 / 30 - 1) {
        if (previousTime != null) angle += Math.min(time - previousTime, 100) * 0.00022;
        previousTime = time;
        render();
      }
      frame = window.requestAnimationFrame(tick);
    }
    function refresh() {
      if (frame != null) window.cancelAnimationFrame(frame);
      frame = null;
      previousTime = null;
      render();
      if (renderer && visible && !document.hidden && autoRotating())
        frame = window.requestAnimationFrame(tick);
    }
    refreshRef.current = refresh;
    function resize() {
      const box = viewport.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        1800 / Math.max(box.width, box.height),
      );
      const width = Math.max(1, Math.round(box.width * ratio));
      const height = Math.max(1, Math.round(box.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const shadow = shadowRef.current;
      const shadowWidth = Math.min(360, width);
      const shadowHeight = Math.max(1, Math.round((shadowWidth * box.height) / box.width));
      if (shadow.width !== shadowWidth || shadow.height !== shadowHeight) {
        shadow.width = shadowWidth;
        shadow.height = shadowHeight;
      }
      refresh();
    }
    function create() {
      if (!model || !gl || gl.isContextLost() || disposed) return;
      try {
        renderer = makeRenderer(gl, model, shadowRef.current);
        resize();
      } catch {
        renderer = null;
        report(false);
      }
    }
    function lost(event) {
      event.preventDefault();
      renderer = null;
      refresh();
      report(false);
    }
    function down(event) {
      if (!renderer || !event.isPrimary || event.button !== 0) return;
      activePointer = event.pointerId;
      lastX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('crown-dragging');
      refresh();
    }
    function move(event) {
      if (event.pointerId !== activePointer) return;
      angle -= ((event.clientX - lastX) * Math.PI * 1.5) / Math.max(1, canvas.clientWidth);
      lastX = event.clientX;
      render();
    }
    function up(event) {
      if (event.pointerId !== activePointer) return;
      activePointer = null;
      canvas.classList.remove('crown-dragging');
      refresh();
    }
    function key(event) {
      const step = {
        ArrowRight: 6,
        ArrowUp: 6,
        ArrowLeft: -6,
        ArrowDown: -6,
        PageUp: 45,
        PageDown: -45,
      }[event.key];
      if (step) angle += step * radians;
      else if (event.key === 'Home') angle = 0;
      else if (event.key === 'End') angle = 359 * radians;
      else return;
      event.preventDefault();
      render();
    }
    function focus() {
      focused = canvas.matches(':focus-visible');
      refresh();
    }
    function blur() {
      focused = false;
      refresh();
    }
    const events = [
      ['pointerdown', down],
      ['pointermove', move],
      ['pointerup', up],
      ['pointercancel', up],
      ['lostpointercapture', up],
      ['keydown', key],
      ['focus', focus],
      ['blur', blur],
      ['webglcontextlost', lost],
      ['webglcontextrestored', create],
    ];
    events.forEach(([name, listener]) => canvas.addEventListener(name, listener));
    const sizes = window.ResizeObserver ? new ResizeObserver(resize) : null;
    sizes?.observe(viewport);
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          refresh();
        })
      : null;
    observer?.observe(viewport);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', refresh);
    motion?.addEventListener?.('change', refresh);
    async function load() {
      try {
        if (!window.WebGLRenderingContext) {
          report(false);
          return;
        }
        gl = canvas.getContext('webgl', {
          antialias: true,
          alpha: true,
          powerPreference: 'low-power',
        });
        if (!gl) {
          report(false);
          return;
        }
        const response = await fetch(assetRoot + 'crown.bin', { signal: fetchController.signal });
        if (!response.ok) {
          if (!disposed) report(false);
          return;
        }
        model = decodeModel(await response.arrayBuffer());
        create();
      } catch {
        if (!disposed) report(false);
      }
    }
    load();
    return () => {
      disposed = true;
      fetchController.abort();
      if (frame != null) window.cancelAnimationFrame(frame);
      refreshRef.current = null;
      renderer?.dispose();
      events.forEach(([name, listener]) => canvas.removeEventListener(name, listener));
      sizes?.disconnect();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', refresh);
      motion?.removeEventListener?.('change', refresh);
    };
  }, []);

  return (
    <div className={'crown-viewer' + (ready ? ' crown-live' : '')}>
      <img
        src={assetRoot + 'crown.webp'}
        alt="Polished silver crown with an angular band and two mirrored hooks at the front."
      />
      {fallback && <Turntable playing={playing} statusRef={statusRef} />}
      <div className="crown-shadow" aria-hidden="true">
        <canvas ref={shadowRef} />
      </div>
      <canvas
        ref={canvasRef}
        width="800"
        height="500"
        role={ready ? 'slider' : undefined}
        tabIndex={ready ? 0 : -1}
        aria-hidden={!ready}
        aria-label="Crown rotation in degrees"
        aria-valuemin={ready ? 0 : undefined}
        aria-valuemax={ready ? 359 : undefined}
        aria-orientation={ready ? 'horizontal' : undefined}
      />
    </div>
  );
}
