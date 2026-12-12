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

## Datos
Por ahora los registros viven en cada teléfono (localStorage). Para pasarlos a otro teléfono:
Progreso → Exportar respaldo, y en el otro → Importar respaldo.
Para sincronizar automáticamente entre teléfonos (y que Matías vea los registros), el siguiente paso es
conectar `src/lib/store.ts` a un backend (Supabase o Firebase): todas las escrituras ya pasan por `save()`.
