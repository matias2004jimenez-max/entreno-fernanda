// Plan, Ejercicios, Garmin y Progreso.
import { PHASES, WEEK_INFO, PROGRESSION_RULES, ROUTINES, WARMUPS, STRETCHES, MOBILITY, CORE_ACTIVATION, ZONES, ZONE_FEEL, DAY_STATUS_RULES, type Zone } from '../data/plan.ts';
import { EXERCISES, EX_BY_ID, CATEGORIES, type Category } from '../data/exercises.ts';
import { sessionsFor, weekDates, weekStart, fmtShort, dowShort, today, planPos, type Session } from '../lib/schedule.ts';
import { get, save, exportJSON, importJSON, type StrengthLog, type CardioLog } from '../lib/store.ts';
import { zoneBpm, tanaka, CARDIO_IDS, cardioPlan, blockLabel, type CardioId } from '../lib/cardio.ts';
import { fmtKg } from '../lib/training.ts';
import { esc, $, $$, num, exThumb, imgUrl, videoLink, download, toast } from '../ui.ts';
import { icon } from '../icons.ts';
import { isDone } from './day.ts';
import { fitFor, strengthFitFor, blocksHtml, paceStr } from './session.ts';
import { STRENGTH_IDS } from '../lib/strengthfit.ts';

import { FIT } from '../lib/fitcodec.ts';
import { syncCardHtml, mountSyncCard } from './sync.ts';

const SHORT: Record<string, string> = { 'pesas-A': 'A', 'pesas-B': 'B', 'pesas-C': 'C', 'trote-facil': 'Trote', 'trote-calidad': 'Calidad', 'remo-tecnico': 'Remo', movilidad: 'Mov.', 'remo-intervalos': 'Remo', descanso: 'Desc.' };

// ---------- Plan ----------
export function renderPlan(root: HTMLElement) {
  const d = get();
  const cur = planPos(today())?.week;
  root.innerHTML = `<header class="dayhead"><p class="eyebrow">14 dic 2026 – 7 mar 2027</p><h1>Plan de 12 semanas</h1>
    <p class="muted">Pesas 3 veces y trote 2 veces por semana fijos; remo cuando se pueda. Cada día: activación de core → calentamiento → sesión.</p></header>
    <details class="card"><summary><h2>${esc(CORE_ACTIVATION.name)} (todos los días)</h2></summary><p class="muted small">${esc(CORE_ACTIVATION.info)}</p>
      <ol class="small">${CORE_ACTIVATION.items.map((i) => `<li>${esc(typeof i.text === 'string' ? i.text : i.text.join(' · '))}</li>`).join('')}</ol></details>
    ${PHASES.map((ph) => `<section class="phase"><h2>Fase ${ph.n} · ${esc(ph.name)}</h2><p class="muted small">${esc(ph.dates)} · ${esc(ph.focus)}</p>
      ${WEEK_INFO.filter((w) => w.phase === ph.n).map((w) => {
        const dates = weekDates(w.n);
        return `<div class="card week ${w.n === cur ? 'current' : ''}" id="w${w.n}">
          <div class="row between"><h3>Semana ${w.n}</h3><span class="small muted">${fmtShort(dates[0])} – ${fmtShort(dates[6])} · RIR ${esc(w.rir)}</span></div>
          ${w.deload || w.extraSetBasics || w.note ? `<p class="small">${w.deload ? '<b>Descarga.</b> ' : ''}${w.extraSetBasics ? '<b>+1 serie en básicos ★.</b> ' : ''}${esc(w.note.replace(/^Descarga(\s\(60 % de las series\))?\.?\s*/, ''))}</p>` : ''}
          <div class="days">${dates.map((dt) => {
            const ss = sessionsFor(dt, d).filter((s) => !s.optional || s.id === 'remo-tecnico');
            const main = ss[0] as Session;
            const done = sessionsFor(dt, d).some((s) => s.kind !== 'descanso' && isDone(dt, s));
            return `<a href="#/d/${dt}" class="day k-${main.kind} ${done ? 'ok' : ''} ${dt === today() ? 'today' : ''}">
              <small>${dowShort(dt)} ${Number(dt.slice(8))}</small><b>${done ? '✓' : SHORT[main.id] ?? ''}</b></a>`;
          }).join('')}</div></div>`;
      }).join('')}</section>`).join('')}
    <details class="card"><summary><h2>Reglas de progresión</h2></summary><ul class="small">${PROGRESSION_RULES.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></details>`;
  if (cur) setTimeout(() => $(`#w${cur}`)?.scrollIntoView({ block: 'center' }), 50);
}

