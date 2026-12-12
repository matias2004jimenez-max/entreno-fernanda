// Fusión entre dos teléfonos. Uso: node tests/merge.test.mts
import assert from 'node:assert/strict';
import { merge, sameContent, stable } from '../src/lib/merge.ts';
import { blank, type Data, type CardioLog, type StrengthLog } from '../src/lib/store.ts';

const cardio = (minutes: number, updated: number): CardioLog => ({ type: 'cardio', id: 'trote-facil', week: 1, minutes, km: 3, hrAvg: 150, rpe: 5, extra: [], done: true, updated });
const pesas = (kg: number, updated: number): StrengthLog => ({ type: 'pesas', routine: 'A', week: 1, warmup: [], items: { sentadilla: { ex: 'sentadilla-goblet', top: 12, sets: [{ kg, reps: 12, done: true }] } }, done: true, updated });
const doc = (p: Partial<Data>): Data => ({ ...blank(), updated: 1, ...p });

// Teléfono A anotó el lunes; teléfono B anotó el martes: quedan los dos.
const a = doc({ logs: { '2026-12-14|pesas-A': pesas(12, 100) } });
const b = doc({ logs: { '2026-12-15|trote-facil': cardio(30, 200) } });
const m = merge(a, b);
assert.deepEqual(Object.keys(m.logs).sort(), ['2026-12-14|pesas-A', '2026-12-15|trote-facil']);
assert.ok(sameContent(merge(a, b), merge(b, a)), 'la fusión no depende del orden');

// Misma sesión editada en los dos: gana la más reciente.
const a2 = doc({ logs: { '2026-12-14|pesas-A': pesas(12, 100) } });
const b2 = doc({ logs: { '2026-12-14|pesas-A': pesas(14, 300) } });
assert.equal((merge(a2, b2).logs['2026-12-14|pesas-A'] as StrengthLog).items.sentadilla.sets[0].kg, 14);
assert.equal((merge(b2, a2).logs['2026-12-14|pesas-A'] as StrengthLog).items.sentadilla.sets[0].kg, 14);

// Estado del día: gana el más reciente.
const chk = (bb: number, updated: number) => ({ bb, hrv: null, badSleep: false, hrvLow2: false, sick: false, override: null, updated });
assert.equal(merge(doc({ checks: { '2026-12-14': chk(80, 5) } }), doc({ checks: { '2026-12-14': chk(20, 9) } })).checks['2026-12-14'].bb, 20);

// Ajustes: un teléfono nuevo (sin ajustes) toma los de la nube.
const nuevo = doc({});
const nube = doc({ hr: { max: 188, rest: 58, age: 30 }, closedFridays: ['2026-12-25'], settingsUpdated: 50 });
const r = merge(nuevo, nube);
assert.equal(r.hr.max, 188);
assert.deepEqual(r.closedFridays, ['2026-12-25']);

// Comparación estable aunque la base de datos reordene las claves.
assert.equal(stable({ b: 1, a: { d: 2, c: [3, { y: 1, x: 2 }] } }), stable({ a: { c: [3, { x: 2, y: 1 }], d: 2 }, b: 1 }));
assert.ok(sameContent(m, JSON.parse(JSON.stringify(m))));
// Fusionar con lo ya fusionado no cambia nada (no hay subidas infinitas).
assert.ok(sameContent(merge(m, m), m));
assert.ok(sameContent(merge(merge(a, b), b), merge(a, b)));
console.log('✓ fusión entre teléfonos OK');
