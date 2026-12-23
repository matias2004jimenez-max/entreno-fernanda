// Hoy y vista de un día cualquiera del plan.
import { PLAN_START, PLAN_END, REEVALUATION, PHASES, HOLIDAY_FRIDAYS, DAY_STATUS_RULES } from '../data/plan.ts';
import { planPos, sessionsFor, fmtLong, fmtShort, dowShort, weekDates, today, diffDays, addDays, specialNote, type Session } from '../lib/schedule.ts';
import { get, save, getLog, type DayCheck } from '../lib/store.ts';
import { autoStatus, dayStatus, rirFor, STATUS_LABEL, STATUS_EFFECT } from '../lib/training.ts';
import { esc, $, $$, num } from '../ui.ts';
import { icon, type IconName } from '../icons.ts';

const ICON: Record<string, IconName> = { pesas: 'dumbbell', cardio: 'run', movilidad: 'leaf', descanso: 'moon' };
export const sessionIconName = (s: Session): IconName => (s.id.startsWith('remo') ? 'row' : ICON[s.kind]);
const sessionIcon = (s: Session, size = 26) => icon(sessionIconName(s), size);
export const isDone = (date: string, s: Session) => !!getLog(date, s.id)?.done;

function sessionCard(date: string, s: Session, main = false) {
  const done = isDone(date, s);
  const go = done ? `${icon('check', 18)} Hecho` : s.kind === 'descanso' ? 'Ver' : `${icon('play', 16)} Empezar`;
  return `<a class="card session k-${s.id.startsWith('remo') ? 'remo' : s.kind} ${main ? 'main' : ''} ${done ? 'done' : ''} ${s.optional ? 'optional' : ''}" href="#/${!done && s.kind !== 'descanso' ? 'go' : 's'}/${date}/${s.id}">
    <span class="sicon">${sessionIcon(s, main ? 34 : 24)}</span>
    <span class="sbody">${main ? '<em>Hoy toca</em>' : ''}<strong>${esc(s.title)}</strong><small>${esc(s.sub)}</small></span>
    <span class="sgo">${go}</span>
  </a>`;
}

export function weekStrip(week: number, active: string) {
  const s = get();
  return `<div class="strip" role="list">${weekDates(week).map((d) => {
    const ss = sessionsFor(d, s).filter((x) => x.kind !== 'descanso');
    const done = ss.some((x) => isDone(d, x));
    const pend = ss.length && !done && d < today();
    return `<a role="listitem" href="#/d/${d}" class="${d === active ? 'on' : ''} ${done ? 'ok' : ''} ${pend ? 'miss' : ''} ${d === today() ? 'today' : ''}">
      <small>${dowShort(d)}</small><b>${Number(d.slice(8))}</b><i>${done ? icon('check', 14) : ss.length ? sessionIcon(ss[0], 15) : '·'}</i></a>`;
  }).join('')}</div>`;
}

function statusCard(date: string) {
  const d = get();
  const c: DayCheck = d.checks[date] ?? { bb: null, hrv: null, badSleep: false, hrvLow2: false, sick: false, override: null };
  const auto = autoStatus(c);
  const st = dayStatus(d, date);
  return `<details class="card status st-${st}" id="status" ${statusOpen ? 'open' : ''}>
    <summary><span class="row">${icon('heart', 20)}<h2>¿Cómo amaneciste?</h2></span><span class="chip st-${st}">${STATUS_LABEL[st]}</span></summary>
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
  </details>`;
}

let statusOpen = false;
function bindStatus(root: HTMLElement, date: string, rerender: () => void) {
  const card = $('#status', root);
  if (!card) return;
  card.addEventListener('toggle', () => { statusOpen = (card as HTMLDetailsElement).open; });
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
      const mainIdx = ss.findIndex((x) => !x.optional && x.kind !== 'descanso');
      body = `
        <header class="dayhead hello">
          <p class="eyebrow">Semana ${pos.week}/12 · ${esc(ph.name)}${pos.info.deload ? ' · Descarga' : ''}</p>
          <h1>${isToday ? 'Hoy, ' : ''}${esc(fmtLong(date))}</h1>
          <p class="muted small">Termina cada serie con <b>${esc(st !== 'bien' ? rirFor(pos.week, st) : pos.info.rir)}</b> reps en reserva${st !== 'bien' ? ` (hoy ${STATUS_LABEL[st].toLowerCase()})` : ''}.</p>
        </header>
        ${weekStrip(pos.week, date)}
        ${pos.info.note ? `<p class="note">${esc(pos.info.note)}</p>` : ''}
        ${note ? `<div class="card special">${esc(note)}</div>` : ''}
        ${holidayToggle(date)}
        <div class="sessions">${ss.map((s, i) => (s.orWith && i > 0 && ss[i - 1].orWith ? '<p class="or">o bien</p>' : '') + sessionCard(date, s, i === mainIdx)).join('')}</div>
        <div class="pills"><a href="#/pizarra/${date}/dia">${icon('board', 18)} Pizarra del día</a><a href="#/pizarra/${date}/semana">${icon('week', 18)} Pizarra semanal</a></div>
        ${statusCard(date)}
        <nav class="daynav"><a href="#/d/${addDays(date, -1)}">${icon('left', 18)} ${fmtShort(addDays(date, -1))}</a><a href="#/d/${addDays(date, 1)}">${fmtShort(addDays(date, 1))} ${icon('right', 18)}</a></nav>`;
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
