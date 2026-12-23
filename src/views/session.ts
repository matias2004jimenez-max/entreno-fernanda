// Sesión activa: pesas, cardio, movilidad o descanso.
// Orden de cada día con entrenamiento: activación de core → calentamiento → sesión.
import { ZONE_FEEL, WARMUPS, STRETCHES, MOBILITY, ROUTINES, CORE_ACTIVATION, PAIR_TRANSITION, isRepeat, drillText, type Drill, type RoutineId, type Rx, type Phase } from '../data/plan.ts';
import { EX_BY_ID } from '../data/exercises.ts';
import { planPos, sessionInfo, fmtLong, type SessionType } from '../lib/schedule.ts';
import { get, save, getLog, logKey, type StrengthLog, type CardioLog, type SimpleLog, type ExLog } from '../lib/store.ts';
import { dayStatus, setsFor, repsFor, restFor, exFor, loadFor, rirFor, topOf, unitLabel, suggest, fmtKg, STATUS_LABEL, STATUS_EFFECT } from '../lib/training.ts';
import { cardioPlan, zoneBpm, totalSec, fmtDur, fitSteps, fitSport, fitWorkoutName, fitFileName, type CardioId } from '../lib/cardio.ts';
import { esc, $, $$, num, exThumb, videoLink, startRest, stopRest, keepAwake, toast, download } from '../ui.ts';
import { icon } from '../icons.ts';
import confetti from 'canvas-confetti';

/** Pequeña celebración al terminar una sesión (se omite con "reducir movimiento"). */
export const celebrate = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 90, spread: 70, origin: { y: 0.85 }, colors: ['#9b8ad6', '#f2a3b8', '#a8dcc2', '#f6c99a'], disableForReducedMotion: true }); };
import { FIT } from '../lib/fitcodec.ts';
import { strengthFitSteps, strengthFitName, strengthFitFile, STRENGTH_SPORT, STRENGTH_SUB } from '../lib/strengthfit.ts';

function checklist(title: string, items: Drill[], checked: number[], group: string, phase: Phase, open = true, info = '') {
  let lastPhase: string | undefined;
  return `<details class="card checklist" ${open ? 'open' : ''}><summary><h2>${esc(title)}</h2><span class="count" data-count="${group}">${checked.length}/${items.length}</span></summary>
    ${info ? `<p class="muted small">${esc(info)}</p>` : ''}
    <ul>${items.map((it, i) => {
      const head = it.phase && it.phase !== lastPhase ? `<li class="ramp">${esc(it.phase)}</li>` : '';
      lastPhase = it.phase;
      return `${head}<li><label class="check">
      <input type="checkbox" data-group="${group}" data-i="${i}" ${checked.includes(i) ? 'checked' : ''}>
      ${it.ex ? exThumb(it.ex, 'mini') : '<span class="mini noimg" aria-hidden="true">·</span>'}
      <span>${esc(drillText(it, phase))}${it.ex ? ` <a class="info" href="#/ej/${it.ex}" aria-label="Ver cómo se hace">${icon('info', 18)}</a>` : ''}</span></label></li>`;
    }).join('')}</ul></details>`;
}
const coreList = (checked: number[], phase: Phase) =>
  checklist(CORE_ACTIVATION.name, CORE_ACTIVATION.items, checked, 'core', phase, !checked.length, CORE_ACTIVATION.info);
const toggle = (arr: number[], i: number, on: boolean) => (on ? [...new Set([...arr, i])].sort((a, b) => a - b) : arr.filter((x) => x !== i));

/** Botón para seguir la sesión paso a paso, en grande. */
const goButton = (date: string, id: string) => `<a class="btn go" href="#/go/${date}/${id}">${icon('play', 18)} Paso a paso</a>`;

function head(date: string, title: string, sub: string, week: number) {
  const st = dayStatus(get(), date);
  return `<header class="dayhead"><a class="back" href="#/d/${date}">← ${esc(fmtLong(date))}</a>
    <p class="eyebrow">Semana ${week}/12</p><h1>${esc(title)}</h1><p class="muted">${esc(sub)}</p>
    ${st !== 'bien' ? `<p class="note st-${st}">Estado <b>${STATUS_LABEL[st]}</b>: ${esc(STATUS_EFFECT[st])}</p>` : ''}</header>`;
}

