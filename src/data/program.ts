/**
 * Programa de 32 semanas en 6 fases.
 * Un paso (Step) es una postura sostenida o un flujo de posturas encadenadas por respiración.
 */
export type Breath = 'in' | 'out';
export interface FlowItem { p: string; b: Breath | number } // number = respiraciones sostenidas
export interface Step {
  pose?: string;            // postura sostenida
  flow?: FlowItem[];        // o flujo encadenado
  label?: string;           // nombre del flujo
  breaths?: number;         // respiraciones (si no se indica, usa las de la semana)
  secs?: number;            // o segundos fijos
  stretch?: boolean;        // usa el tiempo de estiramiento de la fase
  sides?: boolean;          // derecho e izquierdo
  reps?: number;            // repeticiones
}
export type SessionKind = 'activa' | 'flexibilidad' | 'caderas' | 'yin' | 'restaurativa' | 'respiracion' | 'libre';
export interface Session {
  id: string;
  code: string;
  name: string;
  focus: string;
  kind: SessionKind;
  steps: Step[];
  warmup?: boolean;
  cooldown?: boolean;
  breathTech?: string;      // técnica de respiración inicial
}
export interface Phase {
  n: number;
  name: string;
  weeks: [number, number];
  minutes: string;
  focus: string;
  holds: number[];          // respiraciones por semana dentro de la fase
  stretch: number;          // segundos por estiramiento
  savasana: number;         // segundos de savasana
  breath: { tech: string; secs: number };
  schedule: (string | null)[]; // lunes..domingo: código de sesión, 'flex' o null
  sessions: Session[];
  advance: string;
}

const s = (pose: string, o: Partial<Step> = {}): Step => ({ pose, ...o });
const flow = (label: string, items: [string, Breath | number][], o: Partial<Step> = {}): Step => ({
  label,
  flow: items.map(([p, b]) => ({ p, b })),
  ...o,
});

export const SUN_MOD = flow('Saludo al sol modificado', [
  ['montana-brazos-arriba', 'in'], ['flexion-pie-rodillas-dobladas', 'out'], ['media-flexion', 'in'],
  ['estocada-baja', 'out'], ['plancha-rodillas', 'in'], ['cobra-baja', 'out'], ['cobra-baja', 'in'],
  ['perro-rodillas-dobladas', 'out'], ['estocada-baja', 'in'], ['flexion-pie-rodillas-dobladas', 'out'],
  ['montana-brazos-arriba', 'in'], ['montana', 'out'],
]);
export const SUN_A = flow('Saludo al sol A', [
  ['montana-brazos-arriba', 'in'], ['flexion-pie-rodillas-dobladas', 'out'], ['media-flexion', 'in'],
  ['chaturanga', 'out'], ['perro-boca-arriba', 'in'], ['perro-boca-abajo', 5],
  ['media-flexion', 'in'], ['flexion-pie-rodillas-dobladas', 'out'], ['montana-brazos-arriba', 'in'], ['montana', 'out'],
]);
export const SUN_B = flow('Saludo al sol B', [
  ['silla', 'in'], ['flexion-pie-rodillas-dobladas', 'out'], ['media-flexion', 'in'], ['chaturanga', 'out'],
  ['perro-boca-arriba', 'in'], ['perro-boca-abajo', 'out'], ['guerrero-1', 3], ['chaturanga', 'out'],
  ['perro-boca-arriba', 'in'], ['perro-boca-abajo', 5], ['media-flexion', 'in'],
  ['flexion-pie-rodillas-dobladas', 'out'], ['silla', 'in'], ['montana', 'out'],
]);
const WARRIOR_FLOW = flow('Flujo de guerreros', [
  ['guerrero-1', 3], ['guerrero-2', 3], ['guerrero-inverso', 'in'], ['angulo-lateral', 3],
  ['plancha', 'in'], ['chaturanga', 'out'], ['perro-boca-arriba', 'in'], ['perro-boca-abajo', 'out'],
  ['triangulo', 3], ['media-luna', 3], ['piramide', 3],
], { sides: true });

