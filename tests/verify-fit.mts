// Genera todos los entrenos de cardio del plan (12 semanas, normal y "cansada")
// con el mismo código que usa la app, y los decodifica con el SDK oficial de Garmin.
// Uso: node tests/verify-fit.mts
import { createRequire } from 'node:module';
import { Decoder, Stream } from '@garmin/fitsdk';
import { strengthFitSteps, strengthFitName, strengthFitFile, STRENGTH_IDS, STRENGTH_SPORT, STRENGTH_SUB } from '../src/lib/strengthfit.ts';
import { cardioPlan, fitSteps, fitSport, fitWorkoutName, fitFileName, CARDIO_IDS, zoneBpm } from '../src/lib/cardio.ts';

const require = createRequire(import.meta.url);
const FIT = require('../src/fit.js');
const hr = { max: 195, rest: 65 };

let files = 0, fails = 0;
const fail = (msg: string) => { fails++; console.error('✗', msg); };

for (const status of ['bien', 'cansada'] as const) {
  for (let week = 1; week <= 12; week++) {
    for (const id of CARDIO_IDS) {
      const plan = cardioPlan(id, week, status);
      const steps = fitSteps(plan, hr);
      const bytes: Uint8Array = FIT.build(fitWorkoutName(plan), fitSport(plan), steps);
      const dec = new Decoder(Stream.fromByteArray(Array.from(bytes)));
      const name = fitFileName(plan);
      if (!dec.isFIT() || !dec.checkIntegrity()) { fail(`${name}: integridad`); continue; }
      const { messages, errors } = dec.read();
      files++;
      if (errors.length) { fail(`${name}: ${errors.map(String).join('; ')}`); continue; }
      const w = messages.workoutMesgs?.[0];
      const st = messages.workoutStepMesgs ?? [];
      if (!w || w.numValidSteps !== steps.length || st.length !== steps.length) fail(`${name}: número de pasos ${st.length} ≠ ${steps.length}`);
      if (w && w.sport !== (plan.sport === 'run' ? 'running' : 'generic')) fail(`${name}: deporte ${w.sport}`);
      steps.forEach((s, i) => {
        const m = st[i];
        if (!m) return;
        if (s.repeatFrom != null) {
          if (m.durationType !== 'repeatUntilStepsCmplt' || m.durationStep !== s.repeatFrom || m.repeatSteps !== s.count) fail(`${name} paso ${i}: repetición mal codificada`);
        } else if (s.hr) {
          if (m.customTargetHeartRateLow !== s.hr[0] + 100 || m.customTargetHeartRateHigh !== s.hr[1] + 100) fail(`${name} paso ${i}: FC ${m.customTargetHeartRateLow}-${m.customTargetHeartRateHigh}`);
        }
        if (s.sec && m.durationTime !== s.sec) fail(`${name} paso ${i}: duración ${m.durationTime} ≠ ${s.sec}`);
        if (s.m && m.durationDistance !== s.m) fail(`${name} paso ${i}: distancia ${m.durationDistance} ≠ ${s.m}`);
      });
      if (status === 'cansada') {
        const z2 = zoneBpm(2, hr)[1];
        steps.forEach((s, i) => { if (s.hr && s.hr[1] > z2) fail(`${name} paso ${i}: "cansada" pasa de Z2`); });
      }
    }
  }
}
// Pesas: deporte fuerza, series por repeticiones y descansos
let sfiles = 0;
for (const status of ['bien', 'regular', 'cansada'] as const) {
  for (let week = 1; week <= 12; week++) {
    for (const r of STRENGTH_IDS) {
      const steps = strengthFitSteps(r, week, status);
      const name = strengthFitFile(r, week, status);
      const bytes: Uint8Array = FIT.build(strengthFitName(r, week, status), STRENGTH_SPORT, steps, STRENGTH_SUB);
      const dec = new Decoder(Stream.fromByteArray(Array.from(bytes)));
      if (!dec.isFIT() || !dec.checkIntegrity()) { fail(`${name}: integridad`); continue; }
      const { messages, errors } = dec.read();
      sfiles++;
      if (errors.length) { fail(`${name}: ${errors.map(String).join('; ')}`); continue; }
      const w = messages.workoutMesgs?.[0];
      const st = messages.workoutStepMesgs ?? [];
      if (!w || w.sport !== 'training' || w.subSport !== 'strengthTraining') fail(`${name}: deporte ${w?.sport}/${w?.subSport}`);
      if (st.length !== steps.length) fail(`${name}: pasos ${st.length} ≠ ${steps.length}`);
      steps.forEach((s, i) => {
        const m = st[i];
        if (s.reps && (m?.durationType !== 'reps' || m.durationReps !== s.reps)) fail(`${name} paso ${i}: reps ${m?.durationType} ${m?.durationReps}`);
        if (s.repeatFrom != null && m?.repeatSteps !== s.count) fail(`${name} paso ${i}: repetición`);
      });
    }
  }
}
files += sfiles;

// Zip con todo el plan
const all = CARDIO_IDS.flatMap((id) => Array.from({ length: 12 }, (_, i) => cardioPlan(id, i + 1)));
const zip: Uint8Array = FIT.zip(all.map((p) => ({ name: fitFileName(p), data: FIT.build(fitWorkoutName(p), fitSport(p), fitSteps(p, hr)) })));
if (zip[0] !== 0x50 || zip[1] !== 0x4b) fail('zip sin cabecera PK');

console.log(fails ? `✗ ${fails} errores en ${files} archivos` : `✓ ${files} archivos .FIT decodificados sin errores con @garmin/fitsdk; zip de ${all.length} entrenos (${zip.length} bytes)`);
process.exit(fails ? 1 : 0);
