// Sincronización con Supabase: un documento JSON por cuenta (tabla entreno_data, ver supabase/schema.sql).
// La app sigue funcionando sin señal: guarda en el teléfono y sincroniza cuando vuelve la conexión.
import type { SupabaseClient } from '@supabase/supabase-js';
import { get, onChange, replaceAll, type Data } from './store.ts';
import { merge, sameContent } from './merge.ts';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const syncConfigured = !!(URL_ && KEY_);

export type SyncStatus = 'off' | 'signed-out' | 'syncing' | 'ok' | 'offline' | 'error';
export interface SyncState { status: SyncStatus; email?: string; last?: number; error?: string }

let state: SyncState = { status: syncConfigured ? 'signed-out' : 'off' };
const subs = new Set<(s: SyncState) => void>();
const setState = (s: Partial<SyncState>) => { state = { ...state, ...s }; subs.forEach((f) => f(state)); };
export const syncState = () => state;
export const onSync = (f: (s: SyncState) => void) => { subs.add(f); return () => subs.delete(f); };

let client: SupabaseClient | null = null;
async function sb() {
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client = createClient(URL_!, KEY_!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'entreno-fernanda:auth' } });
  }
  return client;
}

let applying = false, running: Promise<void> | null = null, again = false, timer: number | undefined;
let onRemoteChange = () => {};

/** Baja lo de la nube, lo une con lo local y sube el resultado si cambió algo. */
export function syncNow(): Promise<void> {
  if (!syncConfigured) return Promise.resolve();
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      if (!navigator.onLine) { setState({ status: 'offline' }); return; }
      const c = await sb();
      const { data: { session } } = await c.auth.getSession();
      if (!session) { setState({ status: 'signed-out', email: undefined }); return; }
      setState({ status: 'syncing', email: session.user.email ?? undefined });
      const { data: row, error } = await c.from('entreno_data').select('data').maybeSingle();
      if (error) throw error;
      const local = get();
      const remote = row?.data as Data | undefined;
      const merged = remote ? merge(local, remote) : local;
      if (!remote || !sameContent(merged, remote)) {
        const { error: e2 } = await c.from('entreno_data').upsert({ user_id: session.user.id, data: merged, updated_at: new Date().toISOString() });
        if (e2) throw e2;
      }
      if (!sameContent(merged, local)) { applying = true; replaceAll(merged); applying = false; onRemoteChange(); }
      setState({ status: 'ok', last: Date.now(), error: undefined });
    } catch (err) {
      setState({ status: navigator.onLine ? 'error' : 'offline', error: (err as Error)?.message ?? String(err) });
    } finally {
      running = null;
      if (again) { again = false; syncNow(); }
    }
  })();
  return running;
}

export async function initSync(onRemote: () => void) {
  if (!syncConfigured) return;
  onRemoteChange = onRemote;
  // Cada cambio local se sube a los pocos segundos.
  onChange(() => { if (!applying) { clearTimeout(timer); timer = window.setTimeout(syncNow, 1500); } });
  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
  setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 120000);
  const c = await sb();
  c.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN') setTimeout(syncNow, 0); if (ev === 'SIGNED_OUT') setState({ status: 'signed-out', email: undefined }); });
  await fromEmailLink(c);
  await syncNow();
}

/** Si la app se abrió desde el enlace del correo (#access_token=…), inicia sesión con él y va a Progreso. */
async function fromEmailLink(c: SupabaseClient) {
  const h = location.hash;
  if (!/(^#|&)(access_token|error_description)=/.test(h)) return;
  const p = new URLSearchParams(h.slice(1));
  history.replaceState(null, '', location.pathname + location.search + '#/progreso');
  const access_token = p.get('access_token'), refresh_token = p.get('refresh_token');
  if (access_token && refresh_token) {
    const { error } = await c.auth.setSession({ access_token, refresh_token });
    if (error) setState({ status: 'error', error: error.message });
  } else {
    setState({ status: 'error', error: 'El enlace no sirvió (puede que haya vencido). Pide uno nuevo.' });
  }
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

// ---------- Inicio de sesión por correo (enlace, o código si la plantilla lo incluye) ----------
export async function sendCode(email: string) {
  setState({ error: undefined });
  const emailRedirectTo = location.origin + location.pathname;
  const { error } = await (await sb()).auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo } });
  if (error) throw error;
}
export async function verifyCode(email: string, token: string) {
  const { error } = await (await sb()).auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
  await syncNow();
}
export async function signOut() {
  await (await sb()).auth.signOut();
  setState({ status: 'signed-out', email: undefined, last: undefined });
}
