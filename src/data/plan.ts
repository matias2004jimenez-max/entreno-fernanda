// Contenido del plan, pasado tal cual desde PLAN.md (fuente de verdad, revisión dic 2026).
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
  { n: 1, name: 'Base de fuerza', weeks: [1, 4], dates: '14 dic – 10 ene', focus: 'Barra desde el inicio, básicos 8–10 reps, potencia y superseries' },
  { n: 2, name: 'Hipertrofia', weeks: [5, 8], dates: '11 ene – 7 feb', focus: 'Básicos 6–8, más volumen de glúteo y espalda, remates' },
  { n: 3, name: 'Fuerza', weeks: [9, 12], dates: '8 feb – 7 mar', focus: 'Básicos 4–6, potencia y test 5K' },
];

export interface WeekInfo { n: number; phase: Phase; rir: string; extraSetBasics: boolean; deload: boolean; note: string }
export const WEEK_INFO: WeekInfo[] = [
  // Bloques: 3 semanas iguales (mismos ejercicios, series y trotes; solo sube la carga con la doble progresión) + 1 de descarga.
  { n: 1, phase: 1, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 1, semana 1 de 3 (ya adaptada)' },
  { n: 2, phase: 1, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 1, semana 2 de 3 · Navidad: si el gimnasio cierra el vie 25, Pesas C pasa al sábado y el trote de calidad al domingo' },
  { n: 3, phase: 1, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 1, semana 3 de 3 · Año nuevo: mismo ajuste el vie 1 ene' },
  { n: 4, phase: 1, rir: '4', extraSetBasics: false, deload: true, note: 'Descarga (60 % de las series). Control 1 el dom 10 ene' },
  { n: 5, phase: 2, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 2, semana 1 de 3' },
  { n: 6, phase: 2, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 2, semana 2 de 3' },
  { n: 7, phase: 2, rir: '2', extraSetBasics: false, deload: false, note: 'Bloque 2, semana 3 de 3' },
  { n: 8, phase: 2, rir: '4', extraSetBasics: false, deload: true, note: 'Descarga. Control 2 el dom 7 feb' },
  { n: 9, phase: 3, rir: '1–2', extraSetBasics: false, deload: false, note: 'Bloque 3, semana 1 de 3' },
  { n: 10, phase: 3, rir: '1–2', extraSetBasics: false, deload: false, note: 'Bloque 3, semana 2 de 3' },
  { n: 11, phase: 3, rir: '1–2', extraSetBasics: false, deload: false, note: 'Bloque 3, semana 3 de 3' },
  { n: 12, phase: 3, rir: '3', extraSetBasics: false, deload: true, note: 'Descarga. Test 5K el sáb 6 mar; reevaluación lun 8 mar' },
];

export const PROGRESSION_RULES = [
  '"Básicos" = ejercicios marcados ★.',
  'Descarga: series × 0,6 redondeado hacia arriba (mínimo 1), mismas cargas. En descarga no se hace remate.',
  'Doble progresión: cuando todas las series llegan al tope del rango con el RIR de la semana, la sesión siguiente sube carga: +2,5 kg en barra y máquinas de pierna, +1 a 2 kg en mancuernas y tren superior.',
  'Superseries (A1/A2): una serie de A1, ~30 s, una serie de A2 y recién ahí el descanso indicado.',
  'Potencia (saltos, lanzamientos, swing): rápido y con técnica perfecta, nunca al fallo; se corta la serie si baja la velocidad.',
  'Controles: peso en ayunas después del baño, cintura con huincha y fotos, siempre en las mismas condiciones.',
];

// ---------- Ejercicios sueltos (calentamientos, circuitos) ----------
export interface Drill { ex?: string; text: string | T3<string>; phase?: string }
export const drillText = (d: Drill, phase: Phase) => (typeof d.text === 'string' ? d.text : d.text[phase - 1]);

/** Activación de core: todos los días de entrenamiento, antes del calentamiento. */
export const CORE_ACTIVATION = {
  name: 'Activación de core',
  info: "5–6′ antes del calentamiento. Pirámide 5-3-1: 5 repeticiones, pausa breve, 3, pausa, 1; cada repetición es una pausa de 10 s (15 s en fase 3).",
  items: [
    { ex: 'respiracion-9090', text: 'Respiración 90/90 con pies en la pared: 4 respiraciones largas' },
    { ex: 'curl-up-mcgill', text: ['Curl-up de McGill 5-3-1 (10 s)', 'Curl-up de McGill 5-3-1 (10 s)', 'Curl-up de McGill 5-3-1 (15 s)'] },
    { ex: 'plancha-lateral', text: ['Plancha lateral 5-3-1 c/l (10 s)', 'Plancha lateral 5-3-1 c/l (10 s)', 'Plancha lateral 5-3-1 c/l (15 s)'] },
    { ex: 'bird-dog', text: ['Bird dog 5-3-1 c/l (10 s)', 'Bird dog 5-3-1 c/l (10 s)', 'Bird dog 5-3-1 c/l (15 s)'] },
    { ex: 'dead-bug', text: 'Dead bug 6 c/l, lento y exhalando' },
    { ex: 'oso', text: ['Oso sostenido 2 × 15 s', 'Oso con toques de hombro 2 × 8 c/l', 'Gateo del oso 2 × 5 m adelante y atrás'] },
  ] as Drill[],
};

// ---------- Rutinas de pesas ----------
export interface Rx {
  key: string; // clave estable del ítem dentro de la rutina
  ex: T3<string>; // id del ejercicio por fase
  basic: boolean;
  sets: T3<number>;
  reps: T3<string>;
  rest: T3<number>; // en superseries: descanso después de la segunda
  perSide?: boolean;
  unit: 'reps' | 's' | 'm';
  load: LoadKind | T3<LoadKind>; // por fase si cambia el implemento
  pair?: string; // "A1", "A2"… para superseries
  power?: boolean; // ejercicio de potencia (se omite con estado "Cansada")
  note?: string;
}
export interface Finisher { name: string; info: string; items: Drill[] }
export interface Routine { id: RoutineId; name: string; focus: string; minutes: string; warmup: WarmupId; items: Rx[]; finisher?: Finisher }

const same = <T,>(v: T): T3<T> => [v, v, v];
/** Descanso corto entre la primera y la segunda de una superserie. */
export const PAIR_TRANSITION = 30;

export const ROUTINES: Record<RoutineId, Routine> = {
  A: {
    id: 'A', name: 'Pesas A · Pecho y hombro + pierna', focus: 'Cuádriceps, glúteo, pecho y hombro', minutes: '60–65 min', warmup: 'inf',
    items: [
      { key: 'balon', ex: same('lanzamiento-balon'), basic: false, sets: [3, 3, 4], reps: ['5', '5', '4'], rest: same(45), unit: 'reps', load: 'corporal', power: true },
      { key: 'sentadilla', ex: same('sentadilla-barra'), basic: true, sets: [3, 4, 4], reps: ['8–10', '6–8', '4–6'], rest: [120, 150, 180], unit: 'reps', load: 'barra', note: 'Con barra desde la fase 1 (ya adaptada)' },
      { key: 'press', ex: same('press-banca'), basic: true, sets: [3, 4, 4], reps: ['8–10', '6–8', '4–6'], rest: [120, 120, 150], unit: 'reps', load: 'barra', pair: 'A1' },
      { key: 'talones', ex: same('talones-1-pierna'), basic: false, sets: [3, 3, 3], reps: ['10–12', '10–12', '8–10'], rest: [120, 120, 150], perSide: true, unit: 'reps', load: 'mancuerna', pair: 'A2' },
      { key: 'bulgara', ex: same('sentadilla-bulgara'), basic: false, sets: [2, 3, 3], reps: ['8–10', '8–10', '6–8'], rest: same(90), perSide: true, unit: 'reps', load: 'mancuerna', pair: 'B1' },
      { key: 'militar', ex: same('press-militar'), basic: false, sets: [3, 3, 3], reps: ['8–10', '8–10', '6–8'], rest: same(90), unit: 'reps', load: 'superior', pair: 'B2' },
      { key: 'lateral', ex: same('elevacion-lateral'), basic: false, sets: [2, 3, 3], reps: ['12–15', '12–15', '10–12'], rest: same(60), unit: 'reps', load: 'superior', pair: 'C1' },
      { key: 'copenhague', ex: same('copenhague'), basic: false, sets: [2, 2, 3], reps: ['15–20', '20–25', '20–25'], rest: same(60), perSide: true, unit: 's', load: 'corporal', pair: 'C2' },
    ],
    finisher: {
      name: 'Remate A (opcional)', info: "5′ AMRAP: todas las rondas que salgan con buena técnica. No en descarga ni con estado Regular o Cansada.",
      items: [
        { ex: 'flexiones', text: '6 flexiones inclinadas' },
        { ex: 'escaladores', text: '10 escaladores c/l' },
        { ex: 'plancha', text: '20 s plancha' },
      ],
    },
  },
  B: {
    id: 'B', name: 'Pesas B · Espalda + pierna', focus: 'Glúteo, isquiotibiales, espalda y core', minutes: '60–65 min', warmup: 'sup',
    items: [
      { key: 'salto-largo', ex: same('salto-largo'), basic: false, sets: [3, 3, 4], reps: same('3'), rest: same(60), unit: 'reps', load: 'corporal', power: true },
      { key: 'hip-thrust', ex: same('hip-thrust'), basic: true, sets: [3, 4, 4], reps: ['8–10', '8–10', '6–8'], rest: [90, 120, 150], unit: 'reps', load: 'barra' },
      { key: 'jalon', ex: same('jalon-pecho'), basic: true, sets: [3, 4, 4], reps: ['8–10', '6–8', '5–6'], rest: [120, 120, 150], unit: 'reps', load: 'superior', pair: 'A1', note: 'O dominada asistida' },
      { key: 'rumano', ex: same('peso-muerto-rumano'), basic: false, sets: [3, 3, 3], reps: ['8–10', '8–10', '6–8'], rest: [120, 120, 150], unit: 'reps', load: 'barra', pair: 'A2' },
      { key: 'remo-1-brazo', ex: same('remo-1-brazo'), basic: false, sets: [3, 4, 3], reps: ['10–12', '8–10', '8–10'], rest: same(90), perSide: true, unit: 'reps', load: 'superior', pair: 'B1' },
      { key: 'curl-femoral', ex: same('curl-femoral'), basic: false, sets: [3, 3, 3], reps: ['10–12', '8–10', '8–10'], rest: same(90), unit: 'reps', load: 'maquinaPierna', pair: 'B2' },
      { key: 'face-pull', ex: same('face-pull'), basic: false, sets: [2, 3, 3], reps: ['15', '15', '12–15'], rest: same(60), unit: 'reps', load: 'superior', pair: 'C1' },
      { key: 'abduccion', ex: same('abduccion'), basic: false, sets: [2, 3, 3], reps: ['15–20', '12–15', '12–15'], rest: same(60), unit: 'reps', load: 'maquinaPierna', pair: 'C2' },
      { key: 'pallof', ex: same('pallof'), basic: false, sets: [2, 3, 3], reps: ['10', '10', '12'], rest: same(45), perSide: true, unit: 'reps', load: 'superior', pair: 'D1' },
      { key: 'lenador', ex: same('lenador'), basic: false, sets: [2, 3, 3], reps: same('10'), rest: same(45), perSide: true, unit: 'reps', load: 'superior', pair: 'D2' },
    ],
  },
  C: {
    id: 'C', name: 'Pesas C · Full body + potencia', focus: 'Potencia, peso muerto y cuerpo completo', minutes: '50–55 min', warmup: 'full',
    items: [
      { key: 'cajon', ex: same('salto-cajon'), basic: false, sets: [3, 3, 4], reps: ['5', '5', '4'], rest: [60, 75, 90], unit: 'reps', load: 'corporal', power: true },
      { key: 'peso-muerto', ex: same('peso-muerto'), basic: true, sets: [3, 4, 4], reps: ['6–8', '5–6', '3–5'], rest: [120, 150, 180], unit: 'reps', load: 'barra' },
      { key: 'swing', ex: same('swing-kettlebell'), basic: false, sets: same(3), reps: ['12', '15', '12'], rest: same(60), unit: 'reps', load: 'mancuerna', power: true, note: 'Fase 3: kettlebell más pesada' },
      { key: 'prensa', ex: same('prensa'), basic: false, sets: [2, 3, 3], reps: ['10–12', '8–10', '6–8'], rest: same(90), unit: 'reps', load: 'maquinaPierna', pair: 'A1' },
      { key: 'flexiones', ex: same('flexiones'), basic: false, sets: same(3), reps: same('8–12'), rest: same(90), unit: 'reps', load: 'corporal', pair: 'A2', note: 'Inclinadas: bajar la altura cada 2 semanas' },
      { key: 'remo-inclinado', ex: same('remo-inclinado'), basic: false, sets: same(3), reps: ['10–12', '10', '8–10'], rest: same(75), unit: 'reps', load: 'mancuerna', pair: 'B1' },
      { key: 'granjero', ex: same('granjero'), basic: false, sets: [2, 3, 3], reps: ['30', '30', '40'], rest: same(75), unit: 'm', load: 'mancuerna', pair: 'B2' },
    ],
    finisher: {
      name: 'Remate C (opcional)', info: "EMOM 6′ (cada minuto empieza uno nuevo). No en descarga ni con estado Regular o Cansada.",
      items: [
        { ex: 'swing-kettlebell', text: 'Minutos impares: 10 swings' },
        { ex: 'skipping', text: 'Minutos pares: 20 s de skipping + 6 sentadillas con salto' },
      ],
    },
  },
};

// ---------- Calentamientos (formato RAMP) y circuitos ----------
const E = 'Elevar', AM = 'Activar y movilizar', P = 'Potenciar';
export const WARMUPS: Record<WarmupId, { name: string; items: Drill[] }> = {
  inf: { name: 'Calentamiento pierna + empuje', items: [
    { phase: E, text: "4′ bici o remo suave" },
    { phase: AM, ex: 'caminata-lateral', text: 'Caminata lateral con banda 10 c/l' },
    { phase: AM, ex: 'mejor-del-mundo', text: '"El mejor del mundo" 4 c/l' },
    { phase: AM, ex: 'sentadilla-cosaca', text: 'Sentadilla cosaca 5 c/l' },
    { phase: AM, ex: 'flexion-escapular', text: 'Flexiones escapulares × 10' },
    { phase: AM, ex: 'separacion-banda', text: 'Separación con banda × 15' },
    { phase: P, ex: 'sentadilla-salto', text: '2 × 3 sentadillas con salto' },
    { phase: P, ex: 'sentadilla-barra', text: 'Aproximación de sentadilla: barra sola × 8, 50 % × 5, 70 % × 3' },
    { phase: P, ex: 'press-banca', text: 'Aproximación de press (antes de A1): barra × 10, 60 % × 5' },
  ] },
  sup: { name: 'Calentamiento pierna + tirón', items: [
    { phase: E, text: "4′ remo suave" },
    { phase: AM, ex: 'libro-abierto', text: 'Libro abierto 6 c/l' },
    { phase: AM, ex: 'bisagra-palo', text: 'Bisagra con palo × 10' },
    { phase: AM, ex: 'puente-gluteo', text: 'Puente de glúteo 10 con pausa' },
    { phase: AM, ex: 'face-pull', text: 'Face pull con banda × 12' },
    { phase: P, ex: 'pogo', text: 'Saltitos de tobillo (pogo) 2 × 10' },
    { phase: P, ex: 'hip-thrust', text: 'Aproximación de hip thrust: barra × 10, 50 % × 6, 75 % × 3' },
  ] },
  full: { name: 'Calentamiento full body', items: [
    { phase: E, ex: 'jumping-jacks', text: 'Jumping jacks 30 s' },
    { phase: E, ex: 'skipping', text: 'Skipping 2 × 15 m' },
    { phase: AM, ex: 'inchworm', text: 'Inchworm × 5' },
    { phase: AM, ex: 'mejor-del-mundo', text: '"El mejor del mundo" 4 c/l' },
    { phase: AM, ex: 'bisagra-palo', text: 'Bisagra con palo × 10' },
    { phase: P, ex: 'pogo', text: 'Saltitos de tobillo (pogo) 2 × 10' },
    { phase: P, ex: 'swing-kettlebell', text: 'Swing liviano × 10' },
    { phase: P, ex: 'peso-muerto', text: 'Aproximación de peso muerto: 40 % × 5, 60 % × 3, 75 % × 2' },
  ] },
  run: { name: 'Calentamiento de trote', items: [
    { phase: E, text: "5′ caminata rápida o trote muy suave" },
    { phase: AM, ex: 'balanceo-pierna', text: 'Balanceo de pierna 10 c/l' },
    { phase: AM, ex: 'zancada-caminando', text: 'Zancada caminando con rotación 6 c/l' },
    { phase: P, ex: 'skipping', text: 'Skipping 2 × 15 m' },
    { phase: P, ex: 'talones-gluteo', text: 'Talones al glúteo 2 × 15 m' },
    { phase: P, ex: 'pogo', text: 'Pogo 2 × 10' },
    { phase: P, text: '2 progresivos de 15 s' },
  ] },
  row: { name: 'Calentamiento de remo', items: [
    { phase: E, text: "3′ remo muy suave" },
    { phase: AM, ex: 'libro-abierto', text: 'Libro abierto 6 c/l' },
    { phase: AM, ex: 'gato-vaca', text: 'Gato-vaca × 8' },
    { phase: AM, ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { phase: AM, ex: 'palada-banda', text: 'Palada con banda 12 c/l' },
    { phase: P, text: '3 × 5 paladas fuertes en el remoergómetro' },
  ] },
};

/** Elongación al final de cada sesión, con los músculos que se trabajaron ese día (reemplaza al circuito preventivo). */
export type StretchId = RoutineId | 'run' | 'row';
export interface Stretch { name: string; info: string; items: Drill[] }
const S_INFO = '1 vuelta, 30 s por lado sin rebotar, respirando lento. Tensión suave, nunca dolor. ~6–8′.';
export const STRETCHES: Record<StretchId, Stretch> = {
  A: { name: 'Elongación · pecho, hombro y pierna', info: S_INFO, items: [
    { ex: 'est-cuadriceps', text: 'Cuádriceps 30 s c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { ex: 'est-gluteo', text: 'Glúteo (figura 4) 30 s c/l' },
    { ex: 'est-aductores', text: 'Aductores (mariposa) 30 s' },
    { ex: 'est-gemelo', text: 'Gemelo en pared 30 s c/l' },
    { ex: 'est-pecho', text: 'Pecho en marco de puerta 30 s c/l' },
    { ex: 'est-hombro', text: 'Hombro cruzado 30 s c/l' },
    { ex: 'est-triceps', text: 'Tríceps 30 s c/l' },
  ] },
  B: { name: 'Elongación · espalda, glúteo e isquios', info: S_INFO, items: [
    { ex: 'est-isquios', text: 'Isquiotibiales con banda 30 s c/l' },
    { ex: 'est-gluteo', text: 'Glúteo (figura 4) 30 s c/l' },
    { ex: 'est-gluteo-medio', text: 'Glúteo medio 30 s c/l' },
    { ex: 'est-dorsal', text: 'Dorsal (postura del niño hacia cada lado) 30 s c/l' },
    { ex: 'est-hombro', text: 'Hombro cruzado 30 s c/l' },
    { ex: 'est-biceps', text: 'Bíceps 30 s' },
    { ex: 'est-espalda-baja', text: 'Rodillas al pecho 30 s' },
  ] },
  C: { name: 'Elongación · cuerpo completo', info: S_INFO, items: [
    { ex: 'est-isquios', text: 'Isquiotibiales con banda 30 s c/l' },
    { ex: 'est-cuadriceps', text: 'Cuádriceps 30 s c/l' },
    { ex: 'est-gluteo', text: 'Glúteo (figura 4) 30 s c/l' },
    { ex: 'est-espalda-baja', text: 'Rodillas al pecho 30 s' },
    { ex: 'est-dorsal', text: 'Dorsal (postura del niño) 30 s' },
    { ex: 'est-pecho', text: 'Pecho en marco de puerta 30 s c/l' },
    { ex: 'est-antebrazo', text: 'Antebrazos 30 s' },
  ] },
  run: { name: 'Elongación · piernas de trote', info: S_INFO, items: [
    { ex: 'est-gemelo', text: 'Gemelo en pared 30 s c/l' },
    { ex: 'est-soleo', text: 'Sóleo y Aquiles 30 s c/l' },
    { ex: 'est-cuadriceps', text: 'Cuádriceps 30 s c/l' },
    { ex: 'est-isquios', text: 'Isquiotibiales con banda 30 s c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { ex: 'est-gluteo', text: 'Glúteo (figura 4) 30 s c/l' },
    { ex: 'est-gluteo-medio', text: 'Glúteo medio 30 s c/l' },
  ] },
  row: { name: 'Elongación · remo', info: S_INFO, items: [
    { ex: 'est-dorsal', text: 'Dorsal (postura del niño) 30 s c/l' },
    { ex: 'est-isquios', text: 'Isquiotibiales con banda 30 s c/l' },
    { ex: 'est-gluteo', text: 'Glúteo (figura 4) 30 s c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { ex: 'est-antebrazo', text: 'Antebrazos 30 s' },
    { ex: 'est-espalda-baja', text: 'Rodillas al pecho 30 s' },
  ] },
};

export const MOBILITY = {
  name: "Movilidad 20′",
  info: 'Jueves sin remo, 2 rondas.',
  items: [
    { ex: 'mejor-del-mundo', text: '"El mejor del mundo" 5 c/l' },
    { ex: 'gato-vaca', text: 'Gato-vaca 8' },
    { ex: 'libro-abierto', text: 'Libro abierto 8 c/l' },
    { ex: 'flexor-cadera', text: 'Flexor de cadera 30 s c/l' },
    { ex: 'sentadilla-cosaca', text: 'Sentadilla cosaca 5 c/l' },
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
export const RUN_EASY_MIN = [30, 30, 30, 30, 35, 35, 35, 30, 40, 40, 40, 30];
/** Rectas al final del trote fácil: 4 × (20 s progresivos sin objetivo de pulso + 40 s caminando), salvo en descarga. */
export const STRIDES: CRepeat = { repeat: 4, steps: [{ name: 'Recta progresiva', sec: 20 }, walk(40)] };

/** Sábado · calidad: el mismo las 3 semanas del bloque; distinto en la descarga. */
const Q1: CardioDef = { title: 'Intervalos trote/caminata', summary: "6 × (4′ trote Z2 + 1′ caminata)", main: [{ repeat: 6, steps: [run(4), walk(60)] }] };
const Q2: CardioDef = { title: 'Progresivo', summary: "Progresivo: 20′ Z2 + 10′ Z3", main: [{ name: 'Trote Z2', sec: min(20), zone: 2 }, { name: 'Trote Z3', sec: min(10), zone: 3 }] };
const Q3: CardioDef = { title: 'Intervalos Z3', summary: "10′ Z2 + 4 × (5′ Z3 + 2′ suave)", main: [run(10), { repeat: 4, steps: [run(5, 3), easy(120)] }] };
export const RUN_QUALITY: CardioDef[] = [Q1, Q1, Q1, { title: 'Descarga', summary: "Descarga: 3 × (8′ Z2 + 2′ caminata)", main: [{ repeat: 3, steps: [run(8), walk(120)] }] }, Q2, Q2, Q2, { title: 'Control', summary: "Control: 30′ continuos Z2", main: [{ name: 'Trote continuo', sec: min(30), zone: 2 }] }, Q3, Q3, Q3, { title: 'Test 5K', summary: 'Test 5K continuo (paso por distancia, sin objetivo de pulso)', main: [{ name: 'Test 5K', m: 5000 }], noHr: true }];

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
/** Cómo se siente cada zona (para ubicarse sin mirar el reloj). */
export const ZONE_FEEL: Record<Zone, string> = {
  1: 'Muy suave: caminata rápida o trote muy lento, respiración tranquila.',
  2: 'Cómoda: puedes conversar en frases completas. Es la base del plan.',
  3: 'Moderada: hablas en frases cortas; esfuerzo sostenido.',
  4: 'Fuerte: solo palabras sueltas; para intervalos cortos.',
  5: 'Máxima: no puedes hablar. No se usa en este plan.',
};

// ---------- Semana tipo ----------
export type SessionKind = 'pesas' | 'trote-facil' | 'remo-tecnico' | 'trote-calidad' | 'descanso';
export const WEEK_TEMPLATE: { dow: string; label: string }[] = [
  { dow: 'Lun', label: 'Pesas A · Pecho y hombro + pierna (60–65 min)' },
  { dow: 'Mar', label: 'Trote fácil Z2 + rectas + elongación' },
  { dow: 'Mié', label: 'Pesas B · Espalda + pierna (60–65 min)' },
  { dow: 'Jue', label: "Remo técnico Z2 (opcional) o movilidad 20′" },
  { dow: 'Vie', label: 'Pesas C · Full body + potencia (50–55 min)' },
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
  regular: 'Body Battery 25–49 o una noche de mal sueño → misma sesión con RIR +1, sin remate.',
  cansada: 'Body Battery < 25, VFC "baja" 2 días seguidos, enfermedad o dolor → 1 serie menos por ejercicio (mínimo 1), RIR +2, sin potencia ni remate (la activación de core sí); cardio al 70 % del tiempo y sin pasar de Z2.',
  alerta: 'Dolor articular agudo, mareo o dolor en el pecho: parar y consultar.',
};
