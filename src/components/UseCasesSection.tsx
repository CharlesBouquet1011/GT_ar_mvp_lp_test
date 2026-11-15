import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  HelpCircle, 
  Flame, 
  UserX, 
  ChevronRight, 
  Check, 
  Compass,
  Volume2,
  Clock
} from 'lucide-react';
import { analytics } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

interface UseCase {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  objectives: string[];
  difficulty: 'Fondamental' | 'Intermédiaire' | 'Maestria';
  timeEstimate: string;
  headsetSupport: string;
  icon: React.ElementType;
  mockHud: {
    title: string;
    metrics: { name: string; val: string }[];
    hint: string;
  };
}

const USE_CASES: UseCase[] = [
  {
    id: 'table-dressing',
    badge: 'Arts de la Table',
    title: 'Dressage de Table & Orfèvrerie',
    subtitle: 'Précision géométrique et symétrie protocolaire',
    description:
      'L’élève s’entraîne à positionner l’assiette de présentation, les couverts en argent massif, la verrerie en cristal (eau, blanc, rouge, champagne) et le pain avec une tolérance stricte de 2 millimètres.',
    objectives: [
      'Alignement à 2,0 cm du bord de table sans règle physique',
      'Axe diagonal parfait de la verrerie à 45 degrés',
      'Zéro frottement ni bruit de manipulation métallique',
    ],
    difficulty: 'Fondamental',
    timeEstimate: '10 min / table de 4',
    headsetSupport: 'Vision Pro & Meta Quest 3',
    icon: UtensilsCrossed,
    mockHud: {
      title: 'HUD Table Dressing (Précision 6DoF)',
      metrics: [
        { name: 'Écart bord', val: '2.0 cm (Tolérance: ±1mm)' },
        { name: 'Angle couteaux', val: '90.0° Parallèle' },
        { name: 'Empreintes doigts', val: '0 détectée' },
      ],
      hint: '« Le couteau à poisson doit pointer directement vers le pied du verre d’eau. »',
    },
  },
  {
    id: 'station-layout',
    badge: 'Ergonomie & Logistique',
    title: 'Mise en Place & Organisation Guéridon',
    subtitle: 'Optimisation de l’espace et économie gestuelle',
    description:
      'Structurer le meuble de service, le guéridon de flambage ou la desserte d’office. L’élève apprend à éliminer les pas inutiles et à avoir chaque pince, cuillère et linge à portée de main immédiate.',
    objectives: [
      'Disposition ergonomique des pinces et assiettes chaudes',
      'Réduction des trajets parasites entre office et salle (-35%)',
      'Respect strict des zones d’hygiène et débarrassage',
    ],
    difficulty: 'Intermédiaire',
    timeEstimate: '15 min de préparation',
    headsetSupport: 'Apple Vision Pro',
    icon: LayoutDashboard,
    mockHud: {
      title: 'Optimisation Spatiale du Poste',
      metrics: [
        { name: 'Zone de confort', val: 'Rayon 60 cm' },
        { name: 'Gestes superflus', val: 'Réduits de 42%' },
        { name: 'Flux de service', val: 'Sens horaire validé' },
      ],
      hint: '« Tout ustensile saisi plus de 3 fois doit être situé dans votre triangle d’or. »',
    },
  },
  {
    id: 'decision-points',
    badge: 'Réflexes & Savoir-Être',
    title: 'Points de Décision Critique',
    subtitle: 'Arbitrages instantanés en situation imprévue',
    description:
      'Le scénario introduit des incidents subtils générés aléatoirement : verre fêlé repéré au moment de verser, client signalant une allergie tardive ou vin présentant un léger goût de bouchon.',
    objectives: [
      'Réactivité sans panique ni perturbation du rythme de table',
      'Prise de décision selon la charte du palace sous 5 secondes',
      'Communication feutrée avec la cuisine et le sommelier',
    ],
    difficulty: 'Intermédiaire',
    timeEstimate: '8 min / scénario',
    headsetSupport: 'Meta Glasses / Vision Pro',
    icon: HelpCircle,
    mockHud: {
      title: 'Matrice de Choix Décisionnels',
      metrics: [
        { name: 'Temps de réaction', val: '2.8 sec' },
        { name: 'Décision retenue', val: 'Remplacement discret' },
        { name: 'Impact client', val: 'Neutre / Invisibilité' },
      ],
      hint: '« Ne jamais verbaliser l’incident devant l’ensemble de la tablée. »',
    },
  },
  {
    id: 'peak-hours',
    badge: 'Gestion du Stress',
    title: 'Heures de Pointe & Coup de Feu',
    subtitle: 'Gestion du tempo sous forte affluence',
    description:
      'Simulation d’un service complet de 60 couverts avec tables arrivant simultanément. L’étudiant doit hiérarchiser ses priorités : prise de commande, annonce en cuisine, service du pain et débarrassage.',
    objectives: [
      'Priorisation cognitive selon le niveau d’attente des tables',
      'Maintien d’une cadence calme et sereine malgré la cadence',
      'Synchronisation parfaite avec les autres rangs',
    ],
    difficulty: 'Maestria',
    timeEstimate: '25 min / service simulé',
    headsetSupport: 'Apple Vision Pro & Audio Spatial',
    icon: Flame,
    mockHud: {
      title: 'Moniteur d’Affluence en Direct',
      metrics: [
        { name: 'Tables actives', val: '14 tables / 52 convives' },
        { name: 'Délai moyen service', val: '4 min 30 s' },
        { name: 'Niveau de sérénité', val: '92 / 100' },
      ],
      hint: '« Le calme apparent du maître d’hôtel donne le tempo à toute la salle. »',
    },
  },
  {
    id: 'difficult-guests',
    badge: 'Psychologie Client',
    title: 'Scénarios Clients Exigeants & Conflits',
    subtitle: 'Avatars IA interactifs et diplomatie gastronomique',
    description:
      'Face à des avatars de clients d’affaires pressés ou mécontents (température du plat, cuisson contestée), l’élève s’exerce à désamorcer la situation avec courtoisie, écoute active et solutions immédiates.',
    objectives: [
      'Analyse du ton de voix et de la posture corporelle',
      'Formules de politesse et d’empathie institutionnelle',
      'Offre de compensation élégante adaptée au standing',
    ],
    difficulty: 'Maestria',
    timeEstimate: '12 min / confrontation',
    headsetSupport: 'Microphone & Reconnaissance Vocale IA',
    icon: UserX,
    mockHud: {
      title: 'Analyse IA Vocale & Sentiment',
      metrics: [
        { name: 'Indice de courtoisie', val: '98 / 100' },
        { name: 'Intonation vocale', val: 'Posée (65 dB)' },
        { name: 'Satisfaction finale', val: '+45% rétablie' },
      ],
      hint: '« Toujours reformuler la doléance pour valider que le client se sent entendu. »',
    },
  },
];