export function renderSession(root: HTMLElement, date: string, id: SessionType) {
  const pos = planPos(date);
  if (!pos) { root.innerHTML = `<p class="card">Esta fecha está fuera del plan.</p>`; return; }
  const info = sessionInfo(id, pos.week);
  if (info.kind === 'pesas') return strength(root, date, info.routine!, pos.week);
  if (info.kind === 'cardio') return cardio(root, date, id as CardioId, pos.week);
  return simple(root, date, id, pos.week);
}

// ---------- Pesas ----------
/** Compañero de superserie (A1 ↔ A2). */
const partnerOf = (items: Rx[], rx: Rx) => (rx.pair ? items.find((x) => x.pair && x !== rx && x.pair[0] === rx.pair![0]) : undefined);

/** Registro de pesas del día, con una fila por serie de hoy (sin borrar lo ya anotado). Lo usan la sesión y el paso a paso. */
export function strengthLogFor(date: string, rid: RoutineId, week: number) {
  const d = get();
  const r = ROUTINES[rid];
  const st = dayStatus(d, date);
  const key = logKey(date, `pesas-${rid}`);
  const log: StrengthLog = (d.logs[key] as StrengthLog | undefined) ?? { type: 'pesas', routine: rid, week, warmup: [], items: {}, done: false, updated: Date.now() };
  log.core ??= []; log.finisher ??= []; log.stretch ??= [];
  r.items.forEach((rx) => {
    const n = setsFor(rx, week, st);
    const ex = exFor(rx, week);
    const it: ExLog = (log.items[rx.key] ??= { ex, top: topOf(repsFor(rx, week)), sets: [] });
    it.ex = ex; it.top = topOf(repsFor(rx, week));
    while (it.sets.length < n) it.sets.push({ kg: null, reps: null, done: false });
    if (it.sets.length > n) it.sets = it.sets.filter((s, i) => i < n || s.done);
  });
  const persist = () => save((dd) => { log.updated = Date.now(); dd.logs[key] = log; });
  const showFinisher = !!r.finisher && !planPos(date)!.info.deload && st === 'bien';
  return { log: log as StrengthLog & Required<Pick<StrengthLog, 'core' | 'finisher' | 'stretch'>>, persist, st, showFinisher };
}

