// Tarjeta de sincronización entre teléfonos (pantalla Progreso).
import { syncConfigured, syncState, onSync, syncNow, sendCode, verifyCode, signOut, type SyncState } from '../lib/sync.ts';
import { esc, $, toast } from '../ui.ts';

const LABEL: Record<SyncState['status'], string> = {
  off: 'No configurada', 'signed-out': 'Sin iniciar sesión', syncing: 'Sincronizando…', ok: 'Sincronizada', offline: 'Sin conexión', error: 'Error',
};
const hhmm = (t?: number) => (t ? new Date(t).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '');

let pendingEmail = '';

export function syncCardHtml() { return `<section class="card" id="sync"></section>`; }

export function mountSyncCard(root: HTMLElement) {
  const el = $('#sync', root);
  if (!el) return;
  const draw = (s: SyncState) => {
    if (!el.isConnected) { off(); return; }
    const chip = `<span class="chip sync-${s.status}">${LABEL[s.status]}</span>`;
    let body = '';
    if (s.status === 'off') {
      body = `<p class="small muted">Los datos se guardan solo en este teléfono. Para usar la app en varios teléfonos hay que conectarla a Supabase (pasos en el README).</p>`;
    } else if (s.status === 'signed-out' || (s.status === 'error' && !s.email)) {
      body = pendingEmail
        ? `<p class="small">Te enviamos un correo a <b>${esc(pendingEmail)}</b>. Ábrelo <b>en este mismo teléfono</b> y toca el enlace: la app se abre con la sesión iniciada (revisa también spam).</p>
           <p class="small muted">Si el correo trae un código de números, escríbelo aquí:</p>
           <label>Código<input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456"></label>
           <button class="btn" id="verify">Entrar con código</button>
           <button class="btn ghost small" id="restart">Usar otro correo</button>`
        : `<p class="small muted">Inicia sesión con el mismo correo en cada teléfono y los registros se sincronizan solos.</p>
           <label>Correo<input id="email" type="email" inputmode="email" autocomplete="email" placeholder="nombre@correo.cl"></label>
           <button class="btn" id="send">Enviarme el enlace</button>`;
    } else {
      body = `<p class="small">Conectada como <b>${esc(s.email ?? '')}</b>.${s.last ? ` Última sincronización: ${hhmm(s.last)}` : ''}</p>
        ${s.status === 'offline' ? '<p class="small muted">Sin conexión: los cambios quedan guardados en el teléfono y se suben cuando vuelva la señal.</p>' : ''}
        ${s.status === 'error' ? `<p class="small warn">${esc(s.error ?? '')}</p>` : ''}
        <button class="btn ghost small" id="now">Sincronizar ahora</button>
        <button class="btn ghost small" id="out">Cerrar sesión en este teléfono</button>`;
    }
    el.innerHTML = `<div class="row between"><h2>Sincronización</h2>${chip}</div>${body}
      ${(s.status === 'error' || s.status === 'signed-out') && !s.email && s.error ? `<p class="small warn">${esc(s.error)}</p>` : ''}`;
  };
  const off = onSync(draw);
  draw(syncState());

  el.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    b.disabled = true;
    try {
      if (b.id === 'send') {
        const email = ($('#email', el) as HTMLInputElement).value.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(email)) { toast('Escribe un correo válido'); return; }
        await sendCode(email); pendingEmail = email; toast('Correo enviado');
      } else if (b.id === 'verify') {
        const code = ($('#otp', el) as HTMLInputElement).value.replace(/\D/g, '');
        if (code.length < 6) { toast('El código tiene al menos 6 números'); return; }
        await verifyCode(pendingEmail, code); pendingEmail = ''; toast('¡Listo! Sincronizando');
      } else if (b.id === 'restart') { pendingEmail = ''; }
      else if (b.id === 'now') { await syncNow(); }
      else if (b.id === 'out') {
        if (!confirm('Se cierra la sesión solo en este teléfono. Los datos quedan aquí y en la nube. ¿Seguir?')) return;
        await signOut();
      }
    } catch (err) {
      toast((err as Error)?.message || 'No se pudo completar');
    } finally {
      b.disabled = false;
      draw(syncState());
    }
  });
}
