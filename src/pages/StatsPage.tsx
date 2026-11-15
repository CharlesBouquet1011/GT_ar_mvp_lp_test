import React, { useEffect, useState } from 'react';
import { 
  RefreshCw, 
  Trash2, 
  Download, 
  Database, 
  Users, 
  MousePointerClick, 
  Eye, 
  CheckCircle2, 
  Layers, 
  TrendingUp, 
  Sparkles,
  Activity
} from 'lucide-react';
import { analytics } from '../utils/analytics';
import { AnalyticsEvent, FunnelStats, WaitlistLead } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const roleLabels: Record<string, string> = {
  directeur: "Directeur(trice) Pédagogique / Directeur d'École",
  instructeur: 'Instructeur(trice) / Professeur de Service & Arts de la Table',
  etudiant: 'Étudiant(e) / Apprenti(e) en Hôtellerie-Restauration',
  maitre_hotel: 'Maître d’Hôtel / Sommelier en exercice',
  autre: "Autre profession de l'hôtellerie",
};

export const StatsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [stats, setStats] = useState<FunnelStats>(analytics.getFunnelStats());
  const [events, setEvents] = useState<AnalyticsEvent[]>(analytics.getEvents());
  const [leads, setLeads] = useState<WaitlistLead[]>(analytics.getLeads());
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const refreshData = () => {
    setStats(analytics.getFunnelStats());
    setEvents(analytics.getEvents());
    setLeads(analytics.getLeads());
    setLastRefreshed(new Date());
  };

  useEffect(() => {
    // Initial fetch
    refreshData();

    // Listen to analytics events fired in current tab
    const handleCustomEvent = () => refreshData();
    window.addEventListener('virtuohost_analytics_event', handleCustomEvent);
    window.addEventListener('virtuohost_lead_saved', handleCustomEvent);

    return () => {
      window.removeEventListener('virtuohost_analytics_event', handleCustomEvent);
      window.removeEventListener('virtuohost_lead_saved', handleCustomEvent);
    };
  }, []);

  const handleClear = () => {
    if (window.confirm(t('Voulez-vous vraiment effacer les événements et les candidatures conservés en mémoire ?'))) {
      analytics.clearAll();
      refreshData();
    }
  };

  const handleSeedDemo = () => {
    analytics.seedDemoData();
    refreshData();
  };

  const handleExportJson = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      stats,
      leads,
      events,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `virtuohost_smoke_test_export_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dark-section min-h-screen bg-midnight-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 selection:bg-gold-500/30">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gold-600/20">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                {t('Console de Validation & Smoke Test')}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 font-mono">
              {t('Suivi en direct en mémoire (PostHog opérationnel) • Dernière synchronisation :')} {lastRefreshed.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={refreshData}
              className="px-3.5 py-2 rounded-xl text-xs font-mono bg-midnight-900 hover:bg-midnight-800 text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t('Actualiser')}</span>
            </button>

            <button
              onClick={handleExportJson}
              className="px-3.5 py-2 rounded-xl text-xs font-mono bg-midnight-900 hover:bg-midnight-800 text-gold-400 border border-gold-500/30 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('Exporter JSON')}</span>
            </button>

            <button
              onClick={handleSeedDemo}
              className="px-3.5 py-2 rounded-xl text-xs font-mono bg-gold-500/15 text-gold-300 hover:bg-gold-500/25 border border-gold-500/40 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('Injecter Démo')}</span>
            </button>

            <button
              onClick={handleClear}
              className="px-3.5 py-2 rounded-xl text-xs font-mono bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('Vider')}</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* FUNNEL OVERVIEW CARDS */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Step 1: Page Views */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
              <span>{t('Étape 1 : Vues')}</span>
              <Eye className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-3xl font-serif font-black text-white">
              {stats.pageViews}
            </div>
            <p className="text-[11px] text-slate-400 font-mono">{t('Total pages visitées')}</p>
          </div>

          {/* Step 2: Showcase Engagement */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
              <span>{t('Étape 2 : Scroll 100%')}</span>
              <Layers className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-3xl font-serif font-black text-white">
              {stats.scrollMilestones['100%']}
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              25%: {stats.scrollMilestones['25%']} | 50%: {stats.scrollMilestones['50%']}
            </p>
          </div>

          {/* Step 3: Get Now Clicks */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
              <span>{t('Étape 3 : Clics CTA')}</span>
              <MousePointerClick className="w-4 h-4 text-gold-400" />
            </div>
            <div className="text-3xl font-serif font-black text-gold-400">
              {stats.clicksGetNow}
            </div>
            <p className="text-[11px] text-slate-400 font-mono">{t('Clics sur "Get Now"')}</p>
          </div>

          {/* Step 4: Plan Selections */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
              <span>{t('Étape 4 : Plans')}</span>
              <Users className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-3xl font-serif font-black text-white">
              {stats.plansSelected.school + stats.plansSelected.individual}
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              {t('École:')} {stats.plansSelected.school} | {t('Étudiant:')} {stats.plansSelected.individual}
            </p>
          </div>

          {/* Step 5: Waitlist Leads & Conversion */}
          <div className="glass-panel p-5 rounded-2xl border-2 border-emerald-500/40 bg-midnight-900/80 space-y-2 shadow-[0_0_20px_rgba(16,185,129,0.15)]">
            <div className="flex items-center justify-between text-emerald-400 text-xs font-mono">
              <span>{t('Étape 5 : Leads')}</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-3xl font-serif font-black text-emerald-400">
              {stats.waitlistSubmissions}
            </div>
            <p className="text-[11px] text-emerald-300 font-mono font-bold">
              {t('Taux conversion :')} {stats.conversionRate}%
            </p>
          </div>

        </div>

        {/* ========================================================= */}
        {/* FUNNEL DROP-OFF PROGRESSION BAR */}
        {/* ========================================================= */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-gold-500/20">
          <h2 className="text-lg font-serif font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold-400" />
            <span>{t('Visualisation du Funnel de Validation (Smoke Test)')}</span>
          </h2>

          <div className="space-y-4">
            
            {/* Stage 1 */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>{t('1. Visiteurs Accueil (Page Views)')}</span>
                <span className="font-bold text-white">{stats.pageViews} {t('sessions')} (100%)</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-sky-400 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            {/* Stage 2 */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>{t('2. Exploration Scroll Showcase (50%+)')}</span>
                <span className="font-bold text-white">
                  {stats.scrollMilestones['50%']} ({stats.pageViews > 0 ? Math.round((stats.scrollMilestones['50%'] / stats.pageViews) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-400 rounded-full"
                  style={{
                    width: `${stats.pageViews > 0 ? Math.min(100, Math.round((stats.scrollMilestones['50%'] / stats.pageViews) * 100)) : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Stage 3 */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>{t('3. Intention d’Achat (Clics "Get Now")')}</span>
                <span className="font-bold text-white">
                  {stats.clicksGetNow} ({stats.pageViews > 0 ? Math.round((stats.clicksGetNow / stats.pageViews) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold-400 rounded-full"
                  style={{
                    width: `${stats.pageViews > 0 ? Math.min(100, Math.round((stats.clicksGetNow / stats.pageViews) * 100)) : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Stage 4 */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>{t('4. Intention Qualifiée (Sélection Plan École ou Étudiant)')}</span>
                <span className="font-bold text-white">
                  {stats.plansSelected.school + stats.plansSelected.individual} ({stats.pageViews > 0 ? Math.round(((stats.plansSelected.school + stats.plansSelected.individual) / stats.pageViews) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-400 rounded-full"
                  style={{
                    width: `${stats.pageViews > 0 ? Math.min(100, Math.round(((stats.plansSelected.school + stats.plansSelected.individual) / stats.pageViews) * 100)) : 0}%`,
                  }}
                />
              </div>
            </div>

            {/* Stage 5 */}
            <div>
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>{t('5. Conversion Finale (Soumission Formulaire Liste Prioritaire)')}</span>
                <span className="font-bold text-emerald-400">
                  {stats.waitlistSubmissions} leads ({stats.conversionRate}%)
                </span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full shadow-[0_0_12px_#10B981]"
                  style={{
                    width: `${Math.min(100, stats.conversionRate)}%`,
                  }}
                />
              </div>
            </div>

          </div>
        </div>

        {/* ========================================================= */}
        {/* LEADS LIST TABLE */}
        {/* ========================================================= */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-gold-500/20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-gold-400" />
                <span>{t("Candidatures & Leads Liste d'Attente")} ({leads.length})</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('Données collectées via le formulaire `/coming-soon`')}
              </p>
            </div>
          </div>

          {leads.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl">
              <p className="text-sm text-slate-400 mb-2">{t('Aucun lead enregistré pour le moment.')}</p>
              <button
                onClick={handleSeedDemo}
                className="text-xs font-mono text-gold-400 underline underline-offset-4 cursor-pointer hover:text-gold-300"
              >
                {t('Cliquez ici pour injecter 4 leads de démonstration')}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-mono uppercase text-slate-400">
                    <th className="py-3 px-3">{t('Date')}</th>
                    <th className="py-3 px-3">{t('Contact')}</th>
                    <th className="py-3 px-3">{t('Organisation')}</th>
                    <th className="py-3 px-3">{t('Rôle')}</th>
                    <th className="py-3 px-3">{t('Offre Choisie')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
                  {leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-midnight-900/50 transition-colors">
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                        {new Date(lead.createdAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')} {new Date(lead.createdAt).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3 px-3 text-white font-medium">
                        <div>{lead.email}</div>
                        {lead.name && <div className="text-[11px] text-slate-400">{lead.name}</div>}
                      </td>
                      <td className="py-3 px-3 text-gold-300">
                        {lead.schoolName || <span className="text-slate-600">—</span>}
                      </td>
                      <td className="py-3 px-3 text-slate-300">
                        {lead.role ? t(roleLabels[lead.role] ?? lead.role) : <span className="text-slate-600">—</span>}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            lead.plan === 'school'
                              ? 'bg-gold-500/20 text-gold-300 border border-gold-500/40'
                              : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                          }`}
                        >
                          {lead.plan === 'school' ? t('École / Enterprise') : t('Étudiant')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* REAL-TIME EVENT LOG */}
        {/* ========================================================= */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-sky-400" />
              <span>{t('Journal des 30 derniers événements tracés')}</span>
            </h2>
            <span className="text-xs font-mono text-slate-400">{t('Total stocké :')} {events.length}</span>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2 pr-2 font-mono text-xs">
            {events.slice(0, 30).map((evt) => (
              <div
                key={evt.id}
                className="p-2.5 rounded-lg bg-midnight-950/70 border border-slate-800/80 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="font-bold text-gold-400 px-1.5 py-0.5 rounded bg-midnight-900 border border-gold-500/20 text-[11px]">
                    {evt.name}
                  </span>
                  <span className="text-slate-400 truncate">
                    {evt.path}
                  </span>
                </div>
                <div className="text-slate-500 text-[11px] truncate max-w-xs text-right">
                  {evt.properties ? JSON.stringify(evt.properties) : ''}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
