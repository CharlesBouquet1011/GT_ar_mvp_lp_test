import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { ARTableSimulation } from './ARTableSimulation';
import { analytics } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

interface PhaseConfig {
  number: string;
  step: string;
  title: string;
  tagline: string;
  description: string;
  kpis: { label: string; value: string; detail: string }[];
  hardwareBadge: string;
  color: string;
}

const PHASES: PhaseConfig[] = [
  {
    number: '01',
    step: 'PREPARE',
    title: 'Planifier la séquence cognitive',
    tagline: 'Mémorisation du protocole avant d’entrer en salle',
    description:
      'L’apprenant décompose mentalement le protocole : inventaire spatial de la verrerie cristal, disposition des couverts d’orfèvrerie et séquençage du service selon le standing 3 étoiles Michelin.',
    kpis: [
      { label: 'Check-list', value: '100%', detail: 'Ustensiles identifiés' },
      { label: 'Temps mental', value: '-65%', detail: "d'hésitations en salle" },
    ],
    hardwareBadge: 'Visualisation Spatiale & Fiches Protocoles',
    color: '#38BDF8', // Cyan
  },
  {
    number: '02',
    step: 'REHEARSE',
    title: 'Répéter virtuellement les gestes',
    tagline: 'Guidage haptique et millimétrique en réalité mixte',
    description:
      'Équipé de son casque Apple Vision Pro ou lunettes connectées, l’étudiant s’exerce sans limites. Si un verre est mal aligné (-1.5 cm), une alerte rouge signale l’écart, puis le guidage haptique valide la pose parfaite en vert.',
    kpis: [
      { label: 'Tolérance', value: '±1.5 mm', detail: 'Guides lasers d’alignement' },
      { label: 'Répétitions', value: 'Illimitées', detail: 'Zéro casse de porcelaine' },
    ],
    hardwareBadge: 'Apple Vision Pro / Meta 6DoF Hand Tracking',
    color: '#B59449', // Gold
  },
  {
    number: '03',
    step: 'PERFORM',
    title: 'Exécuter en conditions réelles',
    tagline: 'Passage en restaurant d’application sans écran',
    description:
      'Le casque est retiré. Fort de sa mémoire musculaire et spatiale acquise en virtuel, l’élève exécute le dressage et le service en salle avec assurance, rapidité et élégance devant de véritables convives.',
    kpis: [
      { label: 'Temps chrono', value: '01:42', detail: 'Objectif < 02:00 atteint' },
      { label: 'Occupation salle', value: '-40%', detail: 'Heures de cours économisées' },
    ],
    hardwareBadge: 'Exécution Physique Réelle (Sans casque)',
    color: '#10B981', // Emerald
  },
  {
    number: '04',
    step: 'REVIEW',
    title: 'Analyser selon la grille instructeur',
    tagline: 'Rapport objectif d’évaluation et axes de progression',
    description:
      'L’instructeur accède immédiatement à la grille de notation automatisée : heatmap des gestes, vitesse d’exécution, respect des distances et posture corporelle. Le débriefing devient factuel et constructif.',
    kpis: [
      { label: 'Score d’excellence', value: '96 / 100', detail: 'Standards MOF / Concours' },
      { label: 'Gestes répétés', value: '-40%', detail: 'Économie mouvements parasites' },
    ],
    hardwareBadge: 'Tableau de bord Pédagogique & Analytics IA',
    color: '#C084FC', // Purple
  },
];

