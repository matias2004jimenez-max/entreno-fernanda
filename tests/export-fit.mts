// Genera los .FIT del plan completo (pesas + cardio) en una carpeta, con la FC indicada.
// Uso: node tests/export-fit.mts <carpeta> <fcMax> <fcReposo>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { cardioPlan, fitSteps, fitSport, fitWorkoutName, fitFileName, CARDIO_IDS } from '../src/lib/cardio.ts';
import { strengthFitSteps, strengthFitName, strengthFitFile, STRENGTH_IDS, STRENGTH_SPORT, STRENGTH_SUB } from '../src/lib/strengthfit.ts';

const FIT = createRequire(import.meta.url)('../src/fit.js');
const [out, max, rest] = process.argv.slice(2);
const hr = { max: Number(max), rest: Number(rest) };
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (let w = 1; w <= 12; w++) {
  for (const r of STRENGTH_IDS) { fs.writeFileSync(path.join(out, strengthFitFile(r, w)), FIT.build(strengthFitName(r, w), STRENGTH_SPORT, strengthFitSteps(r, w), STRENGTH_SUB)); n++; }
  for (const id of CARDIO_IDS) { const p = cardioPlan(id, w); fs.writeFileSync(path.join(out, fitFileName(p)), FIT.build(fitWorkoutName(p), fitSport(p), fitSteps(p, hr))); n++; }
}
console.log(`✓ ${n} entrenos en ${out} (FC máx ${hr.max}, reposo ${hr.rest})`);
