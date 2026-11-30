import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, XCircle } from 'lucide-react';
import {
  IMAGE_ROUNDS,
  TOTAL_IMAGE_MISTAKES,
  TOTAL_IMAGE_ROUNDS,
  TOTAL_YESNO_QUESTIONS,
  type HitZone,
  type ImageMistake,
} from '../../data/imageGame';
import { useLanguage } from '../../contexts/LanguageContext';
import { imageAnalytics } from '../../utils/imageAnalytics';

interface ImageGameProps {
  onExit: () => void;
}

type Phase = 'playing' | 'review' | 'finished';

interface MissMarker {
  x: number;
  y: number;
  key: number;
}

function isInsideZone(zone: HitZone, xPct: number, yPct: number, width: number, height: number) {
  const dx = ((xPct - zone.x) / 100) * width;
  const dy = ((yPct - zone.y) / 100) * height;
  return Math.hypot(dx, dy) <= (zone.r / 100) * width;
}

/** Ring around each valid zone: a click there gets a friendly "very close" hint. */
function isNearZone(zone: HitZone, xPct: number, yPct: number, width: number, height: number) {
  const nearRadius = zone.r + Math.max(4, zone.r * 0.5);
  return isInsideZone({ ...zone, r: nearRadius }, xPct, yPct, width, height);
}

function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Circle drawn over the photo, positioned in % so it follows the image size. */
function ZoneCircle({ zone, className }: { zone: HitZone; className: string }) {
  return (
    <span
      className={`pointer-events-none absolute rounded-full ${className}`}
      style={{
        left: `${zone.x}%`,
        top: `${zone.y}%`,
        width: `${zone.r * 2}%`,
        aspectRatio: '1 / 1',
        transform: 'translate(-50%, -50%)',
      }}
    />
  );
}

