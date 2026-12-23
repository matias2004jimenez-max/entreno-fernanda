// Modo paso a paso: un ejercicio a la vez, en grande. Al marcarlo hecho pasa al siguiente;
// después de cada serie arranca solo el descanso, que se muestra en grande en la misma pantalla.
import { CORE_ACTIVATION, WARMUPS, STRETCHES, MOBILITY, ROUTINES, PAIR_TRANSITION, drillText, type Drill, type Rx, type RoutineId } from '../data/plan.ts';
import { EX_BY_ID } from '../data/exercises.ts';
import { planPos, sessionInfo, type SessionType } from '../lib/schedule.ts';
import { get, save, getLog, logKey, type SimpleLog } from '../lib/store.ts';
import { dayStatus, repsFor, restFor, exFor, loadFor, rirFor, topOf, unitLabel, suggest, fmtKg } from '../lib/training.ts';
import { cardioPlan, type CardioId } from '../lib/cardio.ts';
import { esc, $, num, imgUrl, startRest, stopRest, addRest, onRest, keepAwake, toast, videoLink } from '../ui.ts';
import { icon } from '../icons.ts';
import { flowNumber, slideIn, popIn } from '../lib/motionkit.ts';
import { strengthLogFor, cardioLogFor, blocksHtml, zoneLegend, celebrate } from './session.ts';

type Group = 'core' | 'warmup' | 'finisher' | 'stretch' | 'm';
type Step =
  | { k: 'check'; group: Group; i: number; section: string; d: Drill }
  | { k: 'set'; rx: Rx; i: number; n: number }
  | { k: 'cardio' }
  | { k: 'end' };

