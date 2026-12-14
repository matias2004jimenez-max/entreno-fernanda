import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import './style.css';

import { today, type SessionType } from './lib/schedule.ts';
import { renderDay } from './views/day.ts';
import { renderSession } from './views/session.ts';
import { renderBoard } from './views/board.ts';
import { renderPlan, renderLibrary, renderExercise, renderGarmin, renderProgress } from './views/other.ts';
import { initRest, keepAwake, toast, $$ } from './ui.ts';
import { initSync } from './lib/sync.ts';

const view = document.getElementById('view')!;

function route() {
  const [, a = 'hoy', b, c] = location.hash.split('/');
  keepAwake(false);
  const tab = a === 'pizarra' ? 'hoy' : a === 's' || a === 'd' ? (b === today() ? 'hoy' : 'plan') : a === 'ej' ? 'ejercicios' : a;
  $$('#nav a').forEach((l) => l.setAttribute('aria-current', l.dataset.tab === tab ? 'page' : 'false'));
  switch (a) {
    case 'd': renderDay(view, b, b === today()); break;
    case 's': renderSession(view, b, c as SessionType); break;
    case 'pizarra': renderBoard(view, b, c); break;
    case 'plan': renderPlan(view); break;
    case 'ejercicios': renderLibrary(view); break;
    case 'ej': renderExercise(view, b); break;
    case 'garmin': renderGarmin(view); break;
    case 'progreso': renderProgress(view); break;
    default: renderDay(view, today(), true);
  }
  if (a !== 'plan') window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
initRest();
route();

// Si llegan datos del otro teléfono, se redibuja la pantalla (salvo en plena sesión, para no perder lo que se escribe).
initSync(() => {
  if (location.hash.startsWith('#/s/')) toast('Llegaron datos del otro teléfono');
  else route();
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
