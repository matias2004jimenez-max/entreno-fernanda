# Entreno Fernanda

App para el celular (PWA instalable, funciona sin señal) con el plan de 12 semanas de Fernanda
(14 dic 2026 – 7 mar 2027): Hoy, sesiones de pesas con kg/reps y temporizador de descanso,
cardio con zonas de pulso y entrenos .FIT para Garmin, plan completo, biblioteca de ejercicios,
progreso y respaldo en JSON. Todo el contenido sale de `PLAN.md` (pasado a `src/data/plan.ts`).

## Comandos
```
npm install        # una vez
npm run dev        # desarrollo en http://localhost:5173 (también visible desde el celular en la misma Wi-Fi)
npm test           # .FIT verificados con el SDK oficial de Garmin + reglas del plan
npm run build      # versión final en dist/
npm run preview    # probar dist/ (con modo sin conexión)
npm run icons      # regenerar los íconos PNG
```

## Estructura
- `src/data/plan.ts` — plan tipado (fases, semanas, rutinas, calentamientos, trote, remo, zonas, reglas).
- `src/data/exercises.ts` — biblioteca de ejercicios (imágenes en `assets/img`, dominio público).
- `src/lib/` — calendario (`schedule`), cardio y .FIT (`cardio`, `fitcodec`), progresión y estado del día (`training`), datos locales (`store`).
- `src/views/` — pantallas.
- `src/fit.js` — codificador .FIT sin cambios (probado).
- `vite.config.mts` — genera `sw.js` (modo sin conexión) en el build.

## Publicar (GitHub Pages)
1. Crea un repositorio en GitHub y sube este proyecto (rama `main`).
2. En el repositorio: Settings → Pages → Source: **GitHub Actions**.
3. Cada `git push` publica en `https://<usuario>.github.io/<repositorio>/` (workflow en `.github/workflows/pages.yml`).

## Instalar en el celular
- **Android (Chrome):** abre la dirección → menú ⋮ → **Instalar app** (o "Agregar a pantalla principal").
- **iPhone (Safari):** abre la dirección → botón Compartir → **Agregar a inicio**.
Después de abrirla una vez con internet, funciona sin señal.

## Datos y sincronización entre teléfonos
Los registros se guardan en el teléfono (funciona sin señal) y, si está configurado Supabase, se sincronizan
solos con la nube: al abrir la app, al volver a ella, cada 2 minutos y pocos segundos después de cada cambio.
Si dos teléfonos editan la misma sesión, gana la edición más reciente; sesiones distintas se juntan sin perder nada.
También queda el respaldo manual: Progreso → Exportar / Importar respaldo.

### Configurar Supabase (una vez, gratis)
1. Crea una cuenta y un proyecto en https://supabase.com (plan Free).
2. **SQL Editor → New query**: pega el contenido de `supabase/schema.sql` y presiona **Run**.
3. **Authentication → Sign In / Providers → Email**: deja activado Email.
   **Authentication → Emails → Magic Link**: agrega el código al correo, por ejemplo
   `<p>Tu código para Entreno: <b>{{ .Token }}</b></p>` (la app pide el código, no usa el enlace).
4. **Authentication → URL Configuration → Site URL**: pon la dirección de GitHub Pages.
5. **Project Settings → API**: copia *Project URL* y la clave *anon / publishable*.
   - En el computador: copia `.env.example` como `.env.local` y pega ambos valores.
   - En GitHub: Settings → Secrets and variables → Actions → **Variables**: crea `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
   La clave anon es pública por diseño; lo que protege los datos son las reglas de `supabase/schema.sql`
   (cada cuenta solo lee y escribe lo suyo).
6. En cada teléfono: Progreso → Sincronización → correo → código → **Entrar**. Usa el mismo correo en todos.

Nota: el correo que manda Supabase por defecto tiene un límite bajo de envíos por hora; para uso personal alcanza.

### Probar sin Supabase
`npm run mock-supabase` levanta un Supabase de prueba en el puerto 54399 (código siempre `123456`).
Compila con `VITE_SUPABASE_URL=http://localhost:54399 VITE_SUPABASE_ANON_KEY=prueba npm run build` y abre la app
en dos puertos distintos (`npx vite preview --port 4181 --bypass-lock` y `--port 4182`) como si fueran dos teléfonos.
