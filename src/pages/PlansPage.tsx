import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Check, 
  Sparkles, 
  ArrowRight, 
  GraduationCap, 
  Building2
} from 'lucide-react';
import { analytics } from '../utils/analytics';
import { PlanType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

export const PlansPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');

  const handleSelectPlan = (planType: PlanType) => {
    analytics.trackSelectPlan(planType, 'plans_page_button');
    navigate(`/coming-soon?plan=${planType}`);
  };

  return (
    <div className="min-h-screen bg-midnight-950 text-slate-100 py-16 selection:bg-gold-500/30">
      
      {/* Background accents */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-400 text-xs font-mono font-bold tracking-wider uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('Offres & Licences Pédagogiques')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white mb-6">
            {t("Investissez dans l'excellence pratique de vos équipes")}
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t("Choisissez l'offre adaptée à votre statut : licence personnelle pour les élèves et apprentis ou déploiement institutionnel complet avec flotte de casques et scénarios personnalisés.")}
          </p>

          {/* Billing toggle */}
          <div className="mt-8 inline-flex items-center p-1 rounded-xl bg-midnight-900 border border-slate-800">
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                billingCycle === 'annual'
                  ? 'bg-gold-500 text-midnight-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('Engagement Annuel Pédagogique')} <span className="ml-1 rounded bg-midnight-950 px-1.5 py-0.5 text-[11px] font-bold text-gold-300">-20%</span>
            </button>
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-gold-500 text-midnight-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('Semestre Académique')}
            </button>
          </div>
        </div>

        {/* Pricing Cards Comparison (2 Plans) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-20 items-stretch">
          
          {/* ========================================================= */}
          {/* PLAN 1 : INDIVIDUAL / STUDENT */}
          {/* ========================================================= */}
          <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-slate-700/80 hover:border-gold-500/40 transition-all flex flex-col justify-between relative bg-midnight-900/60 shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                  <GraduationCap className="w-6 h-6 text-gold-400" />
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300">
                  {t('Accès Autonome')}
                </span>
              </div>

              <h2 className="text-2xl font-serif font-bold text-white mb-2">
                {t('Plan Individual / Student')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mb-6">
                {t("Pour étudiants d'écoles hôtelières, commis et maîtres d'hôtel souhaitant s'entraîner individuellement sur leur propre casque.")}
              </p>

              {/* Price */}
              <div className="mb-8 p-4 rounded-2xl bg-midnight-950/70 border border-slate-800">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-serif font-bold text-white">
                    {billingCycle === 'annual' ? '29 €' : '39 €'}
                  </span>
                  <span className="text-slate-400 text-sm">{t('/ mois par étudiant')}</span>
                </div>
                <p className="text-[11px] text-gold-400 mt-1 font-mono">
                  {t(billingCycle === 'annual' ? 'Facturé annuellement (348 €/an)' : 'Facturé par semestre')}
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-3 mb-8">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                  {t('Inclus dans la licence individuelle :')}
                </p>
                {[
                  'Accès illimité aux 15 scénarios standards (Dressage, Service, Débarrassage)',
                  'Retour haptique et indicateurs de tolérance au millimètre (±2 mm)',
                  'Compatible Apple Vision Pro & Meta Quest 3/Pro',
                  'Rapport personnel de progression et heatmap de gestes',
                  'Mode entraînement libre sans contrainte de temps',
                  'Mises à jour des protocoles d’arts de la table',
                ].map((feat, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                    <span>{t(feat)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div>
              <button
                data-testid="select-plan-individual"
                onClick={() => handleSelectPlan('individual')}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-black/10 bg-[#F5F5F7] py-4 text-sm font-bold text-[#1D1D1F] transition-all hover:border-[#0071E3]/40 hover:bg-white"
              >
                <span>{t('Select Plan — Accès Étudiant')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-2 font-mono">
                {t('Réservation sans engagement immédiat')}
              </p>
            </div>
          </div>

          {/* ========================================================= */}
          {/* PLAN 2 : HOSPITALITY SCHOOL / ENTERPRISE (HIGHLIGHTED) */}
          {/* ========================================================= */}
          <div className="glass-panel rounded-3xl p-8 sm:p-10 border-2 border-gold-500/80 shadow-gold-glow flex flex-col justify-between relative bg-midnight-900/90 transform lg:-translate-y-2">
            
            {/* Top Recommended Pill */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-400 text-midnight-950 text-xs font-bold tracking-wider uppercase font-mono shadow-md">
              {t('Recommandé pour Établissements & CFA')}
            </div>

            <div>
              <div className="flex items-center justify-between mb-4 mt-2">
                <div className="w-12 h-12 rounded-xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-gold-400">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-gold-500/20 border border-gold-500/40 text-xs font-mono text-gold-300 font-bold">
                  {t('Pilote Institutionnel')}
                </span>
              </div>

              <h2 className="text-2xl font-serif font-bold text-white mb-2">
                {t('Hospitality School / Enterprise')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-6">
                {t('Pour écoles hôtelières, lycées professionnels, instituts de gastronomie et groupes de restauration haut de gamme.')}
              </p>

              {/* Price */}
              <div className="mb-8 p-4 rounded-2xl bg-midnight-950/80 border border-gold-500/30">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-serif font-bold text-white text-gold-gradient">
                    {t('Sur-Mesure')}
                  </span>
                  <span className="text-slate-400 text-sm">{t('/ établissement')}</span>
                </div>
                <p className="text-[11px] text-gold-400 mt-1 font-mono">
                  {t("Dès 10 casques • Tarifs adaptés au nombre de cohortes d'élèves")}
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-3 mb-8">
                <p className="text-xs font-mono uppercase tracking-wider text-gold-400 font-bold">
                  {t('Tout le plan Étudiant, plus les outils École :')}
                </p>
                {[
                  'Éditeur Studio : Création de scénarios sur-mesure par les instructeurs',
                  'Intégration directe de vos propres grilles d’évaluation et critères MOF',
                  'Gestion centralisée de flotte de casques (Vision Pro / Meta MDM)',
                  'Tableau de bord de classe : analytics en direct des cohortes & débriefing',
                  'Scénarios exclusifs : Heures de pointe, clients VIP, gestion des conflits',
                  'Support technique dédié et formation sur site des enseignants',
                  'Certification officielle VirtuoHost pour les diplômés',
                ].map((feat, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-slate-200">
                    <div className="w-4 h-4 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-gold-400" />
                    </div>
                    <span className="font-medium">{t(feat)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div>
              <button
                data-testid="select-plan-school"
                onClick={() => handleSelectPlan('school')}
                className="btn-gold group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold shadow-gold-glow"
              >
                <span>{t('Select Plan — Candidater au Pilote École')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <p className="text-center text-[11px] text-gold-300/80 mt-2 font-mono">
                {t('Priorité rentrée 2026/2027 • 15 établissements retenus')}
              </p>
            </div>
          </div>

        </div>

        {/* Feature Comparison Table */}
        <div className="max-w-5xl mx-auto rounded-3xl bg-midnight-900/50 border border-slate-800 p-6 sm:p-8 mb-16">
          <h3 className="text-xl font-serif font-bold text-white mb-6 text-center">
            {t('Tableau Comparatif Détaillé')}
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-mono uppercase text-slate-400">
                  <th className="py-3 px-4">{t('Capacités & Modules')}</th>
                  <th className="py-3 px-4 text-center">{t('Individual / Student')}</th>
                  <th className="py-3 px-4 text-center text-gold-400">{t('School / Enterprise')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('Casques compatibles')}</td>
                  <td className="py-3 px-4 text-center">{t('Vision Pro, Quest 3')}</td>
                  <td className="py-3 px-4 text-center text-gold-400 font-semibold">{t('Vision Pro, Quest 3/Pro, Ray-Ban Meta')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('Scénarios standards inclus')}</td>
                  <td className="py-3 px-4 text-center">{t('15 modules')}</td>
                  <td className="py-3 px-4 text-center text-gold-400 font-semibold">{t('Bibliothèque complète (50+)')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('Création de scénarios personnalisés')}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{t('—')}</td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">{t('✓ Illimité via Studio')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t("Grilles d'évaluation sur-mesure")}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{t('—')}</td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">{t('✓ Intégrées aux référentiels')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('Gestion de flotte multi-casques')}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{t('—')}</td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">{t('✓ MDM Pédagogique')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-white">{t('Analytics de cohorte en temps réel')}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{t('—')}</td>
                  <td className="py-3 px-4 text-center text-emerald-400 font-bold">{t('✓ Tableau de bord classe')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Preview */}
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-slate-400 text-sm mb-4">
            {t("Vous avez des questions sur l'équipement matériel ou le financement de la formation professionnelle ?")}
          </p>
          <Link
            to="/coming-soon?plan=school"
            onClick={() => analytics.trackSelectPlan('school', 'plans_faq_link')}
            className="text-gold-400 hover:text-gold-300 font-semibold text-sm underline underline-offset-4"
          >
            {t('Contactez notre responsable pédagogique pour une démonstration privée →')}
          </Link>
        </div>

      </div>

    </div>
  );
};
