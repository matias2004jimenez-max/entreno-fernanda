// Servidor que imita lo mínimo de Supabase (auth por código + tabla entreno_data) para probar
// la sincronización sin un proyecto real. Uso: node tests/mock-supabase.mjs  (puerto 54399)
// El código de acceso de prueba siempre es 123456.
import { createServer } from 'node:http';

const rows = new Map(); // user_id -> { user_id, data, updated_at }
const users = new Map(); // email -> id
const tokens = new Map(); // access_token -> user
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

function send(res, code, body, extra = {}) {
  res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*', ...extra });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
const body = (req) => new Promise((r) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => r(s ? JSON.parse(s) : {})); });
const userOf = (req) => tokens.get((req.headers.authorization || '').replace('Bearer ', ''));

function session(email) {
  if (!users.has(email)) users.set(email, crypto.randomUUID());
  const user = { id: users.get(email), aud: 'authenticated', role: 'authenticated', email, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
  const access_token = crypto.randomUUID();
  tokens.set(access_token, user);
  return { access_token, refresh_token: crypto.randomUUID(), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user };
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') return send(res, 204);
  const p = url.pathname;
  if (p === '/auth/v1/otp' && req.method === 'POST') { const b = await body(req); log('código enviado a', b.email); return send(res, 200, {}); }
  if (p === '/auth/v1/verify' && req.method === 'POST') {
    const b = await body(req);
    if (b.token !== '123456') return send(res, 403, { code: 403, error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
    log('sesión iniciada', b.email); return send(res, 200, session(b.email));
  }
  if (p === '/auth/v1/user') { const u = userOf(req); return u ? send(res, 200, u) : send(res, 401, { msg: 'no' }); }
  if (p === '/auth/v1/logout') return send(res, 204);
  if (p === '/rest/v1/entreno_data') {
    const u = userOf(req);
    if (!u) return send(res, 401, { message: 'JWT required' });
    if (req.method === 'GET') {
      const r = rows.get(u.id);
      log('lectura', u.email, r ? Object.keys(r.data.logs).length + ' registros' : 'vacío');
      // Como Postgres jsonb: las claves vuelven en otro orden.
      const shuffled = r ? JSON.parse(JSON.stringify(r.data, Object.keys(r.data).sort().reverse())) : null;
      const out = r ? [{ data: r ? { ...shuffled, ...r.data, logs: r.data.logs } : null }] : [];
      return send(res, 200, out);
    }
    if (req.method === 'POST') {
      const b = await body(req);
      const row = Array.isArray(b) ? b[0] : b;
      if (row.user_id !== u.id) return send(res, 403, { message: 'RLS' });
      rows.set(u.id, row);
      log('escritura', u.email, Object.keys(row.data.logs).length + ' registros');
      return send(res, 201, undefined);
    }
  }
  send(res, 404, { message: 'no existe ' + p });
}).listen(54399, () => log('Supabase de prueba en http://localhost:54399'));