/* ---------- Sesiones libres (todas las fases) ---------- */
export const HIPS: Session = {
  id: 'caderas', code: 'Caderas', name: 'Abrir caderas', focus: '9 posturas que abren y luego cierran la cadera', kind: 'caderas', warmup: true, cooldown: true,
  steps: [
    s('guerrero-creciente', { sides: true }), s('guerrero-2', { sides: true }), s('estocada-brazos-arriba', { sides: true }),
    s('lagarto', { sides: true, stretch: true }), s('rana', { stretch: true }), s('angulo-cerrado-flexion', { stretch: true }),
    s('media-paloma-flexion', { sides: true, stretch: true }), s('cara-de-vaca-flexion', { sides: true, stretch: true }),
    s('torsion-columna', { sides: true }),
  ],
};
export const YIN: Session = {
  id: 'yin', code: 'Yin', name: 'Yin profundo', focus: 'Posturas largas con músculos relajados', kind: 'yin',
  steps: [
    s('mariposa-yin', { secs: 180 }), s('rana', { secs: 150 }), s('dragon', { sides: true, secs: 120 }),
    s('cisne', { sides: true, secs: 150 }), s('oruga', { secs: 180 }), s('foca', { secs: 90 }),
    s('banana', { sides: true, secs: 120 }), s('torsion-acostada', { sides: true, secs: 120 }), s('savasana', { secs: 240 }),
  ],
};
export const RESTORE: Session = {
  id: 'restaurativa', code: 'Descanso', name: 'Restaurativa', focus: 'Para días de cansancio o estrés', kind: 'restaurativa',
  steps: [
    s('nino-cojin', { secs: 300 }), s('mariposa-reclinada', { secs: 300 }), s('torsion-apoyada', { sides: true, secs: 180 }),
    s('puente-apoyado', { secs: 240 }), s('piernas-en-la-pared', { secs: 300 }), s('savasana-cojin', { secs: 300 }),
  ],
};
export const FULLBODY: Session = {
  id: 'cuerpo-completo', code: '15 min', name: 'Estiramiento de cuerpo completo', focus: 'De la cabeza a los pies, ideal después de estar sentado', kind: 'flexibilidad',
  steps: [
    s('oreja-al-hombro', { sides: true, secs: 40 }), s('brazo-cruzado', { sides: true, secs: 40 }), s('triceps', { sides: true, secs: 40 }),
    s('manos-atras', { secs: 45 }), s('munecas', { secs: 45 }), s('inclinacion-lateral', { sides: true, secs: 40 }),
    s('perro-rodillas-dobladas', { secs: 45 }), s('estocada-baja', { sides: true, secs: 45 }), s('cuadriceps-de-lado', { sides: true, secs: 45 }),
    s('figura-4', { sides: true, secs: 45 }), s('mariposa', { secs: 60 }), s('torsion-acostada', { sides: true, secs: 45 }),
    s('talones-dedos', { secs: 45 }),
  ],
};
export const BREATH_SESSIONS: Session[] = [
  { id: 'resp-abdominal', code: 'Respira', name: 'Respiración abdominal', focus: 'Inhala 4, exhala 6 · calma el sistema nervioso', kind: 'respiracion', breathTech: 'abdominal', steps: [] },
  { id: 'resp-cuadrada', code: 'Respira', name: 'Respiración cuadrada', focus: 'Inhala 4, retén 4, exhala 4, retén 4', kind: 'respiracion', breathTech: 'cuadrada', steps: [] },
  { id: 'resp-retencion', code: 'Respira', name: 'Respiración con retención', focus: 'Inhala 4, retén 4, exhala 6', kind: 'respiracion', breathTech: 'retencion', steps: [] },
  { id: 'resp-alterna', code: 'Respira', name: 'Respiración alterna', focus: 'Nadi Shodhana · equilibra y concentra', kind: 'respiracion', breathTech: 'alterna', steps: [] },
  { id: 'resp-kapalabhati', code: 'Respira', name: 'Kapalabhati', focus: 'Exhalaciones fuertes · energiza (no en embarazo ni presión alta)', kind: 'respiracion', breathTech: 'kapalabhati', steps: [] },
];
export const MEDITATIONS: Session[] = [5, 10, 15, 20].map((m) => ({
  id: `meditacion-${m}`, code: `${m} min`, name: `Meditación de ${m} minutos`, focus: 'Cuenco al empezar, campana al faltar 1 minuto', kind: 'libre' as const,
  steps: [s('sentado-piernas-cruzadas', { secs: m * 60 })],
}));

