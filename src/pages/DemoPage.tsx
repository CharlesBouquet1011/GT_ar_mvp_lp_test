import React, { useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Glasses, Image, ArrowLeft, Loader2 } from 'lucide-react';
import { vrAnalytics } from '../utils/vrAnalytics';
import { useLanguage } from '../contexts/LanguageContext';

// Lazy-load du composant VR (Three.js est lourd — ~1.3 MB gzippé)
const VRScene = lazy(() =>
  import('../components/vr/VRScene').then((m) => ({ default: m.VRScene }))
);

// Lazy-load du jeu sur photos (léger, mais inutile tant que le mode n'est pas choisi)
const ImageGame = lazy(() =>
  import('../components/image/ImageGame').then((m) => ({ default: m.ImageGame }))
);

type DemoMode = 'selection' | 'vr' | 'image';

export function DemoPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [mode, setMode] = useState<DemoMode>('selection');

  const handleSelectVR = () => {
    vrAnalytics.demoModeSelected('vr');
    setMode('vr');
  };

  const handleSelectImage = () => {
    vrAnalytics.demoModeSelected('image');
    setMode('image');
  };

  const handleExit = () => {
    setMode('selection');
  };

  // ── Mode VR actif : plein écran ──────────────────────────────────────────
  if (mode === 'vr') {
    return (
      <div className="fixed inset-0 z-50 bg-midnight-950">
        <Suspense
          fallback={
            <div className="flex items-center justify-center w-full h-full text-white">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 animate-spin text-gold-400" />
                <p className="text-sm text-slate-400 font-mono">{t('Chargement de la scène 3D…')}</p>
              </div>
            </div>
          }
        >
          <VRScene onExit={handleExit} />
        </Suspense>
      </div>
    );
  }

  // ── Mode Image actif : plein écran ───────────────────────────────────────
  if (mode === 'image') {
    return (
      <div className="fixed inset-0 z-50 bg-midnight-950">
        <Suspense
          fallback={
            <div className="flex items-center justify-center w-full h-full text-white">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 animate-spin text-gold-400" />
                <p className="text-sm text-slate-400 font-mono">{t('Chargement des photos…')}</p>
              </div>
            </div>
          }
        >
          <ImageGame onExit={handleExit} />
        </Suspense>
      </div>
    );
  }

  // ── Sélection du mode ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-midnight-950 text-white flex flex-col items-center justify-center px-4 relative">
      {/* Bouton retour */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('Retour')}
      </button>

      {/* Fond grille */}
      <div className="absolute inset-0 xr-grid-pattern opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs font-mono font-bold tracking-widest uppercase mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-ping" />
          {t('Démo Interactive')}
        </div>

        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4 leading-tight">
          {t('Choisissez votre mode')}
        </h1>
        <p className="text-slate-300 text-base mb-12">
          {t('Inspectez une table dressée et repérez les erreurs de service cachées.')}
        </p>

        {/* Boutons de sélection de mode */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          {/* Bouton VR — principal */}
          <button
            onClick={handleSelectVR}
            className="group relative flex flex-col items-center gap-4 w-full sm:w-56 rounded-3xl border border-gold-500/40 bg-gold-500/5 hover:bg-gold-500/10 hover:border-gold-500/70 p-8 transition-all duration-200 cursor-pointer shadow-xl hover:shadow-gold-500/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center">
              <Glasses className="w-8 h-8 text-gold-400" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">VR</p>
              <p className="text-xs text-slate-400 mt-1">{t('Scène 3D interactive')}</p>
            </div>
            <span className="absolute top-3 right-3 text-[10px] font-mono bg-gold-500/20 text-gold-300 px-2 py-0.5 rounded-full border border-gold-500/30">
              {t('Disponible')}
            </span>
          </button>

          {/* Bouton Image — jeu « trouve l'erreur » sur photos réelles */}
          <button
            data-testid="demo-mode-image"
            onClick={handleSelectImage}
            className="group relative flex flex-col items-center gap-4 w-full sm:w-56 rounded-3xl border border-gold-500/40 bg-gold-500/5 hover:bg-gold-500/10 hover:border-gold-500/70 p-8 transition-all duration-200 cursor-pointer shadow-xl hover:shadow-gold-500/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center">
              <Image className="w-8 h-8 text-gold-400" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">{t('Image')}</p>
              <p className="text-xs text-slate-400 mt-1">{t('6 photos réelles')}</p>
            </div>
            <span className="absolute top-3 right-3 text-[10px] font-mono bg-gold-500/20 text-gold-300 px-2 py-0.5 rounded-full border border-gold-500/30">
              {t('Disponible')}
            </span>
          </button>
        </div>

        <p className="mt-10 text-xs text-slate-500 font-mono">
          {t("Navigation souris / clavier sur desktop. Casque WebXR compatible pour l'immersion complète.")}
        </p>
      </div>
    </div>
  );
}
