import { WEEK_INFO, ROUTINES, type Rx, type RoutineId, type LoadKind } from '../data/plan.ts';
import type { DayStatus } from './cardio.ts';
import type { Data, DayCheck, StrengthLog } from './store.ts';

// ---------- Estado del día (reglas de PLAN.md) ----------
export function autoStatus(c: DayCheck | undefined): DayStatus | null {
  if (!c) return null;
  if ((c.bb != null && c.bb < 25) || c.hrvLow2 || c.sick) return 'cansada';
  if ((c.bb != null && c.bb < 50) || c.badSleep || c.hrv === 'baja' || c.hrv === 'desequilibrada') return 'regular';
  if (c.bb != null && c.bb >= 50 && c.hrv === 'equilibrada') return 'bien';
  return null; // faltan datos
}
export const dayStatus = (d: Data, date: string): DayStatus => d.checks[date]?.override ?? autoStatus(d.checks[date]) ?? 'bien';
export const STATUS_LABEL: Record<DayStatus, string> = { bien: 'Bien', regular: 'Regular', cansada: 'Cansada' };
export const STATUS_EFFECT: Record<DayStatus, string> = {
  bien: 'Sesión normal.',
  regular: 'Misma sesión con RIR +1, sin remate.',
  cansada: '1 serie menos por ejercicio, RIR +2, sin potencia ni remate; cardio al 70 % del tiempo y sin pasar de Z2.',
};

// ---------- Series, reps y RIR ----------
export function setsFor(rx: Rx, week: number, status: DayStatus): number {
  const w = WEEK_INFO[week - 1];
  if (rx.power && status === 'cansada') return 0; // "Cansada": sin potencia
  let n = rx.sets[w.phase - 1];
  if (w.extraSetBasics && rx.basic) n += 1;
  if (w.deload) n = Math.max(1, Math.ceil(n * 0.6));
  if (status === 'cansada') n = Math.max(1, n - 1);
  return n;
}
export function rirFor(week: number, status: DayStatus): string {
  const add = status === 'regular' ? 1 : status === 'cansada' ? 2 : 0;
  return WEEK_INFO[week - 1].rir.replace(/\d+/g, (m) => String(Number(m) + add));
}
export const repsFor = (rx: Rx, week: number) => rx.reps[WEEK_INFO[week - 1].phase - 1];
export const restFor = (rx: Rx, week: number) => rx.rest[WEEK_INFO[week - 1].phase - 1];
export const exFor = (rx: Rx, week: number) => rx.ex[WEEK_INFO[week - 1].phase - 1];
export const loadFor = (rx: Rx, week: number): LoadKind => (Array.isArray(rx.load) ? rx.load[WEEK_INFO[week - 1].phase - 1] : rx.load);
/** Tope del rango ("10–12" → 12; "6" → 6). */
export const topOf = (reps: string) => Math.max(...(reps.match(/\d+/g) ?? ['0']).map(Number));
export const unitLabel = (rx: Rx) => (rx.unit === 's' ? 's' : rx.unit === 'm' ? 'm' : 'reps');

// ---------- Doble progresión ----------
const INC: Record<LoadKind, number> = { barra: 2.5, maquinaPierna: 2.5, mancuerna: 2, superior: 1, corporal: 0 };

export interface Suggestion { kg: number | null; text: string; up: boolean; lastDate?: string }

/** Carga sugerida a partir de la última sesión registrada del mismo ejercicio. */
export function suggest(d: Data, exId: string, rx: Rx, beforeDate: string, week: number): Suggestion {
  let last: { date: string; log: StrengthLog['items'][string] } | null = null;
  for (const [k, l] of Object.entries(d.logs)) {
    if (l.type !== 'pesas') continue;
    const date = k.split('|')[0];
    if (date >= beforeDate) continue;
    for (const it of Object.values(l.items)) {
      if (it.ex !== exId || !it.sets.some((s) => s.done && s.kg != null)) continue;
      if (!last || date > last.date) last = { date, log: it };
    }
  }
  if (!last) return { kg: null, text: 'Primera vez: elige una carga que deje las reps de RIR indicadas.', up: false };
  const done = last.log.sets.filter((s) => s.done);
  const kg = Math.max(...done.map((s) => s.kg ?? 0));
  const allTop = done.length >= last.log.sets.length && done.every((s) => (s.reps ?? 0) >= last!.log.top);
  const inc = INC[loadFor(rx, week)];
  if (allTop && inc > 0) return { kg: kg + inc, text: `Llegaste al tope (${last.log.top}) en todas las series: sube a ${fmtKg(kg + inc)} kg.`, up: true, lastDate: last.date };
  if (allTop) return { kg, text: `Llegaste al tope en todas las series: progresa en dificultad o en reps.`, up: true, lastDate: last.date };
  return { kg, text: `Mantén ${fmtKg(kg)} kg y busca completar el rango.`, up: false, lastDate: last.date };
}
export const fmtKg = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','));

export const routineOf = (id: RoutineId) => ROUTINES[id];
