// Datos locales (localStorage). Todo pasa por load()/save() para que más adelante
// sea fácil sincronizar con un servidor (Supabase, Firebase…): ver sync.ts.
import type { DayStatus } from './cardio.ts';
import { DEFAULT_HR, type RoutineId } from '../data/plan.ts';

export interface SetLog { kg: number | null; reps: number | null; done: boolean }
export interface ExLog { ex: string; top: number; sets: SetLog[] }
export interface StrengthLog { type: 'pesas'; routine: RoutineId; week: number; core?: number[]; warmup: number[]; items: Record<string, ExLog>; finisher?: number[]; stretch?: number[]; done: boolean; updated: number }
export interface CardioLog { type: 'cardio'; id: string; week: number; core?: number[]; warmup?: number[]; minutes: number | null; km: number | null; hrAvg: number | null; rpe: number | null; extra: number[]; stretch?: number[]; main?: boolean; done: boolean; updated: number }
export interface SimpleLog { type: 'simple'; id: string; core?: number[]; checks: number[]; done: boolean; updated: number }
export type Log = StrengthLog | CardioLog | SimpleLog;

export interface DayCheck { bb: number | null; hrv: 'equilibrada' | 'desequilibrada' | 'baja' | null; badSleep: boolean; hrvLow2: boolean; sick: boolean; override: DayStatus | null; updated?: number }

export interface Data {
  version: 1;
  hr: { max: number; rest: number; age: number | null };
  closedFridays: string[];
  settingsUpdated: number; // cuándo cambió hr o closedFridays (para sincronizar)
  logs: Record<string, Log>; // clave: "AAAA-MM-DD|sesión"
  checks: Record<string, DayCheck>; // por fecha
  updated: number;
}

const KEY = 'entreno-fernanda:v1';
export const blank = (): Data => ({ version: 1, hr: { ...DEFAULT_HR, age: null }, closedFridays: [], settingsUpdated: 0, logs: {}, checks: {}, updated: Date.now() });

let data: Data = load();
const listeners = new Set<() => void>();

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...blank(), ...JSON.parse(raw) };
  } catch { /* datos corruptos: se parte de cero */ }
  return blank();
}

export const get = () => data;
export function save(mut?: (d: Data) => void) {
  if (mut) mut(data);
  data.updated = Date.now();
  localStorage.setItem(KEY, JSON.stringify(data));
  listeners.forEach((f) => f());
}
export const onChange = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };

export const logKey = (date: string, session: string) => `${date}|${session}`;
export const getLog = <T extends Log>(date: string, session: string) => data.logs[logKey(date, session)] as T | undefined;

// ---------- Respaldo ----------
export const exportJSON = () => JSON.stringify(data, null, 2);
export function importJSON(text: string) {
  const d = JSON.parse(text);
  if (!d || d.version !== 1 || typeof d.logs !== 'object') throw new Error('El archivo no es un respaldo de esta app.');
  data = { ...blank(), ...d };
  save();
}
export function replaceAll(d: Data) { data = { ...blank(), ...d }; localStorage.setItem(KEY, JSON.stringify(data)); listeners.forEach((f) => f()); }