export function ImageGame({ onExit }: ImageGameProps) {
  // Follows the site FR / EN switch, like the rest of the site.
  const { language, t } = useLanguage();

  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [foundIds, setFoundIds] = useState<Set<string>>(new Set());
  const [yesNoAnswer, setYesNoAnswer] = useState<boolean | null>(null);
  const [showCorrect, setShowCorrect] = useState(false);
  const [lastFound, setLastFound] = useState<ImageMistake | null>(null);
  const [missMarker, setMissMarker] = useState<MissMarker | null>(null);
  const [nearMiss, setNearMiss] = useState(false);
  const [falseClicks, setFalseClicks] = useState(0);
  const [totalFound, setTotalFound] = useState(0);
  const [yesNoCorrect, setYesNoCorrect] = useState(0);
  const [debugZones, setDebugZones] = useState(false);
  const [finalDuration, setFinalDuration] = useState(0);

  const round = IMAGE_ROUNDS[roundIndex];

  // Refs keep the latest values for analytics callbacks and the unmount summary.
  const startedAtRef = useRef(Date.now());
  const roundStartedAtRef = useRef(Date.now());
  const foundIdsRef = useRef(foundIds);
  const totalFoundRef = useRef(0);
  const falseClicksRef = useRef(0);
  const roundFalseClicksRef = useRef(0);
  const yesNoCorrectRef = useRef(0);
  const roundsCompletedRef = useRef(0);
  const completedRef = useRef(false);
  const summarySentRef = useRef(false);
  const debugRef = useRef(debugZones);
  const lifecycleRef = useRef(0);
  const sessionInitializedRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  debugRef.current = debugZones;

  const later = (callback: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(callback, ms));
  };

  const sendSessionSummary = useCallback((completed: boolean) => {
    if (summarySentRef.current || debugRef.current) return;
    summarySentRef.current = true;
    imageAnalytics.sessionSummary({
      mistakesFound: totalFoundRef.current,
      totalMistakes: TOTAL_IMAGE_MISTAKES,
      negativeClicks: falseClicksRef.current,
      yesNoCorrect: yesNoCorrectRef.current,
      totalYesNo: TOTAL_YESNO_QUESTIONS,
      roundsCompleted: roundsCompletedRef.current,
      completed,
      durationSec: (Date.now() - startedAtRef.current) / 1000,
    });
  }, []);

  // Session start on mount, one summary + end event on unmount (safe with React StrictMode).
  useEffect(() => {
    lifecycleRef.current += 1;
    if (!sessionInitializedRef.current) {
      sessionInitializedRef.current = true;
      startedAtRef.current = Date.now();
      roundStartedAtRef.current = Date.now();
      if (!debugRef.current) imageAnalytics.sessionStarted();
    }
    return () => {
      const cleanupLifecycle = lifecycleRef.current;
      void Promise.resolve().then(() => {
        if (lifecycleRef.current !== cleanupLifecycle) return;
        timersRef.current.forEach((id) => window.clearTimeout(id));
        sendSessionSummary(completedRef.current);
        if (!debugRef.current) {
          imageAnalytics.sessionEnded((Date.now() - startedAtRef.current) / 1000);
        }
      });
    };
  }, [sendSessionSummary]);

  // H toggles calibration mode: every hit zone is shown, clicks are logged, analytics are off.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'h' && !event.repeat) {
        setDebugZones((enabled) => !enabled);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Preload the next photos so the next round appears instantly.
  useEffect(() => {
    const next = IMAGE_ROUNDS[roundIndex + 1];
    [round.correctImage, next?.image].forEach((src) => {
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [round, roundIndex]);

  const finishRound = () => {
    roundsCompletedRef.current += 1;
    if (!debugRef.current) {
      imageAnalytics.roundCompleted(
        round.id,
        roundIndex + 1,
        roundFalseClicksRef.current,
        (Date.now() - roundStartedAtRef.current) / 1000,
      );
    }
    // Show the correct setup right away; the button lets the player go back to the original photo.
    setShowCorrect(Boolean(round.correctImage));
    setPhase('review');
  };

  const handlePhotoClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (round.kind !== 'spot' || phase !== 'playing') return;

    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;

    if (debugRef.current) {
      console.log('[ImageGame] click at', { x: Number(xPct.toFixed(1)), y: Number(yPct.toFixed(1)) });
      return;
    }

    // When zones overlap, the zone whose center is closest to the click wins.
    const hits = round.mistakes
      .map((mistake) => ({
        mistake,
        distance: Math.min(
          ...mistake.zones
            .filter((zone) => isInsideZone(zone, xPct, yPct, rect.width, rect.height))
            .map((zone) => Math.hypot(((xPct - zone.x) / 100) * rect.width, ((yPct - zone.y) / 100) * rect.height)),
        ),
      }))
      .filter((hit) => Number.isFinite(hit.distance))
      .sort((first, second) => first.distance - second.distance)
      .map((hit) => hit.mistake);
    const newHit = hits.find((mistake) => !foundIdsRef.current.has(mistake.id));
    const timeSinceStartSec = (Date.now() - startedAtRef.current) / 1000;

    if (newHit) {
      const next = new Set(foundIdsRef.current);
      next.add(newHit.id);
      foundIdsRef.current = next;
      setFoundIds(next);
      totalFoundRef.current += 1;
      setTotalFound(totalFoundRef.current);
      imageAnalytics.positiveClick(round.id, newHit.analyticsId, next.size, falseClicksRef.current, timeSinceStartSec);

      setLastFound(newHit);
      later(() => setLastFound((current) => (current?.id === newHit.id ? null : current)), 2500);

      if (next.size === round.mistakes.length) {
        later(finishRound, 900);
      }
      return;
    }

    // Clicking again on a mistake already found just shows its name again.
    if (hits.length > 0) {
      setLastFound(hits[0]);
      return;
    }

    // Close to a mistake not found yet → friendly hint. Further away → no message.
    const isNear = round.mistakes.some(
      (mistake) =>
        !foundIdsRef.current.has(mistake.id) &&
        mistake.zones.some((zone) => isNearZone(zone, xPct, yPct, rect.width, rect.height)),
    );

    falseClicksRef.current += 1;
    roundFalseClicksRef.current += 1;
    setFalseClicks(falseClicksRef.current);
    imageAnalytics.negativeClick(round.id, falseClicksRef.current, { x: xPct, y: yPct }, isNear, timeSinceStartSec);

    const key = Date.now();
    setMissMarker({ x: xPct, y: yPct, key });
    setNearMiss(isNear);
    later(() => setMissMarker((current) => (current?.key === key ? null : current)), 1500);
  };

  const handleYesNo = (answer: boolean) => {
    if (round.kind !== 'yesno' || phase !== 'playing') return;
    const correct = answer === round.answer;
    setYesNoAnswer(answer);
    if (correct) {
      yesNoCorrectRef.current += 1;
      setYesNoCorrect(yesNoCorrectRef.current);
    }
    if (!debugRef.current) {
      imageAnalytics.yesNoAnswered(round.id, answer, correct, (Date.now() - startedAtRef.current) / 1000);
    }
    finishRound();
  };

  const goToNextRound = () => {
    if (roundIndex + 1 >= TOTAL_IMAGE_ROUNDS) {
      completedRef.current = true;
      setFinalDuration((Date.now() - startedAtRef.current) / 1000);
      sendSessionSummary(true);
      setPhase('finished');
      return;
    }
    const empty = new Set<string>();
    foundIdsRef.current = empty;
    setFoundIds(empty);
    roundFalseClicksRef.current = 0;
    roundStartedAtRef.current = Date.now();
    setYesNoAnswer(null);
    setShowCorrect(false);
    setLastFound(null);
    setMissMarker(null);
    setRoundIndex((index) => index + 1);
    setPhase('playing');
  };

  const handleRestart = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    const empty = new Set<string>();
    foundIdsRef.current = empty;
    setFoundIds(empty);
    totalFoundRef.current = 0;
    falseClicksRef.current = 0;
    roundFalseClicksRef.current = 0;
    yesNoCorrectRef.current = 0;
    roundsCompletedRef.current = 0;
    completedRef.current = false;
    summarySentRef.current = false;
    setTotalFound(0);
    setFalseClicks(0);
    setYesNoCorrect(0);
    setYesNoAnswer(null);
    setShowCorrect(false);
    setLastFound(null);
    setMissMarker(null);
    setRoundIndex(0);
    setPhase('playing');
    startedAtRef.current = Date.now();
    roundStartedAtRef.current = Date.now();
    if (!debugRef.current) imageAnalytics.sessionStarted();
  };

  const photoSrc = showCorrect && round.correctImage ? round.correctImage : round.image;
  const totalClicks = totalFound + falseClicks;
  const accuracy = totalClicks === 0 ? 0 : Math.round((totalFound / totalClicks) * 100);

  return (
    <div className="dark-section relative flex h-full w-full flex-col bg-midnight-950 text-white">
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-2 sm:px-5"
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onExit}
          className="rounded-full border border-white/20 bg-black/70 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/90"
        >
          {t('← Quitter')}
        </button>

        <p className="font-mono text-xs text-slate-400 sm:text-sm">
          {t('Photo')} {Math.min(roundIndex + 1, TOTAL_IMAGE_ROUNDS)} {t('de')} {TOTAL_IMAGE_ROUNDS}
        </p>

        <div className="flex items-center gap-2 font-mono text-xs sm:gap-3 sm:text-sm">
          <span className="rounded-xl border border-white/10 bg-black/70 px-2.5 py-1.5">
            <span className="text-slate-400">{t('Erreurs trouvées')} </span>
            <span className="font-bold text-emerald-400">{totalFound}</span>
            <span className="text-slate-500"> / {TOTAL_IMAGE_MISTAKES}</span>
          </span>
          <span className="rounded-xl border border-white/10 bg-black/70 px-2.5 py-1.5">
            <span className="text-slate-400">{t('Faux clics')} </span>
            <span className="font-bold text-red-400">{falseClicks}</span>
          </span>
        </div>
      </div>

      {/* ── Instruction ────────────────────────────────────────────────── */}
      <p className="shrink-0 px-4 py-2 text-center text-sm text-slate-200 sm:text-base">
        {round.kind === 'spot' ? round.prompt[language] : round.question[language]}
      </p>

      {debugZones && (
        <p className="shrink-0 bg-red-500/20 px-4 py-1 text-center font-mono text-[11px] text-red-300">
          {t('Mode calibrage : zones visibles, statistiques désactivées (touche H)')}
        </p>
      )}

      {/* ── Photo + answer panel (side by side on desktop, stacked on mobile) ── */}
      <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-2 pb-3 sm:px-4 lg:flex-row lg:items-center lg:justify-center lg:gap-6">
        <div
          className={`relative shrink-0 select-none ${round.kind === 'spot' && phase === 'playing' ? 'cursor-crosshair' : ''}`}
          style={{ lineHeight: 0 }}
          onClick={handlePhotoClick}
        >
          <img
            src={photoSrc}
            alt=""
            draggable={false}
            className={`block h-auto w-auto max-w-full rounded-2xl lg:max-w-[60vw] ${
              phase === 'review'
                ? 'max-h-[40svh] lg:max-h-[calc(100svh-150px)]'
                : round.kind === 'yesno'
                  ? 'max-h-[calc(100svh-230px)] lg:max-h-[calc(100svh-150px)]'
                  : 'max-h-[calc(100svh-150px)]'
            }`}
          />

          {showCorrect && (
            <span className="absolute left-3 top-3 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold leading-normal">
              ✓ {t('Bonne version')}
            </span>
          )}

          {round.kind === 'spot' && !showCorrect && (
            <>
              {round.mistakes
                .filter((mistake) => foundIds.has(mistake.id) || phase === 'review')
                .flatMap((mistake) =>
                  mistake.zones.map((zone, index) => (
                    <ZoneCircle
                      key={`${mistake.id}-${index}`}
                      zone={zone}
                      className="border-4 border-emerald-400 bg-emerald-400/15 shadow-[0_0_18px_rgba(52,211,153,0.6)]"
                    />
                  )),
                )}

              {debugZones &&
                round.mistakes.flatMap((mistake) =>
                  mistake.zones.map((zone, index) => (
                    <ZoneCircle
                      key={`debug-${mistake.id}-${index}`}
                      zone={zone}
                      className="border-2 border-dashed border-red-500 bg-red-500/20"
                    />
                  )),
                )}

              {missMarker && (
                <span
                  key={missMarker.key}
                  className="pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-500/80 text-lg font-bold leading-none"
                  style={{ left: `${missMarker.x}%`, top: `${missMarker.y}%` }}
                >
                  ✕
                </span>
              )}
            </>
          )}
        </div>

        {/* ── Yes / No buttons ── */}
        {round.kind === 'yesno' && phase === 'playing' && (
          <div className="flex shrink-0 justify-center gap-4 lg:flex-col">
            <button
              onClick={() => handleYesNo(true)}
              className="min-w-32 rounded-full bg-emerald-500 px-8 py-3 text-base font-semibold shadow-xl transition-colors hover:bg-emerald-400"
            >
              {t('Oui')}
            </button>
            <button
              onClick={() => handleYesNo(false)}
              className="min-w-32 rounded-full bg-red-500 px-8 py-3 text-base font-semibold shadow-xl transition-colors hover:bg-red-400"
            >
              {t('Non')}
            </button>
          </div>
        )}

        {/* ── Round review: explanation + correct photo + next ── */}
        {phase === 'review' && (
          <div
            className="w-full max-w-xl shrink-0 rounded-3xl border border-gold-500/40 bg-midnight-900/95 p-5 shadow-2xl lg:w-[400px]"
            style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
          >
            {round.kind === 'yesno' ? (
              <div className="mb-3 flex items-start gap-2">
                {yesNoAnswer === round.answer ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                )}
                <div>
                  <p className={`font-semibold ${yesNoAnswer === round.answer ? 'text-emerald-300' : 'text-red-300'}`}>
                    {yesNoAnswer === round.answer ? t('Bonne réponse !') : t('Mauvaise réponse')}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-200">{round.explanation[language]}</p>
                </div>
              </div>
            ) : (
              <div className="mb-3 space-y-3">
                <p className="font-semibold text-emerald-300">{t('Toutes les erreurs de cette photo sont trouvées.')}</p>
                {round.mistakes.map((mistake) => (
                  <div key={mistake.id}>
                    <p className="text-sm font-semibold text-gold-300">{mistake.name[language]}</p>
                    <p className="text-sm leading-relaxed text-slate-200">{mistake.explanation[language]}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              {round.correctImage && (
                <button
                  onClick={() => setShowCorrect((value) => !value)}
                  className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm transition-colors hover:bg-white/20"
                >
                  {showCorrect ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showCorrect ? t('Voir la photo d’origine') : t('Voir la bonne version')}
                </button>
              )}
              <button
                onClick={goToNextRound}
                className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-midnight-950 transition-colors hover:bg-gold-400"
              >
                {roundIndex + 1 >= TOTAL_IMAGE_ROUNDS ? t('Voir mon score') : t('Photo suivante')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Toasts ─────────────────────────────────────────────────────── */}
      {lastFound && phase === 'playing' && (
        <div className="pointer-events-none absolute left-1/2 top-28 z-20 w-[calc(100%-1rem)] -translate-x-1/2 sm:w-auto sm:max-w-lg">
          <div className="flex items-start gap-2 rounded-2xl bg-emerald-500/90 px-4 py-2.5 text-sm shadow-lg">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">{t('Erreur trouvée !')}</p>
              <p>{lastFound.name[language]}</p>
            </div>
          </div>
        </div>
      )}

      {missMarker && nearMiss && phase === 'playing' && (
        <div className="pointer-events-none absolute left-1/2 top-28 z-20 -translate-x-1/2">
          <div className="whitespace-nowrap rounded-full bg-amber-500/90 px-4 py-2 text-sm font-medium shadow-lg">
            {t('Vous êtes très proche ! 🙂')}
          </div>
        </div>
      )}

      {/* ── Final score ────────────────────────────────────────────────── */}
      {phase === 'finished' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-gold-500/40 bg-midnight-900 p-6 text-center shadow-2xl sm:p-10">
            <div className="mb-4 text-5xl">🏆</div>
            <h2 className="mb-6 font-serif text-2xl font-bold">{t('Bilan de la partie')}</h2>
            <div className="mb-6 grid grid-cols-2 gap-3 text-left font-mono text-sm">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400">{t('Erreurs trouvées')}</p>
                <p className="text-xl font-bold text-emerald-400">
                  {totalFound} / {TOTAL_IMAGE_MISTAKES}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400">{t('Faux clics')}</p>
                <p className="text-xl font-bold text-red-400">{falseClicks}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400">{t('Réponses Oui / Non')}</p>
                <p className="text-xl font-bold text-gold-300">
                  {yesNoCorrect} / {TOTAL_YESNO_QUESTIONS}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400">{t('Précision')}</p>
                <p className="text-xl font-bold text-white">{accuracy}%</p>
              </div>
              <div className="col-span-2 rounded-2xl border border-white/10 bg-black/40 p-3">
                <p className="text-xs text-slate-400">{t('Temps')}</p>
                <p className="text-xl font-bold text-white">{formatDuration(finalDuration)}</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={handleRestart}
                className="rounded-full bg-gold-500 px-6 py-2.5 font-semibold text-midnight-950 transition-colors hover:bg-gold-400"
              >
                {t('Rejouer')}
              </button>
              <button
                onClick={onExit}
                className="rounded-full bg-white/10 px-6 py-2.5 transition-colors hover:bg-white/20"
              >
                {t('Quitter')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
