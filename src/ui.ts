// Utilidades de interfaz: escape de HTML, imágenes, descargas, temporizador de descanso.
import { EX_BY_ID } from './data/exercises.ts';

const IMGS = import.meta.glob('../assets/img/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const imgUrl = (name?: string) => (name ? IMGS[`../assets/img/${name}.webp`] : undefined);

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function exThumb(exId: string | undefined, cls = 'thumb') {
  const e = exId ? EX_BY_ID[exId] : undefined;
  const u = imgUrl(e?.img);
  return u
    ? `<img class="${cls}" src="${u}" alt="${esc(e!.name)}" loading="lazy" width="480" height="240">`
    : `<div class="${cls} noimg" aria-hidden="true">${esc((e?.name ?? '?').slice(0, 1))}</div>`;
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll(sel)) as T[];

export function download(name: string, data: string | Uint8Array, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function toast(msg: string) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout((t as any)._h); (t as any)._h = setTimeout(() => t.classList.remove('show'), 2600);
}

export const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')));

// ---------- Temporizador de descanso ----------
let actx: AudioContext | null = null;
function beep() {
  try {
    actx ??= new AudioContext();
    const t0 = actx.currentTime;
    [0, 0.25, 0.5].forEach((dt, i) => {
      const o = actx!.createOscillator(), g = actx!.createGain();
      o.frequency.value = i === 2 ? 1320 : 880; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.4, t0 + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.2);
      o.connect(g).connect(actx!.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.22);
    });
  } catch { /* sin audio */ }
}
let timerEnd = 0, timerTotal = 0, tick: number | undefined, timerLabel = '';
/** Estado del descanso para pantallas que lo muestran en grande (paso a paso). */
export interface RestState { running: boolean; left: number; total: number; label: string }
const restListeners = new Set<(r: RestState) => void>();
export function onRest(cb: (r: RestState) => void) { restListeners.add(cb); return () => { restListeners.delete(cb); }; }
const emitRest = (running: boolean, left = 0) => restListeners.forEach((cb) => cb({ running, left, total: timerTotal, label: timerLabel }));
export const addRest = (sec: number) => { timerEnd += sec * 1000; timerTotal += sec; clearInterval(tick); tick = window.setInterval(renderRest, 250); renderRest(); };
export function startRest(sec: number, label: string) {
  try { actx ??= new AudioContext(); actx.resume(); } catch { /* */ }
  timerTotal = sec; timerEnd = Date.now() + sec * 1000; timerLabel = label;
  const el = $('#rest');
  $('#rest-label', el).textContent = label;
  el.hidden = false;
  clearInterval(tick); tick = window.setInterval(renderRest, 250); renderRest();
}
export function stopRest() { clearInterval(tick); $('#rest').hidden = true; emitRest(false, -1); }
function renderRest() {
  const left = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
  $('#rest-time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  ($('#rest-bar') as HTMLElement).style.width = `${timerTotal ? (100 * (timerTotal - left)) / timerTotal : 100}%`;
  emitRest(left > 0, left);
  if (left <= 0) {
    clearInterval(tick);
    navigator.vibrate?.([300, 150, 300, 150, 500]);
    beep();
    $('#rest-time').textContent = '¡A la serie!';
    setTimeout(() => { if (Date.now() >= timerEnd) $('#rest').hidden = true; }, 4000);
  }
}
export function initRest() {
  $('#rest').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.act === 'plus') addRest(15);
    if (b.dataset.act === 'skip') stopRest();
  });
}

// Mantener la pantalla encendida durante la sesión (si el navegador lo permite).
let lock: any = null;
export async function keepAwake(on: boolean) {
  try {
    if (on && !lock && 'wakeLock' in navigator) lock = await (navigator as any).wakeLock.request('screen');
    if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}

/** Búsqueda de videos de técnica en YouTube para un ejercicio (abre la app de YouTube en el teléfono). */
export const videoUrl = (name: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} técnica correcta ejercicio`)}`;
export const videoLink = (name: string, label = 'Ver video de técnica') => `<a class="video" href="${videoUrl(name)}" target="_blank" rel="noopener">${label}</a>`;