/* ---------- Fases ---------- */
export const PHASES: Phase[] = [
  {
    n: 1, name: 'Fundamentos', weeks: [1, 3], minutes: '12–15 min', focus: 'Respiración y posturas base',
    holds: [3, 5, 7], stretch: 30, savasana: 120, breath: { tech: 'abdominal', secs: 180 },
    schedule: ['A', 'flex', 'B', 'flex', 'C', 'caderas', null],
    advance: 'Completa al menos 7 de 9 sesiones y que la mayoría se sientan cómodas.',
    sessions: [
      { id: 'f1a', code: 'A', name: 'Respirar y moverse', focus: 'Posturas base y respiración', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('montana'), s('mesa-brazo-pierna', { sides: true }), s('nino'), s('perro-rodillas-dobladas', { reps: 2 }), s('esfinge', { reps: 2 }), s('nino')] },
      { id: 'f1b', code: 'B', name: 'Piernas y caderas', focus: 'Movilidad de cadera y parte trasera de las piernas', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('montana-brazos-arriba'), s('inclinacion-lateral', { sides: true }), s('flexion-pie-rodillas-dobladas', { reps: 2 }), s('estocada-baja', { sides: true }), s('mariposa'), s('isquiotibiales-cinturon', { sides: true })] },
      { id: 'f1c', code: 'C', name: 'Espalda y hombros', focus: 'Columna, cuello y hombros', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('oreja-al-hombro', { sides: true }), s('hilo-en-la-aguja', { sides: true }), s('esfinge', { reps: 2 }), s('nino'), s('puente', { reps: 3 }), s('piernas-en-la-pared', { secs: 120 })] },
      { id: 'f1flex', code: 'Flex', name: 'Flexibilidad diaria', focus: '10 minutos para los días sin sesión', kind: 'flexibilidad',
        steps: [s('isquiotibiales-cinturon', { sides: true, stretch: true }), s('mariposa', { stretch: true }), s('estocada-baja', { sides: true, stretch: true }), s('esfinge', { stretch: true }), s('torsion-acostada', { sides: true, stretch: true }), s('hilo-en-la-aguja', { sides: true, stretch: true })] },
    ],
  },
  {
    n: 2, name: 'Movilidad', weeks: [4, 6], minutes: '20–25 min', focus: 'Saludo al sol, caderas y columna',
    holds: [5, 6, 8], stretch: 45, savasana: 180, breath: { tech: 'ujjayi', secs: 180 },
    schedule: ['A', 'flex', 'B', 'flex', 'C', 'D', 'caderas'],
    advance: 'Completa al menos 10 de 12 sesiones.',
    sessions: [
      { id: 'f2a', code: 'A', name: 'Saludo al sol', focus: 'Tu primera secuencia completa', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_MOD, reps: 3 }, s('guerrero-1', { sides: true }), s('guerrero-2', { sides: true }), s('perro-boca-abajo', { reps: 2 }), s('nino')] },
      { id: 'f2b', code: 'B', name: 'Caderas abiertas', focus: 'Abre la cadera desde todos los ángulos', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('estocada-brazos-arriba', { sides: true }), s('media-separacion', { sides: true }), s('guirnalda', { reps: 2 }), s('figura-4', { sides: true }), s('mariposa'), s('torsion-sentada', { sides: true })] },
      { id: 'f2c', code: 'C', name: 'Columna fuerte y flexible', focus: 'Extensiones suaves de espalda', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('esfinge'), s('cobra-baja', { reps: 3 }), s('langosta', { reps: 3 }), s('nino'), s('puente', { reps: 3 }), s('bebe-feliz')] },
      { id: 'f2d', code: 'D', name: 'Flexibilidad larga', focus: '25 minutos de estiramientos', kind: 'flexibilidad', warmup: true,
        steps: [s('pinza-cinturon', { reps: 2, stretch: true }), s('cabeza-a-rodilla', { sides: true, stretch: true }), s('angulo-abierto', { reps: 2, stretch: true }), s('figura-4', { sides: true, stretch: true }), s('cuadriceps-de-lado', { sides: true, stretch: true }), s('brazos-aguila', { sides: true, secs: 30 }), s('gomukhasana-brazos', { sides: true, secs: 30 }), s('savasana', { secs: 120 })] },
      { id: 'f2flex', code: 'Flex', name: 'Flexibilidad diaria', focus: '10 minutos para los días sin sesión', kind: 'flexibilidad',
        steps: [s('pinza-cinturon', { stretch: true }), s('figura-4', { sides: true, stretch: true }), s('estocada-brazos-arriba', { sides: true, stretch: true }), s('angulo-abierto', { stretch: true }), s('cobra-baja', { stretch: true }), s('torsion-sentada', { sides: true, stretch: true })] },
    ],
  },
  {
    n: 3, name: 'Fuerza y equilibrio', weeks: [7, 9], minutes: '30 min', focus: 'Posturas de pie, core y brazos',
    holds: [5, 8, 10], stretch: 60, savasana: 300, breath: { tech: 'cuadrada', secs: 180 },
    schedule: ['A', 'B', 'C', 'flex', 'D', 'E', 'caderas'],
    advance: 'Completa al menos 12 de 15 sesiones y mantén el árbol 30 s por lado.',
    sessions: [
      { id: 'f3a', code: 'A', name: 'Equilibrio de pie', focus: 'Concentración y piernas fuertes', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('montana'), s('arbol', { sides: true, reps: 2 }), s('silla', { reps: 3 }), s('guerrero-3-pared', { sides: true }), s('media-luna', { sides: true }), s('aguila', { sides: true })] },
      { id: 'f3b', code: 'B', name: 'Core y brazos', focus: 'Fuerza para las fases avanzadas', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_MOD, reps: 3 }, s('plancha', { reps: 3 }), s('plancha-lateral-rodilla', { sides: true, reps: 2 }), s('bote-rodillas', { reps: 3 }), s('delfin', { reps: 2 }), s('chaturanga-rodillas', { reps: 5, breaths: 1 })] },
      { id: 'f3c', code: 'C', name: 'Triángulos y torsiones', focus: 'Posturas de pie abiertas', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('angulo-lateral', { sides: true }), s('triangulo', { sides: true }), s('piramide', { sides: true }), s('silla-torsion', { sides: true }), s('torsion-columna', { sides: true })] },
      { id: 'f3d', code: 'D', name: 'Flexibilidad intermedia', focus: '30 minutos de apertura', kind: 'flexibilidad', warmup: true,
        steps: [s('lagarto', { sides: true, stretch: true }), s('paloma-cojin', { sides: true, stretch: true }), s('pinza-cinturon', { reps: 2, stretch: true }), s('guirnalda', { stretch: true }), s('puente', { reps: 3, breaths: 8 }), s('camello-espalda-baja', { reps: 3, breaths: 5 }), s('gomukhasana-brazos', { sides: true, stretch: true }), s('savasana', { secs: 180 })] },
      { id: 'f3e', code: 'E', name: 'Saludos y caderas', focus: '5 saludos al sol y apertura', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_MOD, reps: 5 }, s('lagarto', { sides: true, stretch: true }), s('paloma-cojin', { sides: true, stretch: true })] },
      { id: 'f3flex', code: 'Flex', name: 'Flexibilidad diaria', focus: '10 minutos para los días sin sesión', kind: 'flexibilidad',
        steps: [s('pinza-cinturon', { stretch: true }), s('paloma-cojin', { sides: true, stretch: true }), s('cuadriceps-de-lado', { sides: true, stretch: true }), s('guirnalda', { stretch: true }), s('puente', { breaths: 8 }), s('gomukhasana-brazos', { sides: true, stretch: true })] },
    ],
  },
  {
    n: 4, name: 'Flujo', weeks: [10, 12], minutes: '40 min', focus: 'Secuencias continuas estilo vinyasa',
    holds: [5, 8, 8], stretch: 90, savasana: 300, breath: { tech: 'alterna', secs: 300 },
    schedule: ['A', 'B', 'flex', 'C', 'D', 'E', 'caderas'],
    advance: 'Completa al menos 12 de 15 sesiones y haz la prueba de flexibilidad de la semana 12.',
    sessions: [
      { id: 'f4a', code: 'A', name: 'Saludos al sol', focus: 'Saludo A y B sincronizados con la respiración', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_A, reps: 5 }, { ...SUN_B, reps: 3 }, s('pinza-cinturon', { secs: 90 })] },
      { id: 'f4b', code: 'B', name: 'Flujo de guerreros', focus: 'Guerreros encadenados de cada lado', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_A, reps: 2 }, { ...WARRIOR_FLOW, reps: 2 }] },
      { id: 'f4c', code: 'C', name: 'Equilibrios y core', focus: 'Sin apoyo de pared', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('arbol', { sides: true }), s('guerrero-3', { sides: true, reps: 2 }), s('media-luna', { sides: true }), s('plancha-lateral', { sides: true, reps: 2 }), s('bote', { reps: 3 }), s('cuervo-preparacion', { reps: 3, breaths: 3 })] },
      { id: 'f4d', code: 'D', name: 'Apertura profunda', focus: 'Caderas y espalda al máximo', kind: 'flexibilidad', warmup: true,
        steps: [s('lagarto', { sides: true, stretch: true }), s('media-paloma-flexion', { sides: true, stretch: true }), s('media-separacion', { sides: true, stretch: true }), s('estocada-pie-trasero', { sides: true, secs: 60 }), s('camello-espalda-baja', { reps: 3, breaths: 5 }), s('rueda', { reps: 2, breaths: 3 }), s('savasana', { secs: 180 })] },
      { id: 'f4e', code: 'E', name: 'Práctica completa', focus: '40 minutos de principio a fin', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_A, reps: 3 }, { ...SUN_B, reps: 2 }, WARRIOR_FLOW, s('arbol', { sides: true }), s('guerrero-3', { sides: true }), s('bote', { reps: 2 }), s('plancha-lateral', { sides: true }), s('media-paloma-flexion', { sides: true, stretch: true }), s('pinza-cinturon', { stretch: true }), s('puente', { reps: 2 })] },
      { id: 'f4flex', code: 'Flex', name: 'Flexibilidad diaria', focus: '10 minutos para los días sin sesión', kind: 'flexibilidad',
        steps: [s('media-separacion', { sides: true, stretch: true }), s('media-paloma-flexion', { sides: true, stretch: true }), s('estocada-pie-trasero', { sides: true, secs: 60 }), s('angulo-abierto', { stretch: true }), s('pecho-al-piso', { stretch: true })] },
    ],
  },
  {
    n: 5, name: 'Intermedio', weeks: [13, 20], minutes: '45–60 min', focus: 'Primeras invertidas, cuervo y rueda',
    holds: [5, 5, 5, 5, 8, 8, 8, 8], stretch: 90, savasana: 300, breath: { tech: 'kapalabhati', secs: 300 },
    schedule: ['A', 'B', 'C', null, 'D', 'yin', 'flex'],
    advance: 'Parada de cabeza contra la pared 30 s, cuervo 10 s, rueda 5 respiraciones y manos a los pies en la pinza.',
    sessions: [
      { id: 'f5a', code: 'A', name: 'Posturas de pie avanzadas', focus: 'Amarres y torsiones de pie', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_A, reps: 5 }, { ...SUN_B, reps: 3 }, s('angulo-lateral-atado', { sides: true }), s('triangulo-invertido', { sides: true }), s('media-luna-invertida', { sides: true }), s('mano-a-pie', { sides: true }), s('silla-torsion', { sides: true })] },
      { id: 'f5b', code: 'B', name: 'Invertidas', focus: 'Sigue la progresión con pared', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('delfin', { reps: 3 }), s('parada-cabeza-preparacion', { reps: 3, breaths: 3 }), s('l-pared', { reps: 2, breaths: 4 }), s('nino'), s('vela', { secs: 60 }), s('arado', { secs: 30 }), s('pez', { breaths: 5 })] },
      { id: 'f5c', code: 'C', name: 'Equilibrios sobre los brazos', focus: 'Cuervo y core', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('munecas', { secs: 60 }), s('plancha-lateral', { sides: true, reps: 2 }), s('bote', { reps: 5, breaths: 3 }), s('cuervo', { reps: 5, breaths: 2 }), s('chaturanga', { reps: 3, breaths: 1 })] },
      { id: 'f5d', code: 'D', name: 'Extensiones', focus: 'Arco, camello y rueda', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('langosta', { reps: 3 }), s('arco', { reps: 3 }), s('camello', { reps: 3 }), s('rueda', { reps: 4, breaths: 3 }), s('bailarin', { sides: true }), s('torsion-acostada', { sides: true }), s('nino')] },
      { id: 'f5flex', code: 'Flex', name: 'Flexibilidad diaria', focus: '15 minutos para los días sin sesión', kind: 'flexibilidad',
        steps: [s('media-separacion', { sides: true, stretch: true }), s('media-paloma-flexion', { sides: true, stretch: true }), s('heroe', { stretch: true }), s('puerta', { sides: true, secs: 45 }), s('angulo-abierto', { stretch: true }), s('oracion-invertida', { secs: 45 })] },
    ],
  },
  {
    n: 6, name: 'Avanzado', weeks: [21, 32], minutes: '60–75 min', focus: 'Invertidas libres, equilibrios de brazos y splits',
    holds: Array(12).fill(8), stretch: 90, savasana: 300, breath: { tech: 'alterna', secs: 600 },
    schedule: ['A', 'B', 'C', 'yin', 'D', 'E', 'medita'],
    advance: 'Esta fase no termina: repítela cambiando las posturas pico.',
    sessions: [
      { id: 'f6a', code: 'A', name: 'Vinyasa avanzado', focus: 'Saludos y equilibrios encadenados', kind: 'activa', warmup: true, cooldown: true,
        steps: [{ ...SUN_A, reps: 5 }, { ...SUN_B, reps: 5 }, flow('Guerrero III a split de pie', [['guerrero-3', 3], ['media-luna', 3], ['split-de-pie', 3]], { sides: true }), s('ave-del-paraiso', { sides: true, reps: 2 }), s('media-luna-invertida', { sides: true }), s('mano-a-pie', { sides: true })] },
      { id: 'f6b', code: 'B', name: 'Invertidas', focus: 'Cabeza, antebrazos y manos', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('delfin', { reps: 2 }), s('parada-cabeza', { secs: 60 }), s('nino'), s('parada-antebrazos', { reps: 2, breaths: 3 }), s('parada-manos', { reps: 3, breaths: 2 }), s('nino'), s('vela', { secs: 90 }), s('arado', { secs: 45 }), s('oreja-rodilla', { secs: 30 }), s('pez', { breaths: 5 })] },
      { id: 'f6c', code: 'C', name: 'Equilibrios sobre los brazos', focus: 'Cuervo lateral, luciérnaga, ocho ángulos', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('munecas', { secs: 60 }), s('cuervo', { reps: 5, breaths: 3 }), s('cuervo-lateral', { sides: true, reps: 3, breaths: 2 }), s('luciernaga', { reps: 3, breaths: 2 }), s('ocho-angulos', { sides: true, reps: 2, breaths: 2 }), s('grulla-volando', { sides: true, reps: 2, breaths: 2 }), s('plancha-lateral-pierna', { sides: true, reps: 2 })] },
      { id: 'f6d', code: 'D', name: 'Extensiones profundas', focus: 'Rueda, bailarín y rey paloma', kind: 'activa', warmup: true, cooldown: true,
        steps: [s('arco', { reps: 3 }), s('camello', { reps: 3 }), s('rueda', { reps: 5, breaths: 3 }), s('rueda-una-pierna', { sides: true, breaths: 2 }), s('bailarin', { sides: true }), s('rey-paloma', { sides: true }), s('pinza-cinturon', { secs: 90 })] },
      { id: 'f6e', code: 'E', name: 'Flexibilidad avanzada', focus: 'Splits, loto y compás', kind: 'flexibilidad', warmup: true,
        steps: [s('hanumanasana', { sides: true, stretch: true }), s('split-lateral', { stretch: true }), s('pinza-cinturon', { stretch: true }), s('loto', { sides: true, secs: 60 }), s('compas', { sides: true, reps: 2, breaths: 3 }), s('gomukhasana-completa', { sides: true, stretch: true }), s('heroe-reclinado', { stretch: true }), s('savasana', { secs: 180 })] },
    ],
  },
];

