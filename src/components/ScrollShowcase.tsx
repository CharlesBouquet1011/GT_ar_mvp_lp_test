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

export const ScrollShowcase: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);

  // Scroll listener for 360vh container — throttled with rAF to avoid re-render on every pixel
  useEffect(() => {
    let rafId: number | null = null;
    let ticking = false;

    const updateProgress = () => {
      ticking = false;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
      
      if (totalScrollable <= 0) return;

      // Current progress inside this section (from 0 to 1)
      const currentScroll = -rect.top;
      const progress = Math.min(Math.max(currentScroll / totalScrollable, 0), 1);
      setScrollProgress(progress);

      // Determine active phase (0, 1, 2, 3)
      const phase = Math.min(Math.floor(progress * 4), 3);
      setActivePhaseIndex(phase);

      // Analytics milestones
      if (progress >= 0.25 && progress < 0.5) {
        analytics.trackScrollMilestone(25, { section: 'showcase_prepare' });
      } else if (progress >= 0.5 && progress < 0.75) {
        analytics.trackScrollMilestone(50, { section: 'showcase_rehearse' });
      } else if (progress >= 0.75 && progress < 0.95) {
        analytics.trackScrollMilestone(75, { section: 'showcase_perform' });
      } else if (progress >= 0.95) {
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
    updateProgress(); // initial
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const currentPhase = PHASES[activePhaseIndex];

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

        {/* Header Ribbon with Progression Bar */}
        <div className="absolute top-6 left-0 right-0 z-30 px-4 sm:px-8 max-w-7xl mx-auto flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-gold-500/15 text-gold-400 font-mono font-bold border border-gold-500/30">
                SCROLL-SCRUBBING PRODUIT
              </span>
              <span className="text-slate-300 font-medium hidden sm:inline">
                Simulation Réalité Mixte Haute Précision
              </span>
            </div>
            <div className="font-mono text-gold-400 font-semibold">
              Phase {activePhaseIndex + 1} de 4 : <span className="text-white">{currentPhase.step}</span>
            </div>
          </div>

          {/* Stepper bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden flex gap-1">
            {PHASES.map((p, idx) => {
              const isPassed = activePhaseIndex >= idx;
              const isCurrent = activePhaseIndex === idx;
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

        {/* Interactive Floating Card Overlay (Synced with Scroll) */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pointer-events-none">
          
          {/* Active Phase Card (Positioned Left/Center) */}
          <div className="lg:col-span-5 xl:col-span-5 pointer-events-auto">
            <div className="glass-panel p-6 sm:p-7 rounded-2xl border border-gold-500/30 shadow-2xl relative overflow-hidden backdrop-blur-2xl transition-all duration-300">
              
              {/* Top Accent line */}
              <div 
                className="absolute top-0 left-0 right-0 h-1 transition-colors duration-500"
                style={{ backgroundColor: currentPhase.color }}
              />

              {/* Number and Step Tag */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl font-serif font-black text-gold-400">
                    {currentPhase.number}
                  </span>
                  <span className="px-3 py-0.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-midnight-900 border border-gold-500/20 text-gold-300">
                    {currentPhase.step}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 px-2.5 py-0.5 rounded bg-slate-900/80 border border-slate-700/50">
                  {currentPhase.hardwareBadge}
                </div>
              </div>

              {/* Title & Tagline */}
              <h3 className="text-lg sm:text-xl font-serif font-bold text-white mb-1.5 leading-snug">
                {currentPhase.title}
              </h3>
              <p className="text-gold-300 text-xs sm:text-sm font-medium mb-3 italic">
                « {currentPhase.tagline} »
              </p>

              {/* Description */}
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-5">
                {currentPhase.description}
              </p>

              {/* KPIs Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800">
                {currentPhase.kpis.map((kpi, kIdx) => (
                  <div key={kIdx} className="p-2.5 rounded-xl bg-midnight-900/60 border border-slate-800/80">
                    <p className="text-[11px] text-slate-400 font-mono">{kpi.label}</p>
                    <p className="text-base sm:text-lg font-bold font-serif text-white tracking-tight my-0.5" style={{ color: currentPhase.color }}>
                      {kpi.value}
                    </p>
                    <p className="text-[10px] text-slate-400">{kpi.detail}</p>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Right Area: Phase Shortcuts */}
          <div className="hidden lg:flex lg:col-span-7 flex-col items-end gap-3 pointer-events-auto">
            <div className="space-y-2 w-64">
              <p className="text-right text-[11px] uppercase font-mono tracking-widest text-slate-400 pr-2">
                Cycle Pédagogique XR
              </p>
              {PHASES.map((phase, pIdx) => {
                const isActive = activePhaseIndex === pIdx;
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

        </div>

        {/* Scroll helper indicator at bottom */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 pointer-events-none text-slate-400 text-[11px] font-mono animate-bounce">
          <span>FAIRE DÉFILER POUR VOIR L'ANIMATION XR</span>
          <ChevronDown className="w-4 h-4 text-gold-400" />
        </div>

      </div>
    </section>
  );
};