// ---------- Ejercicios ----------
let libQ = '', libCat: Category | '' = '';
export function renderLibrary(root: HTMLElement) {
  root.innerHTML = `<header class="dayhead"><h1>Ejercicios</h1></header>
    <input type="search" id="q" placeholder="Buscar ejercicio o músculo" value="${esc(libQ)}" aria-label="Buscar">
    <div class="chips" role="group" aria-label="Filtrar por tipo">${['', ...CATEGORIES].map((c) => `<button type="button" data-c="${c}" class="${libCat === c ? 'on' : ''}">${c || 'Todos'}</button>`).join('')}</div>
    <div class="lib" id="lib"></div>`;
  const draw = () => {
    const q = libQ.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    const list = EXERCISES.filter((e) => (!libCat || e.cat === libCat) && (!q || `${e.name} ${e.muscles}`.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').includes(q)));
    $('#lib', root).innerHTML = list.length ? list.map((e) => `<a class="card exc" href="#/ej/${e.id}">${exThumb(e.id)}<span><strong>${esc(e.name)}</strong><small>${e.cat} · ${esc(e.muscles)}</small></span></a>`).join('') : '<p class="muted">Sin resultados.</p>';
  };
  draw();
  $('#q', root).addEventListener('input', (e) => { libQ = (e.target as HTMLInputElement).value; draw(); });
  $$('[data-c]', root).forEach((b) => b.addEventListener('click', () => { libCat = b.dataset.c as Category | ''; $$('[data-c]', root).forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
}

/** Ficha de un ejercicio (se usa en la hoja inferior y en la ruta #/ej/). */
export function exerciseHtml(id: string) {
  const e = EX_BY_ID[id];
  if (!e) return '<p>Ejercicio no encontrado.</p>';
  const where: string[] = [];
  Object.values(ROUTINES).forEach((r) => r.items.forEach((rx) => { if (rx.ex.includes(id)) where.push(r.name); }));
  Object.values(WARMUPS).forEach((w) => { if (w.items.some((i) => i.ex === id)) where.push(w.name); });
  Object.values(STRETCHES).forEach((s) => { if (s.items.some((i) => i.ex === id)) where.push(s.name); });
  if (CORE_ACTIVATION.items.some((i) => i.ex === id)) where.push(CORE_ACTIVATION.name);
  Object.values(ROUTINES).forEach((r) => { if (r.finisher?.items.some((i) => i.ex === id)) where.push(r.finisher.name); });
  if (MOBILITY.items.some((i) => i.ex === id)) where.push(MOBILITY.name);
  const hist = loadHistory(id);
  return `<article class="exdetail">${imgUrl(e.img) ? `<img src="${imgUrl(e.img)}" alt="${esc(e.name)}" class="big">` : ''}
      <p class="eyebrow">${e.cat}</p><h1>${esc(e.name)}</h1>
      <p><b>Músculos:</b> ${esc(e.muscles)}</p><p class="cue"><b>Clave técnica:</b> ${esc(e.cue)}</p>
      <p>${videoLink(e.name)}</p><p class="tiny muted">Abre videos de técnica en YouTube; elige uno de un canal de entrenadores o fisioterapeutas.</p><p><b>Alternativa:</b> ${esc(e.alt)}</p>
      ${where.length ? `<p class="small muted">Aparece en: ${esc([...new Set(where)].join(' · '))}</p>` : ''}
      ${hist.length ? `<h2>Tu historial</h2>${spark(hist.map((h) => h.kg))}<ul class="small">${hist.slice(-6).reverse().map((h) => `<li>${fmtShort(h.date)}: ${fmtKg(h.kg)} kg × ${h.reps}</li>`).join('')}</ul>` : ''}
      ${e.img ? '<p class="tiny muted">Imagen: free-exercise-db (dominio público).</p>' : ''}
    </article>`;
}

export function renderExercise(root: HTMLElement, id: string) {
  root.innerHTML = `<a class="back" href="#/ejercicios" data-back>← Volver</a><div class="card">${exerciseHtml(id)}</div>`;
}

/** Mejor carga por sesión de un ejercicio (kg máximo y reps de esa serie). */
function loadHistory(exId: string) {
  const out: { date: string; kg: number; reps: number }[] = [];
  for (const [k, l] of Object.entries(get().logs)) {
    if (l.type !== 'pesas') continue;
    for (const it of Object.values((l as StrengthLog).items)) {
      if (it.ex !== exId) continue;
      const best = it.sets.filter((s) => s.done && s.kg != null).sort((a, b) => (b.kg! - a.kg!) || ((b.reps ?? 0) - (a.reps ?? 0)))[0];
      if (best) out.push({ date: k.split('|')[0], kg: best.kg!, reps: best.reps ?? 0 });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

function spark(vals: number[]) {
  if (vals.length < 2) return '';
  const w = 280, h = 56, lo = Math.min(...vals), hi = Math.max(...vals), r = hi - lo || 1;
  const pts = vals.map((v, i) => `${(i * (w - 8)) / (vals.length - 1) + 4},${h - 6 - ((v - lo) * (h - 12)) / r}`);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="Carga de ${fmtKg(lo)} a ${fmtKg(hi)} kg"><polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => (i === pts.length - 1 ? `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="4" fill="var(--accent)"/>` : '')).join('')}</svg>`;
}

// ---------- Garmin ----------
let gWeek = 0;
/** Pestañas de la sección "Yo": progreso y Garmin. */
const yoTabs = (on: 'progreso' | 'garmin') => `<div class="seg btabs"><a class="${on === 'progreso' ? 'on' : ''}" href="#/progreso">${icon('trend', 18)} Progreso</a><a class="${on === 'garmin' ? 'on' : ''}" href="#/garmin">${icon('watch', 18)} Garmin</a></div>`;

export function renderGarmin(root: HTMLElement) {
  const d = get();
  gWeek ||= planPos(today())?.week ?? 1;
  const zones = ([1, 2, 3, 4, 5] as Zone[]).map((z) => ({ z, pct: ZONES[z], bpm: zoneBpm(z, d.hr) }));
  root.innerHTML = `<header class="dayhead"><h1>Yo</h1></header>${yoTabs('garmin')}<p class="muted small">Pulso, zonas y entrenos para el reloj.</p>
    <section class="card" id="hrf"><h2>Frecuencia cardíaca</h2>
      <div class="grid3">
        <label>FC máx<input type="number" inputmode="numeric" name="max" value="${d.hr.max}"></label>
        <label>FC reposo<input type="number" inputmode="numeric" name="rest" value="${d.hr.rest}"></label>
        <label>Edad<input type="number" inputmode="numeric" name="age" value="${d.hr.age ?? ''}" placeholder="—"></label>
      </div>
      <button type="button" class="btn ghost small" id="tanaka">Estimar FC máx con la edad (208 − 0,7 × edad)</button>
      <table class="zones"><thead><tr><th>Zona</th><th>% FC reserva</th><th>bpm</th></tr></thead><tbody>
        ${zones.map((x) => `<tr><td><span class="z z${x.z}">Z${x.z}</span></td><td>${x.pct[0] * 100}–${x.pct[1] * 100} %</td><td><b>${x.bpm[0]}–${x.bpm[1]}</b></td></tr><tr class="zfeel"><td colspan="3" class="tiny muted">${esc(ZONE_FEEL[x.z])}</td></tr>`).join('')}
      </tbody></table>
      <p class="small muted">Zonas por FC de reserva (Karvonen). Configura el reloj igual: Garmin Connect → Configuración del usuario → Zonas de FC → basado en % FC de reserva.</p>
    </section>
    <section class="card"><h2>Entrenos para el reloj</h2>
      <label>Semana<select id="wk">${WEEK_INFO.map((w) => `<option value="${w.n}" ${w.n === gWeek ? 'selected' : ''}>Semana ${w.n} · ${fmtShort(weekStart(w.n))}</option>`).join('')}</select></label>
      <div id="wlist"></div>
      <button class="btn" id="zipw">⬇ Bajar el bloque de esta semana (.zip)</button>
      <button class="btn ghost" id="zipall">⬇ Bajar todos los bloques (42 entrenos)</button>
      <p class="small muted">Los entrenos se repiten las 3 semanas de cada bloque: en el reloj basta tener el bloque actual (7 entrenos, B1 = bloque 1, D1 = su descarga) y cambiarlos al empezar el bloque siguiente. Los .FIT de cardio llevan el pulso objetivo de cada bloque con tus zonas actuales (si cambias la FC, vuelve a bajarlos). En el reloj va solo el entrenamiento real: el core, el calentamiento y la vuelta a la calma se siguen en la app. Las pesas traen cada serie con el nombre del ejercicio, sus repeticiones y el descanso; los ejercicios por lado o en metros se pasan con el botón de vuelta.</p>
    </section>
    <section class="card"><h2>Cómo cargarlos al reloj</h2>
      <ol class="small">
        <li><b>Por cable (computador):</b> descomprime el .zip, conecta el reloj por USB y copia los .fit a la carpeta <code>GARMIN/NewFiles</code>. Al desconectar, aparecen en Entrenamiento → Entrenamientos.</li>
        <li><b>Desde el teléfono:</b> en Garmin Connect → Entrenamiento y planificación → Entrenamientos → Crear entreno, recrea los pasos que ves arriba (tiempo y rango de pulso de cada bloque) y envíalo al reloj.</li>
        <li><b>Remo:</b> va como entreno "genérico", porque no todos los relojes aceptan entrenos de remo.</li>
      </ol>
      <p class="tiny muted">Garmin no permite enviar entrenos desde una web sin su API para socios; por eso se usa el archivo .FIT.</p>
    </section>
    <section class="card"><h2>Estado del día</h2><ul class="small">
      <li><b>Bien:</b> ${esc(DAY_STATUS_RULES.bien)}</li><li><b>Regular:</b> ${esc(DAY_STATUS_RULES.regular)}</li><li><b>Cansada:</b> ${esc(DAY_STATUS_RULES.cansada)}</li></ul>
      <p class="small">Se anota cada mañana en la pantalla <a href="#/hoy">Hoy</a>.</p></section>`;

  const days: Record<CardioId, string> = { 'trote-facil': 'Martes', 'remo-tecnico': 'Jueves (opcional)', 'trote-calidad': 'Sábado', 'remo-intervalos': 'Sábado (opcional)' };
  const drawWeek = () => {
    const sdays = { A: 'Lunes', B: 'Miércoles', C: 'Viernes' } as const;
    $('#wlist', root).innerHTML = STRENGTH_IDS.map((r) => `<div class="wk wk-s"><span><b>${sdays[r]}</b> · ${esc(ROUTINES[r].name)}</span><button type="button" class="btn ghost tiny" data-sfit="${r}">.FIT</button></div>`).join('') + CARDIO_IDS.map((id) => {
      const p = cardioPlan(id, gWeek);
      return `<details class="wk"><summary><span><b>${days[id]}</b> · ${esc(p.title)}</span><button type="button" class="btn ghost tiny" data-fit="${id}">.FIT</button></summary>${blocksHtml(id, gWeek, 'bien')}</details>`;
    }).join('');
  };
  drawWeek();
  $('#wk', root).addEventListener('change', (e) => { gWeek = Number((e.target as HTMLSelectElement).value); drawWeek(); });
  $('#wlist', root).addEventListener('click', (e) => {
    const sb = (e.target as HTMLElement).closest('[data-sfit]') as HTMLElement | null;
    if (sb) { const f = strengthFitFor(sb.dataset.sfit as 'A', gWeek, 'bien'); download(f.name, f.data); toast(`Descargado ${f.name}`); return; }
    const b = (e.target as HTMLElement).closest('[data-fit]') as HTMLElement | null;
    if (!b) return;
    e.preventDefault();
    const f = fitFor(b.dataset.fit as CardioId, gWeek, 'bien'); download(f.name, f.data); toast(`Descargado ${f.name}`);
  });
  $('#zipw', root).addEventListener('click', () => {
    const files = [...STRENGTH_IDS.map((r) => strengthFitFor(r, gWeek, 'bien')), ...CARDIO_IDS.map((id) => fitFor(id, gWeek, 'bien'))];
    download(`entrenos-${blockLabel(gWeek)}.zip`, FIT.zip(files), 'application/zip');
  });
  $('#zipall', root).addEventListener('click', () => {
    const all = WEEK_INFO.flatMap((w) => [...STRENGTH_IDS.map((r) => strengthFitFor(r, w.n, 'bien')), ...CARDIO_IDS.map((id) => fitFor(id, w.n, 'bien'))]);
    const files = [...new Map(all.map((f) => [f.name, f])).values()];
    download('entrenos-plan-completo.zip', FIT.zip(files), 'application/zip');
  });
  $('#hrf', root).addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    const v = num(t.value);
    save((dd) => {
      dd.settingsUpdated = Date.now();
      if (t.name === 'age') dd.hr.age = v;
      else if ((t.name === 'max' || t.name === 'rest') && v && v > 30 && v < 240) dd.hr[t.name] = v;
    });
    renderGarmin(root);
  });
  $('#tanaka', root).addEventListener('click', () => {
    const age = get().hr.age;
    if (!age) { toast('Primero anota la edad'); return; }
    save((dd) => { dd.hr.max = tanaka(age); dd.settingsUpdated = Date.now(); }); renderGarmin(root); toast(`FC máx estimada: ${tanaka(age)}`);
  });
}

// ---------- Progreso ----------
export function renderProgress(root: HTMLElement) {
  const d = get();
  const t = today();
  // Adherencia: sesiones obligatorias (3 pesas + 2 trotes) hasta hoy.
  let due = 0, done = 0;
  const perWeek: { n: number; due: number; done: number }[] = [];
  WEEK_INFO.forEach((w) => {
    let wd = 0, wo = 0;
    weekDates(w.n).forEach((dt) => {
      if (dt > t) return;
      sessionsFor(dt, d).filter((s) => s.mandatory).forEach((s) => { wd++; if (isDone(dt, s)) wo++; });
    });
    due += wd; done += wo;
    if (wd) perWeek.push({ n: w.n, due: wd, done: wo });
  });
  const pct = due ? Math.round((100 * done) / due) : 0;

  const exIds = [...new Set(Object.values(d.logs).flatMap((l) => (l.type === 'pesas' ? Object.values((l as StrengthLog).items).map((i) => i.ex) : [])))];
  const best = exIds.map((id) => ({ id, h: loadHistory(id) })).filter((x) => x.h.length);
  const runs = Object.entries(d.logs).filter(([, l]) => l.type === 'cardio' && (l as CardioLog).done)
    .map(([k, l]) => ({ date: k.split('|')[0], ...(l as CardioLog) })).sort((a, b) => b.date.localeCompare(a.date));

  root.innerHTML = `<header class="dayhead"><h1>Yo</h1></header>${yoTabs('progreso')}<p class="muted small">Versión ${__BUILD__}</p>
    <section class="card"><h2>Adherencia</h2>
      ${due ? `<p class="big-num">${pct} %</p><p class="muted small">${done} de ${due} sesiones obligatorias (pesas y trote) hasta hoy.</p>
        <div class="bars">${perWeek.map((w) => `<div title="Semana ${w.n}: ${w.done}/${w.due}"><span style="height:${(100 * w.done) / w.due}%"></span><small>${w.n}</small></div>`).join('')}</div>`
        : '<p class="muted">Aparece cuando empiece el plan (lunes 14 dic).</p>'}
    </section>
    <section class="card"><h2>Mejor carga por ejercicio</h2>
      ${best.length ? best.map((b) => { const last = b.h[b.h.length - 1], top = Math.max(...b.h.map((x) => x.kg));
        return `<a class="prog" href="#/ej/${b.id}"><span><strong>${esc(EX_BY_ID[b.id]?.name ?? b.id)}</strong><small>Mejor ${fmtKg(top)} kg · última ${fmtKg(last.kg)} × ${last.reps}</small></span>${spark(b.h.map((x) => x.kg))}</a>`; }).join('')
        : '<p class="muted small">Anota kg y reps en las sesiones de pesas para ver la evolución.</p>'}
    </section>
    <section class="card"><h2>Historial de cardio</h2>
      ${runs.length ? `<table class="hist"><thead><tr><th>Fecha</th><th>Sesión</th><th>Tiempo</th><th>km</th><th>Ritmo</th><th>FC</th><th>RPE</th></tr></thead><tbody>
        ${runs.map((r) => `<tr><td>${fmtShort(r.date)}</td><td>${esc(SHORT[r.id] ?? r.id)}</td><td>${r.minutes ?? '—'}′</td><td>${r.km ?? '—'}</td><td>${r.minutes && r.km && r.id.startsWith('trote') ? paceStr(r.minutes, r.km) : '—'}</td><td>${r.hrAvg ?? '—'}</td><td>${r.rpe ?? '—'}</td></tr>`).join('')}
      </tbody></table>` : '<p class="muted small">Aún no hay trotes ni remos registrados.</p>'}
    </section>
    ${syncCardHtml()}
    <section class="card"><h2>Respaldo</h2>
      <p class="small muted">Copia de todos los datos en un archivo. Sirve como seguridad extra o para pasar los datos sin sincronización.</p>
      <button class="btn" id="exp">⬇ Exportar respaldo (JSON)</button>
      <label class="btn ghost file">⬆ Importar respaldo<input type="file" accept="application/json,.json" id="imp" hidden></label>
    </section>`;

  mountSyncCard(root);
  $('#exp', root).addEventListener('click', () => download(`entreno-fernanda-${t}.json`, exportJSON(), 'application/json'));
  $('#imp', root).addEventListener('change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    if (!confirm('Importar reemplaza los datos de este teléfono por los del respaldo. ¿Seguir?')) return;
    try { importJSON(await f.text()); toast('Respaldo importado'); renderProgress(root); }
    catch (err) { toast((err as Error).message || 'No se pudo leer el archivo'); }
  });
}

