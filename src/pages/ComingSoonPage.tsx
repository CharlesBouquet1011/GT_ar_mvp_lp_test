import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Sparkles, 
  CheckCircle2, 
  GraduationCap, 
  Building2, 
  Mail, 
  Building, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  Calendar
} from 'lucide-react';
import { analytics } from '../utils/analytics';
import { PlanType, WaitlistLead } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

export const ComingSoonPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const planParam = searchParams.get('plan') as PlanType | null;

  // Selected plan state (defaulting to 'school' or 'individual')
  const [selectedPlan, setSelectedPlan] = useState<PlanType>(
    planParam === 'individual' ? 'individual' : 'school'
  );

  // Sync plan state when URL parameter changes (e.g. direct nav or back/forward)
  React.useEffect(() => {
    if (planParam === 'individual' || planParam === 'school') {
      setSelectedPlan(planParam);
    } else {
      setSelectedPlan('school');
    }
  }, [planParam]);

  // Form inputs
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [role, setRole] = useState('');
  const [notes, setNotes] = useState('');

  // Submission status
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<WaitlistLead | null>(null);

  const handlePlanChange = (newPlan: PlanType) => {
    setSelectedPlan(newPlan);
    setSearchParams({ plan: newPlan });
    analytics.trackSelectPlan(newPlan, 'coming_soon_toggle');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);

    const lead: WaitlistLead = {
      id: 'lead_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now(),
      email: email.trim(),
      name: name.trim() || undefined,
      schoolName: schoolName.trim() || undefined,
      role: role.trim() || undefined,
      notes: notes.trim() || undefined,
      plan: selectedPlan,
      createdAt: new Date().toISOString(),
    };

    // Track submission and save to local storage & PostHog
    analytics.trackSubmitWaitlist(lead);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setSubmittedLead(lead);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-midnight-950 text-slate-100 py-16 selection:bg-gold-500/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Breadcrumb */}
        <div className="text-center mb-10">
          <Link
            to="/plans"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-gold-400 hover:text-gold-300 mb-4 transition-colors"
          >
            {t('← Retour aux offres & tarifs')}
          </Link>
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/25 text-gold-400 text-xs font-mono font-bold tracking-wider uppercase block mx-auto w-fit mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('Déploiement Rentrée 2026/2027')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white mb-4">
            {t("L'accès anticipé VirtuoHost arrive pour la rentrée")}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            {t("Nous intégrons actuellement les 15 premiers établissements pilotes et cohortes d'élèves pour calibrer les grilles de notation avec les Meilleurs Ouvriers de France.")}
          </p>
        </div>

        {/* Selected Plan Summary Card */}
        <div className="glass-panel rounded-2xl p-6 border border-gold-500/30 mb-8 bg-midnight-900/60 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-500/20 border border-gold-500/40 flex items-center justify-center text-gold-400 shrink-0">
                {selectedPlan === 'school' ? (
                  <Building2 className="w-6 h-6" />
                ) : (
                  <GraduationCap className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-gold-400 font-semibold">
                  {t('Offre sélectionnée')}
                </p>
                <h3 className="text-lg font-serif font-bold text-white">
                  {selectedPlan === 'school'
                    ? t('Plan Hospitality School / Enterprise')
                    : t('Plan Individual / Student')}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedPlan === 'school'
                    ? t('Scénarios sur-mesure, gestion de flotte Vision Pro/Meta, grilles d’évaluation')
                    : t('Accès individuel aux scénarios standards et entraînement illimité')}
                </p>
              </div>
            </div>

            {/* Plan switcher */}
            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1.5 bg-midnight-950 p-1.5 rounded-xl border border-slate-800 shrink-0 text-xs font-medium">
              <button
                type="button"
                onClick={() => handlePlanChange('school')}
                className={`px-3 py-2 sm:py-1.5 rounded-lg transition-all text-center justify-center flex items-center ${
                  selectedPlan === 'school'
                    ? 'bg-gold-500 text-midnight-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('École / Établissement')}
              </button>
              <button
                type="button"
                onClick={() => handlePlanChange('individual')}
                className={`px-3 py-2 sm:py-1.5 rounded-lg transition-all text-center justify-center flex items-center ${
                  selectedPlan === 'individual'
                    ? 'bg-gold-500 text-midnight-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t('Étudiant individuel')}
              </button>
            </div>

          </div>
        </div>

        {/* Form or Confirmation Card */}
        {!isSubmitted ? (
          <div className="glass-panel rounded-3xl p-8 sm:p-10 border border-gold-500/30 shadow-2xl relative bg-midnight-900/80">
            
            <div className="mb-8">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
                {t('Rejoignez la liste d’attente prioritaire')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {t('Remplissez ce formulaire pour être prioritaire lors des invitations aux sessions pilotes et recevoir les fiches techniques du moteur spatial.')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Email Address (Required) */}
              <div>
                <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-2">
                  {t('Adresse Email Institutionnelle ou Personnelle')} <span className="text-gold-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('directeur.pedagogique@ecole-hoteliere.com')}
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-midnight-950/90 border border-slate-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 text-sm text-white placeholder-slate-500 transition-all outline-none"
                  />
                </div>
              </div>

              {/* Two columns for Name & School */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Full Name */}
                <div>
                  <label htmlFor="name" className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-2">
                    {t('Votre Nom & Prénom')} <span className="text-slate-400 font-normal">({t('Optionnel')})</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-5 h-5" />
                    </div>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('Jean-Marc Valmont')}
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-midnight-950/90 border border-slate-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 text-sm text-white placeholder-slate-500 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* School Name */}
                <div>
                  <label htmlFor="schoolName" className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-2">
                    {t("Nom de l'École ou Organisation")} <span className="text-slate-400 font-normal">({t('Optionnel')})</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Building className="w-5 h-5" />
                    </div>
                    <input
                      id="schoolName"
                      type="text"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder={t('Institut Paul Bocuse / EHL / Ferrandi...')}
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-midnight-950/90 border border-slate-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 text-sm text-white placeholder-slate-500 transition-all outline-none"
                    />
                  </div>
                </div>

              </div>

              {/* Role selection */}
              <div>
                <label htmlFor="role" className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-2">
                  {t('Votre Rôle')} <span className="text-slate-400 font-normal">({t('Optionnel')})</span>
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-midnight-950/90 border border-slate-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 text-sm text-slate-200 transition-all outline-none"
                >
                  <option value="">{t('Sélectionnez votre rôle...')}</option>
                  <option value="directeur">{t("Directeur(trice) Pédagogique / Directeur d'École")}</option>
                  <option value="instructeur">{t('Instructeur(trice) / Professeur de Service & Arts de la Table')}</option>
                  <option value="etudiant">{t('Étudiant(e) / Apprenti(e) en Hôtellerie-Restauration')}</option>
                  <option value="maitre_hotel">{t('Maître d’Hôtel / Sommelier en exercice')}</option>
                  <option value="autre">{t("Autre profession de l'hôtellerie")}</option>
                </select>
              </div>

              {/* Optional Notes */}
              <div>
                <label htmlFor="notes" className="block text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold mb-2">
                  {t('Avez-vous déjà du matériel ou des attentes précises ?')} <span className="text-slate-400 font-normal">({t('Optionnel')})</span>
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('Ex : Nous prévoyons une flotte de 4 Apple Vision Pro pour la rentrée de septembre...')}
                  className="w-full px-4 py-3 rounded-xl bg-midnight-950/90 border border-slate-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 text-sm text-white placeholder-slate-500 transition-all outline-none"
                />
              </div>

              {/* Submit CTA */}
              <button
                data-testid="submit-waitlist"
                type="submit"
                disabled={isSubmitting}
                className="btn-gold group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-4 text-base font-semibold shadow-gold-glow"
              >
                {isSubmitting ? (
                  <span>{t('Enregistrement en cours...')}</span>
                ) : (
                  <>
                    <span>{t('Rejoindre la Liste Prioritaire')}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 pt-2 font-mono">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {t('Aucune donnée revendue')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gold-400" />
                  {t('Démarrage des pilotes : Septembre')}
                </span>
              </div>

            </form>

          </div>
        ) : (
          /* ========================================================= */
          /* CONFIRMATION / SUCCESS VIEW */
          /* ========================================================= */
          <div className="glass-panel rounded-3xl p-8 sm:p-12 border-2 border-emerald-500/50 shadow-2xl text-center bg-midnight-900/90 animate-in fade-in duration-300">
            
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold">
              {t('Demande Validée avec Succès')}
            </span>

            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white mt-2 mb-4">
              {t('Vous êtes sur la liste prioritaire !')}
            </h2>

            <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto mb-8 leading-relaxed">
              {t('Merci')} <strong className="text-white">{submittedLead?.name || submittedLead?.email}</strong>. {t('Votre candidature pour le')} <strong className="text-gold-400">{submittedLead?.plan === 'school' ? t('Plan École / Enterprise') : t('Plan Étudiant')}</strong> {t('a bien été enregistrée.')}
            </p>

            {/* Next Steps Box */}
            <div className="max-w-md mx-auto p-5 rounded-2xl bg-midnight-950/80 border border-slate-800 text-left space-y-3 mb-8">
              <p className="text-xs font-mono uppercase tracking-wider text-gold-400 font-bold">
                {t('Prochaines étapes de déploiement :')}
              </p>
              <div className="flex items-start gap-3 text-xs text-slate-300">
                <div className="w-4 h-4 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center shrink-0 mt-0.5 text-gold-400 text-[10px] font-bold">
                  1
                </div>
                <span>{t('Validation technique de compatibilité de votre parc (Vision Pro / Meta).')}</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-slate-300">
                <div className="w-4 h-4 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center shrink-0 mt-0.5 text-gold-400 text-[10px] font-bold">
                  2
                </div>
                <span>{t('Envoi des identifiants TestFlight / APK pour la rentrée.')}</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-slate-300">
                <div className="w-4 h-4 rounded-full bg-gold-500/20 border border-gold-500/40 flex items-center justify-center shrink-0 mt-0.5 text-gold-400 text-[10px] font-bold">
                  3
                </div>
                <span>{t('Accès au webinaire exclusif de prise en main avec les formateurs MOF.')}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/"
                className="btn-gold px-8 py-3.5 rounded-xl text-sm font-bold shadow-gold-glow"
              >
                {t("Retour à l'accueil")}
              </Link>
              <Link
                to="/stats"
                className="px-6 py-3.5 rounded-xl text-xs font-mono text-slate-300 bg-midnight-950 hover:bg-slate-900 border border-slate-800 hover:border-gold-500/40 transition-colors"
              >
                {t('Consulter les statistiques du test (/stats)')}
              </Link>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
