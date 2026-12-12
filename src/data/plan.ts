// Contenido del plan, pasado tal cual desde PLAN.md (fuente de verdad).
// No inventar: cualquier cambio de contenido se hace primero en PLAN.md.

export type Phase = 1 | 2 | 3;
export type T3<T> = [T, T, T];
export type WarmupId = 'inf' | 'sup' | 'full' | 'run' | 'row';
export type RoutineId = 'A' | 'B' | 'C';
/** Cómo sube la carga con doble progresión. */
export type LoadKind = 'barra' | 'maquinaPierna' | 'mancuerna' | 'superior' | 'corporal';

export const PLAN_START = '2026-12-14'; // lunes
export const PLAN_END = '2027-03-07'; // domingo
export const REEVALUATION = '2027-03-08';
export const WEEKS = 12;

export interface PhaseInfo { n: Phase; name: string; weeks: [number, number]; dates: string; focus: string }
export const PHASES: PhaseInfo[] = [
  { n: 1, name: 'Base de fuerza', weeks: [1, 4], dates: '14 dic – 10 ene', focus: 'Técnica con barra, 10–12 reps, cargas moderadas' },
  { n: 2, name: 'Hipertrofia', weeks: [5, 8], dates: '11 ene – 7 feb', focus: '4 series de 8–10 en básicos, más volumen de glúteo y espalda' },
  { n: 3, name: 'Fuerza', weeks: [9, 12], dates: '8 feb – 7 mar', focus: 'Básicos a 5–6 reps, potencia y test 5K' },
];

export interface WeekInfo { n: number; phase: Phase; rir: string; extraSetBasics: boolean; deload: boolean; note: string }
export const WEEK_INFO: WeekInfo[] = [
  { n: 1, phase: 1, rir: '3', extraSetBasics: false, deload: false, note: 'Adaptación al bloque' },
  { n: 2, phase: 1, rir: '2', extraSetBasics: false, deload: false, note: 'Navidad: si el gimnasio cierra el vie 25, Pesas C pasa al sábado y el trote de calidad al domingo' },
  { n: 3, phase: 1, rir: '2', extraSetBasics: true, deload: false, note: 'Año nuevo: mismo ajuste el vie 1 ene' },
  { n: 4, phase: 1, rir: '4', extraSetBasics: false, deload: true, note: 'Descarga (60 % de las series). Control 1 el dom 10 ene' },
  { n: 5, phase: 2, rir: '2', extraSetBasics: false, deload: false, note: '' },
  { n: 6, phase: 2, rir: '2', extraSetBasics: false, deload: false, note: '' },
  { n: 7, phase: 2, rir: '1', extraSetBasics: true, deload: false, note: '' },
  { n: 8, phase: 2, rir: '4', extraSetBasics: false, deload: true, note: 'Descarga. Control 2 el dom 7 feb' },
  { n: 9, phase: 3, rir: '2', extraSetBasics: false, deload: false, note: '' },
  { n: 10, phase: 3, rir: '1–2', extraSetBasics: false, deload: false, note: '' },
  { n: 11, phase: 3, rir: '1', extraSetBasics: true, deload: false, note: 'Semana más exigente' },
  { n: 12, phase: 3, rir: '3', extraSetBasics: false, deload: true, note: 'Descarga. Test 5K el sáb 6 mar; reevaluación lun 8 mar' },
];

export const PROGRESSION_RULES = [
  '"Básicos" = ejercicios marcados ★.',
  'Descarga: series × 0,6 redondeado hacia arriba (mínimo 1), mismas cargas.',
  'Doble progresión: cuando todas las series llegan al tope del rango con el RIR de la semana, la sesión siguiente sube carga: +2,5 kg en barra y máquinas de pierna, +1 a 2 kg en mancuernas y tren superior.',
  'Controles: peso en ayunas después del baño, cintura con huincha y fotos, siempre en las mismas condiciones.',
];

// ---------- Rutinas de pesas ----------
export interface Rx {
  key: string; // clave estable del ítem dentro de la rutina
  ex: T3<string>; // id del ejercicio por fase
  label?: T3<string>; // nombre tal como aparece en el plan, si cambia por fase
  basic: boolean;
  sets: T3<number>;
  reps: T3<string>;
  rest: T3<number>;
  perSide?: boolean;
  unit: 'reps' | 's' | 'm';
  load: LoadKind | T3<LoadKind>; // por fase si cambia el implemento
  note?: string;
}
export interface Routine { id: RoutineId; name: string; focus: string; minutes: string; warmup: WarmupId; items: Rx[] }

