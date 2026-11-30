import { analytics } from './analytics';

/**
 * Tracking for the image mode of the demo ("spot the mistake" on real photos).
 * Uses the same AnalyticsService (PostHog through /api/xr-state) as the VR mode.
 */
export const imageAnalytics = {
  sessionStarted() {
    analytics.track('image_session_started');
  },

  sessionEnded(durationSeconds: number) {
    analytics.track('image_session_ended', {
      duration_seconds: Math.round(durationSeconds),
    });
  },

  positiveClick(
    roundId: string,
    mistakeId: string,
    foundInRound: number,
    negativeClicksSoFar: number,
    timeSinceStartSec: number,
  ) {
    analytics.track('image_positive_click', {
      round_id: roundId,
      mistake_id: mistakeId,
      found_in_round: foundInRound,
      negative_clicks_so_far: negativeClicksSoFar,
      time_since_start_sec: Math.round(timeSinceStartSec),
    });
  },

  negativeClick(
    roundId: string,
    negativeClickNumber: number,
    clickPercent: { x: number; y: number },
    nearMiss: boolean,
    timeSinceStartSec: number,
  ) {
    analytics.track('image_negative_click', {
      round_id: roundId,
      negative_click_number: negativeClickNumber,
      near_miss: nearMiss,
      click_x_percent: Number(clickPercent.x.toFixed(1)),
      click_y_percent: Number(clickPercent.y.toFixed(1)),
      time_since_start_sec: Math.round(timeSinceStartSec),
    });
  },

  yesNoAnswered(roundId: string, answer: boolean, correct: boolean, timeSinceStartSec: number) {
    analytics.track('image_yesno_answered', {
      round_id: roundId,
      answer: answer ? 'yes' : 'no',
      correct,
      time_since_start_sec: Math.round(timeSinceStartSec),
    });
  },

  roundCompleted(roundId: string, roundNumber: number, negativeClicksInRound: number, roundDurationSec: number) {
    analytics.track('image_round_completed', {
      round_id: roundId,
      round_number: roundNumber,
      negative_clicks_in_round: negativeClicksInRound,
      round_duration_sec: Math.round(roundDurationSec),
    });
  },

  sessionSummary(summary: {
    mistakesFound: number;
    totalMistakes: number;
    negativeClicks: number;
    yesNoCorrect: number;
    totalYesNo: number;
    roundsCompleted: number;
    completed: boolean;
    durationSec: number;
  }) {
    const totalClicks = summary.mistakesFound + summary.negativeClicks;
    analytics.track('image_session_summary', {
      mistakes_found: summary.mistakesFound,
      total_mistakes: summary.totalMistakes,
      negative_clicks: summary.negativeClicks,
      accuracy_rate: totalClicks === 0 ? 0 : summary.mistakesFound / totalClicks,
      yesno_correct: summary.yesNoCorrect,
      total_yesno: summary.totalYesNo,
      rounds_completed: summary.roundsCompleted,
      completed: summary.completed,
      duration_sec: Math.round(summary.durationSec),
    });
  },
};
