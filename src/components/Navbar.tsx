import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ArrowRight, Menu, X, BarChart3, Sparkles } from 'lucide-react';
import { analytics } from '../utils/analytics';
import { Language, useLanguage } from '../contexts/LanguageContext';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  const handleGetNow = (location: string) => {
    analytics.trackClickGetNow(location);
    navigate('/plans');
  };

  const changeLanguage = (nextLanguage: Language) => {
    if (language === nextLanguage) return;
    setLanguage(nextLanguage);
    analytics.track('change_language', { from: language, to: nextLanguage });
  };

  const languageSwitch = (
    <div
      className="inline-flex items-center gap-0.5 rounded-full border border-black/10 bg-white/75 p-1 shadow-sm backdrop-blur-xl"
      aria-label={t('Langue')}
    >
      {(['fr', 'en'] as const).map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={language === option}
          onClick={() => changeLanguage(option)}
          className={`min-w-9 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
            language === option ? 'bg-[#0071E3] text-white' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
          }`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/[0.06] bg-white/75 backdrop-blur-xl transition-all">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="group flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#0071E3]/10 bg-[#0071E3]/[0.06]">
              <Eye className="h-5 w-5 text-[#0071E3] transition-transform group-hover:scale-110" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
                  Virtuo<span className="text-[#0071E3]">Host</span>
                </span>
                <span className="hidden rounded-full border border-black/[0.08] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#6E6E73] sm:inline-block">
                  {t('XR Suite')}
                </span>
              </div>
              <p className="hidden truncate text-[11px] font-medium tracking-tight text-[#6E6E73] sm:block">
                {t('Mixed Reality for Hospitality Excellence')}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium lg:flex">
            <a href="/#method" className="text-[#424245] transition-colors hover:text-[#0071E3]">
              {t('Cycle 4 Étapes')}
            </a>
            <a href="/#use-cases" className="text-[#424245] transition-colors hover:text-[#0071E3]">
              {t("Cas d'Usage")}
            </a>
            <a href="/#roi" className="text-[#424245] transition-colors hover:text-[#0071E3]">
              {t('ROI & Bénéfices')}
            </a>
            <Link to="/plans" className="text-[#424245] transition-colors hover:text-[#0071E3]">
              {t('Offres & Équipements')}
            </Link>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to="/stats"
              title={t('Console Debug / Stats de conversion en direct')}
              className="flex items-center gap-1.5 rounded-full px-2 py-2 text-xs text-[#6E6E73] transition-colors hover:text-[#0071E3]"
            >
              <BarChart3 className="h-4 w-4 text-emerald-500" />
              <span className="hidden xl:inline">{t('Live Funnel')}</span>
            </Link>
            {languageSwitch}
            <button
              onClick={() => handleGetNow('navbar')}
              className="btn-gold flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <span>{t('Get Now')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/stats" className="rounded-full p-2 text-[#6E6E73] hover:text-[#0071E3]" title={t('Statistics')}>
              <BarChart3 className="h-5 w-5 text-emerald-500" />
            </Link>
            {languageSwitch}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-full p-2 text-[#424245] hover:bg-black/5"
              aria-label={t('Toggle Menu')}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="space-y-5 border-b border-black/[0.06] bg-white/95 px-6 py-6 backdrop-blur-2xl lg:hidden">
          <nav className="flex flex-col gap-3 text-base">
            <a href="/#method" onClick={() => setMobileMenuOpen(false)} className="py-1 text-[#424245]">
              {t('Cycle en 4 Étapes (Prepare, Rehearse, Perform, Review)')}
            </a>
            <a href="/#use-cases" onClick={() => setMobileMenuOpen(false)} className="py-1 text-[#424245]">
              {t("Cas d'Usage Réalité Mixte")}
            </a>
            <a href="/#roi" onClick={() => setMobileMenuOpen(false)} className="py-1 text-[#424245]">
              {t('Impact Écoles Hôtelières')}
            </a>
            <Link to="/plans" onClick={() => setMobileMenuOpen(false)} className="py-1 text-[#424245]">
              {t('Consulter les Offres & Tarifs')}
            </Link>
          </nav>

          <div className="flex items-center justify-between border-t border-black/[0.08] pt-4 text-sm text-[#6E6E73]">
            <span>{t('Langue')}</span>
            {languageSwitch}
          </div>

          <div className="flex flex-col gap-3 border-t border-black/[0.08] pt-4">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleGetNow('mobile_menu');
              }}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-full py-3 text-center font-semibold"
            >
              <span>{t('Get Now - Accès Pilote')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="flex items-center justify-center gap-1.5 text-center text-xs text-[#6E6E73]">
              <Sparkles className="h-3.5 w-3.5 text-[#0071E3]" />
              <span>{t('Compatible Apple Vision Pro & Meta Quest 3/Pro Glasses')}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
