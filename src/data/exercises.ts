// Biblioteca de ejercicios. Imágenes: free-exercise-db (dominio público), en assets/img.
export type Category = 'Fuerza' | 'Core' | 'Dinámico' | 'Preventivo' | 'Potencia';
export const CATEGORIES: Category[] = ['Fuerza', 'Core', 'Dinámico', 'Preventivo', 'Potencia'];

export interface Exercise {
  id: string;
  name: string;
  cat: Category;
  img?: string; // nombre del archivo en assets/img, sin extensión
  muscles: string;
  cue: string; // clave técnica
  alt: string; // alternativa
}

export const EXERCISES: Exercise[] = [
  // Fuerza · inferior
  { id: 'sentadilla-goblet', name: 'Sentadilla goblet', cat: 'Fuerza', img: 'Goblet_Squat', muscles: 'Cuádriceps, glúteo, core', cue: 'Mancuerna pegada al pecho, codos por dentro de las rodillas; baja entre los talones con el pecho alto.', alt: 'Sentadilla en caja con mancuerna' },
  { id: 'sentadilla-barra', name: 'Sentadilla con barra', cat: 'Fuerza', img: 'Barbell_Squat', muscles: 'Cuádriceps, glúteo, aductores', cue: 'Barra sobre el trapecio, aire al abdomen antes de bajar; rodillas siguen la punta del pie y espalda neutra.', alt: 'Sentadilla en máquina Smith o goblet pesada' },
  { id: 'hip-thrust', name: 'Hip thrust con barra', cat: 'Fuerza', img: 'Barbell_Hip_Thrust', muscles: 'Glúteo mayor, isquiotibiales', cue: 'Borde de la banca bajo las escápulas, mentón al pecho; sube hasta cadera en línea y aprieta glúteos 1 s arriba.', alt: 'Hip thrust en máquina o puente de glúteo con barra en el suelo' },
  { id: 'peso-muerto-rumano', name: 'Peso muerto rumano', cat: 'Fuerza', img: 'Romanian_Deadlift', muscles: 'Isquiotibiales, glúteo, espalda baja', cue: 'Rodillas apenas flexionadas, empuja la cadera hacia atrás con la barra rozando los muslos; baja hasta sentir el isquio sin redondear.', alt: 'Rumano con mancuernas' },
  { id: 'sentadilla-bulgara', name: 'Sentadilla búlgara', cat: 'Fuerza', img: 'Split_Squat_with_Dumbbells', muscles: 'Cuádriceps, glúteo', cue: 'Pie de atrás sobre la banca, tronco algo inclinado; baja vertical y empuja con el talón de adelante.', alt: 'Zancada estática con mancuernas' },
  { id: 'curl-femoral', name: 'Curl femoral', cat: 'Fuerza', img: 'Lying_Leg_Curls', muscles: 'Isquiotibiales', cue: 'Cadera pegada al banco, sube controlado y baja en 3 s.', alt: 'Curl femoral con balón suizo' },
  { id: 'abduccion', name: 'Abducción en máquina', cat: 'Fuerza', img: 'Thigh_Abductor', muscles: 'Glúteo medio', cue: 'Tronco levemente adelantado, abre con control y pausa 1 s afuera.', alt: 'Caminata lateral con banda' },
  { id: 'elevacion-talones', name: 'Elevación de talones', cat: 'Preventivo', img: 'Standing_Calf_Raises', muscles: 'Gemelos, sóleo', cue: 'Rango completo: baja el talón bajo el escalón y sube a la punta con pausa arriba.', alt: 'Elevación de talones a una pierna en escalón' },
  { id: 'prensa', name: 'Prensa', cat: 'Fuerza', img: 'Leg_Press', muscles: 'Cuádriceps, glúteo', cue: 'Espalda baja apoyada todo el recorrido; baja hasta 90° sin despegar la cadera y no bloquees las rodillas.', alt: 'Sentadilla goblet' },
  { id: 'step-up', name: 'Step-up con mancuernas', cat: 'Fuerza', img: 'Dumbbell_Step_Ups', muscles: 'Cuádriceps, glúteo', cue: 'Todo el pie arriba del cajón, sube empujando con esa pierna sin impulsarte con la de abajo.', alt: 'Zancada caminando' },
  { id: 'peso-muerto', name: 'Peso muerto con barra', cat: 'Fuerza', img: 'Barbell_Deadlift', muscles: 'Cadena posterior completa', cue: 'Barra sobre la mitad del pie, saca la holgura antes de tirar; empuja el suelo y mantén la barra pegada al cuerpo.', alt: 'Peso muerto con barra hexagonal o kettlebell' },
  { id: 'hiperextensiones', name: 'Hiperextensiones', cat: 'Fuerza', img: 'Hyperextensions_Back_Extensions', muscles: 'Glúteo, espalda baja', cue: 'Bisagra de cadera, sube hasta quedar en línea, sin hiperextender la espalda.', alt: 'Buenos días con banda' },
  // Fuerza · superior
  { id: 'jalon-pecho', name: 'Jalón al pecho', cat: 'Fuerza', img: 'Wide-Grip_Lat_Pulldown', muscles: 'Dorsal, bíceps', cue: 'Pecho alto, baja la barra a la clavícula llevando los codos al bolsillo; sube controlado.', alt: 'Dominada asistida con banda o máquina' },
  { id: 'press-mancuernas', name: 'Press con mancuernas', cat: 'Fuerza', img: 'Dumbbell_Bench_Press', muscles: 'Pectoral, tríceps, hombro', cue: 'Escápulas juntas y abajo, codos a 45°; baja hasta el pecho y sube juntando un poco.', alt: 'Press en máquina' },
  { id: 'press-banca', name: 'Press de banca', cat: 'Fuerza', img: 'Barbell_Bench_Press_-_Medium_Grip', muscles: 'Pectoral, tríceps, hombro', cue: 'Pies firmes, escápulas retraídas; barra al esternón bajo y empuja en línea hacia los hombros.', alt: 'Press con mancuernas' },
  { id: 'remo-polea', name: 'Remo sentado en polea', cat: 'Fuerza', img: 'Seated_Cable_Rows', muscles: 'Espalda media, dorsal', cue: 'Tronco quieto, tira hacia el ombligo juntando escápulas; deja que estiren al volver.', alt: 'Remo en máquina con apoyo de pecho' },
  { id: 'press-militar', name: 'Press militar con mancuernas', cat: 'Fuerza', img: 'Dumbbell_Shoulder_Press', muscles: 'Hombro, tríceps', cue: 'Glúteos y abdomen apretados para no arquear; sube sobre la cabeza sin chocar las mancuernas.', alt: 'Press sentado en máquina' },
  { id: 'remo-1-brazo', name: 'Remo a 1 brazo', cat: 'Fuerza', img: 'One-Arm_Dumbbell_Row', muscles: 'Dorsal, espalda media', cue: 'Espalda plana apoyada en la banca, lleva el codo hacia la cadera sin girar el tronco.', alt: 'Remo en polea a 1 brazo' },
  { id: 'elevacion-lateral', name: 'Elevación lateral', cat: 'Fuerza', img: 'Side_Lateral_Raise', muscles: 'Deltoides medio', cue: 'Codos apenas flexionados, sube hasta la altura del hombro guiando con los codos; baja lento.', alt: 'Elevación lateral en polea' },
  { id: 'face-pull', name: 'Face pull', cat: 'Preventivo', img: 'Face_Pull', muscles: 'Deltoides posterior, manguito rotador', cue: 'Cuerda a la altura de la frente, tira separando las manos y gira los pulgares hacia atrás.', alt: 'Face pull con banda' },
  { id: 'remo-inclinado', name: 'Remo inclinado con mancuernas', cat: 'Fuerza', img: 'Bent_Over_Two-Dumbbell_Row', muscles: 'Espalda, dorsal', cue: 'Bisagra de cadera a 45°, espalda neutra; lleva ambas mancuernas a la cadera.', alt: 'Remo con apoyo de pecho en banca inclinada' },
  { id: 'flexiones', name: 'Flexiones inclinadas', cat: 'Fuerza', img: 'Incline_Push-Up', muscles: 'Pectoral, tríceps, core', cue: 'Cuerpo en tabla, codos a 45°; pecho toca el borde. Baja la altura del apoyo cada 2 semanas.', alt: 'Flexiones en la máquina Smith' },
  { id: 'granjero', name: 'Paseo del granjero', cat: 'Core', img: 'Farmers_Walk', muscles: 'Agarre, core, trapecio', cue: 'Mancuernas pesadas a los costados, hombros abajo, pasos cortos y tronco alto.', alt: 'Paseo con kettlebells' },
  // Core
  { id: 'plancha-lateral', name: 'Plancha lateral', cat: 'Core', img: 'Side_Bridge', muscles: 'Oblicuos, glúteo medio', cue: 'Codo bajo el hombro, cadera alta en línea con hombros y tobillos.', alt: 'Plancha lateral con rodillas apoyadas' },
  { id: 'copenhague', name: 'Plancha Copenhague', cat: 'Core', img: 'Side_Bridge', muscles: 'Aductores, oblicuos', cue: 'Pierna de arriba sobre la banca (rodilla o tobillo), levanta la cadera y mantén la línea.', alt: 'Copenhague con rodilla apoyada (más fácil)' },
  { id: 'pallof', name: 'Press Pallof', cat: 'Core', img: 'Pallof_Press', muscles: 'Core antirrotación', cue: 'De lado a la polea, empuja las manos al frente sin dejar que el tronco gire; 2 s afuera.', alt: 'Pallof con banda' },
  { id: 'lenador', name: 'Leñador en polea', cat: 'Core', img: 'Standing_Cable_Wood_Chop', muscles: 'Oblicuos, core', cue: 'Gira desde caderas y tronco a la vez, brazos largos; controla la vuelta.', alt: 'Leñador con banda o balón medicinal' },
  { id: 'dead-bug', name: 'Dead bug', cat: 'Core', img: 'Dead_Bug', muscles: 'Abdomen profundo', cue: 'Espalda baja pegada al suelo, estira brazo y pierna contrarios exhalando.', alt: 'Dead bug solo con piernas' },
  { id: 'escaladores', name: 'Escaladores', cat: 'Core', img: 'Mountain_Climbers', muscles: 'Core, flexores de cadera', cue: 'Manos bajo los hombros, cadera estable; rodillas al pecho alternando.', alt: 'Escaladores lentos con manos en banca' },
  // Potencia
  { id: 'salto-cajon', name: 'Salto al cajón', cat: 'Potencia', img: 'Front_Box_Jump', muscles: 'Pierna completa, potencia', cue: 'Brazos atrás y salta explosivo; cae suave con rodillas flexionadas y baja caminando.', alt: 'Sentadilla con salto' },
  { id: 'pogo', name: 'Saltitos de tobillo (pogo)', cat: 'Potencia', img: 'Rope_Jumping', muscles: 'Tobillos, gemelos', cue: 'Rodillas casi rectas, rebota rápido en la punta del pie con poco tiempo de contacto.', alt: 'Saltar la cuerda' },
  { id: 'skipping', name: 'Skipping', cat: 'Dinámico', img: 'Fast_Skipping', muscles: 'Flexores de cadera, gemelos', cue: 'Rodillas a la altura de la cadera, brazos coordinados, apoyo en la punta.', alt: 'Marcha con rodillas altas' },
  // Dinámico
  { id: 'puente-gluteo', name: 'Puente de glúteo', cat: 'Dinámico', img: 'Single_Leg_Glute_Bridge', muscles: 'Glúteo', cue: 'Talones cerca de la cadera, sube apretando glúteos sin arquear la espalda.', alt: 'Puente con banda en las rodillas' },
  { id: 'caminata-lateral', name: 'Caminata lateral con banda', cat: 'Preventivo', img: 'Monster_Walk', muscles: 'Glúteo medio', cue: 'Media sentadilla, banda tensa todo el tiempo, pasos cortos sin juntar los pies.', alt: 'Abducción acostada de lado' },
  { id: 'balanceo-pierna', name: 'Balanceo de pierna', cat: 'Dinámico', img: 'Standing_Hip_Circles', muscles: 'Cadera', cue: 'Apoyada en la pared, balancea adelante-atrás y luego de lado, aumentando el rango.', alt: 'Círculos de cadera de pie' },
  { id: 'mejor-del-mundo', name: 'El mejor del mundo', cat: 'Dinámico', img: 'Worlds_Greatest_Stretch', muscles: 'Cadera, tórax, isquios', cue: 'Zancada larga, codo al empeine, gira el tronco abriendo el brazo al techo.', alt: 'Zancada con rotación' },
  { id: 'sentadilla-aire', name: 'Sentadilla al aire con pausa', cat: 'Dinámico', img: 'Bodyweight_Squat', muscles: 'Pierna', cue: 'Baja profundo, pausa 2 s abajo con pecho alto y sube.', alt: 'Sentadilla a la banca' },
  { id: 'circulos-brazos', name: 'Círculos de brazos', cat: 'Dinámico', img: 'Arm_Circles', muscles: 'Hombros', cue: 'Brazos largos, círculos de chicos a grandes, 10 hacia adelante y 10 hacia atrás.', alt: 'Rotaciones de hombro con banda' },
  { id: 'separacion-banda', name: 'Separación con banda', cat: 'Dinámico', img: 'Band_Pull_Apart', muscles: 'Espalda alta, hombro posterior', cue: 'Brazos al frente, separa la banda hasta el pecho juntando escápulas.', alt: 'Face pull con banda' },
  { id: 'flexion-escapular', name: 'Flexión escapular', cat: 'Dinámico', img: 'Plank', muscles: 'Serrato, escápulas', cue: 'En plancha con brazos rectos, junta y separa las escápulas sin doblar los codos.', alt: 'Flexión escapular en la pared' },
  { id: 'libro-abierto', name: 'Libro abierto', cat: 'Dinámico', img: 'Side-Lying_Floor_Stretch', muscles: 'Columna torácica', cue: 'Acostada de lado con rodillas a 90°, abre el brazo de arriba siguiéndolo con la mirada.', alt: 'Rotación torácica en cuadrupedia' },
  { id: 'jumping-jacks', name: 'Jumping jacks', cat: 'Dinámico', img: 'Jumping_Jacks', muscles: 'Cuerpo completo', cue: 'Ritmo suave y constante, aterriza en la punta del pie.', alt: 'Jacks sin salto (paso lateral)' },
  { id: 'inchworm', name: 'Inchworm', cat: 'Dinámico', img: 'Inchworm', muscles: 'Isquios, hombros, core', cue: 'Camina con las manos hasta la plancha y vuelve con piernas lo más rectas posible.', alt: 'Bisagra con caminata corta de manos' },
  { id: 'talones-gluteo', name: 'Talones al glúteo', cat: 'Dinámico', img: 'Single_Leg_Butt_Kick', muscles: 'Isquios, cuádriceps', cue: 'Trote corto llevando los talones al glúteo, tronco alto.', alt: 'Talón al glúteo caminando' },
  { id: 'zancada-caminando', name: 'Zancada caminando', cat: 'Dinámico', img: 'Bodyweight_Walking_Lunge', muscles: 'Pierna, glúteo', cue: 'Paso largo, rodilla de atrás casi al suelo, tronco recto.', alt: 'Zancada estática' },
  { id: 'gato-vaca', name: 'Gato-vaca', cat: 'Dinámico', img: 'Cat_Stretch', muscles: 'Columna', cue: 'En cuadrupedia, redondea y luego arquea la espalda siguiendo la respiración.', alt: 'Gato-vaca sentada' },
  { id: 'palada-banda', name: 'Palada con banda', cat: 'Dinámico', img: 'Seated_Cable_Rows', muscles: 'Espalda, core', cue: 'Banda anclada al frente, tira como en el remo con un brazo girando el tronco.', alt: 'Remo con banda a 1 brazo' },
  { id: 'flexor-cadera', name: 'Flexor de cadera', cat: 'Dinámico', img: 'Kneeling_Hip_Flexor', muscles: 'Psoas, cuádriceps', cue: 'Rodilla atrás en el suelo, aprieta el glúteo de ese lado y lleva la cadera adelante.', alt: 'Estiramiento de flexor de pie' },
  // Activación de core (todos los días)
  { id: 'respiracion-9090', name: 'Respiración 90/90', cat: 'Core', img: '90_90_Hamstring', muscles: 'Diafragma, abdomen profundo', cue: 'De espalda con pies en la pared y rodillas a 90°; inhala por la nariz expandiendo costillas y bota todo el aire hasta sentir el abdomen firme.', alt: 'Respiración en cuadrupedia' },
  { id: 'curl-up-mcgill', name: 'Curl-up de McGill', cat: 'Core', img: 'Crunches', muscles: 'Recto abdominal sin flexionar la columna', cue: 'Una pierna flexionada, manos bajo la zona lumbar; despega solo cabeza y hombros unos centímetros y sostén 10 s respirando.', alt: 'Dead bug isométrico' },
  { id: 'bird-dog', name: 'Bird dog', cat: 'Core', img: 'Rear_Leg_Raises', muscles: 'Extensores de espalda, glúteo, core', cue: 'En cuadrupedia, estira brazo y pierna contrarios sin que la cadera gire; sostén 10 s y haz un cuadrado con mano y pie antes de bajar.', alt: 'Bird dog solo con piernas' },
  { id: 'oso', name: 'Oso (bear)', cat: 'Core', img: 'Groiners', muscles: 'Core, hombros, cuádriceps', cue: 'En cuadrupedia con rodillas 3 cm del suelo, espalda plana como mesa; avanza o toca hombros sin mover la cadera.', alt: 'Plancha alta' },
  { id: 'plancha', name: 'Plancha', cat: 'Core', img: 'Plank', muscles: 'Core completo', cue: 'Codos bajo los hombros, glúteos apretados y costillas abajo; cuerpo en línea.', alt: 'Plancha con rodillas apoyadas' },
  // Potencia y dinámicos nuevos
  { id: 'salto-largo', name: 'Salto largo', cat: 'Potencia', img: 'Standing_Long_Jump', muscles: 'Glúteo, pierna, potencia horizontal', cue: 'Brazos atrás y salta lejos extendiendo cadera; cae suave en sentadilla parcial y sostén 2 s. Vuelve caminando.', alt: 'Salto vertical' },
  { id: 'sentadilla-salto', name: 'Sentadilla con salto', cat: 'Potencia', img: 'Freehand_Jump_Squat', muscles: 'Pierna completa', cue: 'Baja a media sentadilla y salta explosivo; aterriza suave y en silencio.', alt: 'Sentadilla rápida con elevación de talones' },
  { id: 'lanzamiento-balon', name: 'Lanzamiento de balón al pecho', cat: 'Potencia', img: 'Medicine_Ball_Chest_Pass', muscles: 'Pectoral, tríceps, potencia', cue: 'Balón medicinal de 3–4 kg al pecho, lánzalo explosivo contra la pared y recíbelo con brazos blandos.', alt: 'Flexión explosiva con manos en banca' },
  { id: 'swing-kettlebell', name: 'Swing con kettlebell', cat: 'Potencia', img: 'One-Arm_Kettlebell_Swings', muscles: 'Glúteo, isquios, core', cue: 'Bisagra de cadera (no sentadilla): la kettlebell pasa entre los muslos y sube por el golpe de cadera hasta el pecho; brazos relajados.', alt: 'Hip thrust explosivo o swing con mancuerna' },
  { id: 'sentadilla-cosaca', name: 'Sentadilla cosaca', cat: 'Dinámico', img: 'Barbell_Side_Split_Squat', muscles: 'Aductores, cadera', cue: 'Piernas muy abiertas, baja hacia un lado con la otra pierna estirada y punta arriba; talón apoyado.', alt: 'Estiramiento lateral de aductores' },
  { id: 'bisagra-palo', name: 'Bisagra con palo', cat: 'Dinámico', img: 'Good_Morning', muscles: 'Patrón de cadera', cue: 'Palo en la espalda tocando nuca, columna y sacro; lleva la cadera atrás sin que se despegue ningún punto.', alt: 'Bisagra con manos en la cadera' },
  { id: 'talones-1-pierna', name: 'Elevación de talones a 1 pierna', cat: 'Preventivo', img: 'Standing_Calf_Raises', muscles: 'Gemelos, sóleo, tobillo', cue: 'En un escalón y con apoyo de una mano, baja el talón completo y sube a la punta con pausa arriba.', alt: 'Elevación de talones con dos piernas y mancuerna' },
  // Preventivo
  { id: 'tibiales-pared', name: 'Tibiales en pared', cat: 'Preventivo', img: 'Tibialis_Wall_Raise', muscles: 'Tibial anterior', cue: 'Espalda en la pared con pies adelante, sube las puntas del pie sin despegar talones.', alt: 'Caminar en talones' },
  { id: 'puente-1-pierna', name: 'Puente a 1 pierna', cat: 'Preventivo', img: 'Single_Leg_Glute_Bridge', muscles: 'Glúteo, isquios', cue: 'Una pierna estirada, sube la cadera sin que se incline hacia un lado.', alt: 'Puente con dos piernas y pausa' },
];

export const EX_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
