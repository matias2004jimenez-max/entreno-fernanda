// Pizarra: el entrenamiento del día o de la semana en texto simple, para ir leyéndolo, con los totales al final.
import { CORE_ACTIVATION, WARMUPS, STRETCHES, MOBILITY, ROUTINES, isRepeat, drillText, type CBlock, type Phase, type RoutineId } from '../data/plan.ts';
import { EX_BY_ID } from '../data/exercises.ts';
import { planPos, sessionsFor, weekDates, fmtLong, dowShort, fmtShort, addDays, today, type Session } from '../lib/schedule.ts';
import { get } from '../lib/store.ts';
import { dayStatus, setsFor, repsFor, restFor, exFor, rirFor, STATUS_LABEL, STATUS_EFFECT } from '../lib/training.ts';
import { cardioPlan, zoneBpm, totalSec, fmtDur, type CardioId, type DayStatus } from '../lib/cardio.ts';
import { esc } from '../ui.ts';

const mins = (s: number) => `${Math.round(s / 60)}′`;
const restShort = (s: number) => (s >= 60 ? `${s % 60 ? (s / 60).toFixed(1).replace('.', ',') : s / 60}′` : `${s}″`);

interface Total { ex: number; sets: number; min: number; runMin: number }

/** Ejercicios de pesas: una línea por ejercicio (superseries juntas). */
function strengthLines(rid: RoutineId, week: number, st: DayStatus, t: Total) {
  const r = ROUTINES[rid];
  const rows: string[] = [];
  let n = 0;
  for (let i = 0; i < r.items.length; i++) {
    const a = r.items[i], b = r.items[i + 1];
    const line = (rx: typeof a) => {
      const sets = setsFor(rx, week, st);
      if (!sets) return '';
      t.ex++; t.sets += sets;
      const u = rx.unit === 'reps' ? '' : ` ${rx.unit}`;
      return `<b>${esc(EX_BY_ID[exFor(rx, week)].name)}</b> <span class="bx">${sets} × ${esc(repsFor(rx, week))}${u}${rx.perSide ? ' c/l' : ''}</span>`;
    };
    if (a.pair?.endsWith('1') && b?.pair === a.pair[0] + '2') {
      const la = line(a), lb = line(b);
      rows.push(`<li><span class="bn">${++n}</span><div><small>Superserie: alterna una serie de cada uno · descanso ${restShort(restFor(b, week))}</small>${la}<br>${lb}</div></li>`);
      i++;
    } else {
      const la = line(a);
      if (la) rows.push(`<li><span class="bn">${++n}</span><div>${la}<small>${a.power ? 'Potencia: rápido, sin llegar al fallo · ' : ''}descanso ${restShort(restFor(a, week))}</small></div></li>`);
    }
  }
  t.min += Number(r.minutes.match(/\d+/)?.[0] ?? 60);
  return `<ol class="blist">${rows.join('')}</ol>`;
}

function cardioLines(blocks: CBlock[], noHr: boolean, t: Total, run: boolean) {
  const hr = get().hr;
  const z = (zone?: number) => (zone && !noHr ? ` <span class="z z${zone}">Z${zone} ${zoneBpm(zone as 1, hr).join('–')}</span>` : '');
  const one = (s: { name: string; sec?: number; m?: number; zone?: number }) => `${esc(s.name)} <b>${s.sec ? fmtDur(s.sec) : s.m ? `${s.m / 1000} km` : ''}</b>${z(s.zone)}`;
  const secs = totalSec(blocks);
  t.min += Math.round(secs / 60);
  if (run) t.runMin += Math.round(secs / 60);
  return `<ol class="blist">${blocks.map((b, i) => `<li><span class="bn">${i + 1}</span><div>${isRepeat(b) ? `<b>${b.repeat} veces:</b> ${b.steps.map(one).join(' + ')}` : one(b)}</div></li>`).join('')}</ol>`;
}

const drills = (items: { ex?: string; text: string | [string, string, string] }[], phase: Phase) =>
  `<ul class="bdrills">${items.map((d) => `<li>${esc(drillText(d, phase))}</li>`).join('')}</ul>`;

/** Bloque de una sesión en la pizarra. `full` = con core y calentamiento (vista diaria). */
function sessionBoard(date: string, s: Session, full: boolean, t: Total) {
  const pos = planPos(date)!;
  const st = full ? dayStatus(get(), date) : 'bien';
  const head = `<h3>${esc(s.title)}${s.optional ? ' <small>(opcional)</small>' : ''}</h3>`;
  const pre = (w: keyof typeof WARMUPS) => full
    ? `<p class="bstep">1 · Activación de core (4′)</p>${drills(CORE_ACTIVATION.items, pos.phase)}<p class="bstep">2 · ${esc(WARMUPS[w].name)} (5–8′)</p>${drills(WARMUPS[w].items, pos.phase)}<p class="bstep">3 · Entrenamiento</p>` : '';
  if (s.kind === 'pesas') {
    const r = ROUTINES[s.routine!];
    const hasFin = full && r.finisher && st === 'bien' && !pos.info.deload;
    const fin = hasFin ? `<p class="bstep">4 · ${esc(r.finisher!.name)}</p>${drills(r.finisher!.items, pos.phase)}` : '';
    const est = full ? `<p class="bstep">${hasFin ? 5 : 4} · ${esc(STRETCHES[r.id].name)} (30 s c/u)</p>${drills(STRETCHES[r.id].items, pos.phase)}` : '';
    return `<div class="bsess">${head}<p class="muted small">RIR ${esc(rirFor(pos.week, st))}: termina cada serie con ${esc(rirFor(pos.week, st))} reps en reserva.</p>${pre(r.warmup)}${strengthLines(r.id, pos.week, st, t)}${fin}${est}</div>`;
  }
  if (s.kind === 'cardio') {
    const p = cardioPlan(s.id as CardioId, pos.week, st);
    const run = s.id.startsWith('trote');
    const est = STRETCHES[run ? 'run' : 'row'];
    const prev = full ? `<p class="bstep">4 · ${esc(est.name)} (30 s c/u)</p>${drills(est.items, pos.phase)}` : '';
    return `<div class="bsess">${head}${pre(run ? 'run' : 'row')}${cardioLines(p.blocks, p.noHr, t, run)}${prev}</div>`;
  }
  if (s.kind === 'movilidad') return `<div class="bsess">${head}${drills(MOBILITY.items, pos.phase)}</div>`;
  return `<div class="bsess">${head}<p class="muted small">${esc(s.sub)}</p></div>`;
}

