// Entrenos de pesas para el reloj Garmin (.FIT, deporte "entrenamiento de fuerza").
// Cada serie es un paso (por repeticiones, por tiempo o "pulsar vuelta"), seguido del descanso.
// Las superseries van como A1 → 30 s de cambio → A2 → descanso, repetidas tantas veces como series.
import { ROUTINES, PAIR_TRANSITION, type RoutineId, type Rx } from '../data/plan.ts';
import { EX_BY_ID } from '../data/exercises.ts';
import { setsFor, repsFor, restFor, exFor, topOf } from './training.ts';
import { blockLabel, prepSteps, type DayStatus, type FitStep } from './cardio.ts';

const DAY: Record<RoutineId, string> = { A: 'lun', B: 'mie', C: 'vie' };
export const STRENGTH_IDS: RoutineId[] = ['A', 'B', 'C'];
/** Deporte FIT 10 = training, subdeporte 20 = strength_training. */
export const STRENGTH_SPORT = 10, STRENGTH_SUB = 20;

export const strengthFitName = (r: RoutineId, week: number, status: DayStatus = 'bien') => `${blockLabel(week)} Pesas ${r}${status === 'cansada' ? ' suave' : ''}`;
export const strengthFitFile = (r: RoutineId, week: number, status: DayStatus = 'bien') => `${blockLabel(week)}-${DAY[r]}-pesas-${r}${status === 'cansada' ? '-suave' : ''}.fit`;

/** Paso de una serie: reps si es un número exacto por lado único; tiempo si va en segundos; si no, "pulsar vuelta". */
function setStep(rx: Rx, week: number): FitStep {
  const ex = EX_BY_ID[exFor(rx, week)];
  const reps = repsFor(rx, week);
  const unit = rx.unit === 'm' ? ' m' : rx.unit === 's' ? ' s' : '';
  const exName = ex?.name ?? rx.key;
  const top = topOf(reps);
  // El reloj ya muestra las reps o el tiempo del paso: el nombre lleva solo el ejercicio.
  if (rx.unit === 'reps' && !rx.perSide) return { name: exName, reps: top, note: ex?.cue };
  if (rx.unit === 's' && !rx.perSide) return { name: exName, sec: top, note: ex?.cue };
  // Abierto (por lado o en metros): se pasa con el botón de vuelta; el objetivo va en el nombre.
  return { name: `${exName} ${reps.replace(/–/g, '-')}${unit}${rx.perSide ? ' c/l' : ''}`, note: ex?.cue };
}
const rest = (sec: number, name = 'Descanso'): FitStep => ({ name, sec, int: 'rest' });

export function strengthFitSteps(r: RoutineId, week: number, status: DayStatus = 'bien'): FitStep[] {
  const out: FitStep[] = prepSteps(ROUTINES[r].warmup, week);
  const repeat = (steps: FitStep[], n: number) => {
    if (n <= 0) return;
    const from = out.length;
    out.push(...steps);
    if (n > 1) out.push({ repeatFrom: from, count: n });
  };
  const items = ROUTINES[r].items;
  for (let i = 0; i < items.length; i++) {
    const a = items[i], b = items[i + 1];
    const na = setsFor(a, week, status);
    if (a.pair?.endsWith('1') && b?.pair === a.pair[0] + '2') {
      const nb = setsFor(b, week, status);
      const both = Math.min(na, nb);
      repeat([setStep(a, week), rest(PAIR_TRANSITION, 'Cambio'), setStep(b, week), rest(restFor(b, week))], both);
      if (na > both) repeat([setStep(a, week), rest(restFor(a, week))], na - both);
      if (nb > both) repeat([setStep(b, week), rest(restFor(b, week))], nb - both);
      i++;
    } else {
      repeat([setStep(a, week), rest(restFor(a, week))], na);
    }
  }
  out.push({ name: 'Vuelta a la calma', int: 'cooldown' });
  return out;
}