export const WARMUP: Step[] = [
  s('sentado-piernas-cruzadas', { secs: 40 }),
  flow('Gato-vaca', [['vaca', 'in'], ['gato', 'out']], { reps: 6 }),
  s('nino', { breaths: 3 }),
];
export const cooldown = (savasana: number): Step[] => [
  s('rodillas-al-pecho', { breaths: 4 }),
  s('torsion-acostada', { sides: true, breaths: 4 }),
  s('savasana', { secs: savasana }),
];

export const TOTAL_WEEKS = 32;
export const phaseOfWeek = (w: number) => PHASES.find((p) => w >= p.weeks[0] && w <= p.weeks[1]) ?? PHASES[PHASES.length - 1];
export const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DAY_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export const LIBRE: Session[] = [HIPS, YIN, RESTORE, FULLBODY, ...BREATH_SESSIONS, ...MEDITATIONS];
export const ALL_SESSIONS: Session[] = [...PHASES.flatMap((p) => p.sessions), ...LIBRE];
export const SESSION: Record<string, Session> = Object.fromEntries(ALL_SESSIONS.map((x) => [x.id, x]));

/** Sesión programada para un día dado de una fase. */
export function sessionForDay(phase: Phase, dayIdx: number): Session | null {
  const code = phase.schedule[dayIdx];
  if (!code) return null;
  if (code === 'flex') return phase.sessions.find((x) => x.code === 'Flex') ?? null;
  if (code === 'caderas') return HIPS;
  if (code === 'yin') return YIN;
  if (code === 'medita') return MEDITATIONS[1];
  return phase.sessions.find((x) => x.code === code) ?? null;
}

