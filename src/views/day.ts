// Hoy y vista de un día cualquiera del plan.
import { PLAN_START, PLAN_END, REEVALUATION, PHASES, HOLIDAY_FRIDAYS, DAY_STATUS_RULES } from '../data/plan.ts';
import { planPos, sessionsFor, fmtLong, fmtShort, dowShort, weekDates, today, diffDays, addDays, specialNote, type Session } from '../lib/schedule.ts';
import { get, save, getLog, type DayCheck } from '../lib/store.ts';
import { autoStatus, dayStatus, rirFor, STATUS_LABEL, STATUS_EFFECT } from '../lib/training.ts';
import { esc, $, $$, num } from '../ui.ts';

const ICON: Record<string, string> = { pesas: '🏋️', cardio: '🏃', movilidad: '🧘', descanso: '🌿' };
const sessionIcon = (s: Session) => (s.id.startsWith('remo') ? '🚣' : ICON[s.kind]);
export const isDone = (date: string, s: Session) => !!getLog(date, s.id)?.done;

function sessionCard(date: string, s: Session) {
  const done = isDone(date, s);
  return `<a class="card session ${done ? 'done' : ''} ${s.optional ? 'optional' : ''}" href="#/s/${date}/${s.id}">
    <span class="sicon" aria-hidden="true">${sessionIcon(s)}</span>
    <span class="sbody"><strong>${esc(s.title)}</strong><small>${esc(s.sub)}</small></span>
    <span class="sgo">${done ? '✓ Hecho' : s.kind === 'descanso' ? 'Ver' : 'Empezar'}</span>
  </a>`;
}

export function weekStrip(week: number, active: string) {
  const s = get();
  return `<div class="strip" role="list">${weekDates(week).map((d) => {
    const ss = sessionsFor(d, s).filter((x) => x.kind !== 'descanso');
    const done = ss.some((x) => isDone(d, x));
    const pend = ss.length && !done && d < today();
    return `<a role="listitem" href="#/d/${d}" class="${d === active ? 'on' : ''} ${done ? 'ok' : ''} ${pend ? 'miss' : ''} ${d === today() ? 'today' : ''}">
      <small>${dowShort(d)}</small><b>${Number(d.slice(8))}</b><i>${done ? '✓' : ss.length ? ss.map(sessionIcon)[0] : '·'}</i></a>`;
  }).join('')}</div>`;
}

function statusCard(date: string) {
  const d = get();
  const c: DayCheck = d.checks[date] ?? { bb: null, hrv: null, badSleep: false, hrvLow2: false, sick: false, override: null };
  const auto = autoStatus(c);
  const st = dayStatus(d, date);
  return `<section class="card status st-${st}" id="status">
    <div class="row between"><h2>Estado del día</h2><span class="chip st-${st}">${STATUS_LABEL[st]}</span></div>
    <p class="muted small">Mira tu Garmin al despertar. ${esc(STATUS_EFFECT[st])}</p>
    <div class="grid2">
      <label>Body Battery<input type="number" inputmode="numeric" min="0" max="100" name="bb" value="${c.bb ?? ''}" placeholder="0–100"></label>
      <label>Estado de VFC<select name="hrv">
        <option value="">—</option>
        ${(['equilibrada', 'desequilibrada', 'baja'] as const).map((v) => `<option ${c.hrv === v ? 'selected' : ''} value="${v}">${v[0].toUpperCase() + v.slice(1)}</option>`).join('')}
      </select></label>
    </div>
    <label class="check"><input type="checkbox" name="badSleep" ${c.badSleep ? 'checked' : ''}> Dormí mal anoche</label>
    <label class="check"><input type="checkbox" name="hrvLow2" ${c.hrvLow2 ? 'checked' : ''}> VFC "baja" 2 días seguidos</label>
    <label class="check"><input type="checkbox" name="sick" ${c.sick ? 'checked' : ''}> Enferma o con dolor</label>
    <div class="seg" role="group" aria-label="Elegir estado a mano">
      ${(['bien', 'regular', 'cansada'] as const).map((v) => `<button type="button" data-ov="${v}" class="${c.override === v ? 'on' : ''}">${STATUS_LABEL[v]}</button>`).join('')}
    </div>
    <p class="muted small">${c.override ? 'Elegido a mano. Toca de nuevo para volver al cálculo automático.' : auto ? 'Calculado con tus datos de Garmin.' : 'Sin datos: se asume "Bien".'}</p>
    <details><summary>Reglas</summary><ul class="small">
      <li><b>Bien:</b> ${esc(DAY_STATUS_RULES.bien)}</li><li><b>Regular:</b> ${esc(DAY_STATUS_RULES.regular)}</li>
      <li><b>Cansada:</b> ${esc(DAY_STATUS_RULES.cansada)}</li><li class="warn">${esc(DAY_STATUS_RULES.alerta)}</li></ul></details>
  </section>`;
}

