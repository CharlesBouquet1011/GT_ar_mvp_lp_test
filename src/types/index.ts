export type PlanType = 'individual' | 'school';

export type AnalyticsEventType =
  | 'page_view'
  | 'scroll_milestone'
  | 'click_get_now'
  | 'select_plan'
  | 'submit_waitlist'
  | 'view_use_case'
  | 'explore_phase'
  | 'change_language'
  // ── VR Demo events ──────────────────────────────────────────────────
  | 'demo_try_now_clicked'
  | 'demo_mode_selected'
  | 'vr_session_started'
  | 'vr_session_ended'
  | 'vr_error_found'
  | 'vr_false_click'
  | 'vr_demo_completed'
  | 'vr_positive_click'
  | 'vr_negative_click'
  | 'vr_session_summary'
  // ── Image Demo events ───────────────────────────────────────────────
  | 'image_session_started'
  | 'image_session_ended'
  | 'image_positive_click'
  | 'image_negative_click'
  | 'image_yesno_answered'
  | 'image_round_completed'
  | 'image_session_summary';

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
