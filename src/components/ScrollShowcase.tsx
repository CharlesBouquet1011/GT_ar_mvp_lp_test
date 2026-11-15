import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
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
      'Équipé de son casque Apple Vision Pro ou lunettes connectées, l’étudiant s’exerce sans limites. Des guides holographiques mesurent l’alignement des couteaux (2 cm du bord), l’axe des verres et la fluidité gestuelle sans risquer de briser un seul verre.',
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
      { label: 'Occupation salle', value: '-40%', detail: 'Heures de cours économisées' },
      { label: 'Assurance élève', value: '94%', detail: 'Mesurée avant premier service' },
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
      { label: 'Conformité grille', value: '19.4 / 20', detail: 'Standards MOF / Concours' },
      { label: 'Temps débriefing', value: '3 min', detail: 'Par élève avec vidéo synchronisée' },
    ],
    hardwareBadge: 'Tableau de bord Pédagogique & Analytics IA',
    color: '#C084FC', // Purple
  },
];

export const ScrollShowcase: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);

  // Scroll listener for 300vh container
  useEffect(() => {
    const handleScroll = () => {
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

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Canvas visual rendering (Procedural XR luxury simulation fallback)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.02;
      const width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
      const height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

      // Clear with dark luxury navy background
      ctx.fillStyle = '#050E1B';
      ctx.fillRect(0, 0, width, height);

      // Background ambient gradients
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        50,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.7
      );
      bgGrad.addColorStop(0, 'rgba(11, 37, 69, 0.75)');
      bgGrad.addColorStop(0.6, 'rgba(7, 23, 44, 0.9)');
      bgGrad.addColorStop(1, '#040B16');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw subtle perspective table grid (Apple Vision Pro spatial plane)
      const centerX = width * 0.5;
      const centerY = height * 0.55;
      const progress = scrollProgress;

      ctx.save();
      ctx.strokeStyle = 'rgba(181, 148, 73, 0.15)';
      ctx.lineWidth = 1;

      // Perspective floor lines
      const gridCount = 14;
      for (let i = -gridCount; i <= gridCount; i++) {
        const xOffset = i * 45;
        ctx.beginPath();
        ctx.moveTo(centerX + xOffset * 0.2, centerY - 60);
        ctx.lineTo(centerX + xOffset * 3.5, height);
        ctx.stroke();
      }

      // Horizontal rings of perspective
      for (let j = 1; j <= 8; j++) {
        const yPos = centerY + j * (height - centerY) * 0.12;
        ctx.beginPath();
        ctx.ellipse(centerX, yPos, j * 70, j * 18, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(181, 148, 73, ${0.05 + j * 0.02})`;
        ctx.stroke();
      }
      ctx.restore();

      // ==========================================
      // PHASE-SPECIFIC VISUALIZATION (XR Table Dressing)
      // ==========================================
      const tableRadiusX = Math.min(width * 0.32, 280);
      const tableRadiusY = tableRadiusX * 0.42;

      // Round luxury table
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, tableRadiusX, tableRadiusY, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#081729';
      ctx.fill();
      ctx.strokeStyle = 'rgba(181, 148, 73, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tablecloth shadow & sheen
      const clothGrad = ctx.createRadialGradient(
        centerX - 40,
        centerY - 30,
        20,
        centerX,
        centerY,
        tableRadiusX
      );
      clothGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      clothGrad.addColorStop(0.5, 'rgba(11, 37, 69, 0.3)');
      clothGrad.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
      ctx.fillStyle = clothGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, tableRadiusX - 4, tableRadiusY - 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Render Plate & Cutlery (Table Dressing)
      const plateRadius = tableRadiusX * 0.38;
      
      // Charger plate
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, plateRadius, plateRadius * 0.45, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(240, 243, 246, 0.95)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 20;
      ctx.fill();

      // Golden rim of plate
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#B59449';
      ctx.stroke();

      // Inner rim
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, plateRadius * 0.75, plateRadius * 0.34, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(181, 148, 73, 0.6)';
      ctx.stroke();
      ctx.restore();

      // Cutlery: Silver Forks (Left) & Knives (Right)
      const forkX = centerX - plateRadius - 32;
      const knifeX = centerX + plateRadius + 32;

      ctx.save();
      // Left Fork
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(forkX - 3, centerY - plateRadius * 0.4, 6, plateRadius * 0.8);
      // Right Knife (Blade pointing inward)
      ctx.fillRect(knifeX - 3, centerY - plateRadius * 0.4, 6, plateRadius * 0.8);

      // Glasses (Top right of plate)
      const waterGlassX = centerX + plateRadius * 0.45;
      const waterGlassY = centerY - plateRadius * 0.55;
      const wineGlassX = waterGlassX + 38;
      const wineGlassY = waterGlassY + 12;

      // Draw Glass Holograms
      const drawGlass = (gx: number, gy: number, r: number, tint: string) => {
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fillStyle = tint;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.stroke();
      };

      drawGlass(waterGlassX, waterGlassY, 12, 'rgba(56, 189, 248, 0.3)');
      drawGlass(wineGlassX, wineGlassY, 10, 'rgba(244, 63, 94, 0.25)');
      ctx.restore();

      // ==========================================
      // PHASE OVERLAY HUD (Vision Pro / Glasses Mode)
      // ==========================================
      if (progress < 0.25) {
        // --- PHASE 1: PREPARE (Wireframe blueprint & sequence cues) ---
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);

        // Holographic bounding box around cutlery
        ctx.strokeRect(centerX - tableRadiusX * 0.8, centerY - tableRadiusY * 0.9, tableRadiusX * 1.6, tableRadiusY * 1.8);
        
        // Laser guide distance to edge
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + plateRadius * 0.45);
        ctx.lineTo(centerX, centerY + tableRadiusY);
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        // Distance text
        ctx.fillStyle = '#38BDF8';
        ctx.font = '11px monospace';
        ctx.fillText('d = 2.0 cm [Standard Palace]', centerX + 10, centerY + tableRadiusY - 10);
        ctx.restore();

      } else if (progress >= 0.25 && progress < 0.5) {
        // --- PHASE 2: REHEARSE (Active Hand Tracking & Alignment HUD) ---
        ctx.save();
        const pulse = Math.sin(time * 4) * 3;

        // Virtual Hand cursor hologram
        const handX = knifeX + Math.sin(time * 2) * 8;
        const handY = centerY - 15 + Math.cos(time * 2) * 5;

        // Spatial Reticle
        ctx.strokeStyle = '#B59449';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(handX, handY, 22 + pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshair
        ctx.beginPath();
        ctx.moveTo(handX - 28, handY);
        ctx.lineTo(handX + 28, handY);
        ctx.moveTo(handX, handY - 28);
        ctx.lineTo(handX, handY + 28);
        ctx.strokeStyle = 'rgba(181, 148, 73, 0.7)';
        ctx.stroke();

        // Real-time micro metric badge
        ctx.fillStyle = 'rgba(11, 37, 69, 0.9)';
        ctx.strokeStyle = '#B59449';
        ctx.lineWidth = 1;
        ctx.roundRect?.(handX + 35, handY - 30, 140, 52, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#B59449';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('• ANGLE DE POSE: 90.0°', handX + 43, handY - 14);
        ctx.fillStyle = '#22C55E';
        ctx.fillText('✓ ÉCART BORDE: 2.0 cm', handX + 43, handY);
        ctx.fillStyle = '#94A3B8';
        ctx.fillText('PRÉCISION GESTE: 99.2%', handX + 43, handY + 14);
        ctx.restore();

      } else if (progress >= 0.5 && progress < 0.75) {
        // --- PHASE 3: PERFORM (Real-World High Dining Ambiance) ---
        ctx.save();
        // Warm candlelight bokeh particles
        for (let k = 0; k < 18; k++) {
          const bx = (centerX + Math.sin(time + k * 1.5) * 220) % width;
          const by = (centerY + Math.cos(time + k * 1.2) * 140) % height;
          const grad = ctx.createRadialGradient(bx, by, 0, bx, by, 25);
          grad.addColorStop(0, 'rgba(217, 119, 6, 0.4)');
          grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(bx, by, 25, 0, Math.PI * 2);
          ctx.fill();
        }

        // Confidence halo around table
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, tableRadiusX + 15, tableRadiusY + 10, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('● EXÉCUTION EN SALLE : MAÎTRISE FLUIDE ET NATURELLE', centerX - 160, centerY - tableRadiusY - 25);
        ctx.restore();

      } else {
        // --- PHASE 4: REVIEW (Instructor Scorecard & Heatmap) ---
        ctx.save();
        // Heatmap trail over table
        const heatGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, tableRadiusX * 0.9);
        heatGrad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
        heatGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.2)');
        heatGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = heatGrad;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, tableRadiusX, tableRadiusY, 0, 0, Math.PI * 2);
        ctx.fill();

        // Holographic Score stamp
        const stampX = centerX + 110;
        const stampY = centerY - 50;

        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 2;
        ctx.strokeRect(stampX, stampY, 130, 60);

        ctx.fillStyle = '#C084FC';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('INSTRUCTOR VERDICT', stampX + 10, stampY + 18);
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText('19.4 / 20', stampX + 10, stampY + 44);
        ctx.font = '9px monospace';
        ctx.fillStyle = '#22C55E';
        ctx.fillText('0 FAUTE D’ALIGNEMENT', stampX + 10, stampY + 54);
        ctx.restore();
      }

      // Vision Pro top headset bezel HUD simulator
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(20, 20, width - 40, height - 40);

      // Top corner indicators
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '10px monospace';
      ctx.fillText(`SPATIAL SYNC: 120 FPS | LATENCY < 4ms`, 35, 42);
      ctx.fillText(`PHASE ${activePhaseIndex + 1}/4: ${PHASES[activePhaseIndex].step}`, width - 230, 42);
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [scrollProgress, activePhaseIndex]);

  const currentPhase = PHASES[activePhaseIndex];

  return (
    <section id="method" ref={containerRef} className="relative w-full h-[360vh] bg-midnight-950">
      
      {/* Sticky Fullscreen Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        
        {/* Fullscreen Canvas Background */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block z-0"
        />

        {/* Ambient Dark Overlay for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/90 via-midnight-950/20 to-midnight-950/80 pointer-events-none z-10" />

        {/* Header Ribbon with Progression Bar */}
        <div className="absolute top-6 left-0 right-0 z-30 px-4 sm:px-8 max-w-7xl mx-auto flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-gold-500/15 text-gold-400 font-mono font-bold border border-gold-500/30">
                SCROLL INTERACTIF
              </span>
              <span className="text-slate-300 font-medium hidden sm:inline">
                Le cycle d’apprentissage en 4 temps (Learning by doing)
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
          <div className="lg:col-span-6 xl:col-span-5 pointer-events-auto">
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-gold-500/30 shadow-2xl relative overflow-hidden backdrop-blur-2xl transition-all duration-500 transform translate-y-0">
              
              {/* Top Accent line */}
              <div 
                className="absolute top-0 left-0 right-0 h-1 transition-colors duration-500"
                style={{ backgroundColor: currentPhase.color }}
              />

              {/* Number and Step Tag */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl font-serif font-black text-gold-400">
                    {currentPhase.number}
                  </span>
                  <span className="px-3 py-0.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-midnight-900 border border-gold-500/20 text-gold-300">
                    {currentPhase.step}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 px-2.5 py-1 rounded bg-slate-900/80 border border-slate-700/50">
                  {currentPhase.hardwareBadge}
                </div>
              </div>

              {/* Title & Tagline */}
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2 leading-snug">
                {currentPhase.title}
              </h3>
              <p className="text-gold-300 text-sm font-medium mb-4 italic">
                « {currentPhase.tagline} »
              </p>

              {/* Description */}
              <p className="text-slate-300 text-sm leading-relaxed mb-6">
                {currentPhase.description}
              </p>

              {/* KPIs Grid */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800">
                {currentPhase.kpis.map((kpi, kIdx) => (
                  <div key={kIdx} className="p-3 rounded-xl bg-midnight-900/60 border border-slate-800/80">
                    <p className="text-xs text-slate-400 font-mono">{kpi.label}</p>
                    <p className="text-lg sm:text-xl font-bold font-serif text-white tracking-tight my-0.5" style={{ color: currentPhase.color }}>
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-slate-400">{kpi.detail}</p>
                  </div>
                ))}
              </div>

            </div>
          </div>

          {/* Right Area: Spatial HUD Widgets & Phase Shortcuts */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col items-end gap-3 pointer-events-auto">
            <div className="space-y-2 w-72">
              <p className="text-right text-xs uppercase font-mono tracking-widest text-slate-400 pr-2">
                Navigation Séquentielle
              </p>
              {PHASES.map((phase, pIdx) => {
                const isActive = activePhaseIndex === pIdx;
                return (
                  <div
                    key={phase.step}
                    className={`p-3 rounded-xl transition-all cursor-default flex items-center justify-between ${
                      isActive
                        ? 'bg-midnight-800/90 border border-gold-500/50 shadow-gold-glow'
                        : 'bg-midnight-950/40 border border-slate-800/60 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`font-mono text-xs font-bold ${isActive ? 'text-gold-400' : 'text-slate-400'}`}>
                        {phase.number}
                      </span>
                      <span className={`text-xs font-medium ${isActive ? 'text-white font-semibold' : 'text-slate-400'}`}>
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

            <div className="p-3 rounded-xl bg-midnight-900/80 border border-gold-500/20 text-xs text-slate-300 max-w-xs text-right mt-4">
              <p className="font-semibold text-gold-400">Précision Sub-Millimétrique</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Synchronisation de l’affichage spatial avec le geste de l’élève à 90 Hz sans latence perçue.
              </p>
            </div>
          </div>

        </div>

        {/* Scroll helper indicator at bottom */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 pointer-events-none text-slate-400 text-xs font-mono animate-bounce">
          <span>FAIRE DÉFILER POUR EXPLORER LE CYCLE</span>
          <ChevronDown className="w-4 h-4 text-gold-400" />
        </div>

      </div>
    </section>
  );
};
