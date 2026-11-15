import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShieldCheck, Cpu, ArrowUpRight, Activity } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="dark-section border-t border-white/10 bg-black text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Col 1 : Identity */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gold-500/10 border border-gold-500/30 flex items-center justify-center">
                <Eye className="w-5 h-5 text-gold-400" />
              </div>
              <span className="font-serif text-xl font-bold tracking-wide text-white">
                Virtuo<span className="text-gold-400">Host</span>
              </span>
            </div>
            <p className="text-slate-300 max-w-md leading-relaxed text-sm">
              {t("Plateforme pédagogique spatiale d’entraînement et d’évaluation gestuelle pour les écoles de management hôtelier et de haute gastronomie. Réduire le temps d’occupation des salles de travaux pratiques tout en éliminant les erreurs répétées.")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                <Cpu className="w-3.5 h-3.5 text-gold-400" />
                {t('Apple Vision Pro & Meta Glasses ready')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t("Grilles d'évaluation conformes standards MOF / Meilleurs Ouvriers")}
              </span>
            </div>
          </div>

          {/* Col 2 : Pédagogie & Méthode */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-400 font-mono">
              {t('La Méthode XR')}
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/#method" className="hover:text-gold-300 transition-colors">
                  {t('1. PREPARE — Séquençage cognitif')}
                </a>
              </li>
              <li>
                <a href="/#method" className="hover:text-gold-300 transition-colors">
                  {t('2. REHEARSE — Répétition gestuelle XR')}
                </a>
              </li>
              <li>
                <a href="/#method" className="hover:text-gold-300 transition-colors">
                  {t('3. PERFORM — Exécution réelle salle')}
                </a>
              </li>
              <li>
                <a href="/#method" className="hover:text-gold-300 transition-colors">
                  {t('4. REVIEW — Débriefing analytique')}
                </a>
              </li>
              <li>
                <a href="/#use-cases" className="hover:text-gold-300 transition-colors">
                  {t("Cas d'usage : Dressage & Peak Hours")}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3 : Accès & Expérimentation */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-400 font-mono">
              {t('Accès & Évaluation')}
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/plans" className="hover:text-gold-300 transition-colors flex items-center gap-1">
                  <span>{t('Programme Pilote Écoles')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/plans" className="hover:text-gold-300 transition-colors">
                  {t('Licence Individuelle / Étudiant')}
                </Link>
              </li>
              <li>
                <Link to="/coming-soon" className="hover:text-gold-300 transition-colors">
                  {t("Liste d'attente Rentrée 2026/2027")}
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  to="/stats"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition-colors font-mono py-1 px-2 rounded bg-slate-900/60 border border-slate-800"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('Stats Smoke Test (Local Admin)')}</span>
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} VirtuoHost Technologies Inc. {t('Tous droits réservés.')}</p>
          <div className="flex items-center gap-6">
            <span>{t('Confidentialité Pédagogique')}</span>
            <span>{t("Conditions d'Expérimentation Pilote")}</span>
            <span className="text-gold-500/80">“{t('Learning, by doing.')}”</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
