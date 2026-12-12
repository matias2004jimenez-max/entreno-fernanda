// Reglas del plan: calendario, feriados, descarga, estado del día. Uso: node tests/rules.test.mts
import assert from 'node:assert/strict';
import { sessionsFor, planPos } from '../src/lib/schedule.ts';
import { setsFor, rirFor, autoStatus } from '../src/lib/training.ts';
import { cardioPlan, totalSec, zoneBpm } from '../src/lib/cardio.ts';
import { ROUTINES } from '../src/data/plan.ts';

const ids = (d: string, closed: string[] = []) => sessionsFor(d, { closedFridays: closed }).map((s) => s.id).join(',');
assert.equal(planPos('2026-12-13'), null);
assert.equal(planPos('2026-12-14')!.week, 1);
assert.equal(planPos('2027-03-07')!.week, 12);
assert.equal(planPos('2027-03-08'), null);
assert.equal(ids('2026-12-14'), 'pesas-A');
assert.equal(ids('2026-12-17'), 'remo-tecnico,movilidad');
assert.equal(ids('2026-12-26'), 'trote-calidad,remo-intervalos');
// Navidad con gimnasio cerrado
assert.equal(ids('2026-12-25', ['2026-12-25']), 'descanso');
assert.equal(ids('2026-12-26', ['2026-12-25']), 'pesas-C');
assert.equal(ids('2026-12-27', ['2026-12-25']), 'trote-calidad');
assert.equal(ids('2027-01-02', ['2027-01-01']), 'pesas-C');

const sq = ROUTINES.A.items.find((x) => x.key === 'sentadilla')!; // ★ sentadilla 3/4/4
assert.equal(setsFor(ROUTINES.A.items[0], 1, 'cansada'), 0); // sin potencia con "Cansada"
assert.equal(setsFor(ROUTINES.A.items[0], 1, 'bien'), 3);
assert.equal(setsFor(sq, 1, 'bien'), 3);
assert.equal(setsFor(sq, 3, 'bien'), 4); // +1 serie en básicos
assert.equal(setsFor(sq, 4, 'bien'), 2); // descarga ceil(3*0.6)
assert.equal(setsFor(sq, 5, 'bien'), 4);
assert.equal(setsFor(sq, 7, 'bien'), 5);
assert.equal(setsFor(sq, 8, 'bien'), 3); // ceil(4*0.6)
assert.equal(setsFor(sq, 5, 'cansada'), 3);
assert.equal(setsFor(ROUTINES.A.items.find((x) => x.key === 'abduccion')!, 4, 'cansada'), 1); // mínimo 1
assert.equal(rirFor(10, 'regular'), '2–3');
assert.equal(rirFor(1, 'cansada'), '4'); // sem 1 ahora RIR 2

const c = { bb: null, hrv: null, badSleep: false, hrvLow2: false, sick: false, override: null } as const;
assert.equal(autoStatus({ ...c, bb: 70, hrv: 'equilibrada' }), 'bien');
assert.equal(autoStatus({ ...c, bb: 40, hrv: 'equilibrada' }), 'regular');
assert.equal(autoStatus({ ...c, bb: 70, hrv: 'equilibrada', badSleep: true }), 'regular');
assert.equal(autoStatus({ ...c, bb: 20 }), 'cansada');
assert.equal(autoStatus({ ...c, bb: 80, sick: true }), 'cansada');

const hr = { max: 195, rest: 65 };
assert.deepEqual(zoneBpm(2, hr), [143, 156]);
assert.equal(totalSec(cardioPlan('trote-facil', 1).blocks), (8 + 22 + 4 + 5) * 60); // 22′ + 4 rectas de 1′
assert.equal(totalSec(cardioPlan('trote-facil', 4).blocks), (8 + 22 + 5) * 60); // descarga: sin rectas
assert.equal(totalSec(cardioPlan('trote-facil', 1, 'cansada').blocks) < 30 * 60, true); // sin rectas y al 70 %
assert.equal(totalSec(cardioPlan('trote-calidad', 1).blocks), (8 + 5 * 4 + 5) * 60); // 5 × (3′ + 1′)
const tired = cardioPlan('trote-calidad', 10, 'cansada'); // 6 × (2′ Z4 + 2′)
assert.ok(totalSec(tired.blocks) < totalSec(cardioPlan('trote-calidad', 10).blocks));
console.log('✓ reglas del plan OK');