export const UseCasesSection: React.FC = () => {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(USE_CASES[0].id);

  const activeUseCase = USE_CASES.find((uc) => uc.id === selectedId) || USE_CASES[0];

  const handleSelectCase = (uc: UseCase) => {
    setSelectedId(uc.id);
    analytics.track('view_use_case', { use_case_id: uc.id, title: uc.title });
  };

  return (
    <section id="use-cases" className="relative overflow-hidden border-t border-black/[0.06] bg-[#FBFBFD] py-28">
      
      {/* Background spatial glow */}
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-gold-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-400 text-xs font-mono font-bold tracking-wider uppercase mb-4">
            <Compass className="w-3.5 h-3.5" />
            <span>{t("Cas d'Usage Pédagogiques Clés")}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white mb-6">
            {t('Des simulations immersives conçues pour l’exigence des Palaces')}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t('De la rigueur géométrique du dressage au tumulte d’un service complet, nos scénarios XR reproduisent fidèlement la réalité sans mobiliser les restaurants d’application en permanence.')}
          </p>
        </div>

        {/* Use Cases Interactive Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Navigation list */}
          <div className="lg:col-span-5 space-y-3">
            {USE_CASES.map((uc) => {
              const isSelected = uc.id === selectedId;
              const IconComp = uc.icon;

              return (
                <button
                  key={uc.id}
                  onClick={() => handleSelectCase(uc)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl transition-all flex items-start gap-4 border cursor-pointer ${
                    isSelected
                      ? 'bg-midnight-800/90 border-gold-500/60 shadow-gold-glow translate-x-1'
                      : 'bg-midnight-900/40 border-slate-800/60 hover:bg-midnight-900/70 hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-gold-500/20 text-gold-400 border border-gold-500/40'
                        : 'bg-slate-800/80 text-slate-400 border border-slate-700/50'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-gold-400 font-semibold">
                        {t(uc.badge)}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {t(uc.difficulty)}
                      </span>
                    </div>
                    <h3 className={`text-base font-serif font-bold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                      {t(uc.title)}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                      {t(uc.subtitle)}
                    </p>
                  </div>

                  <ChevronRight
                    className={`w-5 h-5 shrink-0 self-center transition-transform ${
                      isSelected ? 'text-gold-400 translate-x-1' : 'text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Detailed View & Simulated HUD */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-gold-500/30 shadow-2xl relative overflow-hidden">
              
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-6 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono font-bold tracking-widest text-gold-400 uppercase">
                    {t('Scénario Sélectionné')}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
                    {t(activeUseCase.title)}
                  </h3>
                  <p className="text-gold-300 text-sm mt-0.5">
                    {t(activeUseCase.subtitle)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 rounded-lg bg-midnight-900 border border-slate-700 text-xs font-mono text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold-400" />
                    <span>{t(activeUseCase.timeEstimate)}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-slate-200 text-sm sm:text-base leading-relaxed mb-6">
                {t(activeUseCase.description)}
              </p>

              {/* Objectives List */}
              <div className="space-y-2.5 mb-8">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                  {t('Objectifs Pédagogiques Évalués :')}
                </p>
                {activeUseCase.objectives.map((obj, oIdx) => (
                  <div key={oIdx} className="flex items-start gap-3 text-sm text-slate-300">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span>{t(obj)}</span>
                  </div>
                ))}
              </div>

              {/* Simulated Headset HUD / Telemetry Card */}
              <div className="rounded-2xl bg-midnight-950/90 border border-gold-500/30 p-5 relative overflow-hidden shadow-inner">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold uppercase text-slate-300">
                      {t(activeUseCase.mockHud.title)}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-gold-400/90 bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20">
                    {t(activeUseCase.headsetSupport)}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  {activeUseCase.mockHud.metrics.map((m, mIdx) => (
                    <div key={mIdx} className="p-3 rounded-xl bg-midnight-900/80 border border-slate-800">
                      <p className="text-[11px] text-slate-400 font-mono">{t(m.name)}</p>
                      <p className="text-sm font-bold text-white font-serif mt-1 text-gold-200">
                        {t(m.val)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Hint banner */}
                <div className="p-3 rounded-lg bg-gold-500/10 border border-gold-500/20 text-xs text-gold-300 italic flex items-center gap-2">
                  <Volume2 className="w-4 h-4 shrink-0 text-gold-400" />
                  <span>{t('Prompt vocal instructeur :')} {t(activeUseCase.mockHud.hint)}</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
