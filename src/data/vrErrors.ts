/**
 * Configuration des 8 erreurs de dressage à détecter dans la scène VR.
 *
 * AXES Three.js vs Blender :
 *   Blender  →  Three.js
 *   X        →  X  (inchangé)
 *   Y        →  Z  (profondeur)
 *   Z        →  Y  (hauteur)
 *
 * Les coordonnées ci-dessous sont déjà en repère Three.js (Y-up).
 * Les marges et dimensions maximales des hitboxes sont exprimées en mètres.
 */

export type LocalizedText = Record<'fr' | 'en', string>;

export interface VRError {
  id: string;
  /** Stable English identifier for analytics payloads. */
  analyticsId: string;
  name: LocalizedText;
  description: LocalizedText;
  /** Stable English label for analytics; never display this value in the UI. */
  analyticsName: string;
  /** Position [x, y, z] en repère Three.js (Y-up) */
  position: [number, number, number];
  /** Type de hitbox ; les erreurs mesh sont utilisées par défaut. */
  hitbox?: 'mesh' | 'sphere';
  /** Rayon de la hitbox sphérique en mètres */
  radius: number;
  /** Marge ajoutée à chaque côté de la Box3 du mesh */
  padding?: number;
  /** Dimensions maximales de la hitbox [x, y, z] */
  maxHitboxSize?: [number, number, number];
  /** Nom de mesh à privilégier lors de la recherche dans le modèle */
  meshName?: string;
  /** Indice affiché dans le HUD (1-based) */
  index: number;
}

export const VR_ERRORS: VRError[] = [
  {
    id: 'assiette_pain_manquante',
    analyticsId: 'missing_bread_plate',
    name: {
      fr: 'Assiette à pain manquante',
      en: 'Missing bread plate',
    },
    description: {
      fr: 'L’assiette à pain est absente de son emplacement à gauche de l’assiette principale.',
      en: 'The bread plate is missing from its place to the left of the main plate.',
    },
    analyticsName: 'Missing bread plate',
    hitbox: 'sphere',
    position: [0.504842, -0.121325, 0.785407],
    radius: 0.1,
    index: 1,
  },
  {
    id: 'couteau_viande_tourne',
    analyticsId: 'meat_knife_wrong_orientation',
    name: {
      fr: 'Couteau à viande tourné',
      en: 'Meat knife facing the wrong way',
    },
    description: {
      fr: 'Le couteau à viande est orienté dans le mauvais sens à droite de l’assiette.',
      en: 'The meat knife on the right side of the plate is facing the wrong way.',
    },
    analyticsName: 'Meat knife facing the wrong way',
    position: [0.584425, 0.081668, 0.770997],
    meshName: 'Finnish_knife_1',
    padding: 0.012,
    maxHitboxSize: [0.26, 0.08, 0.08],
    radius: 0.09,
    index: 2,
  },
  {
    id: 'couteau_viande_excentre',
    analyticsId: 'meat_knife_too_low',
    name: {
      fr: 'Couteau à viande excentré vers le bas',
      en: 'Meat knife positioned too low',
    },
    description: {
      fr: 'Le couteau à viande est placé trop bas par rapport à l’assiette.',
      en: 'The meat knife is positioned too low relative to the plate.',
    },
    analyticsName: 'Meat knife positioned too low',
    position: [-0.591144, -0.082056, 0.770997],
    meshName: 'Finnish_knife_3',
    padding: 0.012,
    maxHitboxSize: [0.26, 0.08, 0.08],
    radius: 0.09,
    index: 3,
  },
  {
    id: 'serviette_tournee_1',
    analyticsId: 'napkin_wrong_orientation_1',
    name: {
      fr: 'Serviette tournée (1/2)',
      en: 'Napkin facing the wrong way (1/2)',
    },
    description: {
      fr: 'La serviette est tournée dans le mauvais sens à côté de cette assiette.',
      en: 'The napkin beside this place setting is facing the wrong way.',
    },
    analyticsName: 'Napkin facing the wrong way (1/2)',
    position: [-0.591144, 0.005137, 0.770997],
    meshName: 'napkin_Baked001',
    padding: 0.012,
    maxHitboxSize: [0.26, 0.08, 0.08],
    radius: 0.1,
    index: 4,
  },
  {
    id: 'serviette_tournee_2',
    analyticsId: 'napkin_wrong_orientation_2',
    name: {
      fr: 'Serviette tournée (2/2)',
      en: 'Napkin facing the wrong way (2/2)',
    },
    description: {
      fr: 'La serviette est tournée dans le mauvais sens à côté de cette assiette.',
      en: 'The napkin beside this place setting is facing the wrong way.',
    },
    analyticsName: 'Napkin facing the wrong way (2/2)',
    position: [0.00374, 0.602481, 0.770997],
    meshName: 'napkin_Baked',
    padding: 0.012,
    maxHitboxSize: [0.18, 0.08, 0.26],
    radius: 0.1,
    index: 5,
  },
  {
    id: 'verre_eau_exterieur',
    analyticsId: 'water_glass_too_far_out',
    name: {
      fr: "Verre d'eau vers l'extérieur",
      en: 'Water glass too far out',
    },
    description: {
      fr: 'Le verre d’eau est décalé vers l’extérieur au lieu d’être aligné avec le couvert.',
      en: 'The water glass is too far out instead of being aligned with the place setting.',
    },
    analyticsName: 'Water glass too far out',
    position: [-0.46021, -0.190881, 0.770997],
    meshName: 'SM_Glass_2',
    padding: 0.02,
    maxHitboxSize: [0.15, 0.26, 0.15],
    radius: 0.09,
    index: 6,
  },
  {
    id: 'fourchette_dessert_interieur',
    analyticsId: 'dessert_fork_too_far_in',
    name: {
      fr: "Fourchette de dessert à l'intérieur",
      en: 'Dessert fork too far in',
    },
    description: {
      fr: 'La fourchette à dessert est placée trop à l’intérieur du couvert.',
      en: 'The dessert fork is positioned too far inside the place setting.',
    },
    analyticsName: 'Dessert fork too far in',
    position: [0.006946, -0.517196, 0.770997],
    meshName: 'fork_3',
    padding: 0.012,
    maxHitboxSize: [0.18, 0.06, 0.08],
    radius: 0.09,
    index: 7,
  },
  {
    id: 'decoration_non_centree',
    analyticsId: 'off_center_centerpiece',
    name: {
      fr: 'Décoration non-centrée',
      en: 'Off-center centerpiece',
    },
    description: {
      fr: 'La décoration centrale est décalée par rapport au centre de la table.',
      en: 'The centerpiece is offset from the center of the table.',
    },
    analyticsName: 'Off-center centerpiece',
    position: [0.0, 0.0, 0.770997],
    meshName: 'Leaf_',
    padding: 0.02,
    maxHitboxSize: [0.16, 0.16, 0.16],
    radius: 0.15,
    index: 8,
  },
];

export const TOTAL_ERRORS = VR_ERRORS.length;
