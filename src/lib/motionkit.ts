// Movimiento "de app": transiciones entre pantallas, rebote al tocar, tarjetas que aparecen al hacer scroll
// y números que cambian con animación. Todo se apaga con "reducir movimiento" del teléfono.
import { animate, inView } from 'motion';
import NumberFlow, { define } from 'number-flow';
import autoAnimate from '@formkit/auto-animate';

// NumberFlow necesita hojas de estilo construibles (iOS 16.4+). En teléfonos más antiguos se usa texto normal.
let canFlow = false;
try {
  canFlow = typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype && 'adoptedStyleSheets' in ShadowRoot.prototype;
  if (canFlow) define('number-flow', NumberFlow);
} catch { canFlow = false; }
export { autoAnimate };

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const spring = (stiffness: number, damping: number) => ({ type: 'spring' as const, stiffness, damping });

// ---------- Rebote al tocar (resorte), con un toque de vibración en Android ----------
const PRESS = '.btn, .card.session, .pills a, .strip a, .nav a, .fnav button, .frbtns button, .tick, .chips button, .seg button, .btabs a, .daynav a, .exc, .day, .fx, .sheet-x, .thumb-link, .fimg';
export function initPress() {
  let el: HTMLElement | null = null;
  const up = () => {
    if (!el) return;
    animate(el, { scale: 1 }, spring(420, 14));
    el = null;
  };
  document.addEventListener('pointerdown', (e) => {
    if (reduceMotion()) return;
    el = (e.target as HTMLElement).closest<HTMLElement>(PRESS);
    if (!el || (el as HTMLButtonElement).disabled) { el = null; return; }
    animate(el, { scale: el.matches('.card, .exc, .fimg') ? 0.975 : 0.94 }, spring(600, 32));
    if (el.matches('.btn.big, .tick, #fdone')) navigator.vibrate?.(8);
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => document.addEventListener(t, up, { passive: true }));
}

// ---------- Transición entre pantallas ----------
// Más profundo (Hoy → día → sesión → paso a paso) entra desde la derecha; volver sale hacia la derecha;
// cambiar de pestaña es un fundido. Usa la View Transitions API (Safari 18+, Chrome); si no existe, anima con Motion.
const DEPTH: Record<string, number> = { hoy: 0, plan: 0, ejercicios: 0, progreso: 0, garmin: 0, d: 1, pizarra: 2, s: 2, ej: 2, go: 3 };
let lastDepth = -1;
export function transition(section: string, update: () => void, view: () => HTMLElement) {
  const depth = DEPTH[section] ?? 0;
  const dir = lastDepth < 0 ? 'none' : depth > lastDepth ? 'forward' : depth < lastDepth ? 'back' : 'fade';
  lastDepth = depth;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (reduceMotion() || dir === 'none') { update(); return; }
  if (doc.startViewTransition) {
    document.documentElement.dataset.vt = dir;
    let ran = false;
    try {
      const t = doc.startViewTransition(() => { ran = true; update(); }) as { finished?: Promise<unknown>; updateCallbackDone?: Promise<unknown> };
      t.updateCallbackDone?.catch(() => {});
      t.finished?.catch(() => {});
      // Si el navegador se salta la transición sin dibujar, se dibuja igual.
      setTimeout(() => { if (!ran) { ran = true; update(); } }, 400);
    } catch { if (!ran) update(); }
    return;
  }
  update();
  const x = dir === 'forward' ? 28 : dir === 'back' ? -28 : 0;
  animate(view(), { opacity: [0, 1], x: [x, 0] }, { duration: 0.32, ease: [0.22, 1, 0.36, 1] });
}

// ---------- Tarjetas que aparecen al entrar en pantalla ----------
export function reveal(root: HTMLElement) {
  if (reduceMotion()) return;
  const cards = Array.from(root.querySelectorAll<HTMLElement>('.card, .phase > h2, .wk-s'));
  const below = cards.filter((c) => c.getBoundingClientRect().top > innerHeight - 20);
  below.forEach((c) => { c.style.opacity = '0'; });
  if (below.length) inView(below, (el) => {
    animate(el, { opacity: [0, 1], y: [26, 0], scale: [0.98, 1] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });
  }, { margin: '0px 0px -8% 0px' });
}

/** Número animado (NumberFlow): crea o actualiza un <number-flow> dentro de `host`. */
export function flowNumber(host: Element, value: number, format?: Intl.NumberFormatOptions) {
  const plain = () => { host.textContent = format?.minimumIntegerDigits ? String(value).padStart(format.minimumIntegerDigits, '0') : String(value); };
  if (!canFlow) return plain();
  try {
  let nf = host.querySelector('number-flow') as NumberFlow | null;
  if (!nf) {
    nf = document.createElement('number-flow') as NumberFlow;
    if (format) nf.format = format as NumberFlow['format'];
    nf.respectMotionPreference = true;
    host.textContent = ''; host.append(nf);
  }
  nf.update(value);
  } catch { plain(); }
}

/** Entrada del paso siguiente / anterior en el paso a paso. */
export function slideIn(el: HTMLElement, dir: 1 | -1) {
  if (reduceMotion()) return;
  animate(el, { opacity: [0, 1], x: [dir * 36, 0] }, { type: 'spring', bounce: 0.2, duration: 0.45 });
}
export function popIn(el: HTMLElement) {
  if (reduceMotion()) return;
  animate(el, { opacity: [0, 1], scale: [0.92, 1], y: [-8, 0] }, spring(380, 22));
}