const totalsHtml = (t: Total, week: boolean) => `<section class="card btotal"><h2>Total ${week ? 'de la semana' : 'del día'}</h2>
  <div class="tgrid">
    <div><b>${t.ex}</b><small>ejercicios de pesas</small></div>
    <div><b>${t.sets}</b><small>series</small></div>
    <div><b>${t.runMin ? mins(t.runMin * 60) : '—'}</b><small>de trote</small></div>
    <div><b>~${mins(t.min * 60)}</b><small>en total</small></div>
  </div>${week ? '<p class="tiny muted">Cuenta solo lo obligatorio (pesas y trotes), sin remo ni movilidad.</p>' : ''}</section>`;

let mode: 'dia' | 'semana' = 'dia';
export function renderBoard(root: HTMLElement, date: string = today(), m?: string) {
  if (m === 'dia' || m === 'semana') mode = m;
  const pos = planPos(date);
  if (!pos) { root.innerHTML = `<p class="card">Esta fecha está fuera del plan. <a href="#/hoy">Volver a Hoy</a></p>`; return; }
  const d = get();
  const t: Total = { ex: 0, sets: 0, min: 0, runMin: 0 };
  const tabs = `<div class="seg btabs"><a class="${mode === 'dia' ? 'on' : ''}" href="#/pizarra/${date}/dia">Día</a><a class="${mode === 'semana' ? 'on' : ''}" href="#/pizarra/${date}/semana">Semana</a></div>`;
  let body: string;
  if (mode === 'dia') {
    const st = dayStatus(d, date);
    const ss = sessionsFor(date, d);
    // Un solo bloque por alternativa (remo o movilidad): se muestra la primera.
    const main = ss.filter((s, i) => !(s.orWith && i > 0 && ss[i - 1].orWith));
    body = `<header class="dayhead"><p class="eyebrow">Pizarra · Semana ${pos.week}/12</p><h1>${esc(fmtLong(date))}</h1>
        ${st !== 'bien' ? `<p class="note st-${st}">Hoy <b>${STATUS_LABEL[st]}</b>: ${esc(STATUS_EFFECT[st])}</p>` : ''}</header>${tabs}
      <section class="card board">${main.map((s) => sessionBoard(date, s, true, s.optional ? { ex: 0, sets: 0, min: 0, runMin: 0 } : t)).join('<hr>')}</section>
      ${totalsHtml(t, false)}
      <nav class="row between small"><a href="#/pizarra/${addDays(date, -1)}/dia">← ${fmtShort(addDays(date, -1))}</a><a href="#/d/${date}">Abrir sesión para anotar</a><a href="#/pizarra/${addDays(date, 1)}/dia">${fmtShort(addDays(date, 1))} →</a></nav>`;
  } else {
    const days = weekDates(pos.week);
    body = `<header class="dayhead"><p class="eyebrow">Pizarra</p><h1>Semana ${pos.week}/12</h1><p class="muted">${fmtShort(days[0])} – ${fmtShort(days[6])} · RIR ${esc(pos.info.rir)}</p><p class="note">${pos.info.deload ? `<b>Semana de descarga</b> del bloque ${pos.phase}: menos series, misma carga.` : `<b>Bloque ${pos.phase}:</b> esta misma semana se repite 3 veces (semanas ${(pos.phase - 1) * 4 + 1}–${(pos.phase - 1) * 4 + 3}). Solo sube la carga cuando completes las reps.`}</p></header>${tabs}
      ${days.map((dt) => {
        const ss = sessionsFor(dt, d).filter((s) => !s.optional);
        return `<section class="card board bday ${dt === today() ? 'today' : ''}"><p class="eyebrow"><a href="#/pizarra/${dt}/dia">${dowShort(dt)} ${fmtShort(dt)}</a></p>
          ${ss.length ? ss.map((s) => sessionBoard(dt, s, false, t)).join('') : '<p class="muted">Descanso</p>'}</section>`;
      }).join('')}
      ${totalsHtml(t, true)}
      <nav class="row between small"><a href="#/pizarra/${addDays(days[0], -7)}/semana">← Semana anterior</a><a href="#/pizarra/${addDays(days[0], 7)}/semana">Semana siguiente →</a></nav>`;
  }
  root.innerHTML = body;
}
