"use client";

import { useEffect, useRef } from 'react';
import { logoPieces } from '@/components/logo-mark';
import { fragmentShader, vertexShader } from '@/components/world-shader';

const SAMPLES = 65, STEP = 16, PANES = 12;

/** Lets the browser handle input and paint between two pieces of work. */
const breathe = (ms = 8) => new Promise(resolve => setTimeout(resolve, ms));

/** Squared distance transform of one row or column (Felzenszwalb and Huttenlocher). */
function transform(f: Float64Array, n: number, offset: number, stride: number) {
  const row = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let q = 0; q < n; q++) row[q] = f[offset + q * stride];
  let k = 0;
  z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do { s = (row[q] + q * q - row[v[k]] - v[k] * v[k]) / (2 * (q - v[k])); } while (s <= z[k] && --k >= 0);
    k++;
    v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = 0, i = 0; q < n; q++) {
    while (z[i + 1] < q) i++;
    f[offset + q * stride] = row[v[i]] + (q - v[i]) ** 2;
  }
}

/** Running average over 2r + 1 cells of one row or column. */
function average(f: Float64Array, n: number, offset: number, stride: number, r: number) {
  const row = new Float64Array(n);
  for (let q = 0; q < n; q++) row[q] = f[offset + q * stride];
  let sum = row[0] * r;
  for (let q = 0; q <= r; q++) sum += row[q];
  for (let q = 0; q < n; q++) {
    f[offset + q * stride] = sum / (2 * r + 1);
    sum += row[Math.min(n - 1, q + r + 1)] - row[Math.max(0, q - r)];
  }
}

/** Signed distance to each logo piece, one per colour channel, with the corners rounded off. */
async function logoDistances(n: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const out = new Float32Array(n * n * 4), round = 0.05, unit = 359;
  const zoom = n / 2.5 / unit;
  for (const [channel, d] of logoPieces.entries()) {
    await breathe();
    const outline = new Path2D(d);
    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, n, n);
    ctx.setTransform(zoom, 0, 0, zoom, n / 2 - 628 * zoom, n / 2 - 618.5 * zoom);
    ctx.fill(outline);
    // Shave the outline, then grow it back by the same amount: that rounds the corners.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 2 * round * unit;
    ctx.stroke(outline);
    const alpha = ctx.getImageData(0, 0, n, n).data;
    const outside = new Float64Array(n * n), inside = new Float64Array(n * n);
    for (let i = 0; i < n * n; i++) {
      const a = alpha[i * 4 + 3] / 255;
      outside[i] = a === 1 ? 0 : a === 0 ? 1e10 : Math.max(0, 0.5 - a) ** 2;
      inside[i] = a === 1 ? 1e10 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
    }
    for (const grid of [outside, inside]) {
      await breathe();
      for (let x = 0; x < n; x++) transform(grid, n, x, n);
      for (let y = 0; y < n; y++) transform(grid, n, y * n, 1);
    }
    // Averaging takes the pixel steps out of the slopes, so the glass is smooth.
    for (let i = 0; i < n * n; i++) outside[i] = Math.sqrt(outside[i]) - Math.sqrt(inside[i]);
    for (let pass = 0; pass < 3; pass++) {
      for (let x = 0; x < n; x++) average(outside, n, x, n, 3);
      for (let y = 0; y < n; y++) average(outside, n, y * n, 1, 3);
    }
    for (let i = 0; i < n * n; i++) out[i * 4 + channel] = outside[i] * 2.5 / n - round;
  }
  return out;
}

