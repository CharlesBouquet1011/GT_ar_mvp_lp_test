import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Award, 
  Sparkles, 
  Ruler, 
  Target, 
  Eye, 
  Glasses,
  Flame,
  ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ARTableSimulationProps {
  progress: number; // 0 to 1
}

export const ARTableSimulation: React.FC<ARTableSimulationProps> = React.memo(({ progress }) => {
  const { t } = useLanguage();
  // Clamp progress between 0 and 1
  const p = Math.min(Math.max(progress, 0), 1);

  // Phase normalization
  const p1 = Math.min(Math.max(p / 0.25, 0), 1); // 0 -> 0.25 (Prepare)
  const p2 = Math.min(Math.max((p - 0.25) / 0.25, 0), 1); // 0.25 -> 0.50 (Rehearse)
  const p3 = Math.min(Math.max((p - 0.50) / 0.25, 0), 1); // 0.50 -> 0.75 (Perform)
  const p4 = Math.min(Math.max((p - 0.75) / 0.25, 0), 1); // 0.75 -> 1.00 (Review)

  // Current active phase index (0: Prepare, 1: Rehearse, 2: Perform, 3: Review)
  const phaseIndex = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;

  // Phase 2 glass placement logic:
  // Starts misaligned at (605, 195) [-1.5 cm error], then corrects to (635, 235) [Validé]
  const misalignedX = 600;
  const misalignedY = 195;
  const correctX = 635;
  const correctY = 235;

  // Ease function for smooth glass correction in second half of Phase 2
  const correctionProgress = Math.min(Math.max((p2 - 0.45) / 0.45, 0), 1);
  const smoothT = correctionProgress * correctionProgress * (3 - 2 * correctionProgress);

  const glassX = misalignedX + (correctX - misalignedX) * smoothT;
  const glassY = misalignedY + (correctY - misalignedY) * smoothT;
  const isCorrected = p2 >= 0.85 || p >= 0.5;
  const isCorrecting = p2 >= 0.45 && p2 < 0.85;

  // Phase 3 & 4 overlay transparency (AR guides fade out to reveal real table)
  const arGuideOpacity = p < 0.5 ? 1 : Math.max(1 - (p - 0.5) * 4, 0);
  const realTableOpacity = p < 0.5 ? 0.35 + p * 0.5 : 1;

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none overflow-hidden">
      
      {/* Dynamic Ambient Spatial Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-midnight-950/80 via-midnight-900/60 to-midnight-950/90 pointer-events-none" />

      {/* Main SVG Simulation Canvas */}
      <svg
        viewBox="0 0 1000 700"
        className="w-full h-full max-h-[85vh] object-contain drop-shadow-2xl transition-all duration-300"
      >
        <defs>
          {/* Spatial Grid Pattern */}
          <pattern id="spatialGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(181, 148, 73, 0.08)" strokeWidth="1" />
          </pattern>

          {/* Table Radial Gradient (Luxury tablecloth) */}
          <radialGradient id="tableClothGrad" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#0F243E" />
            <stop offset="70%" stopColor="#081729" />
            <stop offset="100%" stopColor="#040C18" />
          </radialGradient>

          {/* Real Porcelain Plate Texture */}
          <radialGradient id="platePorcelain" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EEF2F6" />
            <stop offset="90%" stopColor="#D5DEE7" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>

          {/* Plate Gold Rim Gradient */}
          <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9F5E9" />
            <stop offset="50%" stopColor="#B59449" />
            <stop offset="100%" stopColor="#7E6325" />
          </linearGradient>

          {/* Silver Cutlery Gradient */}
          <linearGradient id="silverCutlery" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="35%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Glass Crystal Gradient */}
          <radialGradient id="crystalGlass" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.85)" />
            <stop offset="50%" stopColor="rgba(186, 230, 253, 0.35)" />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0.15)" />
          </radialGradient>

          {/* Red Wine Glass Gradient */}
          <radialGradient id="redWineGlass" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="rgba(244, 63, 94, 0.75)" />
            <stop offset="60%" stopColor="rgba(159, 18, 57, 0.55)" />
            <stop offset="100%" stopColor="rgba(88, 28, 135, 0.3)" />
          </radialGradient>

          {/* Hologram Laser Glow Filter */}
          <filter id="hologramGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Soft Shadow */}
          <filter id="dishShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="15" floodColor="#020617" floodOpacity="0.8" />
          </filter>
        </defs>

        {/* ========================================================= */}
        {/* BACKGROUND SPATIAL GRID & FLOOR */}
        {/* ========================================================= */}
        <rect width="1000" height="700" fill="url(#spatialGrid)" />

        {/* Ambient Warm Bokeh Candles in Phase 3 (Perform) */}
        {p >= 0.45 && (
          <g opacity={Math.min((p - 0.45) * 3, 1)}>
            <circle cx="150" cy="180" r="45" fill="rgba(245, 158, 11, 0.08)" filter="url(#hologramGlow)" />
            <circle cx="850" cy="220" r="55" fill="rgba(245, 158, 11, 0.07)" filter="url(#hologramGlow)" />
            <circle cx="780" cy="580" r="65" fill="rgba(245, 158, 11, 0.06)" filter="url(#hologramGlow)" />
          </g>
        )}

        {/* ========================================================= */}
        {/* ROUND LUXURY RESTAURANT TABLE (Top-Down View) */}
        {/* ========================================================= */}
        <g id="restaurantTable">
          {/* Table Outer Drop Shadow */}
          <ellipse cx="500" cy="380" rx="420" ry="290" fill="rgba(0, 0, 0, 0.65)" />
          
          {/* Main Tablecloth */}
          <ellipse
            cx="500"
            cy="375"
            rx="410"
            ry="280"
            fill="url(#tableClothGrad)"
            stroke="#B59449"
            strokeWidth="2.5"
            strokeOpacity="0.45"
          />

          {/* Table Inner Golden Trim Accent */}
          <ellipse
            cx="500"
            cy="375"
            rx="395"
            ry="268"
            fill="none"
            stroke="url(#goldRim)"
            strokeWidth="1"
            strokeDasharray="8 6"
            strokeOpacity="0.3"
          />
        </g>

        {/* ========================================================= */}
        {/* LAYER 1 : REAL PHYSICAL DRESSAGE ITEMS */}
        {/* ========================================================= */}
        <g id="physicalItems" opacity={realTableOpacity} filter="url(#dishShadow)">
          
          {/* Main Charger Plate (Assiette de présentation) */}
          <g id="chargerPlate">
            {/* Base */}
            <circle cx="500" cy="405" r="115" fill="url(#platePorcelain)" />
            {/* Outer Gold Rim */}
            <circle cx="500" cy="405" r="115" fill="none" stroke="url(#goldRim)" strokeWidth="4" />
            {/* Middle Fillet */}
            <circle cx="500" cy="405" r="92" fill="none" stroke="#B59449" strokeWidth="1.2" strokeOpacity="0.8" />
            {/* Inner Plate Well */}
            <circle cx="500" cy="405" r="76" fill="#F8FAFC" />
            {/* Palace Monogram Logo in Center */}
            <text
              x="500"
              y="411"
              textAnchor="middle"
              fill="#B59449"
              fontFamily="serif"
              fontSize="16"
              fontWeight="bold"
              letterSpacing="2"
              opacity="0.65"
            >
              VH
            </text>
          </g>

          {/* Bread Plate & Butter Knife (Top Left) */}
          <g id="breadPlate" transform="translate(310, 255)">
            <circle cx="0" cy="0" r="42" fill="url(#platePorcelain)" stroke="url(#goldRim)" strokeWidth="2" />
            <circle cx="0" cy="0" r="32" fill="none" stroke="#B59449" strokeWidth="0.8" strokeOpacity="0.5" />
            {/* Butter Knife across bread plate */}
            <rect x="-2" y="-30" width="4" height="60" rx="2" fill="url(#silverCutlery)" transform="rotate(-30)" />
          </g>

          {/* Silver Cutlery: Forks (Left) */}
          <g id="forksLeft">
            {/* Dinner Fork (Main course) */}
            <g transform="translate(348, 405)">
              <rect x="-4" y="-85" width="8" height="170" rx="4" fill="url(#silverCutlery)" />
              {/* Tines */}
              <line x1="-3" y1="-85" x2="-3" y2="-45" stroke="#475569" strokeWidth="1" />
              <line x1="0" y1="-85" x2="0" y2="-45" stroke="#475569" strokeWidth="1" />
              <line x1="3" y1="-85" x2="3" y2="-45" stroke="#475569" strokeWidth="1" />
            </g>
            {/* Fish Fork (Outer) */}
            <g transform="translate(318, 410)">
              <rect x="-3.5" y="-75" width="7" height="155" rx="3.5" fill="url(#silverCutlery)" />
              <line x1="-2" y1="-75" x2="-2" y2="-40" stroke="#475569" strokeWidth="0.8" />
              <line x1="2" y1="-75" x2="2" y2="-40" stroke="#475569" strokeWidth="0.8" />
            </g>
          </g>

          {/* Silver Cutlery: Knives & Spoon (Right) */}
          <g id="cutleryRight">
            {/* Dinner Knife (Blade facing left towards plate) */}
            <g transform="translate(652, 405)">
              <rect x="-4" y="-85" width="8" height="170" rx="4" fill="url(#silverCutlery)" />
              {/* Blade curve accent */}
              <path d="M -3 -85 Q -5 -30 -3 0" stroke="#334155" strokeWidth="1" fill="none" />
            </g>
            {/* Fish Knife (Middle right) */}
            <g transform="translate(684, 410)">
              <rect x="-3.5" y="-75" width="7" height="155" rx="3.5" fill="url(#silverCutlery)" />
            </g>
            {/* Soup Spoon (Outer right) */}
            <g transform="translate(716, 412)">
              <rect x="-3" y="-70" width="6" height="150" rx="3" fill="url(#silverCutlery)" />
              <ellipse cx="0" cy="-62" rx="9" ry="16" fill="url(#silverCutlery)" />
            </g>
          </g>

          {/* Dessert Cutlery (Above plate) */}
          <g id="dessertCutlery">
            {/* Spoon (Handle to the right) */}
            <rect x="445" y="260" width="110" height="6" rx="3" fill="url(#silverCutlery)" />
            {/* Fork (Handle to the left) */}
            <rect x="445" y="245" width="110" height="5" rx="2.5" fill="url(#silverCutlery)" />
          </g>

          {/* Water Glass (Crystal Stemware - Stable position above main knife) */}
          <g id="waterGlass" transform="translate(585, 275)">
            <circle cx="0" cy="0" r="22" fill="url(#crystalGlass)" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="14" fill="none" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" />
            <circle cx="-5" cy="-6" r="3" fill="#FFFFFF" opacity="0.9" />
          </g>

          {/* White Wine Glass (Smaller, top right) */}
          <g id="whiteWineGlass" transform="translate(680, 205)">
            <circle cx="0" cy="0" r="16" fill="url(#crystalGlass)" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="1.2" />
            <circle cx="-3" cy="-4" r="2.5" fill="#FFFFFF" opacity="0.85" />
          </g>

        </g>

        {/* ========================================================= */}
        {/* PHASE 2 KEY ELEMENT: ANIMATED RED WINE GLASS */}
        {/* ========================================================= */}
        <g id="animatedRedWineGlass" transform={`translate(${glassX}, ${glassY})`}>
          {/* Glass Base & Liquid */}
          <circle
            cx="0"
            cy="0"
            r="19"
            fill="url(#redWineGlass)"
            stroke={isCorrected ? '#10B981' : p2 > 0 ? '#EF4444' : 'rgba(255, 255, 255, 0.85)'}
            strokeWidth={p2 > 0 ? '2.5' : '1.5'}
            className="transition-colors duration-200"
          />
          {/* Liquid Core Reflection */}
          <circle cx="0" cy="0" r="12" fill="rgba(159, 18, 57, 0.7)" />
          <circle cx="-4" cy="-5" r="3" fill="#FFFFFF" opacity="0.95" />

          {/* Hand tracking target indicator during rehearsal */}
          {p >= 0.25 && p < 0.5 && (
            <g>
              {/* Outer Pulsing Reticle */}
              <circle
                cx="0"
                cy="0"
                r="30"
                fill="none"
                stroke={isCorrected ? '#10B981' : '#EF4444'}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="animate-spin"
                style={{ transformOrigin: '0px 0px' }}
              />
              {/* Crosshair ticks */}
              <line x1="-36" y1="0" x2="-26" y2="0" stroke={isCorrected ? '#10B981' : '#EF4444'} strokeWidth="1.5" />
              <line x1="26" y1="0" x2="36" y2="0" stroke={isCorrected ? '#10B981' : '#EF4444'} strokeWidth="1.5" />
              <line x1="0" y1="-36" x2="0" y2="-26" stroke={isCorrected ? '#10B981' : '#EF4444'} strokeWidth="1.5" />
              <line x1="0" y1="26" x2="0" y2="36" stroke={isCorrected ? '#10B981' : '#EF4444'} strokeWidth="1.5" />
            </g>
          )}
        </g>

        {/* ========================================================= */}
        {/* LAYER 2 : AR HOLOGRAPHIC OVERLAY & LASER GUIDES (PHASE 1 & 2) */}
        {/* ========================================================= */}
        {arGuideOpacity > 0 && (
          <g id="arHolographicOverlay" opacity={arGuideOpacity} filter="url(#hologramGlow)">
            
            {/* Plate Hologram Wireframe Blueprint */}
            <circle
              cx="500"
              cy="405"
              r="118"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <circle
              cx="500"
              cy="405"
              r="128"
              fill="none"
              stroke="#B59449"
              strokeWidth="1"
              strokeDasharray="2 6"
            />

            {/* Distance Dimension Laser: Plate Bottom to Table Edge (2.0 cm) */}
            <g id="dimensionPlateToEdge">
              <line x1="500" y1="520" x2="500" y2="655" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Endcaps */}
              <line x1="488" y1="520" x2="512" y2="520" stroke="#38BDF8" strokeWidth="2" />
              <line x1="488" y1="655" x2="512" y2="655" stroke="#38BDF8" strokeWidth="2" />
              
              {/* Distance Tag */}
              <rect x="425" y="575" width="150" height="26" rx="6" fill="#040D1A" stroke="#38BDF8" strokeWidth="1" />
              <text x="500" y="592" textAnchor="middle" fill="#38BDF8" fontFamily="monospace" fontSize="11" fontWeight="bold">
                d = 2.0 cm [±1mm]
              </text>
            </g>

            {/* Horizontal Alignment Laser for Cutlery Bases */}
            <g id="cutleryBaseAlignment">
              <line x1="290" y1="490" x2="745" y2="490" stroke="#B59449" strokeWidth="1.2" strokeDasharray="5 3" />
              <circle cx="348" cy="490" r="3" fill="#B59449" />
              <circle cx="500" cy="490" r="3" fill="#B59449" />
              <circle cx="652" cy="490" r="3" fill="#B59449" />
              
              <rect x="670" y="500" width="140" height="22" rx="4" fill="#07172C" stroke="#B59449" strokeWidth="0.8" />
              <text x="740" y="515" textAnchor="middle" fill="#E5D19C" fontFamily="monospace" fontSize="10">
                {t('Axe de base : 2.0 cm')}
              </text>
            </g>

            {/* 45° Diagonal Glassware Alignment Ray */}
            <g id="glasswareDiagonalLaser">
              <line x1="550" y1="305" x2="710" y2="175" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="4 4" />
              
              {/* Glass Hologram Target Positions */}
              <circle cx="585" cy="275" r="24" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />
              {/* Ideal position for red wine glass */}
              <circle
                cx={correctX}
                cy={correctY}
                r="21"
                fill={isCorrected ? 'rgba(16, 185, 129, 0.15)' : 'none'}
                stroke={isCorrected ? '#10B981' : '#38BDF8'}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <circle cx="680" cy="205" r="18" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />

              <rect x="600" y="145" width="125" height="22" rx="4" fill="#07172C" stroke="#38BDF8" strokeWidth="0.8" />
              <text x="662.5" y="160" textAnchor="middle" fill="#38BDF8" fontFamily="monospace" fontSize="10">
                {t('Axe Verrerie : 45°')}
              </text>
            </g>

            {/* Cutlery Dotted Hologram Bounding Boxes */}
            <rect x="305" y="325" width="55" height="175" rx="8" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
            <rect x="640" y="325" width="90" height="175" rx="8" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />

            {/* Distance from Plate to Main Knife */}
            <line x1="615" y1="405" x2="648" y2="405" stroke="#38BDF8" strokeWidth="1" />
            <text x="631" y="398" textAnchor="middle" fill="#38BDF8" fontFamily="monospace" fontSize="9">
              1.5 cm
            </text>

            {/* Distance from Plate to Main Fork */}
            <line x1="352" y1="405" x2="385" y2="405" stroke="#38BDF8" strokeWidth="1" />
            <text x="368" y="398" textAnchor="middle" fill="#38BDF8" fontFamily="monospace" fontSize="9">
              1.5 cm
            </text>

          </g>
        )}

        {/* ========================================================= */}
        {/* PHASE 2 HUD POPUP : ERROR ALERT -> AUTOMATIC GREEN FIX */}
        {/* ========================================================= */}
        {p >= 0.25 && p < 0.5 && (
          <g transform={`translate(${glassX + 35}, ${glassY - 45})`}>
            {!isCorrected ? (
              /* RED HUD ALERT : MISALIGNMENT DETECTED */
              <g className="animate-pulse">
                {/* Background Box */}
                <rect x="0" y="0" width="220" height="72" rx="10" fill="rgba(15, 23, 42, 0.95)" stroke="#EF4444" strokeWidth="1.8" />
                <rect x="0" y="0" width="220" height="4" rx="2" fill="#EF4444" />
                
                {/* Error Icon & Text */}
                <circle cx="22" cy="26" r="10" fill="#EF4444" />
                <text x="22" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">!</text>
                
                <text x="40" y="24" fill="#EF4444" fontFamily="monospace" fontSize="11" fontWeight="bold">
                  {t('ERREUR D’ALIGNEMENT : -1.5 cm')}
                </text>
                <text x="40" y="40" fill="#FCA5A5" fontSize="10" fontFamily="sans-serif">
                  {t('Écart axe diagonal non conforme')}
                </text>
                <text x="40" y="56" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                  {t('Correction haptique assistée...')}
                </text>

                {/* Arrow Vector pointing from misaligned to target */}
                <line x1="-15" y1="35" x2={correctX - (glassX + 35)} y2={correctY - (glassY - 45)} stroke="#EF4444" strokeWidth="2" strokeDasharray="3 3" />
              </g>
            ) : (
              /* GREEN HUD SUCCESS : VALIDATED */
              <g>
                <rect x="0" y="0" width="210" height="66" rx="10" fill="rgba(6, 78, 59, 0.95)" stroke="#10B981" strokeWidth="2" />
                <rect x="0" y="0" width="210" height="4" rx="2" fill="#10B981" />
                
                {/* Success Check Icon */}
                <circle cx="22" cy="24" r="10" fill="#10B981" />
                <text x="22" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">✓</text>

                <text x="40" y="24" fill="#10B981" fontFamily="monospace" fontSize="12" fontWeight="bold">
                  {t('ALIGNEMENT VALIDÉ')}
                </text>
                <text x="40" y="40" fill="#A7F3D0" fontSize="10" fontFamily="sans-serif">
                  {t('Tolérance Palace respectée (±0.0 mm)')}
                </text>
                <text x="40" y="54" fill="#D1FAE5" fontSize="9" fontFamily="monospace">
                  {t('Geste enregistré en mémoire')}
                </text>
              </g>
            )}
          </g>
        )}

      </svg>

      {/* ========================================================= */}
      {/* HTML / TAILWIND HUD WIDGETS OVERLAY */}
      {/* ========================================================= */}

      {/* Top Left Headset Telemetry Pill (Safely positioned below header on mobile) */}
      <div className="absolute top-16 sm:top-5 left-4 right-auto z-20 flex items-center gap-2.5 px-3.5 py-1.5 sm:py-2 rounded-xl bg-midnight-950/90 border border-gold-500/30 text-[10px] sm:text-xs font-mono text-slate-300 backdrop-blur-md shadow-lg overflow-hidden">
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        <span className="font-bold text-gold-400 shrink-0">XR :</span>
        <span className="text-white truncate max-w-[200px] sm:max-w-none">
          {phaseIndex === 0 && t('01. PREPARE — Repères 6DoF')}
          {phaseIndex === 1 && t('02. REHEARSE — Correction')}
          {phaseIndex === 2 && t('03. PERFORM — Réel')}
          {phaseIndex === 3 && t('04. REVIEW — Fiche')}
        </span>
      </div>

      {/* PHASE 3 (PERFORM) : SERVICE TIMER CARD (Non-overlapping on mobile) */}
      {p >= 0.5 && p < 0.75 && (
        <div className="absolute bottom-16 right-4 z-20 hidden w-[min(280px,calc(100vw-2rem))] rounded-2xl border-2 border-emerald-500/50 bg-midnight-950/95 p-4 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-right duration-300 sm:right-6 sm:p-5 lg:bottom-auto lg:top-1/2 lg:block lg:-translate-y-1/2">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono font-bold uppercase text-white">{t('Chronomètre de Service')}</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {t('Live Salle')}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[11px] text-slate-400 font-mono">{t("Temps d'exécution :")}</p>
              <p className="text-3xl font-mono font-black text-emerald-400 tracking-tight">
                01:42
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-midnight-900 border border-slate-800 space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">{t('Objectif Palace :')}</span>
                <span className="font-bold text-white">&lt; 02:00</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: '85%' }} />
              </div>
              <p className="text-[10px] text-emerald-300 font-mono">
                {t("✓ Cadence optimale atteinte (-18s d'avance)")}
              </p>
            </div>

            <p className="text-[11px] text-slate-300 italic">
              {t('« L’élève reproduit sans hésitation la gestuelle mémorisée en réalité mixte. »')}
            </p>
          </div>
        </div>
      )}

      {/* PHASE 4 (REVIEW) : INSTRUCTOR SCORECARD (Scrollable on small mobile heights) */}
      {p >= 0.75 && (
        <div 
          className="absolute inset-0 z-30 hidden items-center justify-center p-4 transition-all duration-500 lg:flex"
          style={{ opacity: Math.min((p - 0.75) * 4, 1) }}
        >
          <div className="w-full max-w-lg p-5 sm:p-8 rounded-3xl bg-midnight-950/95 border-2 border-gold-500/80 shadow-[0_0_50px_rgba(181,148,73,0.35)] backdrop-blur-2xl max-h-[82vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-gold-500/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-gold-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-serif font-bold text-white">
                    {t("Fiche d'Évaluation Instructeur")}
                  </h4>
                  <p className="text-[11px] font-mono text-gold-400">
                    {t('Protocole Concours & Palace 3*')}
                  </p>
                </div>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/40">
                {t('Prêt pour le service')}
              </div>
            </div>

            {/* Big Score Display */}
            <div className="grid grid-cols-2 gap-4 mb-5 p-4 rounded-2xl bg-midnight-900/90 border border-slate-800">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {t('Score d’Excellence :')}
                </p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-4xl sm:text-5xl font-serif font-black text-gold-400">
                    96
                  </span>
                  <span className="text-slate-400 font-mono text-sm">/ 100</span>
                </div>
              </div>

              <div className="flex flex-col justify-center border-l border-slate-800 pl-4">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  {t('Gain de Pratique :')}
                </p>
                <p className="text-2xl sm:text-3xl font-serif font-black text-emerald-400 mt-1">
                  -40%
                </p>
                <p className="text-[11px] text-slate-400 font-mono">
                  {t('de gestes répétés parasites')}
                </p>
              </div>
            </div>

            {/* Criteria Breakdown */}
            <div className="space-y-2.5 mb-6 text-xs">
              <div>
                <div className="flex justify-between font-mono mb-1 text-slate-300">
                  <span>{t("Précision d'alignement & symétrie (±1mm)")}</span>
                  <span className="font-bold text-gold-300">98 / 100</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gold-400 rounded-full" style={{ width: '98%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono mb-1 text-slate-300">
                  <span>{t('Temps de dressage (01:42 vs 02:00)')}</span>
                  <span className="font-bold text-emerald-400">95 / 100</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '95%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono mb-1 text-slate-300">
                  <span>{t('Posture et fluidité de pose')}</span>
                  <span className="font-bold text-purple-400">96 / 100</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-400 rounded-full" style={{ width: '96%' }} />
                </div>
              </div>
            </div>

            {/* Instructor Signature Footer */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                {t('Grille conforme référentiel d’État')}
              </span>
              <span className="text-gold-400">{t('Validation : Reçu avec félicitations')}</span>
            </div>

          </div>
        </div>
      )}

      {/* Bottom Phase Indicator Bar */}
      <div className="absolute bottom-2 left-2 right-2 z-20 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border border-slate-800 bg-midnight-950/80 px-2 py-2 text-[9px] font-mono text-slate-400 backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:flex-nowrap sm:px-4 sm:text-[11px]">
        <span className="shrink-0">{t('Progression :')} {Math.round(p * 100)}%</span>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:flex-nowrap sm:gap-4">
          <span className={phaseIndex === 0 ? 'text-sky-400 font-bold' : ''}>1. Prep</span>
          <span className={phaseIndex === 1 ? 'text-gold-400 font-bold' : ''}>2. Rehrs</span>
          <span className={phaseIndex === 2 ? 'text-emerald-400 font-bold' : ''}>3. Perf</span>
          <span className={phaseIndex === 3 ? 'text-purple-400 font-bold' : ''}>4. Rev</span>
        </div>
      </div>

    </div>
  );
});
