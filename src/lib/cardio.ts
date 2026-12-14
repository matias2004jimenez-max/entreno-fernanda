import {
  ZONES, WARMUP_STEP, COOLDOWN_STEP, RUN_EASY_MIN, RUN_QUALITY, ROW_TECH_MIN, ROW_INTERVALS, WEEK_INFO, STRIDES,
  CORE_ACTIVATION, WARMUPS, drillText, isRepeat, type CBlock, type CStep, type Zone, type WarmupId,
} from '../data/plan.ts';

export type CardioId = 'trote-facil' | 'trote-calidad' | 'remo-tecnico' | 'remo-intervalos';
export type DayStatus = 'bien' | 'regular' | 'cansada';
export interface HR { max: number; rest: number }

/** Karvonen: FC reposo + (FC máx − FC reposo) × %. */
export function zoneBpm(z: Zone, hr: HR): [number, number] {
  const [lo, hi] = ZONES[z];
  const r = hr.max - hr.rest;
  return [Math.round(hr.rest + r * lo), Math.round(hr.rest + r * hi)];
}
export const tanaka = (age: number) => Math.round(208 - 0.7 * age);

export interface CardioPlan { id: CardioId; week: number; sport: 'run' | 'row'; title: string; short: string; blocks: CBlock[]; noHr: boolean; adjusted: boolean }

export function cardioPlan(id: CardioId, week: number, status: DayStatus = 'bien'): CardioPlan {
  const phase = WEEK_INFO[week - 1].phase;
  let main: CBlock[]; let title: string; let short: string; let noHr = false;
  const sport: 'run' | 'row' = id.startsWith('trote') ? 'run' : 'row';
  switch (id) {
    case 'trote-facil':
      main = [{ name: 'Trote Z2', sec: RUN_EASY_MIN[week - 1] * 60, zone: 2 }];
      title = `Trote fácil Z2 ${RUN_EASY_MIN[week - 1]}′`; short = `Trote Z2 ${RUN_EASY_MIN[week - 1]}'`; break;
    case 'trote-calidad': {
      const q = RUN_QUALITY[week - 1];
      main = q.main; title = q.summary; short = week === 12 ? 'Test 5K' : 'Trote calidad'; noHr = !!q.noHr; break;
    }
    case 'remo-tecnico':
      main = [{ name: 'Remo técnico Z2', sec: ROW_TECH_MIN[phase - 1] * 60, zone: 2 }];
      title = `Remo técnico Z2 ${ROW_TECH_MIN[phase - 1]}′`; short = `Remo Z2 ${ROW_TECH_MIN[phase - 1]}'`; break;
    case 'remo-intervalos':
      main = ROW_INTERVALS[phase - 1].main; title = `Remo ${ROW_INTERVALS[phase - 1].summary}`; short = 'Remo intervalos'; break;
  }
  const adjusted = status === 'cansada';
  if (adjusted) main = main.map((b) => tire(b));
  // Rectas al final del trote fácil, salvo en descarga o con estado "Cansada".
  if (id === 'trote-facil' && !WEEK_INFO[week - 1].deload && !adjusted) { main = [...main, STRIDES]; title += ' + rectas'; }
  return { id, week, sport, title, short, blocks: [WARMUP_STEP, ...main, COOLDOWN_STEP], noHr, adjusted };
}

// "Cansada": cardio al 70 % del tiempo y sin pasar de Z2.
function tireStep(s: CStep): CStep {
  return { ...s, sec: s.sec ? Math.max(30, Math.round((s.sec * 0.7) / 15) * 15) : s.sec, zone: s.zone ? (Math.min(s.zone, 2) as Zone) : s.zone };
}
function tire(b: CBlock): CBlock {
  return isRepeat(b) ? { repeat: b.repeat, steps: b.steps.map(tireStep) } : tireStep(b);
}

export function totalSec(blocks: CBlock[]): number {
  return blocks.reduce((t, b) => t + (isRepeat(b) ? b.repeat * b.steps.reduce((a, s) => a + (s.sec || 0), 0) : b.sec || 0), 0);
}
export const fmtDur = (sec: number) => {
  const m = Math.floor(sec / 60), s = sec % 60;
  return s ? `${m}′${String(s).padStart(2, '0')}″` : `${m}′`;
};

// ---------- Pasos para el codificador FIT (src/fit.js) ----------
export interface FitStep { name?: string; sec?: number; m?: number; reps?: number; hr?: [number, number]; int?: string; note?: string; repeatFrom?: number; count?: number }

/** Activación de core y calentamiento como pasos abiertos (se pasan con el botón de vuelta), uno por ejercicio. */
export function prepSteps(w: WarmupId, week: number): FitStep[] {
  const phase = WEEK_INFO[week - 1].phase;
  // Textos largos: lo principal en el nombre y el detalle en la nota del paso ("Aproximación de sentadilla" + "barra sola × 8…").
  const step = (t: string): FitStep => {
    const k = t.indexOf(': ');
    return t.length > 40 && k > 0 ? { name: t.slice(0, k), note: t.slice(k + 2), int: 'warmup' } : { name: t, int: 'warmup' };
  };
  const core = CORE_ACTIVATION.items.map((d) => { const s = step(drillText(d, phase)); return { ...s, name: `Core: ${s.name}` }; });
  const wu = WARMUPS[w].items.map((d) => step(drillText(d, phase)));
  return [...core, ...wu];
}

export function fitSteps(plan: CardioPlan, hr: HR): FitStep[] {
  // En el reloj va solo el trabajo real: sin core, calentamiento ni vuelta a la calma (esos se siguen en la app).
  const out: FitStep[] = [];
  const add = (s: CStep) => out.push({
    name: s.name, sec: s.sec, m: s.m, int: s.int,
    hr: plan.noHr && !s.int ? undefined : s.zone ? zoneBpm(s.zone, hr) : undefined,
  });
  for (const b of plan.blocks) {
    if (!isRepeat(b) && (b.int === 'warmup' || b.int === 'cooldown')) continue;
    if (isRepeat(b)) {
      const from = out.length;
      b.steps.forEach(add);
      out.push({ repeatFrom: from, count: b.repeat });
    } else add(b);
  }
  return out;
}

const DAY_FILE: Record<CardioId, string> = { 'trote-facil': 'mar-trote-facil', 'remo-tecnico': 'jue-remo-tecnico', 'trote-calidad': 'sab-trote-calidad', 'remo-intervalos': 'sab-remo-intervalos' };
export const CARDIO_IDS: CardioId[] = ['trote-facil', 'remo-tecnico', 'trote-calidad', 'remo-intervalos'];
/** Bloque de la semana: B1–B3 (3 semanas iguales) o D1–D3 (descarga). Los entrenos se repiten dentro del bloque. */
export const blockLabel = (week: number) => `${WEEK_INFO[week - 1].deload ? 'D' : 'B'}${WEEK_INFO[week - 1].phase}`;
export const fitWorkoutName = (p: CardioPlan) => `${blockLabel(p.week)} ${p.short}${p.adjusted ? ' suave' : ''}`;
export const fitFileName = (p: CardioPlan) => `${blockLabel(p.week)}-${DAY_FILE[p.id]}${p.adjusted ? '-suave' : ''}.fit`;
/** Deporte FIT: trote = 1 (running); remo = 0 (generic). */
export const fitSport = (p: CardioPlan) => (p.sport === 'run' ? 1 : 0);
