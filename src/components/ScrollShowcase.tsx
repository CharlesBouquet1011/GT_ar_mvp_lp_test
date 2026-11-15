import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { ARTableSimulation } from './ARTableSimulation';
import { analytics } from '../utils/analytics';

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
  return (
    <div className="absolute top-4 sm:top-6 left-0 right-0 z-30 px-4 sm:px-8 max-w-7xl mx-auto flex flex-col gap-2.5 sm:gap-3">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-gold-500/15 text-gold-400 font-mono font-bold border border-gold-500/30 text-[10px] sm:text-xs">
            SCROLL-SCRUBBING PRODUIT
          </span>
          <span className="text-slate-300 font-medium hidden sm:inline">
            Simulation Réalité Mixte Haute Précision
          </span>
        </div>
        <div className="font-mono text-gold-400 font-semibold text-xs sm:text-sm">
          Phase {phaseIndex + 1} de 4 : <span className="text-white">{currentPhase.step}</span>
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
              className={`h-full flex-1 transition-all duration-300 rounded-full ${
                isCurrent
                  ? 'bg-gold-400 shadow-[0_0_10px_#B59449]'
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
  return (
    <div className="lg:col-span-5 xl:col-span-5 pointer-events-auto">
      <div className="glass-panel p-4 sm:p-7 rounded-2xl border border-gold-500/30 shadow-2xl relative overflow-hidden backdrop-blur-2xl transition-all duration-300">
        {/* Top Accent line */}
        <div 
          className="absolute top-0 left-0 right-0 h-1 transition-colors duration-500"
          style={{ backgroundColor: currentPhase.color }}
        />

        {/* Number and Step Tag */}
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <span className="text-xl sm:text-2xl font-serif font-black text-gold-400">
              {currentPhase.number}
            </span>
            <span className="px-2.5 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase bg-midnight-900 border border-gold-500/20 text-gold-300">
              {currentPhase.step}
            </span>
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 px-2 sm:px-2.5 py-0.5 rounded bg-slate-900/80 border border-slate-700/50">
            {currentPhase.hardwareBadge}
          </div>
        </div>

        {/* Title & Tagline */}
        <h3 className="text-base sm:text-xl font-serif font-bold text-white mb-1 sm:mb-1.5 leading-snug">
          {currentPhase.title}
        </h3>
        <p className="text-gold-300 text-xs sm:text-sm font-medium mb-2 sm:mb-3 italic">
          « {currentPhase.tagline} »
        </p>

        {/* Description */}
        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-5 line-clamp-3 sm:line-clamp-none">
          {currentPhase.description}
        </p>

        {/* KPIs Grid */}
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-2.5 sm:pt-3 border-t border-slate-800">
          {currentPhase.kpis.map((kpi, kIdx) => (
            <div key={kIdx} className="p-2 sm:p-2.5 rounded-xl bg-midnight-900/60 border border-slate-800/80">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono">{kpi.label}</p>
              <p className="text-sm sm:text-lg font-bold font-serif text-white tracking-tight my-0.5" style={{ color: currentPhase.color }}>
                {kpi.value}
              </p>
              <p className="text-[9px] sm:text-[10px] text-slate-400">{kpi.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// Memoized Right Area Phase Shortcuts
const PhaseShortcuts: React.FC<{ phaseIndex: number }> = React.memo(({ phaseIndex }) => {
  return (
    <div className="hidden lg:flex lg:col-span-7 flex-col items-end gap-3 pointer-events-auto">
      <div className="space-y-2 w-64">
        <p className="text-right text-[11px] uppercase font-mono tracking-widest text-slate-400 pr-2">
          Cycle Pédagogique XR
        </p>
        {PHASES.map((phase, pIdx) => {
          const isActive = phaseIndex === pIdx;
          return (
            <div
              key={phase.step}
              className={`p-2.5 rounded-xl transition-all cursor-default flex items-center justify-between ${
                isActive
                  ? 'bg-midnight-800/90 border border-gold-500/50 shadow-gold-glow'
                  : 'bg-midnight-950/40 border border-slate-800/60 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className={`font-mono text-xs font-bold ${isActive ? 'text-gold-400' : 'text-slate-400'}`}>
                  {phase.number}
                </span>
                <span className={`text-xs ${isActive ? 'text-white font-semibold' : 'text-slate-400'}`}>
                  {phase.step}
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
      const totalScrollable = containerRef.current.offsetHeight - windowH;
      
      if (totalScrollable <= 0) return;

      // Fast bailout when completely above viewport
      if (rect.top > windowH) {
        if (lastProgressRef.current !== 0) {
          lastProgressRef.current = 0;
          setScrollProgress(0);
        }
        if (lastPhaseRef.current !== 0) {
          lastPhaseRef.current = 0;
          setActivePhaseIndex(0);
        }
        return;
      }

      // Fast bailout when completely below viewport
      if (rect.bottom < 0) {
        if (lastProgressRef.current !== 1) {
          lastProgressRef.current = 1;
          setScrollProgress(1);
        }
        if (lastPhaseRef.current !== 3) {
          lastPhaseRef.current = 3;
          setActivePhaseIndex(3);
        }
        return;
      }

      // Current progress inside this section (from 0 to 1)
      const currentScroll = -rect.top;
      const rawProgress = Math.min(Math.max(currentScroll / totalScrollable, 0), 1);
      // Quantize to 500 steps (0.002 precision) to eliminate jitter and sub-pixel main-thread saturation
      const roundedProgress = Math.round(rawProgress * 500) / 500;

      if (Math.abs(roundedProgress - lastProgressRef.current) >= 0.002) {
        lastProgressRef.current = roundedProgress;
        setScrollProgress(roundedProgress);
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
    <section id="method" ref={containerRef} className="relative w-full h-[360vh] bg-midnight-950">
      
      {/* Sticky Fullscreen Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        
        {/* Fullscreen AR Interactive Simulation Component */}
        <div className="absolute inset-0 w-full h-full block z-0">
          <ARTableSimulation progress={scrollProgress} />
        </div>

        {/* Ambient Overlay for text readability on left side */}
        <div className="absolute inset-0 bg-gradient-to-r from-midnight-950/85 via-midnight-950/30 to-midnight-950/80 pointer-events-none z-10" />

        {/* Header Ribbon with Progression Bar (Memoized) */}
        <HeaderRibbon phaseIndex={activePhaseIndex} />

        {/* Interactive Floating Card Overlay (Synced with Scroll) */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pointer-events-none">
          {/* Active Phase Card (Memoized) */}
          <ActivePhaseCard phaseIndex={activePhaseIndex} />

          {/* Right Area: Phase Shortcuts (Memoized) */}
          <PhaseShortcuts phaseIndex={activePhaseIndex} />
        </div>

        {/* Scroll helper indicator at bottom (auto-fades when user scrolls) */}
        <div
          className={`absolute bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 pointer-events-none text-slate-400 text-[10px] sm:text-[11px] font-mono transition-opacity duration-300 ${
            scrollProgress > 0.05 ? 'opacity-0' : 'opacity-100 animate-bounce'
          }`}
        >
          <span>FAIRE DÉFILER POUR VOIR L'ANIMATION XR</span>
          <ChevronDown className="w-4 h-4 text-gold-400" />
        </div>

      </div>
    </section>
  );
};
