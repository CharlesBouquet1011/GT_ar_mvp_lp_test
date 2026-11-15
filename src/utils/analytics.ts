import posthog from 'posthog-js';
import { AnalyticsEvent, AnalyticsEventType, FunnelStats, PlanType, WaitlistLead } from '../types';

const STORAGE_KEY_EVENTS = 'virtuohost_analytics_events_v1';
const STORAGE_KEY_LEADS = 'virtuohost_leads_v1';

function getSessionId(): string {
  return 'sess_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
}

// Initialize PostHog — guarded against StrictMode / HMR double-execution
const rawPosthogKey = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const posthogKey =
  rawPosthogKey &&
  typeof rawPosthogKey === 'string' &&
  rawPosthogKey.trim() !== '' &&
  rawPosthogKey.trim() !== 'phc_votre_cle_ici'
    ? rawPosthogKey.trim()
    : undefined;

let posthogReady = false;

if (typeof window !== 'undefined') {
  const win = window as any;
  if (posthogKey) {
    if (!win.__VIRTUOHOST_POSTHOG_INITIALIZED__ && !(posthog as any).__loaded) {
      try {
        posthog.init(posthogKey, {
          api_host: '/ingest',
          ui_host: 'https://eu.posthog.com',
          persistence: 'memory',
          person_profiles: 'identified_only',
          ip: false,
          autocapture: false,
          capture_pageview: false,
          disable_session_recording: true,
        });
        win.__VIRTUOHOST_POSTHOG_INITIALIZED__ = true;
        posthogReady = true;
        console.info('[Analytics] PostHog initialized via reverse proxy (/ingest)');
      } catch (err) {
        console.warn('[Analytics] Failed to initialize PostHog:', err);
      }
    } else {
      posthogReady = true;
    }
  }
}

class AnalyticsService {
  private sessionId: string;
  private milestoneReached: Set<number> = new Set();

  constructor() {
    this.sessionId = typeof window !== 'undefined' ? getSessionId() : 'ssr';
  }

  /**
   * Main tracking method:
   * Dispatches event simultaneously to PostHog and localStorage
   */
  public track(name: AnalyticsEventType, properties: Record<string, any> = {}): AnalyticsEvent {
    const event: AnalyticsEvent = {
      id: 'evt_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now(),
      name,
      properties: {
        sessionId: this.sessionId,
        ...properties,
      },
      timestamp: new Date().toISOString(),
      path: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    };

    // 1. Local Storage persistence (for /stats dashboard)
    this.saveEventLocally(event);

    // 2. PostHog forwarding if key is configured
    if (posthogReady) {
      try {
        posthog.capture(name, event.properties);
      } catch (err) {
        console.warn('[Analytics] PostHog capture error:', err);
      }
    }

    // 3. Console logger in dev mode
    if (import.meta.env.DEV) {
      console.log(
        `%c[Analytics] 📊 ${name}`,
        'background: #0B2545; color: #B59449; font-weight: bold; padding: 2px 6px; border-radius: 4px;',
        event
      );
    }

    // 4. Dispatch event for UI listeners (e.g. /stats page real-time refresh)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('virtuohost_analytics_event', { detail: event }));
    }