function strength(root: HTMLElement, date: string, rid: RoutineId, week: number) {
  const d = get();
  const r = ROUTINES[rid];
  const pos = planPos(date)!;
  const { log, persist, st, showFinisher } = strengthLogFor(date, rid, week);
  const est = STRETCHES[rid];

  root.innerHTML = `${head(date, r.name, `${r.focus} · ${r.minutes} · RIR ${rirFor(week, st)}${pos.info.deload ? ' · Descarga' : ''}`, week)}
    ${goButton(date, `pesas-${rid}`)}
    ${coreList(log.core, pos.phase)}
    ${checklist(WARMUPS[r.warmup].name, WARMUPS[r.warmup].items, log.warmup, 'warmup', pos.phase, !log.warmup.length)}
    ${r.items.map((rx, idx) => {
      const exId = exFor(rx, week);
      const e = EX_BY_ID[exId];
      const it = log.items[rx.key];
      const reps = repsFor(rx, week);
      const u = unitLabel(rx);
      const partner = partnerOf(r.items, rx);
      const pairTag = rx.pair ? `<span class="pair" title="Superserie">${rx.pair}</span> ` : rx.power ? '<span class="pair power" title="Potencia">⚡</span> ' : '';
      const restTxt = rx.pair?.endsWith('1') && partner ? `luego ${esc(EX_BY_ID[exFor(partner, week)].name.toLowerCase())}` : `descanso ${restFor(rx, week)} s`;
      if (!it.sets.length) {
        return `<section class="card ex skipped" data-key="${rx.key}"><div class="exhead">${exThumb(exId)}<div><h2>${pairTag}${esc(e.name)}</h2>
          <p class="rx muted">Hoy se omite: con estado "Cansada" no se hace potencia.</p></div></div></section>`;
      }
      const sug = suggest(d, exId, rx, date, week);
      const corporal = loadFor(rx, week) === 'corporal';
      return `<section class="card ex ${rx.pair ? 'paired' : ''}" data-key="${rx.key}">
        <div class="exhead"><a class="thumb-link" href="#/ej/${exId}" aria-label="Ver cómo se hace ${esc(e.name)}">${exThumb(exId)}</a>
          <div><h2>${pairTag}${rx.basic ? '<span class="star" title="Básico">★</span> ' : ''}${esc(e.name)}</h2>
          <p class="rx"><b>${it.sets.length} × ${esc(reps)}${u !== 'reps' ? ' ' + u : ''}</b>${rx.perSide ? ' c/l' : ''} · ${restTxt}</p>${videoLink(e.name, 'Video')}</div></div>
        <p class="cue">${esc(e.cue)}</p>
        ${rx.note ? `<p class="muted small">${esc(rx.note)}</p>` : ''}
        ${rx.power ? '<p class="muted small">Potencia: rápido y con técnica perfecta, nunca al fallo.</p>' : ''}
        <details class="small"><summary>Alternativa y detalles</summary><p><b>Alternativa:</b> ${esc(e.alt)}</p><p><b>Músculos:</b> ${esc(e.muscles)}</p><a href="#/ej/${exId}">Ver ficha</a></details>
        ${!corporal ? `<p class="sug ${sug.up ? 'up' : ''}">${sug.up ? '⬆ ' : ''}${esc(sug.text)}</p>` : ''}
        <table class="sets"><thead><tr><th>Serie</th>${corporal ? '' : '<th>kg</th>'}<th>${u === 'reps' ? 'Reps' : u === 's' ? 'Seg.' : 'Metros'}</th><th></th></tr></thead><tbody>
        ${it.sets.map((s, i) => `<tr class="${s.done ? 'done' : ''}" data-i="${i}"><td>${i + 1}</td>
          ${corporal ? '' : `<td><input type="number" inputmode="decimal" step="0.5" min="0" name="kg" value="${s.kg ?? ''}" placeholder="${sug.kg != null ? fmtKg(sug.kg) : 'kg'}" aria-label="Kilos serie ${i + 1}"></td>`}
          <td><input type="number" inputmode="numeric" min="0" name="reps" value="${s.reps ?? ''}" placeholder="${topOf(reps)}" aria-label="${u} serie ${i + 1}"></td>
          <td><button type="button" class="tick" aria-pressed="${s.done}" aria-label="Marcar serie ${i + 1}">✓</button></td></tr>`).join('')}
        </tbody></table>
        <p class="muted small">Ejercicio ${idx + 1} de ${r.items.length}</p>
      </section>`;
    }).join('')}
    ${showFinisher ? checklist(r.finisher!.name, r.finisher!.items, log.finisher, 'finisher', pos.phase, true, r.finisher!.info) : ''}
    ${checklist(est.name, est.items, log.stretch, 'stretch', pos.phase, true, est.info)}
    <section class="card"><h2>Garmin</h2><p class="small muted">Entreno de fuerza para el reloj con series, repeticiones y descansos de hoy.</p>
      <button class="btn ghost" id="sfit">⬇ Bajar a Garmin (.FIT)</button><p class="small"><a href="#/garmin">¿Cómo cargarlo al reloj?</a></p></section>
    <button class="btn big" id="finish">${log.done ? '✓ Sesión terminada' : 'Terminar sesión'}</button>`;
  $('#sfit', root).addEventListener('click', () => { const f = strengthFitFor(rid, week, st); download(f.name, f.data); toast(`Descargado ${f.name}`); });

  bindChecklist(root, (g, i, on) => {
    if (g === 'warmup') log.warmup = toggle(log.warmup, i, on);
    else if (g === 'core') log.core = toggle(log.core ?? [], i, on);
    else if (g === 'finisher') log.finisher = toggle(log.finisher ?? [], i, on);
    else if (g === 'stretch') log.stretch = toggle(log.stretch ?? [], i, on);
    persist();
  }, { warmup: WARMUPS[r.warmup].items.length, core: CORE_ACTIVATION.items.length, finisher: r.finisher?.items.length ?? 0, stretch: est.items.length });

  const cardOf = (rx: Rx) => $(`.ex[data-key="${rx.key}"]`, root);
  const scrollTo = (el: Element | null) => { if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 400); };

  $$('.ex:not(.skipped)', root).forEach((card) => {
    const k = card.dataset.key!;
    const rx = r.items.find((x) => x.key === k)!;
    const it = log.items[k];
    card.addEventListener('change', (e) => {
      const t = e.target as HTMLInputElement;
      const tr = t.closest('tr'); if (!tr) return;
      const s = it.sets[Number(tr.dataset.i)];
      if (t.name === 'kg') {
        s.kg = num(t.value);
        // Las series siguientes sin anotar proponen el mismo peso.
        $$('tbody tr', card).slice(Number(tr.dataset.i) + 1).forEach((row) => { const k = $('input[name=kg]', row) as HTMLInputElement; if (k && !k.value && t.value) k.placeholder = t.value; });
      }
      if (t.name === 'reps') s.reps = num(t.value);
      persist();
    });
    card.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('.tick') as HTMLButtonElement | null;
      if (!b) return;
      const tr = b.closest('tr')!;
      const i = Number(tr.dataset.i);
      const s = it.sets[i];
      // Si dejó vacío, se usa lo sugerido (placeholder).
      const kgIn = $('input[name=kg]', tr) as HTMLInputElement | null;
      const repIn = $('input[name=reps]', tr) as HTMLInputElement;
      if (!s.done) {
        if (kgIn && s.kg == null && kgIn.placeholder !== 'kg') { s.kg = num(kgIn.placeholder); kgIn.value = kgIn.placeholder; }
        if (s.reps == null) { s.reps = num(repIn.placeholder); repIn.value = repIn.placeholder; }
      }
      s.done = !s.done;
      tr.classList.toggle('done', s.done); b.setAttribute('aria-pressed', String(s.done));
      persist();
      if (s.done) afterSet(rx, i, card);
    });
  });

  /** Qué viene después de una serie: superserie, descanso o próximo ejercicio. */
  function afterSet(rx: Rx, i: number, card: HTMLElement) {
    const it = log.items[rx.key];
    const partner = partnerOf(r.items, rx);
    const pIt = partner ? log.items[partner.key] : undefined;
    const name = (x: Rx) => EX_BY_ID[exFor(x, week)].name;
    const nextCard = () => { let n = card.nextElementSibling; while (n && !(n.classList.contains('ex') && !n.classList.contains('skipped'))) n = n.nextElementSibling; return n; };
    const isFirst = !!rx.pair?.endsWith('1');
    const lastOwn = i === it.sets.length - 1;
    // Primera de la superserie y la segunda tiene esa serie: transición corta.
    if (isFirst && partner && pIt && i < pIt.sets.length) {
      startRest(PAIR_TRANSITION, `Pasa a ${name(partner)} · serie ${i + 1}`);
      scrollTo(cardOf(partner));
      return;
    }
    // Segunda de la superserie: descanso completo y vuelta a la primera si le quedan series.
    if (!isFirst && partner && pIt && i + 1 < pIt.sets.length && pIt.sets.some((x) => !x.done)) {
      startRest(restFor(rx, week), `Descanso · vuelve a ${name(partner)}`);
      scrollTo(cardOf(partner));
      return;
    }
    const doneAll = lastOwn && (!pIt || pIt.sets.every((x) => x.done));
    const after = rx.pair && isFirst && partner ? cardOf(partner).nextElementSibling : nextCard();
    const lastEx = !after || !after.classList.contains('ex');
    if (!(doneAll && lastEx)) startRest(restFor(rx, week), doneAll ? 'Descanso · sigue el próximo ejercicio' : `Descanso · ${name(rx)}`);
    if (doneAll) scrollTo(isFirst ? nextCard() : nextCard());
  }

  $('#finish', root).addEventListener('click', () => {
    log.done = true; persist(); stopRest(); keepAwake(false);
    celebrate(); toast('¡Sesión guardada!'); location.hash = `#/d/${date}`;
  });
  keepAwake(true);
}

