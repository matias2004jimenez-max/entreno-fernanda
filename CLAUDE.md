# App de entrenamiento de Fernanda

App para el celular (PWA instalable) que guía el plan de entrenamiento de Fernanda día a día y usa su reloj Garmin para cargar los entrenos y ajustar la carga.

## Qué hay en esta carpeta
- `PLAN.md`: el plan completo de 12 semanas (14 dic 2026 – 7 mar 2027), con rutinas, trotes, remo, calentamientos dinámicos, zonas de pulso y reglas de ajuste. **Es la fuente de verdad del contenido.**
- `REFERENCIAS.md`: apps open source de GitHub revisadas y qué tomar de cada una.
- `src/fit.js`: codificador de entrenos Garmin (.FIT) y de .zip, sin dependencias. **Ya probado**: los archivos que genera pasan la verificación de CRC y se decodifican sin errores con el SDK oficial de Garmin (`garmin-fit-sdk` de Python). No se ha probado en un reloj físico todavía.
- `tests/fit.test.js`: genera un .fit y un .zip de ejemplo (`node tests/fit.test.js`).
- `assets/img/`: 60 imágenes de ejercicios (WebP, 480 px): 58 de free-exercise-db, dominio público (Unlicense), y 2 ilustraciones propias. Todos los ejercicios del plan tienen imagen (ver REFERENCIAS.md).

## Lo que debe hacer la app
1. **Hoy**: sesión del día según la fecha (semana n/12, fase), botón para empezar, tira de la semana con lo hecho.
2. **Sesión de pesas**: calentamiento dinámico como checklist; cada ejercicio con imagen, clave técnica y alternativa; filas por serie para anotar kg y reps; temporizador de descanso automático al marcar la serie (vibración y beep); carga sugerida a partir de la última sesión con doble progresión.
3. **Sesión de cardio** (trote / remo): bloques con su rango de pulso en bpm, registro de tiempo, km, FC media y RPE, botón para bajar el entreno a Garmin.
4. **Plan**: las 12 semanas por fase; tocar un día abre su sesión.
5. **Ejercicios**: biblioteca con búsqueda y filtros (Fuerza, Core, Dinámico, Preventivo, Potencia).
6. **Garmin**: FC máx y FC reposo editables, zonas por FC de reserva (Karvonen), descarga de los entrenos de cardio por semana o del plan completo, instrucciones para cargarlos al reloj.
7. **Progreso**: adherencia, mejor carga por ejercicio en el tiempo, historial de trotes (ritmo y FC), respaldo en JSON (exportar e importar).
8. **Estado del día con Garmin**: "Bien / Regular / Cansada" según Body Battery y VFC (reglas en PLAN.md); "Cansada" baja series y acorta el cardio.

## Decisiones técnicas sugeridas
- PWA (Vite + TypeScript, sin backend al inicio), datos en IndexedDB o localStorage, service worker para usarla sin señal en el gimnasio. Más adelante, sincronizar con Supabase o Firebase para que Matías (entrenador) vea los registros.
- Garmin: Garmin no deja cargar entrenos desde una web sin su API para socios (Garmin Connect Developer Program, requiere aprobación). Por eso la vía actual es generar el .FIT en el teléfono y:
  - copiarlo por USB a la carpeta `GARMIN/NewFiles` del reloj, o
  - recrearlo en Garmin Connect → Entrenamiento y planificación → Entrenamientos, con los pasos que muestra la app.
  - Alternativa para scripts en computador: `python-garminconnect` (sube entrenos a la cuenta), ver REFERENCIAS.md.
- Pulso en el FIT: objetivo de FC personalizado = bpm + 100 (así lo define el formato FIT). `src/fit.js` ya lo hace.
- Deporte en el FIT: trote = 1 (running); remo = 0 (generic), porque no todos los relojes aceptan entrenos de paleo.
- Textos en español de Chile. Interfaz pensada para 360 px de ancho, botones de 44 px, modo claro y oscuro.
- Diseño (dic 2026): pastel cálido y orgánico (crema, lavanda #6f5fb0, rosa #c9587a, menta, durazno), tarjetas redondeadas sin bordes, menú inferior flotante de 4 pestañas (Hoy, Plan, Ejercicios, Yo). Tipografías Fraunces (títulos) y Nunito (texto) vía Fontsource; íconos Lucide; animaciones Motion; confeti canvas-confetti al terminar. Los enlaces `#/ej/<id>` abren la ficha en una hoja inferior (`src/lib/sheet.ts`) sin cambiar de pantalla.

## Antes de dar algo por terminado
- `node tests/fit.test.js` y decodificar con `pip install garmin-fit-sdk` (ver script en tests).
- Revisar la app en un viewport de 360 × 780.