    return event;
  }

  public trackPageView(path?: string, extra: Record<string, any> = {}) {
    const resolvedPath = path || (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/');

    // Fire the standard PostHog $pageview so it appears natively in dashboards
    if (posthogReady) {
      try {
        posthog.capture('$pageview', {
          $current_url: typeof window !== 'undefined' ? window.location.origin + resolvedPath : resolvedPath,
        });
      } catch (_) { /* swallow */ }
    }

    return this.track('page_view', {
      url: resolvedPath,
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      ...extra,
    });
  }

  public trackScrollMilestone(milestone: 25 | 50 | 75 | 100, extra: Record<string, any> = {}) {
    if (this.milestoneReached.has(milestone)) {
      return; // only fire once per session or section
    }
    this.milestoneReached.add(milestone);
    return this.track('scroll_milestone', {
      milestone: `${milestone}%`,
      percentage: milestone,
      ...extra,
    });
  }

  public resetScrollMilestones() {
    this.milestoneReached.clear();
  }

  public trackClickGetNow(location: string, extra: Record<string, any> = {}) {
    return this.track('click_get_now', {
      button_location: location,
      ...extra,
    });
  }

  public trackSelectPlan(planType: PlanType, source: string = 'plans_page') {
    return this.track('select_plan', {
      plan_type: planType,
      source,
    });
  }

  public trackSubmitWaitlist(lead: WaitlistLead) {
    this.saveLead(lead);

    // If PostHog is initialized, identify the lead
    if (posthogReady && lead.email) {
      try {
        posthog.identify(lead.email, {
          email: lead.email,
          name: lead.name,
          school: lead.schoolName,
          role: lead.role,
          plan: lead.plan,
        });
      } catch (e) {
        console.warn('[Analytics] PostHog identify error:', e);
      }
    }

    return this.track('submit_waitlist', {
      plan_type: lead.plan,
      has_school_name: Boolean(lead.schoolName),
      has_role: Boolean(lead.role),
      lead_id: lead.id,
      email: lead.email,
      school_name: lead.schoolName,
    });
  }

  // --- Local Storage Management ---

  private saveEventLocally(event: AnalyticsEvent) {
    if (typeof window === 'undefined') return;
    try {
      const localEvent = (storedEvent: AnalyticsEvent) => {
        const eventWithoutSessionId = { ...storedEvent, properties: { ...storedEvent.properties } };
        delete eventWithoutSessionId.properties.sessionId;
        return eventWithoutSessionId;
      };

      const existing = this.getEvents().map(localEvent);
      existing.unshift(localEvent(event));
      // Keep up to 500 events
      const trimmed = existing.slice(0, 500);
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(trimmed));
    } catch (e) {
      console.warn('Could not save analytics event to localStorage', e);
    }
  }

  public getEvents(): AnalyticsEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EVENTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public saveLead(lead: WaitlistLead) {
    if (typeof window === 'undefined') return;
    try {
      const leads = this.getLeads();
      leads.unshift(lead);
      localStorage.setItem(STORAGE_KEY_LEADS, JSON.stringify(leads));
      window.dispatchEvent(new CustomEvent('virtuohost_lead_saved', { detail: lead }));
    } catch (e) {
      console.warn('Could not save lead to localStorage', e);
    }
  }

  public getLeads(): WaitlistLead[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LEADS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public getFunnelStats(): FunnelStats {
    const events = this.getEvents();
    const leads = this.getLeads();

    let pageViews = 0;
    const scrollMilestones = { '25%': 0, '50%': 0, '75%': 0, '100%': 0 };
    let clicksGetNow = 0;
    const plansSelected = { individual: 0, school: 0 };
    let waitlistSubmissions = leads.length;

    for (const evt of events) {
      if (evt.name === 'page_view') {
        pageViews++;
      } else if (evt.name === 'scroll_milestone') {
        const ms = evt.properties?.milestone as keyof typeof scrollMilestones;
        if (ms && scrollMilestones[ms] !== undefined) {
          scrollMilestones[ms]++;
        }
      } else if (evt.name === 'click_get_now') {
        clicksGetNow++;
      } else if (evt.name === 'select_plan') {
        const plan = evt.properties?.plan_type as PlanType;
        if (plan === 'individual') plansSelected.individual++;
        if (plan === 'school') plansSelected.school++;
      } else if (evt.name === 'submit_waitlist') {
        // counted also via leads
      }
    }

    const conversionRate = pageViews > 0 ? (waitlistSubmissions / pageViews) * 100 : 0;

    return {
      pageViews,
      scrollMilestones,
      clicksGetNow,
      plansSelected,
      waitlistSubmissions,
      conversionRate: Number(conversionRate.toFixed(1)),
    };
  }

  public clearAll() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY_EVENTS);
    localStorage.removeItem(STORAGE_KEY_LEADS);
    this.milestoneReached.clear();
    window.dispatchEvent(new CustomEvent('virtuohost_analytics_event'));
  }

  public seedDemoData() {
    this.clearAll();
    const sampleLeads: WaitlistLead[] = [
      {
        id: 'lead_demo_1',
        email: 'direction.pedagogique@glion.edu',
        name: 'Marie de Saint-Chamond',
        schoolName: 'Glion Institute of Higher Education',
        role: 'Directrice des Programmes Pratiques',
        plan: 'school',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: 'lead_demo_2',
        email: 'j.valmont@ferrandi-paris.fr',
        name: 'Jean Valmont',
        schoolName: 'Ferrandi Paris',
        role: 'Responsable Arts de la Table & Service',
        plan: 'school',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
      },
      {
        id: 'lead_demo_3',
        email: 'alexandre.bocuse@lyfe.ch',
        name: 'Alexandre Meyer',
        schoolName: 'Institut Lyfe (ex Paul Bocuse)',
        role: 'Instructeur Maître d’Hôtel',
        plan: 'school',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: 'lead_demo_4',
        email: 'camille.sommelier@gmail.com',
        name: 'Camille Roche',
        schoolName: 'École Hôtelière de Lausanne (EHL)',
        role: 'Étudiante MSc Hospitality',
        plan: 'individual',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
    ];

    for (const lead of sampleLeads) {
      this.saveLead(lead);
    }

    // Seed events
    const sampleEvents: AnalyticsEvent[] = [
      {
        id: 'evt_init_1',
        name: 'page_view',
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 30).toISOString(),
      },
      {
        id: 'evt_init_2',
        name: 'scroll_milestone',
        properties: { milestone: '25%' },
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 29).toISOString(),
      },
      {
        id: 'evt_init_3',
        name: 'scroll_milestone',
        properties: { milestone: '50%' },
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 28).toISOString(),
      },
      {
        id: 'evt_init_4',
        name: 'scroll_milestone',
        properties: { milestone: '75%' },
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 27).toISOString(),
      },
      {
        id: 'evt_init_5',
        name: 'scroll_milestone',
        properties: { milestone: '100%' },
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 26).toISOString(),
      },
      {
        id: 'evt_init_6',
        name: 'click_get_now',
        properties: { button_location: 'hero' },
        path: '/',
        timestamp: new Date(Date.now() - 3600000 * 25).toISOString(),
      },
      {
        id: 'evt_init_7',
        name: 'select_plan',
        properties: { plan_type: 'school' },
        path: '/plans',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        id: 'evt_init_8',
        name: 'submit_waitlist',
        properties: { plan_type: 'school', has_school_name: true },
        path: '/coming-soon',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
    ];

    for (const evt of sampleEvents) {
      this.saveEventLocally(evt);
    }
  }
}

export const analytics = new AnalyticsService();
