/**
 * Types supplémentaires pour le module VR demo.
 * Étend les types existants dans src/types/index.ts
 */

export type VRAnalyticsEventType =
  | 'demo_try_now_clicked'
  | 'demo_mode_selected'
  | 'vr_session_started'
  | 'vr_session_ended'
  | 'vr_error_found'
  | 'vr_false_click'
  | 'vr_demo_completed'
  | 'vr_positive_click'
  | 'vr_negative_click'
  | 'vr_session_summary';

export interface VRSessionState {
  startedAt: number | null;
  errorsFound: Set<string>;
  falseClickCount: number;
  isCompleted: boolean;
}