let stopListen: (() => void) | null = null;
let lastFocus = '';
const partnerOf = (items: Rx[], rx: Rx) => (rx.pair ? items.find((x) => x.pair && x !== rx && x.pair[0] === rx.pair![0]) : undefined);
/** "Dead bug 8 c/l" → ["Dead bug", "8 c/l"]; "Hip thrust: 2 series…" → ["Hip thrust", "2 series…"]. */
function splitDose(t: string): [string, string] {
  const c = t.indexOf(': ');
  if (c > 0) return [t.slice(0, c), t.slice(c + 2)];
  const m = t.match(/^(.+?)\s+((?:×\s*)?\d.*)$/);
  return m && !/^\d/.test(t) ? [m[1], m[2]] : [t, ''];
}
const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function renderFocus(root: HTMLElement, date: string, id: SessionType) {
  stopListen?.(); stopListen = null;
  const pos = planPos(date);
  if (!pos) { root.innerHTML = '<p class="card">Esta fecha está fuera del plan.</p>'; return; }
  const week = pos.week, phase = pos.phase;
  const info = sessionInfo(id, week);
  // Un descanso que venía de otra sesión no se arrastra a esta.
  if (lastFocus && lastFocus !== `${date}/${id}`) stopRest();
  lastFocus = `${date}/${id}`;
  if (info.kind === 'descanso') { location.replace(`#/s/${date}/${id}`); return; }

  // ---- Registro y lista de pasos ----
  const checks = (group: Group, section: string, items: Drill[]): Step[] => items.map((d, i) => ({ k: 'check', group, i, section, d }));
  let steps: Step[] = [];
  let arr: (g: Group) => number[];
  let persist: () => void;
  let markDone: () => void;
  let isMainDone = () => false, setMainDone = () => {};
  let cardioId: CardioId | null = null;
  let strengthItems: Rx[] = [];
  let slog: ReturnType<typeof strengthLogFor>['log'] | null = null;
  let clog: ReturnType<typeof cardioLogFor> | null = null;

  if (info.kind === 'pesas') {
    const rid = info.routine as RoutineId;
    const r = ROUTINES[rid];
    const s = strengthLogFor(date, rid, week);
    slog = s.log; persist = s.persist; strengthItems = r.items;
    const L = s.log;
    arr = (g) => (g === 'core' ? L.core : g === 'warmup' ? L.warmup : g === 'finisher' ? L.finisher : L.stretch);
    const sets: Step[] = [];
    const seen = new Set<string>();
    r.items.forEach((rx) => {
      if (seen.has(rx.key)) return;
      const p = partnerOf(r.items, rx);
      const own = L.items[rx.key].sets.length;
      if (p && rx.pair!.endsWith('1')) {
        seen.add(p.key);
        const pn = L.items[p.key].sets.length;
        for (let i = 0; i < Math.max(own, pn); i++) {
          if (i < own) sets.push({ k: 'set', rx, i, n: own });
          if (i < pn) sets.push({ k: 'set', rx: p, i, n: pn });
        }
      } else for (let i = 0; i < own; i++) sets.push({ k: 'set', rx, i, n: own });
    });
    steps = [...checks('core', CORE_ACTIVATION.name, CORE_ACTIVATION.items), ...checks('warmup', WARMUPS[r.warmup].name, WARMUPS[r.warmup].items), ...sets,
      ...(s.showFinisher ? checks('finisher', r.finisher!.name, r.finisher!.items) : []), ...checks('stretch', STRETCHES[rid].name, STRETCHES[rid].items), { k: 'end' }];
    markDone = () => { L.done = true; };
  } else if (info.kind === 'cardio') {
    cardioId = id as CardioId;
    const L = cardioLogFor(date, cardioId, week);
    clog = L;
    persist = () => save((dd) => { L.updated = Date.now(); dd.logs[logKey(date, id)] = L; });
    arr = (g) => (g === 'core' ? L.core : g === 'warmup' ? L.warmup : L.stretch);
    const run = id.startsWith('trote');
    const w = WARMUPS[run ? 'run' : 'row'], est = STRETCHES[run ? 'run' : 'row'];
    steps = [...checks('core', CORE_ACTIVATION.name, CORE_ACTIVATION.items), ...checks('warmup', w.name, w.items), { k: 'cardio' }, ...checks('stretch', est.name, est.items), { k: 'end' }];
    isMainDone = () => !!L.main; setMainDone = () => { L.main = true; };
    markDone = () => { L.done = true; };
  } else {
    const L: SimpleLog = getLog<SimpleLog>(date, id) ?? { type: 'simple', id, checks: [], done: false, updated: Date.now() };
    L.core ??= [];
    persist = () => save((dd) => { L.updated = Date.now(); dd.logs[logKey(date, id)] = L; });
    arr = (g) => (g === 'core' ? L.core! : L.checks);
    steps = [...checks('core', CORE_ACTIVATION.name, CORE_ACTIVATION.items), ...checks('m', MOBILITY.name, MOBILITY.items), { k: 'end' }];
    markDone = () => { L.done = true; };
  }

  const done = (s: Step) => s.k === 'check' ? arr(s.group).includes(s.i) : s.k === 'set' ? slog!.items[s.rx.key].sets[s.i].done : s.k === 'cardio' ? isMainDone() : false;
  const firstOpen = () => { const i = steps.findIndex((s) => s.k !== 'end' && !done(s)); return i < 0 ? steps.length - 1 : i; };
  let cur = firstOpen();
  const work = steps.filter((s) => s.k !== 'end');

  document.body.classList.add('focus-on');
  keepAwake(true);

  // ---- Pantalla ----
  root.innerHTML = `<div class="focus">
    <header class="fbar"><a class="fx" href="#/d/${date}" aria-label="Salir del paso a paso">${icon('x', 22)}</a>
      <div class="fprog" aria-hidden="true"><span id="fbar"></span></div><span class="fcount"><span id="fcount"></span>/<span id="ftotal"></span></span></header>
    <section class="frest" id="frest" hidden aria-live="polite">
      <p class="eyebrow" id="frlabel">Descanso</p><b id="frtime">0:00</b>
      <div class="frbar"><span id="frbar"></span></div>
      <div class="frbtns"><button type="button" data-r="plus">+15 s</button><button type="button" data-r="skip">Saltar descanso</button></div>
    </section>
    <section class="card fstep" id="fstep"></section>
    <p class="fnext muted" id="fnext"></p>
    <p class="center small"><a href="#/s/${date}/${id}">Ver la sesión completa en lista</a></p>
  </div>`;
  const stepEl = $('#fstep', root), restEl = $('#frest', root);

  const big = (exId?: string) => {
    const u = exId ? imgUrl(EX_BY_ID[exId]?.img) : undefined;
    return u ? `<a class="fimg" href="#/ej/${exId}" aria-label="Ver cómo se hace"><img src="${u}" alt="${esc(EX_BY_ID[exId!].name)}"></a>` : '';
  };
  const label = (s: Step): string => s.k === 'check' ? splitDose(drillText(s.d, phase))[0]
    : s.k === 'set' ? `${EX_BY_ID[exFor(s.rx, week)].name} · serie ${s.i + 1}` : s.k === 'cardio' ? info.title : 'Terminar';

  function draw(dir: 0 | 1 | -1 = 0) {
    const s = steps[cur];
    const nDone = work.filter(done).length;
    ($('#fbar', root) as HTMLElement).style.width = `${(100 * nDone) / work.length}%`;
    flowNumber($('#fcount', root), nDone); $('#ftotal', root).textContent = String(work.length);
    const nav = `<div class="fnav"><button type="button" data-go="-1" ${cur === 0 ? 'disabled' : ''}>${icon('left', 18)} Anterior</button><button type="button" data-go="1" ${cur === steps.length - 1 ? 'disabled' : ''}>Saltar ${icon('right', 18)}</button></div>`;
    const doneBtn = (txt: string) => `<button type="button" class="btn big" id="fdone">${done(s) ? `${icon('check', 20)} Hecho · seguir` : `${icon('check', 20)} ${txt}`}</button>`;

    if (s.k === 'check') {
      const items = steps.filter((x) => x.k === 'check' && x.group === s.group).length;
      const e = s.d.ex ? EX_BY_ID[s.d.ex] : undefined;
      const [name, dose] = splitDose(drillText(s.d, phase));
      stepEl.innerHTML = `<p class="eyebrow">${esc(s.section)} · ${s.i + 1} de ${items}</p>${big(s.d.ex)}
        <h1>${esc(name)}</h1>${dose ? `<p class="ftarget ${dose.length > 14 ? 'long' : ''}">${esc(dose)}</p>` : ''}
        ${e ? `<p class="cue">${esc(e.cue)}</p>` : ''}${doneBtn('Hecho')}${nav}`;
    } else if (s.k === 'set') {
      const rx = s.rx, exId = exFor(rx, week), e = EX_BY_ID[exId];
      const set = slog!.items[rx.key].sets[s.i];
      const reps = repsFor(rx, week), u = unitLabel(rx), corporal = loadFor(rx, week) === 'corporal';
      const sug = suggest(get(), exId, rx, date, week);
      const prevKg = slog!.items[rx.key].sets.slice(0, s.i).reverse().find((x) => x.kg != null)?.kg;
      const kgPh = prevKg ?? sug.kg;
      const p = partnerOf(strengthItems, rx);
      const st = dayStatus(get(), date);
      stepEl.innerHTML = `<p class="eyebrow">${rx.pair ? `Superserie ${esc(rx.pair)} · ` : rx.power ? 'Potencia · ' : ''}Serie ${s.i + 1} de ${s.n}</p>${big(exId)}
        <h1>${esc(e.name)}</h1>
        <p class="ftarget">${esc(reps)} ${u === 'reps' ? 'reps' : u}${rx.perSide ? ' por lado' : ''}</p>
        <p class="muted small center">${rx.power ? 'Rápido y con técnica perfecta, nunca al fallo.' : `Termina con ${esc(rirFor(week, st))} reps en reserva.`}${p ? ` Alterna con ${esc(EX_BY_ID[exFor(p, week)].name.toLowerCase())}.` : ''}</p>
        ${!corporal && sug.text ? `<p class="sug ${sug.up ? 'up' : ''}">${sug.up ? '⬆ ' : ''}${esc(sug.text)}</p>` : ''}
        <div class="fin ${corporal ? 'one' : ''}">
          ${corporal ? '' : `<label>kg<input type="number" inputmode="decimal" step="0.5" min="0" name="kg" value="${set.kg ?? ''}" placeholder="${kgPh != null ? fmtKg(kgPh) : 'kg'}"></label>`}
          <label>${u === 'reps' ? 'Reps hechas' : u === 's' ? 'Segundos' : 'Metros'}<input type="number" inputmode="numeric" min="0" name="reps" value="${set.reps ?? ''}" placeholder="${topOf(reps)}"></label>
        </div>
        <p class="cue">${esc(e.cue)}</p>
        ${doneBtn('Serie hecha')}${nav}`;
    } else if (s.k === 'cardio') {
      const p = cardioPlan(cardioId!, week, dayStatus(get(), date));
      const sub = p.title.startsWith(info.title) ? p.title.slice(info.title.length).trim() : p.title;
      stepEl.innerHTML = `<p class="eyebrow">Entrenamiento</p><h1>${esc(info.title)}</h1>${sub ? `<p class="ftarget">${esc(sub)}</p>` : ''}
        <p class="muted small center">Parte el entreno en el reloj y sigue los bloques. Al terminar, vuelve aquí.</p>
        ${blocksHtml(cardioId!, week, dayStatus(get(), date))}${zoneLegend(p.blocks)}
        ${doneBtn(id.startsWith('trote') ? 'Terminé el trote' : 'Terminé el remo')}${nav}`;
    } else {
      const sets = slog ? Object.values(slog.items).flatMap((x) => x.sets) : [];
      stepEl.innerHTML = `<p class="eyebrow">Último paso</p><h1>¡Bien hecho!</h1>
        <p class="ftarget">${nDone} de ${work.length} pasos</p>
        ${slog ? `<p class="center muted">${sets.filter((x) => x.done).length} de ${sets.length} series hechas.</p>` : ''}
        ${clog ? `<div class="grid2 fin">
          <label>Tiempo (min)<input type="number" inputmode="decimal" name="minutes" value="${clog.minutes ?? ''}"></label>
          <label>Distancia (km)<input type="number" inputmode="decimal" step="0.01" name="km" value="${clog.km ?? ''}"></label>
          <label>FC media<input type="number" inputmode="numeric" name="hrAvg" value="${clog.hrAvg ?? ''}"></label>
          <label>Esfuerzo (1–10)<input type="number" inputmode="numeric" min="1" max="10" name="rpe" value="${clog.rpe ?? ''}"></label></div>` : ''}
        <button type="button" class="btn big" id="fdone">${icon('sparkles', 20)} Terminar sesión</button>${nav}`;
    }
    const nx = steps.slice(cur + 1).find((x) => !done(x));
    $('#fnext', root).innerHTML = nx && nx.k !== 'end' ? `Después: <b>${esc(label(nx))}</b>` : '';
    if (dir) slideIn(stepEl, dir);
    stepEl.querySelector('.fimg img')?.addEventListener('error', (ev) => (ev.target as HTMLElement).remove());
  }

  /** Descanso después de una serie según lo que viene. */
  function restAfter(s: Extract<Step, { k: 'set' }>, next?: Step) {
    if (!next || next.k !== 'set') return;
    const nextName = EX_BY_ID[exFor(next.rx, week)].name;
    const p = partnerOf(strengthItems, s.rx);
    if (p && next.rx === p && s.rx.pair!.endsWith('1')) startRest(PAIR_TRANSITION, `Cambio · pasa a ${nextName}`);
    else startRest(restFor(s.rx, week), `Descanso · luego ${nextName}`);
  }

  function complete() {
    const s = steps[cur];
    if (s.k === 'end') {
      if (clog) $$in(stepEl).forEach((inp) => { (clog as any)[inp.name] = num(inp.value); });
      markDone(); persist(); stopRest(); keepAwake(false); celebrate(); toast('¡Sesión guardada!');
      location.hash = `#/d/${date}`;
      return;
    }
    if (!done(s)) {
      if (s.k === 'check') arr(s.group).push(s.i), arr(s.group).sort((a, b) => a - b);
      else if (s.k === 'set') {
        const set = slog!.items[s.rx.key].sets[s.i];
        const kg = stepEl.querySelector<HTMLInputElement>('input[name=kg]'), rp = stepEl.querySelector<HTMLInputElement>('input[name=reps]')!;
        set.kg = kg ? num(kg.value || (kg.placeholder !== 'kg' ? kg.placeholder : '')) : set.kg;
        set.reps = num(rp.value || rp.placeholder);
        set.done = true;
      } else if (s.k === 'cardio') setMainDone();
      persist();
    }
    const nextIdx = steps.findIndex((x, i) => i > cur && !done(x));
    const next = nextIdx >= 0 ? steps[nextIdx] : steps[steps.length - 1];
    if (s.k === 'set') restAfter(s, next);
    cur = nextIdx >= 0 ? nextIdx : steps.length - 1;
    draw(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('#fdone')) return complete();
    const go = t.closest<HTMLButtonElement>('[data-go]');
    if (go) { cur = Math.min(steps.length - 1, Math.max(0, cur + Number(go.dataset.go))); draw(Number(go.dataset.go) as 1 | -1); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const r = t.closest<HTMLButtonElement>('[data-r]');
    if (r) { if (r.dataset.r === 'plus') addRest(15); else stopRest(); }
  });
  // Los kg anotados se guardan al escribir (por si sale de la pantalla).
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement, s = steps[cur];
    if (s.k === 'set' && (t.name === 'kg' || t.name === 'reps')) { const set = slog!.items[s.rx.key].sets[s.i]; set[t.name] = num(t.value); persist(); }
  });

  // Descanso en grande dentro de la pantalla.
  let wasRunning = false;
  /** Reloj m:ss con números animados. */
  const setClock = (left: number) => {
    const t = $('#frtime', root);
    if (!t.querySelector('.cm')) t.innerHTML = '<span class="cm"></span>:<span class="cs"></span>';
    flowNumber($('.cm', t), Math.floor(left / 60));
    flowNumber($('.cs', t), left % 60, { minimumIntegerDigits: 2 });
  };
  stopListen = onRest((st) => {
    if (!document.body.contains(restEl)) { stopListen?.(); stopListen = null; return; }
    if (st.running) {
      if (restEl.hidden) { restEl.hidden = false; popIn(restEl); }
      wasRunning = true; restEl.classList.remove('over');
      $('#frlabel', root).textContent = st.label;
      setClock(st.left);
      ($('#frbar', root) as HTMLElement).style.width = `${st.total ? (100 * (st.total - st.left)) / st.total : 100}%`;
    } else if (st.left === 0 && wasRunning) {
      wasRunning = false; restEl.classList.add('over'); $('#frtime', root).textContent = '¡A la serie!';
      ($('#frbar', root) as HTMLElement).style.width = '100%';
      setTimeout(() => { if (!wasRunning) { restEl.hidden = true; restEl.classList.remove('over'); } }, 3500);
    } else { wasRunning = false; restEl.hidden = true; }
  });

  draw();
}

const $$in = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLInputElement>('input'));

/** Al salir del paso a paso se vuelve a mostrar el menú. */
export function leaveFocus() { document.body.classList.remove('focus-on'); stopListen?.(); stopListen = null; }
