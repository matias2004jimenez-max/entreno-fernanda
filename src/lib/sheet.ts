// Hoja inferior (bottom sheet) para ver un ejercicio sin salir de la pantalla actual.
// Usa el historial: el botón "atrás" del teléfono cierra la hoja en vez de cambiar de pantalla.
import { animate } from 'motion';
import { icon } from '../icons.ts';

let dlg: HTMLDialogElement | null = null;
let pushed = false;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function ensure() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'sheet';
  dlg.innerHTML = `<div class="sheet-panel"><div class="sheet-grab" aria-hidden="true"></div>
    <button type="button" class="sheet-x" aria-label="Cerrar">${icon('x', 22)}</button><div class="sheet-body"></div></div>`;
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target as HTMLElement).closest('.sheet-x')) closeSheet(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  // Deslizar hacia abajo para cerrar.
  const panel = dlg.querySelector<HTMLElement>('.sheet-panel')!;
  let y0 = 0, dy = 0, drag = false;
  panel.addEventListener('pointerdown', (e) => { if (panel.scrollTop > 0 || (e.target as HTMLElement).closest('a,button,input')) return; drag = true; y0 = e.clientY; dy = 0; });
  panel.addEventListener('pointermove', (e) => { if (!drag) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
  const end = () => { if (!drag) return; drag = false; if (dy > 110) closeSheet(); else { panel.style.transform = ''; } };
  panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
  window.addEventListener('popstate', () => { if (pushed) { pushed = false; hide(); } });
  return dlg;
}

export function openSheet(html: string) {
  const d = ensure();
  d.querySelector('.sheet-body')!.innerHTML = html;
  const panel = d.querySelector<HTMLElement>('.sheet-panel')!;
  panel.style.transform = ''; panel.scrollTop = 0;
  if (!d.open) {
    d.showModal();
    if (!pushed) { history.pushState({ sheet: 1 }, '', location.href); pushed = true; }
    if (!reduce()) animate(panel, { y: ['100%', '0%'] }, { type: 'spring', bounce: 0.18, duration: 0.5 });
  }
}

function hide() {
  if (!dlg?.open) return;
  const panel = dlg.querySelector<HTMLElement>('.sheet-panel')!;
  const done = () => { dlg!.close(); panel.style.transform = ''; };
  if (reduce()) return done();
  animate(panel, { y: '100%' }, { duration: 0.22, ease: 'easeIn' }).then(done);
}

export function closeSheet() {
  if (pushed) history.back(); // dispara popstate → hide()
  else hide();
}
