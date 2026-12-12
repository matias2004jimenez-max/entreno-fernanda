import {
  PLAN_START, WEEKS, WEEK_INFO, HOLIDAY_FRIDAYS, SPECIAL_DATES, ROUTINES, RUN_EASY_MIN, RUN_QUALITY,
  ROW_TECH_MIN, ROW_INTERVALS, type Phase, type RoutineId, type WeekInfo,
} from '../data/plan.ts';

// ---------- Fechas (siempre en hora local, formato AAAA-MM-DD) ----------
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a: string, b: string) => Math.round((parse(a).getTime() - parse(b).getTime()) / 86400000);
export const today = () => iso(new Date());

const DOW = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DOW_S = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fmtLong = (s: string) => { const d = parse(s); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
export const fmtShort = (s: string) => { const d = parse(s); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const dowShort = (s: string) => DOW_S[parse(s).getDay()];

// ---------- Posición en el plan ----------
export interface PlanPos { week: number; dow: number; phase: Phase; info: WeekInfo } // dow 0 = lunes
export function planPos(date: string): PlanPos | null {
  const d = diffDays(date, PLAN_START);
  if (d < 0 || d >= WEEKS * 7) return null;
  const week = Math.floor(d / 7) + 1;
  const info = WEEK_INFO[week - 1];
  return { week, dow: d % 7, phase: info.phase, info };
}
export const weekStart = (week: number) => addDays(PLAN_START, (week - 1) * 7);
export const weekDates = (week: number) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(week), i));

// ---------- Sesiones del día ----------
export type SessionType =
  | 'pesas-A' | 'pesas-B' | 'pesas-C'
  | 'trote-facil' | 'trote-calidad'
  | 'remo-tecnico' | 'movilidad' | 'remo-intervalos'
  | 'descanso';

export interface Session {
  id: SessionType;
  title: string;
  sub: string;
  optional: boolean;
  mandatory: boolean; // cuenta para la adherencia (3 pesas + 2 trotes)
  kind: 'pesas' | 'cardio' | 'movilidad' | 'descanso';
  routine?: RoutineId;
  /** Alternativa: el jueves es remo técnico O movilidad. */
  orWith?: SessionType;
}

export interface Settings { closedFridays: string[] }

export function sessionInfo(id: SessionType, week: number): Session {
  const phase = WEEK_INFO[week - 1].phase;
  switch (id) {
    case 'pesas-A': case 'pesas-B': case 'pesas-C': {
      const r = ROUTINES[id.slice(-1) as RoutineId];
      return { id, title: r.name, sub: `${r.focus} · ${r.minutes}`, optional: false, mandatory: true, kind: 'pesas', routine: r.id };
    }
    case 'trote-facil':
      return { id, title: 'Trote fácil Z2', sub: `${RUN_EASY_MIN[week - 1]}′ en Z2${WEEK_INFO[week - 1].deload ? '' : ' + rectas'} + circuito preventivo`, optional: false, mandatory: true, kind: 'cardio' };
    case 'trote-calidad':
      return { id, title: week === 12 ? 'Test 5K' : 'Trote de calidad', sub: RUN_QUALITY[week - 1].summary, optional: false, mandatory: true, kind: 'cardio' };
    case 'remo-tecnico':
      return { id, title: 'Remo técnico Z2', sub: `${ROW_TECH_MIN[phase - 1]}′ continuos con bloques de técnica · opcional`, optional: true, mandatory: false, kind: 'cardio', orWith: 'movilidad' };
    case 'movilidad':
      return { id, title: "Movilidad 20′", sub: 'Si no hay remo · 2 rondas', optional: true, mandatory: false, kind: 'movilidad', orWith: 'remo-tecnico' };
    case 'remo-intervalos':
      return { id, title: 'Remo de intervalos', sub: `${ROW_INTERVALS[phase - 1].summary} · opcional`, optional: true, mandatory: false, kind: 'cardio' };
    default:
      return { id: 'descanso', title: 'Descanso', sub: "Caminata suave 30–45′", optional: false, mandatory: false, kind: 'descanso' };
  }
}

/** Sesiones de una fecha, con el ajuste de los viernes feriados si el gimnasio cierra. */
export function sessionsFor(date: string, s: Settings): Session[] {
  const p = planPos(date);
  if (!p) return [];
  const ids: SessionType[] = (() => {
    const fri = addDays(date, -1); // viernes anterior si hoy es sábado
    const closedFri = (f: string) => HOLIDAY_FRIDAYS.includes(f) && s.closedFridays.includes(f);
    switch (p.dow) {
      case 0: return ['pesas-A'];
      case 1: return ['trote-facil'];
      case 2: return ['pesas-B'];
      case 3: return ['remo-tecnico', 'movilidad'];
      case 4: return closedFri(date) ? [] : ['pesas-C'];
      case 5: return closedFri(fri) ? ['pesas-C'] : ['trote-calidad', 'remo-intervalos'];
      default: return closedFri(addDays(date, -2)) ? ['trote-calidad'] : ['descanso'];
    }
  })();
  if (ids.length === 0) return [{ id: 'descanso', title: 'Gimnasio cerrado', sub: 'Pesas C pasa al sábado y el trote de calidad al domingo', optional: false, mandatory: false, kind: 'descanso' }];
  return ids.map((id) => sessionInfo(id, p.week));
}

export const specialNote = (date: string) => SPECIAL_DATES[date];
