/**
 * Image mode ("spot the mistake" on real photos).
 *
 * Positions are in percent of the displayed photo:
 *   x = % of the width from the left, y = % of the height from the top,
 *   r = radius in % of the width.
 * Press H in the game to show every hit zone (calibration mode, analytics off).
 *
 * The same information is mirrored in public/images/game/labels.json for AI agents.
 */
import type { LocalizedText } from './vrErrors';

export interface HitZone {
  x: number;
  y: number;
  r: number;
}

export interface ImageMistake {
  id: string;
  /** Stable English identifier for analytics payloads. */
  analyticsId: string;
  name: LocalizedText;
  explanation: LocalizedText;
  /** One mistake can be found in several places (e.g. a glass missing at each seat). */
  zones: HitZone[];
}

interface BaseRound {
  id: string;
  analyticsId: string;
  image: string;
  /** Photo of the same table set correctly, shown after the round. */
  correctImage?: string;
}

export interface SpotRound extends BaseRound {
  kind: 'spot';
  prompt: LocalizedText;
  mistakes: ImageMistake[];
}

export interface YesNoRound extends BaseRound {
  kind: 'yesno';
  question: LocalizedText;
  answer: boolean;
  explanation: LocalizedText;
}

export type ImageRound = SpotRound | YesNoRound;

const DIR = '/images/game';

