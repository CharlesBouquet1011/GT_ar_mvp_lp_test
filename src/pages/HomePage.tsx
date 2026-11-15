import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Glasses, 
  ShieldCheck, 
  Play, 
  Zap,
  Building2,
  Users
} from 'lucide-react';
import { ScrollShowcase } from '../components/ScrollShowcase';
import { UseCasesSection } from '../components/UseCasesSection';
import { RoiSection } from '../components/RoiSection';
import { analytics } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleGetNow = (source: string) => {
    analytics.trackClickGetNow(source);
    navigate('/plans');
  };

  return (
    <div className="min-h-screen bg-midnight-950 text-slate-100 flex flex-col selection:bg-gold-500/30">
      
      {/* ========================================================= */}
      {/* HERO SECTION ORIENTÉE ROI & EXCELLENCE PÉDAGOGIQUE */}
      {/* ========================================================= */}
      <section className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 overflow-hidden border-b border-gold-600/15">
        
        {/* Subtle Spatial Mesh Background */}
        <div className="absolute inset-0 xr-grid-pattern opacity-30 pointer-events-none" />
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-gold-500/10 via-midnight-700/20 to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-4xl mx-auto">
            
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-300 text-xs sm:text-sm font-medium mb-8 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-gold-400 animate-ping" />
              <span className="font-semibold text-white">{t('Nouvelle Génération XR :')}</span>
              <span>{t('Formation Haute Hôtellerie sur Apple Vision Pro & Meta')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-white mb-6 leading-[1.05]">
              {t('Divisez par deux le temps de cours pratique en salle.')}{' '}
              <span className="text-gold-gradient block mt-2">
                {t('Zéro erreur répétée en service.')}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
              {t('La plateforme d’entraînement et d’évaluation en réalité mixte pensée pour les écoles hôtelières d’élite. Formez vos étudiants au dressage au millimètre et aux heures de pointe grâce au cycle cognitif')}{' '}
              <strong className="text-gold-300 font-semibold">{t('« Learning, by doing »')}</strong>.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-12">
              <button
                data-testid="hero-get-now"
                onClick={() => handleGetNow('hero_primary')}
                className="btn-gold group flex w-full cursor-pointer items-center justify-center gap-3 rounded-full px-8 py-4 text-base font-semibold shadow-gold-glow sm:w-auto"
              >
                <span>{t('Get Now — Réserver un Accès Pilote')}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </button>

              <a
                href="#method"
                className="flex w-full items-center justify-center gap-2.5 rounded-full border border-black/10 bg-white/80 px-7 py-4 text-sm font-semibold text-slate-300 transition-all hover:border-gold-500/40 hover:bg-white hover:text-white sm:w-auto"
              >
                <Play className="w-4 h-4 text-gold-400 fill-gold-400/20" />
                <span>{t('Voir le cycle 4 phases (Interactif)')}</span>
              </a>
            </div>

            {/* Micro Credibility Badges */}
            <div className="pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-400 font-mono">
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold-400" />
                <span>{t('Grilles de notation MOF')}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Glasses className="w-4 h-4 text-sky-400" />
                <span>{t('Spatial Computing 6DoF')}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <span>{t('Flotte multi-casques')}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Users className="w-4 h-4 text-purple-400" />
                <span>{t('Scénarios sur-mesure')}</span>
              </div>
            </div>
            <p className="mt-6 text-xs font-medium tracking-wide text-slate-400">
              {t('Projet Étudiant & Intrapreneuriat')}
            </p>

          </div>

        </div>

      </section>

      {/* ========================================================= */}
      {/* SECTION 2 : SCROLL-SCRUBBING SHOWCASE (300vh STICKY) */}
      {/* ========================================================= */}
      <ScrollShowcase />

      {/* ========================================================= */}
      {/* SECTION 3 : CAS D'USAGE CLÉS (TABLE DRESSING, PEAK HOURS...) */}
      {/* ========================================================= */}
      <UseCasesSection />

      {/* ========================================================= */}
      {/* SECTION 4 : ROI & IMPACT POUR ÉCOLES HÔTELIÈRES */}
      {/* ========================================================= */}
      <RoiSection />

      {/* ========================================================= */}
      {/* SECTION 5 : LES 4 PILIERS DU CYCLE VIRTUOHOST */}
      {/* ========================================================= */}
      <section className="py-24 bg-midnight-900/60 border-t border-gold-600/15 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-gold-400 font-bold">
              {t('Ingénierie Pédagogique Spatiale')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-2 mb-4">
              {t('Pourquoi le cycle « 4 phases » surpasse la méthode classique')}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base">
              {t("L'apprentissage pratique traditionnel mobilise des salles coûteuses pour des tâches répétitives élémentaires. VirtuoHost libère vos professeurs pour l'essentiel : le raffinement et l'excellence.")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="p-6 rounded-2xl bg-midnight-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold font-mono">
                1
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Prepare</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Cartographie mentale de la table et du service. L’élève visualise l’ensemble du menu, des couverts nécessaires et des temps de dressage.')}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-midnight-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 font-bold font-mono">
                2
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Rehearse</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t("Répétition spatiale avec retour haptique et tolérance au millimètre. L’élève répète le geste 15 fois jusqu'à l'ancrage musculaire inconscient.")}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-midnight-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono">
                3
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Perform</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Passage en salle sans casque. Le geste est naturel, rapide, précis et fluide. L’assurance acquise se ressent auprès des clients du restaurant.')}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-midnight-950/80 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold font-mono">
                4
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Review</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t("L'instructeur consulte la notation objective générée en arrière-plan. Heatmap des erreurs d'alignement et axes d'amélioration précis.")}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================================= */}
      {/* FINAL CTA SECTION (TRACKED) */}
      {/* ========================================================= */}
      <section className="dark-section relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-black to-[#111113] py-24">
        
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-400 text-xs font-mono font-bold tracking-wider uppercase mb-6">
            <Zap className="w-4 h-4" />
            <span>{t('Places Pilotes Limitées — Rentrée 2026/2027')}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-6">
            {t("Faites entrer votre école dans l'ère du Spatial Computing")}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            {t('Rejoignez le programme pilote anticipé. Choisissez entre la licence personnelle pour étudiant ou la suite institutionnelle multi-casques avec création de scénarios sur-mesure.')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => handleGetNow('bottom_cta')}
              className="btn-gold group flex w-full cursor-pointer items-center justify-center gap-3 rounded-full px-10 py-4 text-base font-semibold shadow-gold-glow sm:w-auto"
            >
              <span>{t('Get Now — Comparer les Offres & Tarifs')}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>

          <p className="text-xs text-slate-400 mt-6 font-mono">
            {t('Accompagnement pédagogique complet et intégration matérielle inclus.')}
          </p>

        </div>
      </section>

    </div>
  );
};
