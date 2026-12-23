# Referencias de GitHub

| Proyecto | Qué es | Qué tomar |
|---|---|---|
| [astashov/liftosaur](https://github.com/astashov/liftosaur) | Tracker de pesas open source; es una PWA que se instala en el celular y tiene apps Android/iOS que la envuelven | Modelo PWA + service worker; reglas de progresión programables |
| [wger-project/wger](https://github.com/wger-project/wger) | Gestor de entrenos, peso y dieta, autohospedable, con API REST y app Flutter | Estructura de rutinas con progresión automática de peso; registro de medidas |
| [Cawlumm/lyftr](https://github.com/Cawlumm/lyftr) | Tracker móvil autohospedable de entrenos y nutrición | "Gym mode" y flujo de la sesión activa |
| [yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db) | Más de 800 ejercicios en JSON con imágenes, dominio público | Imágenes y metadatos (ya en `assets/img`) |
| [cyberjunky/python-garminconnect](https://github.com/cyberjunky/python-garminconnect) | Wrapper Python de Garmin Connect; permite armar y subir entrenos estructurados, incluidos los de fuerza | Subir entrenos a la cuenta desde un computador o un backend |
| [mkuthan/garmin-workouts](https://github.com/mkuthan/garmin-workouts) | Importa entrenos a Garmin Connect desde YAML y los programa en el calendario | Formato de definición de entrenos y programación por fecha |
| [sydspost/Garmin-Connect-Workout-and-Schedule-creator](https://github.com/sydspost/Garmin-Connect-Workout-and-Schedule-creator) | Crea y programa entrenos desde Excel (fuerza, cardio, yoga, pilates) | Idea de planilla → calendario Garmin |

Notas:
- Liftosaur y wger son AGPL-3.0: sirven como referencia de diseño; si se copia código, la app debe publicarse con la misma licencia.
- Las librerías de Garmin Connect usan el inicio de sesión no oficial de Garmin; pueden romperse si Garmin lo cambia. La API oficial requiere entrar al Garmin Connect Developer Program.

## Imágenes de ejercicios
- 58 fotos en `assets/img` vienen de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público). En varios ejercicios nuevos la foto es el equivalente más parecido de esa base: Crunches → curl-up de McGill, Rear Leg Raises → bird dog, Groiners → oso, 90/90 Hamstring → respiración 90/90, Side-Lying Floor Stretch → libro abierto, Rope Jumping → pogo, Good Morning → bisagra con palo, Barbell Side Split Squat → sentadilla cosaca, Seated Cable Rows → palada con banda.
- `Jumping_Jacks.webp` y `Tibialis_Wall_Raise.webp` son ilustraciones propias hechas para la app.

## Librerías de interfaz (22 dic 2026)
Elegidas para que la app se sienta más orgánica, sin cambiar a un framework:
- [Lucide](https://github.com/lucide-icons/lucide) (ISC): íconos de línea en vez de emojis (`src/icons.ts`).
- [Motion](https://github.com/motiondivision/motion) (MIT): entrada suave de las tarjetas y la hoja inferior con resorte.
- [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC): celebración al terminar una sesión; respeta "reducir movimiento".
- [Fontsource](https://github.com/fontsource/font-files) Nunito y Fraunces (OFL): tipografías redondeadas y cálidas, incluidas en la app (funcionan sin internet).

### Animación tipo app (dic 2026)
- **View Transitions API** (nativa, Safari 18+ / Chrome): deslizamiento entre pantallas según profundidad y la tarjeta tocada que se transforma en la pantalla siguiente.
- **Motion** (`animate`, `inView`): rebote con resorte al tocar y tarjetas que aparecen al hacer scroll.
- **NumberFlow** (barvian/number-flow, `<number-flow>`): números que giran en el descanso y en el contador del paso a paso.
- **AutoAnimate** (formkit/auto-animate): disponible en `src/lib/motionkit.ts` para listas.
- Todo respeta "reducir movimiento" del teléfono.