function bindChecklist(root: HTMLElement, on: (group: string, i: number, checked: boolean) => void, totals: Record<string, number>) {
  root.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (!t.dataset.group) return;
    on(t.dataset.group, Number(t.dataset.i), t.checked);
    const n = $$(`input[data-group="${t.dataset.group}"]:checked`, root).length;
    const c = $(`[data-count="${t.dataset.group}"]`, root); if (c) c.textContent = `${n}/${totals[t.dataset.group]}`;
  });
}

// ---------- Cardio ----------
export function cardioLogFor(date: string, id: CardioId, week: number) {
  const key = logKey(date, id);
  const log: CardioLog = (get().logs[key] as CardioLog) ?? { type: 'cardio', id, week, minutes: null, km: null, hrAvg: null, rpe: null, extra: [], done: false, updated: Date.now() };
  log.warmup ??= []; log.core ??= []; log.stretch ??= [];
  return log as CardioLog & Required<Pick<CardioLog, 'core' | 'warmup' | 'stretch'>>;
}
export function strengthFitFor(r: RoutineId, week: number, status: Parameters<typeof cardioPlan>[2]) {
  return { name: strengthFitFile(r, week, status), data: FIT.build(strengthFitName(r, week, status), STRENGTH_SPORT, strengthFitSteps(r, week, status), STRENGTH_SUB) };
}