export const FLEX_TESTS = [
  { id: 'pie', name: 'Flexión de pie', unit: '', hint: '0 rodilla · 1 espinilla · 2 tobillo · 3 piso' },
  { id: 'alcance', name: 'Alcance sentado', unit: 'cm', hint: 'Distancia de los dedos a la pared (menos es mejor)' },
  { id: 'mariposa', name: 'Mariposa', unit: 'cm', hint: 'Rodilla al piso (menos es mejor)' },
  { id: 'hombroD', name: 'Hombros, derecha arriba', unit: 'cm', hint: 'Distancia entre dedos (negativo si se cruzan)' },
  { id: 'hombroI', name: 'Hombros, izquierda arriba', unit: 'cm', hint: 'Distancia entre dedos (negativo si se cruzan)' },
  { id: 'estocada', name: 'Estocada', unit: 'cm', hint: 'Cadera al piso (menos es mejor)' },
];

export const LIMITS = [
  { id: 'cuello', name: 'Cuello', skip: ['vela', 'arado', 'oreja-rodilla', 'parada-cabeza', 'parada-cabeza-preparacion', 'pez'] },
  { id: 'munecas', name: 'Muñecas', skip: ['parada-manos', 'l-pared', 'cuervo', 'cuervo-lateral', 'luciernaga', 'ocho-angulos', 'grulla-volando'] },
  { id: 'rodillas', name: 'Rodillas', skip: ['loto', 'heroe', 'heroe-reclinado', 'rana'] },
  { id: 'espalda', name: 'Espalda baja', skip: ['rueda', 'rueda-una-pierna', 'arco', 'rey-paloma', 'camello'] },
  { id: 'presion', name: 'Presión alta', skip: ['vela', 'arado', 'oreja-rodilla', 'parada-cabeza', 'parada-antebrazos', 'parada-manos', 'l-pared', 'parada-cabeza-preparacion'] },
  { id: 'embarazo', name: 'Embarazo', skip: ['vela', 'arado', 'oreja-rodilla', 'parada-cabeza', 'parada-antebrazos', 'parada-manos', 'l-pared', 'parada-cabeza-preparacion', 'langosta', 'arco', 'bote', 'bote-rodillas', 'cobra', 'cobra-baja', 'esfinge', 'torsion-columna', 'torsion-sentada'] },
];

export const LEVEL_TEST = [
  { q: 'Es mi primera vez o hace mucho que no practico', week: 1 },
  { q: 'Puedo hacer perro boca abajo 5 respiraciones sin molestias', week: 4 },
  { q: 'Hago 3 saludos al sol seguidos y el árbol 30 s por lado', week: 7 },
  { q: 'Sostengo la plancha 45 s y guerrero III 5 respiraciones', week: 10 },
  { q: 'Hago chaturanga completo 5 veces y puente 10 respiraciones', week: 13 },
  { q: 'Hago cuervo 10 s, parada de cabeza en pared 30 s y rueda', week: 21 },
];
