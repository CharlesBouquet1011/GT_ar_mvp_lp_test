import React from 'react';
import { Clock, ShieldAlert, Sparkles, Award, GraduationCap, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { analytics } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

const STATS = [
  {
    icon: Clock,
    metric: '-42%',
    label: "Temps d'occupation des salles de TP",
    description: "Les étudiants maîtrisent le dressage et la mise en place avant même d'entrer dans le restaurant d'application.",
    highlight: 'Gain de 140h par cohorte',
  },
  {
    icon: ShieldAlert,
    metric: '0 Casse',
    label: "Pertes matérielles lors de l'apprentissage",
    description: 'Aucun risque de briser la verrerie en cristal ou la vaisselle fine lors des premières séances d’entraînement gestuel.',
    highlight: 'Économie annuelle jusqu’à 18 000 €',
  },
  {
    icon: Sparkles,
    metric: 'x3.4',
    label: 'Volume de répétitions par étudiant',
    description: 'De 2 répétitions physiques par séance à plus de 7 répétitions virtuelles avec auto-correction millimétrique.',
    highlight: 'Ancrage musculaire accéléré',
  },
  {
    icon: Award,
    metric: '+88%',
    label: 'Conformité aux grilles d’examen d’État',
    description: 'Les critères d’évaluation des Maîtres d’Hôtel et concours de prestige sont intégrés dans le moteur d’analyse.',
    highlight: 'Taux de réussite aux épreuves pratiques',
  },
];

export const RoiSection: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="roi" className="dark-section relative border-t border-white/10 bg-black py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-400 text-xs font-mono font-bold tracking-wider uppercase mb-3">
            <GraduationCap className="w-4 h-4" />
            <span>{t('ROI Institutionnel & Pédagogique')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white mb-4">
            {t('Optimisez chaque mètre carré de vos restaurants d’application')}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            {t('Permettez à vos étudiants de faire leurs 50 premières erreurs en réalité mixte, pour qu’ils soient irréprochables dès leur premier service face aux clients.')}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {STATS.map((stat, idx) => {
            const IconComp = stat.icon;
            return (
              <div
                key={idx}
                className="glass-panel p-6 rounded-2xl border border-gold-500/20 glass-card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center mb-4 text-gold-400">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-serif font-black text-gold-400 mb-2">
                    {t(stat.metric)}
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {t(stat.label)}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {t(stat.description)}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-800 text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(stat.highlight)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Institutional Testimonials Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-midnight-900/90 via-midnight-800/80 to-midnight-900/90 border border-gold-500/30 p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-mono uppercase tracking-widest text-gold-400 font-bold">
                {t('Témoignage Déploiement Pilote')}
              </span>
              <blockquote className="text-lg sm:text-xl font-serif italic text-slate-100 leading-relaxed">
                {t('« En réalité mixte sur Apple Vision Pro, nos élèves ont visualisé les axes de symétrie et les distances en 3D. Le jour où ils ont dressé leur première vraie table pour le dîner de gala, nous avons gagné 40 minutes de briefing et zéro verre de cristal n’a été ébréché. »')}
              </blockquote>
              <div className="flex items-center gap-3 pt-2">
                <div className="w-10 h-10 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center font-serif font-bold text-gold-300">
                  HP
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t('Henri de Pascal')}</p>
                  <p className="text-xs text-slate-400">{t('Directeur de l’Enseignement Pratique, Académie Hôtelière Internationale')}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center sm:items-end justify-center">
              <Link
                to="/plans"
                onClick={() => analytics.trackClickGetNow('roi_banner')}
                className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3.5 text-center text-sm font-semibold shadow-gold-glow"
              >
                <span>{t("Découvrir l'Offre Institutionnelle")}</span>
              </Link>
              <p className="text-[11px] text-slate-400 mt-2 font-mono">
                {t('Pilotes limités à 15 écoles partenaires pour la rentrée')}
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