export function fitFor(id: CardioId, week: number, status: Parameters<typeof cardioPlan>[2]) {
  const p = cardioPlan(id, week, status);
  return { plan: p, name: fitFileName(p), data: FIT.build(fitWorkoutName(p), fitSport(p), fitSteps(p, get().hr)) };
}

export function blocksHtml(id: CardioId, week: number, status: Parameters<typeof cardioPlan>[2]) {
  const p = cardioPlan(id, week, status);
  const hr = get().hr;
  const z = (zone?: number, noHr?: boolean) => (zone && !noHr ? `<span class="z z${zone}">Z${zone} · ${zoneBpm(zone as 1, hr).join('–')} bpm</span>` : '');
  const step = (s: { name: string; sec?: number; m?: number; zone?: number; int?: string }) =>
    `<li><span>${esc(s.name)}</span><span>${s.sec ? fmtDur(s.sec) : s.m ? `${s.m / 1000} km` : ''}</span>${z(s.zone, p.noHr && !s.int)}</li>`;
  return `<ol class="blocks">${p.blocks.map((b) => isRepeat(b)
    ? `<li class="rep"><b>${b.repeat} ×</b><ol>${b.steps.map(step).join('')}</ol></li>` : step(b)).join('')}</ol>
    <p class="muted small">Duración total aprox.: <b>${fmtDur(totalSec(p.blocks))}</b>${p.noHr ? ' + el 5K' : ''}</p>`;
}

/** Zonas que aparecen en la sesión, con sus pulsos y cómo se sienten. */
export function zoneLegend(blocks: ReturnType<typeof cardioPlan>['blocks']) {
  const hr = get().hr;
  const zs = [...new Set(blocks.flatMap((b) => (isRepeat(b) ? b.steps : [b])).map((s) => s.zone).filter(Boolean))].sort() as (1 | 2 | 3 | 4 | 5)[];
  if (!zs.length) return '';
  return `<details class="small" open><summary><b>Zonas de hoy</b></summary><ul class="zlegend">${zs.map((z) => `<li><span class="z z${z}">Z${z} · ${zoneBpm(z, hr).join('–')} bpm</span><span class="muted">${esc(ZONE_FEEL[z])}</span></li>`).join('')}</ul></details>`;
}

