import '@fontsource-variable/nunito/wght.css';
import '@fontsource-variable/fraunces/wght.css';
import './style.css';

import { today, type SessionType } from './lib/schedule.ts';
import { renderDay } from './views/day.ts';
import { renderSession } from './views/session.ts';
import { renderBoard } from './views/board.ts';
import { renderPlan, renderLibrary, renderExercise, exerciseHtml, renderGarmin, renderProgress } from './views/other.ts';
import { openSheet } from './lib/sheet.ts';
import { renderFocus, leaveFocus } from './views/focus.ts';
import { icon, type IconName } from './icons.ts';
import { initPress, transition, reveal } from './lib/motionkit.ts';
import { initRest, keepAwake, toast, $$ } from './ui.ts';
import { initSync } from './lib/sync.ts';

let view = document.getElementById('view')!;

// Posición de cada pantalla: al volver a una pantalla se queda donde estaba.
const scrollPos = new Map<string, number>();
let current = location.hash;
window.addEventListener('scroll', () => scrollPos.set(current, window.scrollY), { passive: true });

// Los enlaces a un ejercicio abren una hoja encima, sin salir de la pantalla (sesión, lista filtrada, pizarra).
document.addEventListener('click', (e) => {
  const card = (e.target as HTMLElement).closest<HTMLElement>('a.card.session');
  if (card) { card.style.setProperty('view-transition-name', 'hero'); heroNext = true; }
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#/ej/"]');
  if (a) { e.preventDefault(); openSheet(exerciseHtml(a.getAttribute('href')!.split('/')[2])); return; }
  const back = (e.target as HTMLElement).closest('[data-back]');
  if (back && history.length > 1) { e.preventDefault(); history.back(); }
});

let heroNext = false;
function route() {
  const [, a = 'hoy', b, c] = location.hash.split('/');
  transition(a, () => render(a, b, c), () => view);
}

function render(a: string, b: string, c: string) {
  keepAwake(false);
  leaveFocus();
  // Contenedor nuevo en cada pantalla: así no se acumulan los eventos de pantallas anteriores
  // (antes, marcar algo en una sesión podía registrarse también en otra abierta antes).
  const fresh = view.cloneNode(false) as HTMLElement;
  view.replaceWith(fresh); view = fresh;
  const tab = a === 'pizarra' ? 'hoy' : a === 's' || a === 'd' || a === 'go' ? (b === today() ? 'hoy' : 'plan') : a === 'ej' ? 'ejercicios' : a === 'garmin' || a === 'progreso' ? 'yo' : a;
  $$('#nav a').forEach((l) => l.setAttribute('aria-current', l.dataset.tab === tab ? 'page' : 'false'));
  try {
  switch (a) {
    case 'd': renderDay(view, b, b === today()); break;
    case 's': renderSession(view, b, c as SessionType); break;
    case 'go': renderFocus(view, b, c as SessionType); break;
    case 'pizarra': renderBoard(view, b, c); break;
    case 'plan': renderPlan(view); break;
    case 'ejercicios': renderLibrary(view); break;
    case 'ej': renderExercise(view, b); break;
    case 'garmin': renderGarmin(view); break;
    case 'progreso': renderProgress(view); break;
    default: renderDay(view, today(), true);
  }
  } catch (err) {
    console.error(err);
    view.innerHTML = `<section class="card"><h2>Algo falló al abrir esta pantalla</h2><p class="muted small">${String((err as Error)?.message ?? err).replace(/</g, '&lt;')}</p>${a === 'go' ? `<a class="btn" href="#/s/${b}/${c}">Abrir la sesión en lista</a>` : '<a class="btn" href="#/hoy">Volver a Hoy</a>'}</section>`;
  }
  current = location.hash;
  if (a !== 'plan') window.scrollTo(0, scrollPos.get(current) ?? 0);
  // La tarjeta tocada "se convierte" en la primera tarjeta de la pantalla nueva.
  if (heroNext) {
    heroNext = false;
    const h = view.querySelector<HTMLElement>('.fstep, .card');
    h?.style.setProperty('view-transition-name', 'hero');
    setTimeout(() => h?.style.removeProperty('view-transition-name'), 700);
  }
  reveal(view);
}
window.addEventListener('hashchange', route);
// Íconos del menú inferior.
$$<HTMLElement>('#nav a').forEach((l) => l.insertAdjacentHTML('afterbegin', icon(l.dataset.ic as IconName, 23)));
initRest();
initPress();
route();

// Si llegan datos del otro teléfono, se redibuja la pantalla (salvo en plena sesión, para no perder lo que se escribe).
initSync(() => {
  if (location.hash.startsWith('#/s/')) toast('Llegaron datos del otro teléfono');
  else route();
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then((reg) => {
    // En iPhone la app instalada no se recarga al abrirla: buscar versión nueva cada vez que vuelve al frente.
    const check = () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); };
    document.addEventListener('visibilitychange', check);
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {}));
  // Cuando la versión nueva toma el control, recargar (salvo en pleno paso a paso: espera a salir).
  let reloadPending = false;
  const tryReload = () => { if (reloadPending && !location.hash.startsWith('#/go/')) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (navigator.serviceWorker.controller) { reloadPending = true; tryReload(); } });
  window.addEventListener('hashchange', tryReload);
}