const same = <T,>(v: T): T3<T> => [v, v, v];

export const ROUTINES: Record<RoutineId, Routine> = {
  A: {
    id: 'A', name: 'Pesas A · Inferior', focus: 'Glúteo y pierna', minutes: '65–70 min', warmup: 'inf',
    items: [
      { key: 'sentadilla', ex: ['sentadilla-goblet', 'sentadilla-barra', 'sentadilla-barra'], basic: true, sets: [3, 4, 4], reps: ['10–12', '8–10', '5–6'], rest: [90, 150, 180], unit: 'reps', load: ['mancuerna', 'barra', 'barra'], note: 'Goblet en fase 1, con barra en fases 2 y 3' },
      { key: 'hip-thrust', ex: same('hip-thrust'), basic: true, sets: [3, 4, 4], reps: ['10–12', '8–10', '6–8'], rest: [90, 120, 150], unit: 'reps', load: 'barra' },
      { key: 'rumano', ex: same('peso-muerto-rumano'), basic: false, sets: [3, 3, 3], reps: ['10–12', '8–10', '6–8'], rest: [90, 90, 120], unit: 'reps', load: 'barra' },
      { key: 'bulgara', ex: same('sentadilla-bulgara'), basic: false, sets: [2, 3, 3], reps: ['8–10', '8–10', '6–8'], rest: [60, 90, 90], perSide: true, unit: 'reps', load: 'mancuerna' },
      { key: 'curl-femoral', ex: same('curl-femoral'), basic: false, sets: [3, 3, 3], reps: ['10–12', '10–12', '8–10'], rest: same(60), unit: 'reps', load: 'maquinaPierna' },
      { key: 'abduccion', ex: same('abduccion'), basic: false, sets: [2, 2, 3], reps: ['15–20', '15–20', '12–15'], rest: same(45), unit: 'reps', load: 'maquinaPierna' },
      { key: 'talones', ex: same('elevacion-talones'), basic: false, sets: [2, 3, 3], reps: ['12–15', '12–15', '10–12'], rest: same(45), unit: 'reps', load: 'maquinaPierna' },
      { key: 'lateral', ex: ['plancha-lateral', 'copenhague', 'copenhague'], basic: false, sets: [2, 2, 2], reps: ['20–30', '15–20', '20–25'], rest: same(45), perSide: true, unit: 's', load: 'corporal', note: 'Plancha lateral en fase 1, Copenhague en fases 2 y 3' },
    ],
  },
  B: {
    id: 'B', name: 'Pesas B · Superior + core', focus: 'Espalda, empuje y core', minutes: '60 min', warmup: 'sup',
    items: [
      { key: 'jalon', ex: same('jalon-pecho'), basic: true, sets: [3, 4, 4], reps: ['10–12', '8–10', '6–8'], rest: [90, 120, 150], unit: 'reps', load: 'superior', note: 'O dominada asistida' },
      { key: 'press', ex: ['press-mancuernas', 'press-banca', 'press-banca'], basic: true, sets: [3, 4, 4], reps: ['10–12', '8–10', '5–6'], rest: [90, 120, 150], unit: 'reps', load: ['superior', 'barra', 'barra'], note: 'Mancuernas en fase 1, press de banca en fases 2 y 3' },
      { key: 'remo-polea', ex: same('remo-polea'), basic: false, sets: [3, 3, 3], reps: ['10–12', '10–12', '8–10'], rest: same(90), unit: 'reps', load: 'superior' },
      { key: 'militar', ex: same('press-militar'), basic: false, sets: [2, 3, 3], reps: ['10–12', '8–10', '6–8'], rest: [90, 90, 120], unit: 'reps', load: 'superior' },
      { key: 'remo-1-brazo', ex: same('remo-1-brazo'), basic: false, sets: [2, 3, 3], reps: ['10–12', '10–12', '8–10'], rest: same(60), perSide: true, unit: 'reps', load: 'superior' },
      { key: 'lateral', ex: same('elevacion-lateral'), basic: false, sets: [2, 3, 3], reps: ['12–15', '12–15', '10–12'], rest: same(45), unit: 'reps', load: 'superior' },
      { key: 'face-pull', ex: same('face-pull'), basic: false, sets: [2, 2, 2], reps: same('15'), rest: same(45), unit: 'reps', load: 'superior' },
      { key: 'pallof', ex: same('pallof'), basic: false, sets: [2, 3, 3], reps: ['10', '10', '12'], rest: same(45), perSide: true, unit: 'reps', load: 'superior' },
      { key: 'lenador', ex: same('lenador'), basic: false, sets: [2, 2, 3], reps: same('10'), rest: same(45), perSide: true, unit: 'reps', load: 'superior' },
    ],
  },
  C: {
    id: 'C', name: 'Pesas C · Full body + potencia', focus: 'Potencia, bisagra y cuerpo completo', minutes: '60–65 min', warmup: 'full',
    items: [
      { key: 'cajon', ex: same('salto-cajon'), basic: false, sets: [3, 3, 4], reps: ['5', '5', '4'], rest: [60, 75, 90], unit: 'reps', load: 'corporal' },
      { key: 'peso-muerto', ex: same('peso-muerto'), basic: true, sets: [3, 4, 4], reps: ['6', '6–8', '4–5'], rest: [120, 150, 180], unit: 'reps', load: 'barra', note: 'Fase 1: 6 reps de técnica con RIR 4' },
      { key: 'prensa', ex: same('prensa'), basic: false, sets: [3, 3, 3], reps: ['12–15', '10–12', '8–10'], rest: [90, 90, 120], unit: 'reps', load: 'maquinaPierna' },
      { key: 'step-up', ex: same('step-up'), basic: false, sets: [2, 3, 3], reps: ['10', '8–10', '8'], rest: [60, 75, 75], perSide: true, unit: 'reps', load: 'mancuerna' },
      { key: 'flexiones', ex: same('flexiones'), basic: false, sets: [3, 3, 3], reps: ['6–10', '8–12', '8–12'], rest: same(60), unit: 'reps', load: 'corporal', note: 'Inclinadas: bajar la altura cada 2 semanas' },
      { key: 'remo-inclinado', ex: same('remo-inclinado'), basic: false, sets: [3, 3, 3], reps: ['10–12', '10', '8–10'], rest: [60, 75, 75], unit: 'reps', load: 'mancuerna' },
      { key: 'hiper', ex: same('hiperextensiones'), basic: false, sets: [2, 3, 3], reps: ['12', '12', '10–12'], rest: same(60), unit: 'reps', load: 'corporal' },
      { key: 'granjero', ex: same('granjero'), basic: false, sets: [2, 3, 3], reps: ['30', '30', '40'], rest: same(60), unit: 'm', load: 'mancuerna' },
      { key: 'dead-bug', ex: same('dead-bug'), basic: false, sets: [2, 2, 2], reps: ['8', '10', '10'], rest: same(30), perSide: true, unit: 'reps', load: 'corporal' },
    ],
  },
};

