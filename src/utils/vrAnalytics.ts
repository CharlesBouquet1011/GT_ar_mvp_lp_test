import { analytics } from './analytics';

/**
 * Wrapper de tracking dédié à l'expérience VR demo.
 * S'appuie sur le même AnalyticsService PostHog déjà initialisé.
 */
export const vrAnalytics = {
  demoTryNowClicked() {
    analytics.track('demo_try_now_clicked');
  },

  demoModeSelected(mode: 'vr' | 'image') {
    analytics.track('demo_mode_selected', { mode });
  },

  vrSessionStarted() {
    analytics.track('vr_session_started');
  },

  vrSessionEnded(durationSeconds: number) {
    analytics.track('vr_session_ended', {
      duration_seconds: Math.round(durationSeconds),
    });
  },

  vrErrorFound(errorId: string, errorName: string, startedAt: number) {
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    analytics.track('vr_error_found', {
      error_id: errorId,
      error_name: errorName,
      time_elapsed_since_start: elapsed,
    });
  },

  vrFalseClick(x: number, y: number, z: number) {
    analytics.track('vr_false_click', {
      x: parseFloat(x.toFixed(3)),
      y: parseFloat(y.toFixed(3)),
      z: parseFloat(z.toFixed(3)),
    });
  },

  vrDemoCompleted(
    totalErrors: number,
    falseClicks: number,
    startedAt: number
  ) {
    const totalSeconds = Math.round((Date.now() - startedAt) / 1000);
    analytics.track('vr_demo_completed', {
      total_errors_found: totalErrors,
      false_clicks: falseClicks,
      total_duration_seconds: totalSeconds,
    });
  },

  vrPositiveClick(
    errorId: string,
    foundCount: number,
    negativeClicksSoFar: number,
    timeSinceStartSec: number,
  ) {
    analytics.track('vr_positive_click', {
      error_id: errorId,
      found_count: foundCount,
      negative_clicks_so_far: negativeClicksSoFar,
      time_since_start_sec: timeSinceStartSec,
    });
  },

  vrNegativeClick(
    negativeClickNumber: number,
    foundCount: number,
    clickCoords: [number, number, number] | undefined,
    timeSinceStartSec: number,
  ) {
    analytics.track('vr_negative_click', {
      negative_click_number: negativeClickNumber,
      found_count: foundCount,
      ...(clickCoords ? { click_coords: clickCoords } : {}),
      time_since_start_sec: timeSinceStartSec,
    });
  },

  vrSessionSummary(
    positiveClicks: number,
    negativeClicks: number,
    completed: boolean,
    durationSec: number,
  ) {
    const totalClicks = positiveClicks + negativeClicks;
    analytics.track('vr_session_summary', {
      positive_clicks: positiveClicks,
      negative_clicks: negativeClicks,
      total_clicks: totalClicks,
      accuracy_rate: totalClicks === 0 ? 0 : positiveClicks / totalClicks,
      completed,
      duration_sec: durationSec,
    });
  },
};
