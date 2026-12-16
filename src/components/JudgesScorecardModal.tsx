import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, RotateCcw, Map as MapIcon } from 'lucide-react';
import { JudgeId, JudgesEvaluationResult } from '../types/game';
import { sounds, triggerHaptic } from '../utils/audio';
import { CrownGoldIcon } from './GameIcons';

interface JudgesScorecardModalProps {
  evaluation: JudgesEvaluationResult | null;
  isFinalBoss: boolean;
  nextStopLabel?: string;
  onAdvanceOnWin: () => void;
  onRematchOnLoss: () => void;
  onReturnToMapOnLoss: () => void;
}

type JudgeMood = 'waiting' | 'high' | 'mid' | 'low';

const JudgePortraitSvg: React.FC<{
  judgeId: JudgeId;
  mood: JudgeMood;
  reacting: boolean;
}> = ({ judgeId, mood, reacting }) => {
  const isImpressed = mood === 'high';
  const isWincing = mood === 'low';

  return (
    <svg
      viewBox="0 0 96 86"
      className={`w-16 h-14 sm:w-20 sm:h-[72px] mx-auto block select-none ${
        reacting ? 'animate-judge-react' : ''
      }`}
      aria-hidden="true"
    >
      {/* Subtle Arena Backdrop Aura */}
      <circle
        cx="48"
        cy="44"
        r="38"
        fill={
          judgeId === 'caliper'
            ? '#d9efe6'
            : judgeId === 'form'
            ? '#ebe4f3'
            : '#fcf2c7'
        }
        stroke="#4a392e"
        strokeWidth="2"
      />

      {judgeId === 'caliper' && (
        <g>
          {/* Mint Blazer Shoulders */}
          <path
            d="M18 82c3-14 14-21 30-21s27 7 30 21H18z"
            fill="#568473"
            stroke="#2b211c"
            strokeWidth="2.4"
          />
          {/* Tie */}
          <path d="M44 61l4 16 4-16h-8z" fill="#e97767" stroke="#2b211c" strokeWidth="1.8" />
          {/* Neck & Head */}
          <rect x="42" y="51" width="12" height="12" rx="4" fill="#f3c5a2" stroke="#2b211c" strokeWidth="2" />
          <ellipse cx="48" cy="37" rx="17" ry="18" fill="#f6cfb0" stroke="#2b211c" strokeWidth="2.4" />
          {/* Silver Comb-over Hair */}
          <path
            d="M31 32c1-12 10-17 19-17 9 0 16 5 17 15-4-4-10-6-18-6-7 0-14 3-18 8z"
            fill="#c7ced6"
            stroke="#2b211c"
            strokeWidth="2.2"
          />
          {/* Left Eye + Right Monocle */}
          <circle cx="40.5" cy="36" r="2.6" fill="#2b211c" />
          <circle
            cx="55.5"
            cy="35.5"
            r="6.2"
            fill="#e0f2fe"
            fillOpacity="0.65"
            stroke="#b45309"
            strokeWidth="2.2"
          />
          <circle cx="55.5" cy="35.5" r="2.5" fill="#2b211c" />
          <path d="M61.5 38l3 14" stroke="#b45309" strokeWidth="1.5" strokeDasharray="2 2" />
          {/* Stern/Impressed Brows */}
          <path
            d={
              isImpressed
                ? 'M35 29l10-2M51 27l10 2'
                : isWincing
                ? 'M35 31l10-3M51 28l10 3'
                : 'M35 29h10M51 29h10'
            }
            stroke="#2b211c"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Bushy Walrus Mustache */}
          <path
            d="M35 45c3-4 9-4 13-1 4-3 10-3 13 1-3 5-9 5-13 2-4 3-10 3-13-2z"
            fill="#b8c0c8"
            stroke="#2b211c"
            strokeWidth="2"
          />
          {/* Mouth */}
          {isImpressed ? (
            <path d="M43 50c3 3 7 3 10 0" stroke="#2b211c" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          ) : isWincing ? (
            <path d="M43 51c3-2 7-2 10 0" stroke="#2b211c" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          ) : (
            <line x1="44" y1="50" x2="52" y2="50" stroke="#2b211c" strokeWidth="2.2" strokeLinecap="round" />
          )}
        </g>
      )}

      {judgeId === 'form' && (
        <g>
          {/* Lavender Collar + Coral Scarf */}
          <path
            d="M19 82c3-14 14-21 29-21s26 7 29 21H19z"
            fill="#6f5a87"
            stroke="#2b211c"
            strokeWidth="2.4"
          />
          <path
            d="M36 61c5 7 19 7 24 0l-5 12h-14l-5-12z"
            fill="#e97767"
            stroke="#2b211c"
            strokeWidth="2"
          />
          {/* Neck & Head */}
          <rect x="43" y="51" width="10" height="11" rx="4" fill="#f7d5be" stroke="#2b211c" strokeWidth="2" />
          {/* Tall Lavender Beehive Updo */}
          <ellipse cx="48" cy="18" rx="13" ry="11" fill="#8b74a8" stroke="#2b211c" strokeWidth="2.2" />
          <ellipse cx="48" cy="37" rx="16" ry="17" fill="#fae0cc" stroke="#2b211c" strokeWidth="2.4" />
          <path
            d="M32 32c2-11 9-15 16-15s14 4 16 15c-4-5-10-7-16-7s-12 2-16 7z"
            fill="#9b84b8"
            stroke="#2b211c"
            strokeWidth="2.2"
          />
          {/* Pearl Earrings */}
          <circle cx="31" cy="42" r="2.8" fill="#fffaf0" stroke="#2b211c" strokeWidth="1.5" />
          <circle cx="65" cy="42" r="2.8" fill="#fffaf0" stroke="#2b211c" strokeWidth="1.5" />
          {/* Cat-Eye Glasses */}
          <path
            d="M33 34l11 2-2 6h-8l-1-8zM63 34l-11 2 2 6h8l1-8z"
            fill="#fffdf8"
            fillOpacity="0.85"
            stroke="#2b211c"
            strokeWidth="2.1"
          />
          <line x1="44" y1="36" x2="52" y2="36" stroke="#2b211c" strokeWidth="2" />
          <circle cx="39" cy="38" r="2.2" fill="#2b211c" />
          <circle cx="57" cy="38" r="2.2" fill="#2b211c" />
          {/* Expressive Critic Mouth */}
          {isImpressed ? (
            <path d="M43 47c3 4 7 4 10 0z" fill="#d96152" stroke="#2b211c" strokeWidth="1.9" />
          ) : isWincing ? (
            <ellipse cx="48" cy="48" rx="3.2" ry="3.8" fill="#5c231c" stroke="#2b211c" strokeWidth="1.8" />
          ) : (
            <path d="M44 48h8" stroke="#b4473a" strokeWidth="2.4" strokeLinecap="round" />
          )}
        </g>
      )}

      {judgeId === 'nerve' && (
        <g>
          {/* Butter Track Jacket */}
          <path
            d="M17 82c3-14 14-21 31-21s28 7 31 21H17z"
            fill="#eab308"
            stroke="#2b211c"
            strokeWidth="2.4"
          />
          <line x1="48" y1="61" x2="48" y2="82" stroke="#2b211c" strokeWidth="2.2" />
          {/* Head */}
          <rect x="42" y="51" width="12" height="11" rx="4" fill="#e6ac82" stroke="#2b211c" strokeWidth="2" />
          <ellipse cx="48" cy="38" rx="17" ry="17.5" fill="#ecc098" stroke="#2b211c" strokeWidth="2.4" />
          {/* Backwards Coral Cap */}
          <path
            d="M31 32c1-11 9-16 17-16 9 0 16 5 17 16H31z"
            fill="#e97767"
            stroke="#2b211c"
            strokeWidth="2.3"
          />
          <path d="M62 29h12c2 0 3 4-1 4H61" fill="#c94c3e" stroke="#2b211c" strokeWidth="2" />
          {/* Thick Sideburns */}
          <path d="M31 34v10M65 34v10" stroke="#4a3122" strokeWidth="3.2" strokeLinecap="round" />
          {/* Hype Eyes */}
          <circle cx="41" cy="37" r="3" fill="#2b211c" />
          <circle cx="55" cy="37" r="3" fill="#2b211c" />
          <circle cx="42" cy="36" r="1" fill="#ffffff" />
          <circle cx="56" cy="36" r="1" fill="#ffffff" />
          <path
            d={isImpressed ? 'M36 30l9-2M51 28l9 2' : 'M36 31h9M51 31h9'}
            stroke="#2b211c"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Big Announcer Grin / Shock */}
          {isImpressed ? (
            <path d="M39 45c5 7 13 7 18 0H39z" fill="#ffffff" stroke="#2b211c" strokeWidth="2" />
          ) : isWincing ? (
            <path d="M41 49c4-4 10-4 14 0" stroke="#2b211c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M41 46c4 3 10 3 14 0" stroke="#2b211c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          )}
        </g>
      )}
    </svg>
  );
};

