// Usa src/fit.js tal cual (el codificador ya verificado con el SDK de Garmin),
// cargado como texto para que funcione igual en desarrollo y en el build.
import source from '../fit.js?raw';

export interface FitCodec {
  build(name: string, sport: number, steps: unknown[], subSport?: number): Uint8Array;
  zip(files: { name: string; data: Uint8Array }[]): Uint8Array;
}
export const FIT: FitCodec = new Function('module', `${source}\nreturn FIT;`)(undefined);