export const IMAGE_ROUNDS: ImageRound[] = [
  {
    kind: 'yesno',
    id: 'round1_silence_cloth',
    analyticsId: 'silence_cloth_before_tablecloth',
    image: `${DIR}/round1_question_silence-cloth-before-tablecloth.jpg`,
    correctImage: `${DIR}/round1_correct_tablecloth-on-top.jpg`,
    question: {
      en: 'Is the tablecloth the first thing you put on the table?',
      fr: 'La première chose à poser sur la table, c’est la nappe ?',
    },
    answer: false,
    explanation: {
      en: 'No. The silence cloth (molleton) goes on first. It protects the table from wine stains, stops the tablecloth from slipping and muffles the noise of plates and glasses. The tablecloth goes on top.',
      fr: 'Non. On pose d’abord le molleton : il protège la table des taches de vin, empêche la nappe de glisser et étouffe le bruit de la vaisselle. La nappe se pose ensuite par-dessus.',
    },
  },
  {
    kind: 'yesno',
    id: 'round2_tray',
    analyticsId: 'tray_carrying',
    image: `${DIR}/round2_error_tray-held-with-two-hands-by-edges.jpg`,
    correctImage: `${DIR}/round2_correct_tray-on-fingertips-centered.jpg`,
    question: {
      en: 'Is this tray being carried correctly?',
      fr: 'Ce plateau est-il bien porté ?',
    },
    answer: false,
    explanation: {
      en: 'No. A tray is never held with two hands by the edges. Carry it with one hand only, flat under its center on your fingertips, arm bent. Your other hand stays free to serve and open doors.',
      fr: 'Non. Un plateau ne se tient jamais à deux mains par les bords. Il se porte d’une seule main, à plat sous le centre, sur le bout des doigts, bras plié. L’autre main reste libre pour servir et ouvrir les portes.',
    },
  },
  {
    kind: 'spot',
    id: 'round3_bread_plate',
    analyticsId: 'bread_plate',
    image: `${DIR}/round3_error_missing-bread-plate-left.jpg`,
    correctImage: `${DIR}/round3-4_correct_full-place-setting.jpg`,
    prompt: {
      en: 'Something is missing from the place setting in front of you. Click where it should be.',
      fr: 'Il manque quelque chose au couvert devant vous. Cliquez là où il devrait être.',
    },
    mistakes: [
      {
        id: 'missing_bread_plate',
        analyticsId: 'missing_bread_plate_left',
        name: {
          en: 'Missing bread plate',
          fr: 'Assiette à pain manquante',
        },
        explanation: {
          en: 'The bread plate goes on the left, above the forks. Rule of thumb: solids on the left (bread, forks), liquids on the right (glasses). The plate you see on the right belongs to the next guest.',
          fr: 'L’assiette à pain se place à gauche, au-dessus des fourchettes. Règle simple : les solides à gauche (pain, fourchettes), les liquides à droite (verres). L’assiette visible à droite est celle du voisin.',
        },
        zones: [{ x: 9, y: 53, r: 12 }],
      },
    ],
  },
  {
    kind: 'spot',
    id: 'round4_water_glass',
    analyticsId: 'water_glass_alignment',
    image: `${DIR}/round4_error_water-glass-not-above-knife-tip.jpg`,
    correctImage: `${DIR}/round3-4_correct_full-place-setting.jpg`,
    prompt: {
      en: 'Find the mistake on the place setting in front of you.',
      fr: 'Trouvez l’erreur sur le couvert devant vous.',
    },
    mistakes: [
      {
        id: 'water_glass_not_aligned',
        analyticsId: 'water_glass_not_above_knife_tip',
        name: {
          en: 'Water glass not lined up with the knife tip',
          fr: 'Verre à eau pas aligné avec la pointe du couteau',
        },
        explanation: {
          en: 'The water glass sits right above the tip of the main knife. The other glasses are lined up from there.',
          fr: 'Le verre à eau se place juste au-dessus de la pointe du grand couteau. Les autres verres s’alignent à partir de lui.',
        },
        zones: [
          { x: 60, y: 47.5, r: 9 },
          { x: 61.7, y: 63, r: 6 },
        ],
      },
    ],
  },
  {
    kind: 'spot',
    id: 'round5_glasses_salt_pepper',
    analyticsId: 'glasses_and_condiments',
    image: `${DIR}/round5_error_missing-water-glasses_missing-salt-pepper.jpg`,
    correctImage: `${DIR}/round5_correct_water-glasses-and-salt-pepper.jpg`,
    prompt: {
      en: 'This table has 2 mistakes: 2 things are missing. Click where they should be.',
      fr: 'Cette table contient 2 erreurs : 2 éléments manquent. Cliquez là où ils devraient être.',
    },
    mistakes: [
      {
        id: 'missing_water_glasses',
        analyticsId: 'missing_water_glasses',
        name: {
          en: 'Missing water glasses',
          fr: 'Verres à eau manquants',
        },
        explanation: {
          en: 'Every place needs a water glass, set above the tip of the knife.',
          fr: 'Chaque place doit avoir un verre à eau, posé au-dessus de la pointe du couteau.',
        },
        // One zone above each of the 4 knives: clicking any of them finds the mistake once.
        zones: [
          { x: 38.7, y: 71.25, r: 4.5 },
          { x: 25, y: 58.75, r: 4.5 },
          { x: 52.5, y: 53.75, r: 4.5 },
          { x: 70, y: 60.6, r: 4.5 },
        ],
      },
      {
        id: 'missing_salt_pepper',
        analyticsId: 'missing_salt_and_pepper',
        name: {
          en: 'Missing salt and pepper',
          fr: 'Sel et poivre absents',
        },
        explanation: {
          en: 'Salt and pepper go in the center of the table, within reach of every guest.',
          fr: 'Le sel et le poivre se placent au centre de la table, à portée de tous les convives.',
        },
        zones: [{ x: 52.5, y: 69.4, r: 8.5 }],
      },
    ],
  },
  {
    kind: 'spot',
    id: 'round6_bottle_coaster',
    analyticsId: 'bottle_coaster',
    image: `${DIR}/round6_error_missing-bottle-coaster.jpg`,
    correctImage: `${DIR}/round6_correct_bottle-coaster-in-center.jpg`,
    prompt: {
      en: 'Something is missing in the center of this table. Click where it should be.',
      fr: 'Il manque quelque chose au centre de cette table. Cliquez là où il devrait être.',
    },
    mistakes: [
      {
        id: 'missing_bottle_coaster',
        analyticsId: 'missing_bottle_coaster',
        name: {
          en: 'Missing bottle coaster',
          fr: 'Dessous de bouteille manquant',
        },
        explanation: {
          en: 'A bottle coaster goes in the center of the table so the wine bottle never stains the tablecloth.',
          fr: 'Un dessous de bouteille se place au centre de la table pour que la bouteille de vin ne tache pas la nappe.',
        },
        zones: [{ x: 52, y: 59, r: 15 }],
      },
    ],
  },
];

export const TOTAL_IMAGE_ROUNDS = IMAGE_ROUNDS.length;

export const TOTAL_IMAGE_MISTAKES = IMAGE_ROUNDS.reduce(
  (sum, round) => sum + (round.kind === 'spot' ? round.mistakes.length : 0),
  0,
);

export const TOTAL_YESNO_QUESTIONS = IMAGE_ROUNDS.filter((round) => round.kind === 'yesno').length;