export const JudgesScorecardModal: React.FC<JudgesScorecardModalProps> = ({
  evaluation,
  isFinalBoss,
  nextStopLabel,
  onAdvanceOnWin,
  onRematchOnLoss,
  onReturnToMapOnLoss
}) => {
  // Stage progression:
  // 0: Judges reacting briefly
  // 1: Judge 1 card lifted
  // 2: Judge 2 card lifted
  // 3: Judge 3 card lifted (all 3 visible together)
  // 4: Cumulative /30 total revealed
  // 5: Win/Loss verdict & consequence buttons active
  const [revealStage, setRevealStage] = useState<number>(0);

  useEffect(() => {
    if (!evaluation) return;
    setRevealStage(0);

    const timers: number[] = [];

    sounds.playJudgeReact();
    triggerHaptic([18]);

    timers.push(
      window.setTimeout(() => {
        setRevealStage(1);
        sounds.playJudgeCardLift(0, evaluation.judges[0].score);
        triggerHaptic([24]);
      }, 480)
    );

    timers.push(
      window.setTimeout(() => {
        setRevealStage(2);
        sounds.playJudgeCardLift(1, evaluation.judges[1].score);
        triggerHaptic([24]);
      }, 980)
    );

    timers.push(
      window.setTimeout(() => {
        setRevealStage(3);
        sounds.playJudgeCardLift(2, evaluation.judges[2].score);
        triggerHaptic([28]);
      }, 1480)
    );

    timers.push(
      window.setTimeout(() => {
        setRevealStage(4);
        sounds.playJudgeVerdict(evaluation.won, evaluation.isPerfect);
        triggerHaptic(evaluation.won ? [40, 25, 80] : [60, 40, 60]);
      }, 1980)
    );

    timers.push(
      window.setTimeout(() => {
        setRevealStage(5);
        if (evaluation.won) {
          if (evaluation.isPerfect) {
            sounds.playTranscendentChoir();
          } else {
            sounds.playFanfare();
          }
          try {
            confetti({
              particleCount: evaluation.isPerfect ? 130 : 75,
              spread: 75,
              origin: { y: 0.6 }
            });
          } catch {
            // ignore
          }
        }
      }, 2350)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [evaluation]);

  if (!evaluation) return null;

  const { judges, totalScore, maxTotal, winThreshold, won, isPerfect } = evaluation;
  const totalRevealed = revealStage >= 4;
  const verdictRevealed = revealStage >= 5;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Olympic Judges Scorecard Evaluation"
      className="fixed inset-0 z-55 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-[#2b211c]/65 backdrop-blur-xs overflow-y-auto"
    >
      <div className="plaque-panel rounded-3xl max-w-xl w-full p-4 sm:p-6 space-y-4 my-auto text-[#2b211c] animate-panel-pop">
        {/* 1. Olympic Official Bench Header */}
        <div className="text-center space-y-1 border-b-2 border-[#cbb8a0] pb-2.5">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8f3828]">
            {isFinalBoss ? 'Royal Throne Championship Panel' : 'Sanctioned Judges’ Bench'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#2b211c] leading-tight">
            {revealStage === 0
              ? 'Judges Reviewing Specimen...'
              : revealStage < 4
              ? 'Official Scorecards'
              : isPerfect
              ? 'PERFECT 30 / 30!'
              : won
              ? 'Bout Victory!'
              : 'Bout Lost'}
          </h2>
          <p className="text-xs font-mono text-[#5c4a40] tabular-nums">
            Your Log: <strong className="text-[#2b211c]">{evaluation.playerLengthCm.toFixed(1)} cm</strong> ·{' '}
            {Math.round(evaluation.playerWeightGrams)}g · {evaluation.playerQualityScore}% qual
            {' · '}
            vs {evaluation.opponentName} ({evaluation.opponentLengthCm.toFixed(1)} cm
            {evaluation.opponentStatus === 'snapped' ? ' snapped' : ''})
          </p>
        </div>

        {/* 2. Three Distinct Judges & Sequential Lifting Scorecards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
          {judges.map((judge, idx) => {
            const cardLifted = revealStage >= idx + 1;
            const mood: JudgeMood = !cardLifted
              ? 'waiting'
              : judge.score >= 8
              ? 'high'
              : judge.score >= 5
              ? 'mid'
              : 'low';

            return (
              <div
                key={judge.judgeId}
                className="rounded-2xl bg-[#f4ead7] border-2 border-[#6e5849] p-2 sm:p-3 flex flex-col justify-between items-center text-center gap-2 shadow-xs"
              >
                {/* Judge Identity + Live Reaction */}
                <div className="w-full space-y-1">
                  <JudgePortraitSvg
                    judgeId={judge.judgeId}
                    mood={mood}
                    reacting={revealStage === 0}
                  />
                  <div className="text-xs sm:text-sm font-display font-bold text-[#2b211c] leading-tight truncate">
                    {judge.name}
                  </div>
                  <div className="text-[10px] font-mono font-bold text-[#6e5849] uppercase tracking-tight truncate">
                    {judge.title}
                  </div>
                </div>

                {/* Stylised Lifted Olympic Scorecard (1-10) */}
                <div className="w-full flex flex-col items-center justify-center min-h-[96px] sm:min-h-[112px]">
                  {cardLifted ? (
                    <div
                      className={`animate-judge-card-lift w-full rounded-2xl border-[2.5px] px-2 py-2.5 sm:py-3 shadow-[0_4px_0_#2b211c] relative ${
                        judge.score === 10
                          ? 'bg-[#fcf2c0] border-[#594726] text-[#2b211c]'
                          : judge.score >= 7
                          ? 'bg-[#fffdf7] border-[#2b211c] text-[#1f3b2c]'
                          : judge.score >= 5
                          ? 'bg-[#fffdf7] border-[#2b211c] text-[#2b211c]'
                          : 'bg-[#fde9e5] border-[#57342c] text-[#8f261e]'
                      }`}
                    >
                      <div className="text-4xl sm:text-5xl font-display font-black leading-none tabular-nums">
                        {judge.score}
                      </div>
                      <div className="text-[10px] font-mono font-bold opacity-65 mt-0.5 tabular-nums">
                        / 10
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-[88px] sm:h-[98px] rounded-2xl border-2 border-dashed border-[#bfa98e] bg-[#efe2cb]/65 flex flex-col items-center justify-center gap-1 px-1">
                      <span className="text-xs font-display font-bold text-[#7c6556]">
                        {revealStage === 0 ? 'Judging...' : 'Ready'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Clear Judge Reason Note */}
                <div className="w-full min-h-[28px] flex flex-col justify-center">
                  {cardLifted ? (
                    <>
                      <div className="text-[10.5px] font-display font-bold text-[#a84234] leading-tight truncate">
                        “{judge.reactionLine}”
                      </div>
                      <div className="text-[9.5px] font-mono text-[#5c4a40] leading-tight truncate mt-0.5">
                        {judge.breakdownNote}
                      </div>
                    </>
                  ) : (
                    <div className="text-[10px] font-mono text-[#7c6556] truncate">
                      {judge.criterion}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Clearly Separated Cumulative Total Out of 30 & Threshold */}
        <div
          className={`rounded-2xl border-2 px-4 py-3 transition-colors ${
            !totalRevealed
              ? 'bg-[#efe2cb]/75 border-[#bfa98e]'
              : isPerfect
              ? 'bg-[#f6e59d] border-[#594726] animate-judge-total-pop'
              : won
              ? 'bg-[#d7efe1] border-[#3d6e52] animate-judge-total-pop'
              : 'bg-[#fad8d3] border-[#6e2a23] animate-judge-total-pop'
          }`}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#5c4a40]">
                Cumulative Olympic Total
              </div>
              <div className="text-xs font-mono font-semibold text-[#4a3931] tabular-nums mt-0.5">
                Pass Mark: <strong>{winThreshold} / {maxTotal}</strong>
              </div>
            </div>

            <div className="text-right tabular-nums">
              {totalRevealed ? (
                <div className="flex items-baseline gap-1">
                  {isPerfect && <CrownGoldIcon className="w-6 h-6 self-center mr-0.5" />}
                  <span className="text-3xl sm:text-4xl font-display font-black text-[#2b211c] leading-none">
                    {totalScore}
                  </span>
                  <span className="text-base sm:text-lg font-mono font-bold text-[#5c4a40]">
                    / {maxTotal}
                  </span>
                </div>
              ) : (
                <div className="text-xl font-mono font-bold text-[#7c6556]">— / {maxTotal}</div>
              )}
            </div>
          </div>

          {verdictRevealed && (
            <div className="mt-2.5 pt-2.5 border-t border-[#2b211c]/15 flex items-center justify-between gap-2 flex-wrap">
              <div className="text-sm font-display font-bold text-[#2b211c]">
                {won
                  ? isFinalBoss
                    ? 'You dethroned Sir FlusheLot and won the Championship!'
                    : `Cleared! Next stop${nextStopLabel ? `: ${nextStopLabel}` : ' unlocked on the map'}.`
                  : `Fell ${winThreshold - totalScore} pt${winThreshold - totalScore === 1 ? '' : 's'} short of ${winThreshold}/30 — stall blocked.`}
              </div>
            </div>
          )}
        </div>

        {/* 4. Action Buttons (Shown only after total + win/loss verdict land) */}
        {verdictRevealed && (
          <div className="flex flex-col sm:flex-row items-stretch gap-2.5 animate-panel-pop">
            {won ? (
              <button
                type="button"
                onClick={onAdvanceOnWin}
                className="plaque-btn-coral flex-1 min-h-[50px] px-5 rounded-xl font-display font-bold text-base sm:text-lg text-[#231714] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isFinalBoss ? 'Claim Championship Trophy' : 'Advance on Map'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onRematchOnLoss}
                  className="plaque-btn-coral flex-1 min-h-[50px] px-5 rounded-xl font-display font-bold text-base text-[#231714] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Rematch {evaluation.opponentName}</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToMapOnLoss}
                  className="plaque-btn min-h-[50px] px-4 rounded-xl font-display font-bold text-sm text-[#2b211c] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapIcon className="w-4 h-4" />
                  <span>Food Court Map</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
