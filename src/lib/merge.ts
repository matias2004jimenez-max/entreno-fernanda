// Fusión de datos entre teléfonos. Cada registro (sesión o estado del día) lleva su
// propia marca de tiempo y gana el más reciente; los ajustes (FC, viernes cerrados) van juntos.
// La app no borra registros, así que unir las dos versiones no pierde nada.
import { blank, type Data } from './store.ts';

type Stamped = { updated?: number };
function newest<T extends Stamped>(a: Record<string, T> = {}, b: Record<string, T> = {}): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [k, v] of Object.entries(b)) if (!out[k] || (v.updated ?? 0) > (out[k].updated ?? 0)) out[k] = v;
  return out;
}

export function merge(local: Data, remote: Data): Data {
  const l = { ...blank(), ...local }, r = { ...blank(), ...remote };
  const settings = (r.settingsUpdated ?? 0) > (l.settingsUpdated ?? 0) ? r : l;
  return {
    version: 1,
    hr: settings.hr,
    closedFridays: settings.closedFridays,
    settingsUpdated: settings.settingsUpdated ?? 0,
    logs: newest(l.logs, r.logs),
    checks: newest(l.checks, r.checks),
    updated: Math.max(l.updated ?? 0, r.updated ?? 0),
  };
}

/** JSON con las claves ordenadas: sirve para comparar aunque la base de datos reordene las claves. */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().filter((k) => (v as any)[k] !== undefined).map((k) => `${JSON.stringify(k)}:${stable((v as any)[k])}`).join(',')}}`;
  return JSON.stringify(v ?? null);
}
/** ¿Los dos documentos tienen el mismo contenido? (ignora la marca general "updated"). */
export const sameContent = (a: Data, b: Data) => stable({ ...a, updated: 0 }) === stable({ ...b, updated: 0 });