async function start(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const root = document.documentElement;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // The driver compiles on its own thread. Every question about it waits for the graphics queue, which is
  // busy while the page first paints, so ask late and rarely.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const distances = await logoDistances(240);
  await breathe(500);
  while (parallel && !signal.aborted && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await breathe(100);
  if (signal.aborted) return;
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error('Background shader failed: ' + gl.getAttachedShaders(program)!.map(s => gl.getShaderInfoLog(s)).join('\n'));
    return;
  }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 240, 240, 0, gl.RGBA, gl.FLOAT, distances);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = { size: uniform('size'), scale: uniform('scale'), top: uniform('top'), time: uniform('time'), dark: uniform('dark'), grow: uniform('grow'), path: uniform('path'), mark: uniform('mark'), shift: uniform('shift'), turn: uniform('turn'), panes: uniform('panes'), lift: uniform('lift'), count: uniform('count'), corner: uniform('corner'), hand: uniform('hand'), clear: uniform('clear') };

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const path = new Float32Array(SAMPLES * 3), boxes = new Float32Array(PANES * 4), lifts = new Float32Array(PANES);
  let route = new Float64Array(6), logo = { x: 0, y: 0, half: 0 };
  let panes: { x: number; y: number; w: number; h: number; lift: number; clear: boolean }[] = [], corner = 0;
  let width = 0, height = 0, page = 0, scale = 0, quality = 1, slow = 0;
  let frame = 0, first = 0, last = 0, dark = root.dataset.theme === 'dark' ? 1 : 0;
  const pointer = { x: 0, y: 0 }, cursor = { x: 0, y: 0, on: false }, lean = { x: 0, y: 0 }, spin = { x: 0, y: 0 };
  let grabbed: { x: number; y: number } | null = null;

  /** Reads the stream's route from [data-stream="x width strength"] and where the glass panels and logo sit. */
  function measure() {
    const view = root.clientWidth, narrow = view < 941;
    page = root.scrollHeight;
    width = view;
    height = Math.min(page, Math.round(window.innerHeight * 1.32));
    const stops = [...document.querySelectorAll<HTMLElement>('[data-stream]')].map(element => {
      const box = element.getBoundingClientRect(), [x, half, strength] = element.dataset.stream!.split(' ').map(Number);
      return [box.top + window.scrollY + box.height / 2, x * view, Math.max(half * view, 90), narrow ? Math.min(strength, .45) : strength];
    });
    stops.unshift([0, (narrow ? .5 : .76) * view, .62 * view, narrow ? .8 : 1]);
    stops.push([page, stops[stops.length - 1][1], stops[stops.length - 1][2], 1]);
    stops.sort((a, b) => a[0] - b[0]);
    const count = Math.ceil(page / STEP) + 2;
    route = new Float64Array(count * 3);
    for (let i = 0, k = 0; i < count; i++) {
      while (k < stops.length - 2 && stops[k + 1][0] < i * STEP) k++;
      const a = stops[k], b = stops[k + 1];
      const t = Math.min(1, Math.max(0, (i * STEP - a[0]) / (b[0] - a[0] || 1))), s = t * t * (3 - 2 * t);
      for (let j = 0; j < 3; j++) route[i * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * s;
    }
    // Rounds off the bends where two stops are close together.
    for (let j = 0; j < 3; j++) for (let pass = 0; pass < 2; pass++) average(route, count, j, 3, 7);
    const box = document.querySelector('[data-mark]')!.getBoundingClientRect();
    logo = { x: box.left + box.width / 2, y: box.top + window.scrollY + box.height / 2, half: box.width / 2 };
    const sheets = [...document.querySelectorAll<HTMLElement>('.landing .pane')];
    corner = parseFloat(getComputedStyle(sheets[0]).borderTopLeftRadius);
    panes = sheets.map(sheet => {
      // Offsets instead of a rectangle: they ignore the entrance animations.
      const w = sheet.offsetWidth / 2, h = sheet.offsetHeight / 2;
      let x = w, y = h;
      for (let e: Element | null = sheet; e instanceof HTMLElement; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return { x, y, w, h, lift: 0, clear: 'clear' in sheet.dataset };
    });
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    resize();
  }

  function resize() {
    scale = Math.min(window.devicePixelRatio, 1.5) * quality;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    request();
  }

  function draw(now: number) {
    frame = 0;
    const quiet = still.matches, step = Math.min(now - last, 100);
    first ||= now;
    // Too slow for this machine: draw fewer pixels.
    if (!quiet && last && step < 100) {
      slow = slow * .95 + step * .05;
      if (slow > 24 && now - first > 2500 && quality > .5) { quality *= .8; slow = 16; resize(); }
    }
    last = now;
    const ease = quiet ? 1 : 1 - Math.exp(-step / 140);
    dark += ((root.dataset.theme === 'dark' ? 1 : 0) - dark) * ease;
    lean.x += (pointer.x - lean.x) * ease;
    lean.y += (pointer.y - lean.y) * ease;
    if (!grabbed) { spin.x *= 1 - ease * .3; spin.y *= 1 - ease * .3; }

    const scroll = window.scrollY, top = Math.min(Math.max(0, scroll - height * .12), page - height);
    canvas.style.transform = `translateY(${top}px)`;
    for (let i = 0; i < SAMPLES; i++) {
      const at = (top + height * i / (SAMPLES - 1)) / STEP, k = Math.floor(at) * 3;
      for (let j = 0; j < 3; j++) path[i * 3 + j] = route[k + j] + (route[k + 3 + j] - route[k + j]) * (at % 1);
    }

    const seconds = quiet ? 4 : (now - first) / 1000 + 4;
    const intro = quiet ? 1 : 1 - (1 - Math.min(1, (now - first) / 1500)) ** 4;
    if (logo.y + logo.half * 1.7 > top) {
      // The pieces close up on load, and part again as the logo leaves the screen.
      const away = quiet ? 0 : (logo.y - scroll) / window.innerHeight - .5;
      const apart = Math.max(0, scroll / window.innerHeight) * .9 + (1 - intro) * 1.4;
      const yaw = lean.x * .42 + spin.x - .24 + (quiet ? 0 : Math.sin(seconds * .5) * .09) - away * .5 + (1 - intro) * 1.1;
      const pitch = lean.y * .30 + spin.y + .12 + (quiet ? 0 : Math.cos(seconds * .4) * .06) + away * .25;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const e = Math.min(apart, 1.4) + .06;
      gl!.uniform3f(u.mark, logo.x, logo.y, logo.half);
      gl!.uniform3fv(u.shift, [e * .16, e * .10, -.05 - e * .20, -e * .34, -e * .04, .07 + e * .35, e * .02, -e * .34, -.02 + e * .05]);
      gl!.uniformMatrix3fv(u.turn, false, [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]);
    } else gl!.uniform3f(u.mark, 0, 0, 0);
    let count = 0, clear = -2;
    for (const pane of panes) {
      const over = cursor.on && Math.abs(cursor.x - pane.x) < pane.w && Math.abs(cursor.y + scroll - pane.y) < pane.h;
      pane.lift += ((over ? 1 : 0) - pane.lift) * ease;
      if (count === PANES || pane.y + pane.h < top - 90 || pane.y - pane.h > top + height + 30) continue;
      if (pane.clear) clear = count;
      boxes.set([pane.x, pane.y, pane.w, pane.h], count * 4);
      lifts[count++] = pane.lift;
    }
    gl!.uniform4fv(u.panes, boxes);
    gl!.uniform1fv(u.lift, lifts);
    gl!.uniform1i(u.count, count);
    gl!.uniform1i(u.clear, clear);
    gl!.uniform1f(u.corner, corner);
    gl!.uniform2f(u.hand, cursor.x, cursor.y + scroll);
    gl!.uniform2f(u.size, width, height);
    gl!.uniform1f(u.scale, scale);
    gl!.uniform1f(u.top, top);
    gl!.uniform1f(u.time, seconds);
    gl!.uniform1f(u.dark, dark);
    gl!.uniform1f(u.grow, intro);
    gl!.uniform3fv(u.path, path);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (!quiet) request();
  }
  function request() { frame ||= requestAnimationFrame(draw); }

  function move(event: PointerEvent) {
    if (still.matches) return;
    if (event.pointerType === 'mouse') {
      pointer.x = event.clientX / window.innerWidth * 2 - 1;
      pointer.y = event.clientY / window.innerHeight * 2 - 1;
      Object.assign(cursor, { x: event.clientX, y: event.clientY, on: true });
    }
    if (!grabbed) return;
    spin.x += (event.clientX - grabbed.x) * .009;
    spin.y += (event.clientY - grabbed.y) * .006;
    grabbed = { x: event.clientX, y: event.clientY };
  }
  function grab(event: PointerEvent) {
    if (event.target instanceof Element && event.target.closest('[data-mark]')) grabbed = { x: event.clientX, y: event.clientY };
  }
  function release() { grabbed = null; }
  function leave() { cursor.on = false; }
  function lost(event: Event) { event.preventDefault(); cancelAnimationFrame(frame); frame = -1; delete root.dataset.gl; }

  const options = { signal, passive: true };
  const layout = new ResizeObserver(measure), theme = new MutationObserver(request);
  layout.observe(document.body);
  theme.observe(root, { attributeFilter: ['data-theme'] });
  window.addEventListener('resize', measure, options);
  window.addEventListener('scroll', request, options);
  window.addEventListener('pointermove', move, options);
  root.addEventListener('pointerleave', leave, options);
  window.addEventListener('pointerdown', grab, options);
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', release, options);
  still.addEventListener('change', request, options);
  canvas.addEventListener('webglcontextlost', lost, { signal });
  measure();
  root.dataset.gl = '';

  signal.addEventListener('abort', () => {
    layout.disconnect();
    theme.disconnect();
    cancelAnimationFrame(frame);
    delete root.dataset.gl;
  });
}

/** Animated page background. Without WebGL the CSS version underneath stays visible. */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const mounted = new AbortController();
    start(canvas.current!, mounted.signal);
    return () => mounted.abort();
  }, []);
  return <div className="world" aria-hidden="true"><canvas ref={canvas} /></div>;
}
