import React from 'react';
import { Clock, ShieldAlert, Sparkles, Award, GraduationCap, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { analytics } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

const STATS = [
  {
    icon: Clock,
    metric: "Jusqu'à 4×",
    label: 'Plus rapide en prise en main',
    description: 'Inspiré des standards de la formation immersive (PwC) : les étudiants arrivent en salle de travaux pratiques en maîtrisant déjà le protocole de dressage.',
    highlight: 'Préparation avant le passage en salle',
  },
  {
    icon: ShieldAlert,
    metric: '0 Matériel',
    label: "Immobilisé pour s'entraîner",
    description: "Répétez les gestes sans mobiliser le restaurant d'application ni exposer la verrerie fine et la vaisselle de prestige durant l'apprentissage initial.",
    highlight: 'Aucune contrainte logistique',
  },
  {
    icon: Sparkles,
    metric: 'Illimité',
    label: 'Répétitions en autonomie',
    description: "Entraînement guidé avec correction géométrique en temps réel, à domicile ou en salle d'étude, sans attendre la disponibilité d'un enseignant.",
    highlight: 'Ancrage gestuel accéléré',
  },
  {
    icon: Award,
    metric: '100 %',
    label: 'Aligné sur les référentiels',
    description: "Les règles d'espacement, d'alignement et de disposition suivent directement les grilles d'évaluation des examens hôteliers et concours de service.",
    highlight: 'Conforme aux exigences du métier',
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
                className="rounded-[28px] border border-white/[0.08] bg-[#1D1D1F] p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center mb-4 text-gold-400">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="mb-2 whitespace-nowrap text-3xl font-serif font-black text-gold-400 sm:text-4xl">
                    {t(stat.metric)}
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {t(stat.label)}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {t(stat.description)}
                  </p>
                </div>
                <div className="mt-auto flex items-center gap-1.5 border-t border-slate-800 pt-3 text-[11px] font-mono text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{t(stat.highlight)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Institutional Testimonials Banner */}
        <div className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#1D1D1F] p-8 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-mono uppercase tracking-widest text-gold-400 font-bold">
                {t('Témoignage Déploiement Pilote')}
              </span>
              <blockquote className="text-lg sm:text-xl font-serif italic text-slate-100 leading-relaxed">
                {t('« VirtuoHost est né d’une ambition simple : permettre aux étudiants de répéter les gestes exigeants des arts de la table sans mobiliser une salle ni risquer le matériel. La réalité mixte leur donne le droit d’apprendre par l’essai, avant de servir de vrais convives. »')}
              </blockquote>
              <div className="flex items-center gap-3 pt-2">
                <div className="w-10 h-10 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center font-serif font-bold text-gold-300">
                  HP
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t('Henri de Pascal')}</p>
                  <p className="text-xs text-slate-400">{t('Fondateur & PDG de VirtuoHost')}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center sm:items-end justify-center">
              <Link
                to="/plans"
                onClick={() => analytics.trackClickGetNow('roi_banner')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0071E3] px-6 py-3.5 text-center text-sm font-medium tracking-tight text-white transition-colors hover:bg-[#0077ED]"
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