function cardio(root: HTMLElement, date: string, id: CardioId, week: number) {
  const d = get();
  const st = dayStatus(d, date);
  const info = sessionInfo(id, week);
  const pos = planPos(date)!;
  const key = logKey(date, id);
  const log = cardioLogFor(date, id, week);
  const isRun = id.startsWith('trote');
  const est = STRETCHES[isRun ? 'run' : 'row'];
  const wu = WARMUPS[isRun ? 'run' : 'row'];
  const p = cardioPlan(id, week, st);
  const persist = () => save((dd) => { log.updated = Date.now(); dd.logs[key] = log; });

  root.innerHTML = `${head(date, info.title, p.title, week)}
    ${goButton(date, id)}
    ${coreList(log.core, pos.phase)}
    ${checklist(wu.name, wu.items, log.warmup, 'warmup', pos.phase, !log.warmup.length)}
    <section class="card"><h2>Bloques</h2>${p.adjusted ? '<p class="note st-cansada">Ajustado por "Cansada": 70 % del tiempo, máximo Z2 y sin rectas.</p>' : ''}
      ${week === 12 && id === 'trote-calidad' && st === 'cansada' ? '<p class="note st-cansada">Con estado "Cansada" conviene mover el test 5K a otro día.</p>' : ''}
      ${blocksHtml(id, week, st)}
      ${zoneLegend(p.blocks)}
      <button class="btn ghost" id="fit">⬇ Bajar a Garmin (.FIT)</button>
      <p class="small"><a href="#/garmin">¿Cómo cargarlo al reloj?</a></p></section>
    ${checklist(est.name, est.items, log.stretch, 'stretch', pos.phase, true, est.info)}
    <section class="card" id="logf"><h2>Registro</h2>
      <div class="grid2">
        <label>Tiempo (min)<input type="number" inputmode="decimal" name="minutes" value="${log.minutes ?? ''}" placeholder="${Math.round(totalSec(p.blocks) / 60)}"></label>
        <label>Distancia (km)<input type="number" inputmode="decimal" step="0.01" name="km" value="${log.km ?? ''}" placeholder="0,0"></label>
        <label>FC media (bpm)<input type="number" inputmode="numeric" name="hrAvg" value="${log.hrAvg ?? ''}"></label>
        <label>RPE (1–10)<select name="rpe"><option value="">—</option>${Array.from({ length: 10 }, (_, i) => `<option ${log.rpe === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      </div>
      <p class="muted small" id="pace"></p></section>
    <button class="btn big" id="finish">${log.done ? '✓ Sesión terminada' : 'Terminar sesión'}</button>`;

  const pace = () => {
    const el = $('#pace', root);
    el.textContent = log.minutes && log.km && isRun ? `Ritmo: ${paceStr(log.minutes, log.km)} min/km` : '';
  };
  pace();
  bindChecklist(root, (g, i, on) => {
    if (g === 'warmup') log.warmup = toggle(log.warmup ?? [], i, on);
    else if (g === 'core') log.core = toggle(log.core ?? [], i, on);
    else if (g === 'stretch') log.stretch = toggle(log.stretch ?? [], i, on);
    persist();
  }, { warmup: wu.items.length, core: CORE_ACTIVATION.items.length, stretch: est.items.length });
  $('#logf', root).addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (['minutes', 'km', 'hrAvg', 'rpe'].includes(t.name)) (log as any)[t.name] = num(t.value);
    persist(); pace();
  });
  $('#fit', root).addEventListener('click', () => { const f = fitFor(id, week, st); download(f.name, f.data); toast(`Descargado ${f.name}`); });
  $('#finish', root).addEventListener('click', () => { log.done = true; persist(); celebrate(); toast('¡Cardio guardado!'); location.hash = `#/d/${date}`; });
}
export const paceStr = (min: number, km: number) => { const s = Math.round((min * 60) / km); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- Movilidad y descanso ----------
function simple(root: HTMLElement, date: string, id: SessionType, week: number) {
  const info = sessionInfo(id, week);
  const pos = planPos(date)!;
  const key = logKey(date, id);
  const log: SimpleLog = (getLog<SimpleLog>(date, id)) ?? { type: 'simple', id, checks: [], done: false, updated: Date.now() };
  log.core ??= [];
  const persist = () => save((dd) => { log.updated = Date.now(); dd.logs[key] = log; });
  const isMob = id === 'movilidad';
  root.innerHTML = `${head(date, info.title, info.sub, week)}
    ${isMob ? coreList(log.core, pos.phase) + checklist(MOBILITY.name, MOBILITY.items, log.checks, 'm', pos.phase, true, MOBILITY.info)
      : `<section class="card"><p>Día de descanso. Caminata suave de 30 a 45 minutos.</p><p class="muted small">Descansar también es parte del plan.</p></section>`}
    <button class="btn big" id="finish">${log.done ? '✓ Hecho' : isMob ? 'Terminar movilidad' : 'Caminata hecha'}</button>`;
  bindChecklist(root, (g, i, on) => {
    if (g === 'core') log.core = toggle(log.core ?? [], i, on);
    else log.checks = toggle(log.checks, i, on);
    persist();
  }, { m: MOBILITY.items.length, core: CORE_ACTIVATION.items.length });
  $('#finish', root).addEventListener('click', () => { log.done = true; persist(); celebrate(); toast('Guardado'); location.hash = `#/d/${date}`; });
}