function bindStatus(root: HTMLElement, date: string, rerender: () => void) {
  const card = $('#status', root);
  if (!card) return;
  const upd = (f: (c: DayCheck) => void) => save((d) => {
    const c = (d.checks[date] ??= { bb: null, hrv: null, badSleep: false, hrvLow2: false, sick: false, override: null });
    f(c); c.updated = Date.now();
  });
  card.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    upd((c) => {
      if (t.name === 'bb') c.bb = num(t.value);
      else if (t.name === 'hrv') c.hrv = (t.value || null) as DayCheck['hrv'];
      else if (t.name === 'badSleep' || t.name === 'hrvLow2' || t.name === 'sick') c[t.name] = t.checked;
    });
    rerender();
  });
  $$('[data-ov]', card).forEach((b) => b.addEventListener('click', () => {
    upd((c) => { c.override = c.override === b.dataset.ov ? null : (b.dataset.ov as DayCheck['override']); });
    rerender();
  }));
}

function holidayToggle(date: string) {
  const fri = HOLIDAY_FRIDAYS.find((f) => diffDays(date, f) >= 0 && diffDays(date, f) <= 2);
  if (!fri) return '';
  const on = get().closedFridays.includes(fri);
  return `<label class="card check holiday"><input type="checkbox" data-fri="${fri}" ${on ? 'checked' : ''}>
    El gimnasio cierra el ${fmtLong(fri).toLowerCase()}: Pesas C pasa al sábado y el trote de calidad al domingo.</label>`;
}

export function renderDay(root: HTMLElement, date: string, isToday: boolean) {
  const draw = () => {
    const d = get();
    const pos = planPos(date);
    let body = '';
    if (!pos) {
      if (date < PLAN_START) {
        const n = diffDays(PLAN_START, date);
        body = `<section class="card hero"><p class="eyebrow">Bloque 2 · 12 semanas</p>
          <h1>Empieza el lunes 14 dic</h1><p>${n === 1 ? 'Falta 1 día' : `Faltan ${n} días`}. La primera sesión es Pesas A · Pecho y hombro + pierna.</p>
          <a class="btn" href="#/s/${PLAN_START}/pesas-A">Ver la primera sesión</a></section>`;
      } else {
        body = `<section class="card hero"><p class="eyebrow">Plan terminado</p><h1>${date === REEVALUATION ? 'Hoy toca reevaluación' : 'Bloque completado'}</h1>
          <p>El bloque terminó el ${fmtLong(PLAN_END).toLowerCase()}. Reevaluación completa el lunes 8 mar y decisión del bloque siguiente.</p>
          <a class="btn" href="#/progreso">Ver progreso</a></section>`;
      }
    } else {
      const ph = PHASES[pos.phase - 1];
      const st = dayStatus(d, date);
      const ss = sessionsFor(date, d);
      const note = specialNote(date);
      body = `
        <header class="dayhead">
          <p class="eyebrow">Semana ${pos.week}/12 · Fase ${ph.n} · ${esc(ph.name)}</p>
          <h1>${isToday ? 'Hoy, ' : ''}${esc(fmtLong(date))}</h1>
          <p class="muted">RIR de la semana: <b>${esc(pos.info.rir)}</b>${st !== 'bien' ? ` → hoy <b>${esc(rirFor(pos.week, st))}</b>` : ''}${pos.info.deload ? ' · <b>Descarga</b>' : ''}${pos.info.extraSetBasics ? ' · +1 serie en básicos ★' : ''}</p>
          ${pos.info.note ? `<p class="note">${esc(pos.info.note)}</p>` : ''}
        </header>
        <div class="grid2 bquick"><a class="btn" href="#/pizarra/${date}/dia">📋 Pizarra del día</a><a class="btn ghost" href="#/pizarra/${date}/semana">🗓 Pizarra semanal</a></div>
        ${note ? `<div class="card special">📌 ${esc(note)}</div>` : ''}
        ${holidayToggle(date)}
        <div class="sessions">${ss.map((s, i) => (s.orWith && i > 0 && ss[i - 1].orWith ? '<p class="or">o bien</p>' : '') + sessionCard(date, s)).join('')}</div>
        ${weekStrip(pos.week, date)}
        <nav class="row between small"><a href="#/d/${addDays(date, -1)}">← ${fmtShort(addDays(date, -1))}</a><a href="#/plan">Plan completo</a><a href="#/d/${addDays(date, 1)}">${fmtShort(addDays(date, 1))} →</a></nav>
        ${statusCard(date)}`;
    }
    root.innerHTML = body;
    bindStatus(root, date, draw);
    $$('[data-fri]', root).forEach((c) => c.addEventListener('change', () => {
      const f = (c as HTMLElement).dataset.fri!;
      save((dd) => { dd.closedFridays = (c as HTMLInputElement).checked ? [...new Set([...dd.closedFridays, f])] : dd.closedFridays.filter((x) => x !== f); dd.settingsUpdated = Date.now(); });
      draw();
    }));
  };
  draw();
}