// ---------- Calentamientos y circuitos ----------
export interface Drill { ex?: string; text: string }
export const WARMUPS: Record<WarmupId, { name: string; items: Drill[] }> = {
  inf: { name: 'Calentamiento inferior', items: [
    { text: "5′ bici o caminata inclinada" },
    { ex: 'puente-gluteo', text: 'Puente de glúteo 2 × 12' },
    { ex: 'caminata-lateral', text: 'Caminata lateral con banda 2 × 10 c/l' },
    { ex: 'balanceo-pierna', text: 'Balanceo de pierna 10 c/l' },
    { ex: 'mejor-del-mundo', text: 'Estiramiento "el mejor del mundo" 5 c/l' },
    { ex: 'sentadilla-aire', text: 'Sentadilla al aire con pausa × 8' },
  ] },
  sup: { name: 'Calentamiento superior', items: [
    { ex: 'circulos-brazos', text: 'Círculos de brazos 10 + 10' },
    { ex: 'separacion-banda', text: 'Separación con banda × 15' },
    { ex: 'flexion-escapular', text: 'Flexiones escapulares × 10' },
    { ex: 'libro-abierto', text: 'Rotación torácica (libro abierto) 8 c/l' },
    { ex: 'face-pull', text: 'Face pull con banda × 15' },
  ] },
  full: { name: 'Calentamiento full body', items: [
    { ex: 'jumping-jacks', text: 'Jumping jacks 30 s' },
    { ex: 'inchworm', text: 'Inchworm × 5' },
    { ex: 'mejor-del-mundo', text: '"El mejor del mundo" 4 c/l' },
    { ex: 'skipping', text: 'Skipping 2 × 15 m' },
    { ex: 'pogo', text: 'Saltitos de tobillo (pogo) 2 × 10' },
    { ex: 'sentadilla-goblet', text: 'Sentadilla goblet liviana × 8' },
  ] },
  run: { name: 'Calentamiento de trote', items: [
    { text: "5′ caminata rápida" },
    { ex: 'balanceo-pierna', text: 'Balanceo de pierna 10 c/l' },
    { ex: 'skipping', text: 'Skipping 2 × 15 m' },
    { ex: 'talones-gluteo', text: 'Talones al glúteo 2 × 15 m' },
    { ex: 'zancada-caminando', text: 'Zancada caminando 8 c/l' },
    { text: '2 progresivos de 15 s' },
  ] },
  row: { name: 'Calentamiento de remo', items: [
    { ex: 'libro-abierto', text: 'Libro abierto 6 c/l' },
    { ex: 'gato-vaca', text: 'Gato-vaca × 8' },
    { ex: 'dead-bug', text: 'Dead bug 8 c/l' },
    { ex: 'palada-banda', text: 'Palada con banda 15 c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
  ] },
};

export const PREVENTIVE = {
  name: 'Circuito preventivo',
  info: 'Después de cada trote, 2 rondas, ~10′. Previene periostitis y dolor de rodilla.',
  items: [
    { ex: 'elevacion-talones', text: 'Elevación de talones × 15' },
    { ex: 'tibiales-pared', text: 'Tibiales en pared × 15' },
    { ex: 'puente-1-pierna', text: 'Puente a 1 pierna 10 c/l' },
    { ex: 'plancha-lateral', text: 'Plancha lateral 20 s c/l' },
    { ex: 'caminata-lateral', text: 'Caminata lateral con banda 10 c/l' },
  ] as Drill[],
};

export const MOBILITY = {
  name: "Movilidad 20′",
  info: 'Jueves sin remo, 2 rondas.',
  items: [
    { ex: 'mejor-del-mundo', text: '"El mejor del mundo" 5 c/l' },
    { ex: 'gato-vaca', text: 'Gato-vaca 8' },
    { ex: 'libro-abierto', text: 'Libro abierto 8 c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { ex: 'dead-bug', text: 'Dead bug 10 c/l' },
    { ex: 'plancha-lateral', text: 'Plancha lateral 25 s c/l' },
    { ex: 'puente-gluteo', text: 'Puente de glúteo 15' },
    { ex: 'escaladores', text: 'Escaladores 20' },
  ] as Drill[],
};

// ---------- Cardio ----------
export type Zone = 1 | 2 | 3 | 4 | 5;
export interface CStep { name: string; sec?: number; m?: number; zone?: Zone; int?: 'active' | 'rest' | 'warmup' | 'cooldown' | 'recovery' }
export interface CRepeat { repeat: number; steps: CStep[] }
export type CBlock = CStep | CRepeat;
export const isRepeat = (b: CBlock): b is CRepeat => (b as CRepeat).repeat != null;

const min = (m: number) => m * 60;
const run = (m: number, z: Zone = 2): CStep => ({ name: 'Trote', sec: min(m), zone: z });
const walk = (sec: number): CStep => ({ name: 'Caminata', sec, zone: 1, int: 'recovery' });
const easy = (sec: number): CStep => ({ name: 'Suave', sec, zone: 1, int: 'recovery' });

export const WARMUP_STEP: CStep = { name: 'Calentamiento', sec: min(8), zone: 1, int: 'warmup' };
export const COOLDOWN_STEP: CStep = { name: 'Vuelta a la calma', sec: min(5), zone: 1, int: 'cooldown' };

export interface CardioDef { title: string; summary: string; main: CBlock[]; noHr?: boolean }

/** Martes · fácil Z2 (minutos por semana). */
export const RUN_EASY_MIN = [20, 22, 25, 20, 28, 30, 32, 25, 35, 35, 38, 25];

export const RUN_QUALITY: CardioDef[] = [
  { title: 'Intervalos trote/caminata', summary: "6 × (2′ trote Z2 + 1′ caminata)", main: [{ repeat: 6, steps: [run(2), walk(60)] }] },
  { title: 'Intervalos trote/caminata', summary: "5 × (3′ + 1′)", main: [{ repeat: 5, steps: [run(3), walk(60)] }] },
  { title: 'Intervalos trote/caminata', summary: "4 × (4′ + 1′)", main: [{ repeat: 4, steps: [run(4), walk(60)] }] },
  { title: 'Descarga', summary: "Descarga: 3 × (5′ + 1′)", main: [{ repeat: 3, steps: [run(5), walk(60)] }] },
  { title: 'Intervalos largos', summary: "3 × (6′ + 90″ caminata)", main: [{ repeat: 3, steps: [run(6), walk(90)] }] },
  { title: 'Progresivo', summary: "Progresivo: 15′ Z2 + 10′ Z3", main: [{ name: 'Trote Z2', sec: min(15), zone: 2 }, { name: 'Trote Z3', sec: min(10), zone: 3 }] },
  { title: 'Intervalos Z3', summary: "5 × (3′ Z3 + 2′ suave Z1)", main: [{ repeat: 5, steps: [run(3, 3), easy(120)] }] },
  { title: 'Control', summary: "Control: 20′ continuos Z2", main: [{ name: 'Trote continuo', sec: min(20), zone: 2 }] },
  { title: 'Intervalos Z3', summary: "4 × (5′ Z3 + 2′ suave)", main: [{ repeat: 4, steps: [run(5, 3), easy(120)] }] },
  { title: 'Intervalos Z4', summary: "6 × (2′ Z4 + 2′ suave)", main: [{ repeat: 6, steps: [run(2, 4), easy(120)] }] },
  { title: 'Tempo', summary: "Tempo 2 × (10′ Z3 + 3′ suave)", main: [{ repeat: 2, steps: [run(10, 3), easy(180)] }] },
  { title: 'Test 5K', summary: 'Test 5K continuo (paso por distancia, sin objetivo de pulso)', main: [{ name: 'Test 5K', m: 5000 }], noHr: true },
];

/** Remo jueves · técnico Z2 por fase. */
export const ROW_TECH_MIN: T3<number> = [30, 35, 40];
export const ROW_INTERVALS: T3<CardioDef> = [
  { title: 'Remo intervalos', summary: "6 × (2′ Z3 + 1′ suave)", main: [{ repeat: 6, steps: [{ name: 'Remo Z3', sec: 120, zone: 3 }, easy(60)] }] },
  { title: 'Remo intervalos', summary: "6 × (3′ Z3 + 90″ suave)", main: [{ repeat: 6, steps: [{ name: 'Remo Z3', sec: 180, zone: 3 }, easy(90)] }] },
  { title: 'Remo intervalos', summary: "4 × (4′ Z4 + 2′ suave)", main: [{ repeat: 4, steps: [{ name: 'Remo Z4', sec: 240, zone: 4 }, easy(120)] }] },
];

// ---------- Zonas ----------
export const ZONES: Record<Zone, [number, number]> = { 1: [0.5, 0.6], 2: [0.6, 0.7], 3: [0.7, 0.8], 4: [0.8, 0.9], 5: [0.9, 1] };
export const DEFAULT_HR = { max: 195, rest: 65 };

// ---------- Semana tipo ----------
export type SessionKind = 'pesas' | 'trote-facil' | 'remo-tecnico' | 'trote-calidad' | 'descanso';
export const WEEK_TEMPLATE: { dow: string; label: string }[] = [
  { dow: 'Lun', label: 'Pesas A · Inferior (65–70 min)' },
  { dow: 'Mar', label: 'Trote fácil Z2 + circuito preventivo' },
  { dow: 'Mié', label: 'Pesas B · Superior + core (60 min)' },
  { dow: 'Jue', label: "Remo técnico Z2 (opcional) o movilidad 20′" },
  { dow: 'Vie', label: 'Pesas C · Full body + potencia (60–65 min)' },
  { dow: 'Sáb', label: 'Trote de calidad + remo de intervalos opcional' },
  { dow: 'Dom', label: "Descanso: caminata suave 30–45′" },
];

/** Viernes feriados en que Pesas C puede pasar al sábado (y el trote de calidad al domingo). */
export const HOLIDAY_FRIDAYS = ['2026-12-25', '2027-01-01'];

export const SPECIAL_DATES: Record<string, string> = {
  '2026-12-25': 'Feriado de Navidad',
  '2027-01-01': 'Feriado de Año nuevo',
  '2027-01-10': 'Control 1: peso en ayunas, cintura y fotos',
  '2027-02-07': 'Control 2: peso en ayunas, cintura y fotos',
  '2027-03-06': 'Test 5K',
  '2027-03-08': 'Reevaluación y decisión del bloque siguiente',
};

// ---------- Estado del día ----------
export const DAY_STATUS_RULES = {
  bien: 'Body Battery ≥ 50 y estado de VFC equilibrado → sesión normal.',
  regular: 'Body Battery 25–49 o una noche de mal sueño → misma sesión con RIR +1.',
  cansada: 'Body Battery < 25, VFC "baja" 2 días seguidos, enfermedad o dolor → 1 serie menos por ejercicio (mínimo 1), RIR +2; cardio al 70 % del tiempo y sin pasar de Z2.',
  alerta: 'Dolor articular agudo, mareo o dolor en el pecho: parar y consultar.',
};
