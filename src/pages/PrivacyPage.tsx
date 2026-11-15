import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const contactEmail = 'charlesbouquet1011@gmail.com';

export const PrivacyPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#F5F5F7] px-4 py-16 text-[#1D1D1F] sm:px-6">
      <article className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#0066CC] transition-colors hover:text-[#004A99]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Retour à l'accueil")}
        </Link>

        <header className="mb-10">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
            <ShieldCheck className="h-6 w-6 text-[#0071E3]" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {t('Politique de confidentialité')}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6E6E73]">
            {t('Informations sur le traitement de vos données personnelles.')}
          </p>
        </header>

        <div className="space-y-4">
          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">{t('Responsable du traitement')}</h2>
            <p className="mt-3 leading-relaxed text-[#6E6E73]">
              {t("Charles Bouquet — Projet Aurelia XR (initiative étudiante d'innovation pédagogique).")}
            </p>
            <p className="mt-2 leading-relaxed text-[#6E6E73]">
              {t('Contact :')}{' '}
              <a className="text-[#0066CC] hover:underline" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>
            </p>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">{t('Finalité et base légale')}</h2>
            <p className="mt-3 leading-relaxed text-[#6E6E73]">
              {t('Gestion de la liste d’attente pour le pilote, sur la base de votre consentement. Mesure d’audience sans cookies, fondée sur notre intérêt légitime.')}
            </p>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">{t('Sous-traitants et hébergement')}</h2>
            <p className="mt-3 leading-relaxed text-[#6E6E73]">
              {t('Hébergement du site web sur Vercel. Mesure d’audience sans cookies par PostHog Cloud EU, hébergé à Francfort, en Allemagne (Union européenne).')}
            </p>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">{t('Durée de conservation')}</h2>
            <p className="mt-3 leading-relaxed text-[#6E6E73]">
              {t('Les données de contact sont supprimées à l’issue de la phase pilote, dans un délai maximal de 12 mois.')}
            </p>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-semibold">{t('Vos droits (RGPD)')}</h2>
            <p className="mt-3 leading-relaxed text-[#6E6E73]">
              {t('Vous pouvez demander l’accès à vos données, leur rectification ou leur effacement par e-mail à')}{' '}
              <a className="text-[#0066CC] hover:underline" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
};