// Memoized Header Ribbon (only re-renders on phase change, not on every pixel)
const HeaderRibbon: React.FC<{ phaseIndex: number }> = React.memo(({ phaseIndex }) => {
  const currentPhase = PHASES[phaseIndex];
  const { t } = useLanguage();
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2.5 px-1 sm:gap-3 sm:px-4">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-gold-500/15 text-gold-400 font-mono font-bold border border-gold-500/30 text-[10px] sm:text-xs">
            {t('SCROLL-SCRUBBING PRODUIT')}
          </span>
          <span className="text-slate-300 font-medium hidden sm:inline">
            {t('Simulation Réalité Mixte Haute Précision')}
          </span>
        </div>
        <div className="font-mono text-gold-400 font-semibold text-xs sm:text-sm">
          {t('Phase')} {phaseIndex + 1} {t('de')} 4 : <span className="text-white">{t(currentPhase.step)}</span>
        </div>
      </div>

      {/* Stepper bar */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex gap-1">
        {PHASES.map((p, idx) => {
          const isPassed = phaseIndex >= idx;
          const isCurrent = phaseIndex === idx;
          return (
            <div
              key={p.number}
              className={`h-full flex-1 rounded-full ${
                isCurrent
                  ? 'bg-gold-400'
                  : isPassed
                  ? 'bg-gold-600/70'
                  : 'bg-slate-800'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
});

// Memoized Active Phase Card (re-renders only when phase changes)
const ActivePhaseCard: React.FC<{ phaseIndex: number }> = React.memo(({ phaseIndex }) => {
  const currentPhase = PHASES[phaseIndex];
  const { t } = useLanguage();
  return (
    <div className="pointer-events-auto">
      <div className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#1D1D1F] p-6 sm:p-8">
        {/* Top Accent line */}
        <div 
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: currentPhase.color }}
        />

        {/* Number and Step Tag */}
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="text-xl sm:text-2xl font-serif font-black text-gold-400">
              {currentPhase.number}
            </span>
            <span className="px-2.5 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-midnight-900 border border-gold-500/20 text-gold-300">
              {t(currentPhase.step)}
            </span>
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 px-2 sm:px-2.5 py-0.5 rounded bg-slate-900/80 border border-slate-700/50">
            {t(currentPhase.hardwareBadge)}
          </div>
        </div>

        {/* Title & Tagline */}
        <h3 className="text-base sm:text-xl font-serif font-bold text-white mb-1 sm:mb-1.5 leading-snug">
          {t(currentPhase.title)}
        </h3>
        <p className="text-gold-300 text-xs sm:text-sm font-medium mb-2 sm:mb-3 italic">
          « {t(currentPhase.tagline)} »
        </p>

        {/* Description */}
        <p className="mb-3 text-xs leading-relaxed text-slate-300 sm:mb-5 sm:text-sm">
          {t(currentPhase.description)}
        </p>

        {/* KPIs Grid */}
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-2.5 sm:pt-3 border-t border-slate-800">
          {currentPhase.kpis.map((kpi, kIdx) => (
            <div key={kIdx} className="p-2 sm:p-2.5 rounded-xl bg-midnight-900/60 border border-slate-800/80">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono">{t(kpi.label)}</p>
              <p className="text-sm sm:text-lg font-bold font-serif text-white tracking-tight my-0.5" style={{ color: currentPhase.color }}>
                {t(kpi.value)}
              </p>
              <p className="text-[9px] sm:text-[10px] text-slate-400">{t(kpi.detail)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// Memoized Right Area Phase Shortcuts
const PhaseShortcuts: React.FC<{ phaseIndex: number }> = React.memo(({ phaseIndex }) => {
  const { t } = useLanguage();
  return (
    <div className="hidden flex-col gap-3 pointer-events-auto lg:flex">
      <div className="w-full space-y-2">
        <p className="text-right text-[11px] uppercase font-mono tracking-widest text-slate-400 pr-2">
          {t('Cycle Pédagogique XR')}
        </p>
        {PHASES.map((phase, pIdx) => {
          const isActive = phaseIndex === pIdx;
          return (
            <div
              key={phase.step}
              className={`p-2.5 rounded-xl cursor-default flex items-center justify-between ${
                isActive
                  ? 'bg-[#1D1D1F] border border-white/[0.08]'
                    : 'bg-black border border-white/[0.08] opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`font-mono text-xs font-bold ${isActive ? 'text-gold-400' : 'text-slate-400'}`}>
                  {phase.number}
                </span>
                <span className={`text-xs ${isActive ? 'text-white font-semibold' : 'text-slate-400'}`}>
                  {t(phase.step)}
                </span>
              </div>
              {isActive ? (
                <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export const ScrollShowcase: React.FC = () => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);

  // Performance refs to prevent excessive re-renders during scroll
  const lastProgressRef = useRef<number>(-1);
  const lastPhaseRef = useRef<number>(-1);

  // Scroll listener for 360vh container — throttled with rAF and thresholded
  useEffect(() => {
    let rafId: number | null = null;
    let ticking = false;

    const updateProgress = () => {
      ticking = false;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowH = window.innerHeight;
      const sectionTop = rect.top + window.scrollY;
      const sectionHeight = containerRef.current.offsetHeight;
      const scrollDistance = sectionHeight - windowH;
      if (scrollDistance <= 0) return;

      const rawProgress = Math.min(
        Math.max((window.scrollY - sectionTop) / scrollDistance, 0),
        1
      );

      if (rawProgress !== lastProgressRef.current) {
        lastProgressRef.current = rawProgress;
        setScrollProgress(rawProgress);
      }

      // Determine active phase (0, 1, 2, 3) — update ONLY when phase integer changes
      const phase = Math.min(Math.floor(rawProgress * 4), 3);
      if (phase !== lastPhaseRef.current) {
        lastPhaseRef.current = phase;
        setActivePhaseIndex(phase);
      }

      // Analytics milestones
      if (rawProgress >= 0.25 && rawProgress < 0.5) {
        analytics.trackScrollMilestone(25, { section: 'showcase_prepare' });
      } else if (rawProgress >= 0.5 && rawProgress < 0.75) {
        analytics.trackScrollMilestone(50, { section: 'showcase_rehearse' });
      } else if (rawProgress >= 0.75 && rawProgress < 0.95) {
        analytics.trackScrollMilestone(75, { section: 'showcase_perform' });
      } else if (rawProgress >= 0.95) {
        analytics.trackScrollMilestone(100, { section: 'showcase_review' });
      }
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateProgress(); // initial run
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="method" ref={containerRef} className="dark-section relative h-[360vh] w-full bg-black">
      <div className="sticky top-[72px] flex h-[calc(100svh-72px)] min-h-[460px] w-full flex-col gap-3 overflow-hidden px-4 py-3 lg:min-h-[560px] lg:gap-5 lg:px-8 lg:py-5">
        <HeaderRibbon phaseIndex={activePhaseIndex} />

        <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] items-stretch gap-3 lg:grid-cols-12 lg:grid-rows-1 lg:items-start lg:gap-8">
          <div className="relative aspect-video min-h-[190px] w-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#1D1D1F] lg:col-span-7 lg:aspect-auto lg:h-full lg:min-h-0">
            <ARTableSimulation progress={scrollProgress} />
          </div>

          <div className="min-h-0 overflow-y-auto overscroll-contain lg:col-span-5 lg:overflow-visible">
            <div className="space-y-4 pb-8">
              <ActivePhaseCard phaseIndex={activePhaseIndex} />
              <PhaseShortcuts phaseIndex={activePhaseIndex} />
            </div>
          </div>
        </div>

        <div
          className={`pointer-events-none flex shrink-0 flex-col items-center gap-0.5 text-[10px] font-mono text-slate-400 sm:text-[11px] ${
            scrollProgress > 0.05 ? 'opacity-0' : 'animate-bounce opacity-100'
          }`}
        >
          <span>{t("FAIRE DÉFILER POUR VOIR L'ANIMATION XR")}</span>
          <ChevronDown className="h-4 w-4 text-gold-400" />
        </div>
      </div>
    </section>
  );
};
