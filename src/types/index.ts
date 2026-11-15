export type PlanType = 'individual' | 'school';

export type AnalyticsEventType =
  | 'page_view'
  | 'scroll_milestone'
  | 'click_get_now'
  | 'select_plan'
  | 'submit_waitlist'
  | 'view_use_case'
  | 'explore_phase'
  | 'change_language';

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventType;
  properties?: Record<string, any>;
  timestamp: string;
  path: string;
  userAgent?: string;
}

export interface WaitlistLead {
  id: string;
  email: string;
  name?: string;
  schoolName?: string;
  role?: string;
  notes?: string;
  plan: PlanType | 'undecided';
  createdAt: string;
}

export interface FunnelStats {
  pageViews: number;
  scrollMilestones: {
    '25%': number;
    '50%': number;
    '75%': number;
    '100%': number;
  };
  clicksGetNow: number;
  plansSelected: {
    individual: number;
    school: number;
  };
  waitlistSubmissions: number;
  conversionRate: number; // submit / pageViews
}
