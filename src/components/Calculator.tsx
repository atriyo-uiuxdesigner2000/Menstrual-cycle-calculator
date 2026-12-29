import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Droplets,
  ShieldCheck,
  Sparkles,
  Star,
  Sprout,
  SlidersHorizontal,
  NotebookPen,
} from 'lucide-react';
import { CycleSettings, CycleSummary, ToolMode } from '../types/cycle';
import { clamp } from '../utils/cycleMath';
import {
  formatDateRangeCompact,
  formatDisplayDate,
  formatShortMonthDay,
  getTodayIso,
} from '../utils/dateUtils';
import { IcsExporter } from './IcsExporter';

interface CalculatorProps {
  settings: CycleSettings;
  summary: CycleSummary;
  mode: ToolMode;
  onUpdateSettings: (patch: Partial<CycleSettings>) => void;
  onOpenTodayLog: () => void;
  todayHasLog: boolean;
}

export const Calculator: React.FC<CalculatorProps> = ({
  settings,
  summary,
  mode,
  onUpdateSettings,
  onOpenTodayLog,
  todayHasLog,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleCycleInput = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onUpdateSettings({ cycleLength: clamp(parsed, 21, 45) });
    }
  };

  const handleDurationInput = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onUpdateSettings({ periodDuration: clamp(parsed, 2, 10) });
    }
  };

  const handleLutealInput = (raw: string) => {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onUpdateSettings({ lutealPhase: clamp(parsed, 10, 16) });
    }
  };

  const renderCountdownText = () => {
    const d = summary.daysUntilNextPeriod;
    if (d === 0) {
      return {
        headline: 'Period expected today',
        subtext: `Cycle Day ${summary.currentCycleDay} of ${summary.cycleLength}`,
      };
    }
    if (d < 0) {
      const late = Math.abs(d);
      return {
        headline: `${late} ${late === 1 ? 'day' : 'days'} late`,
        subtext: `Expected on ${formatShortMonthDay(summary.nextPeriodDate)}`,
      };
    }
    return {
      headline: `${d} ${d === 1 ? 'day' : 'days'} until your next period`,
      subtext: summary.isCurrentlyOnPeriod
        ? `Currently on period day ${summary.currentCycleDay} of ${summary.periodDuration}`
        : `Cycle Day ${summary.currentCycleDay} of ${summary.cycleLength}`,
    };
  };

  const countdown = renderCountdownText();
  const todayIso = getTodayIso();
  const isFertileToday =
    todayIso >= summary.fertileStart && todayIso <= summary.fertileEnd;
  const isOvulationToday = todayIso === summary.ovulationDay;

  return (
    <section aria-label="Cycle Calculator" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Column: Inputs */}
      <div className="lg:col-span-5 bg-white border border-rose-100/90 rounded-3xl p-5 sm:p-7 shadow-sm flex flex-col justify-between">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-rose-50">
            <h2 className="text-lg font-semibold text-slate-900">
              Your Cycle Details
            </h2>
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              Live calculation
            </span>
          </div>

          {/* Last Period Start Date */}
          <div>
            <label
              htmlFor="lmp-date-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              First Day of Last Period (LMP)
            </label>
            <div className="relative">
              <input
                id="lmp-date-input"
                type="date"
                value={settings.lmp}
                onChange={(e) => {
                  if (e.target.value) {
                    onUpdateSettings({ lmp: e.target.value });
                  }
                }}
                className="w-full min-h-[44px] px-4 py-2.5 bg-rose-50/40 border border-rose-200 rounded-2xl text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
              />
            </div>
          </div>

          {/* Average Cycle Length */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <label
                htmlFor="cycle-length-number"
                className="text-sm font-semibold text-slate-800"
              >
                Average Cycle Length
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="cycle-length-number"
                  type="number"
                  min={21}
                  max={45}
                  value={settings.cycleLength}
                  onChange={(e) => handleCycleInput(e.target.value)}
                  className="w-16 min-h-[38px] px-2 py-1 text-center text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <span className="text-xs font-medium text-slate-500">days</span>
              </div>
            </div>
            <input
              aria-label="Average Cycle Length Slider"
              type="range"
              min={21}
              max={45}
              value={settings.cycleLength}
              onChange={(e) =>
                onUpdateSettings({ cycleLength: Number(e.target.value) })
              }
              className="cycle-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
              <span>21 days</span>
              <span>28 avg</span>
              <span>45 days</span>
            </div>
          </div>

          {/* Period Duration */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <label
                htmlFor="period-duration-number"
                className="text-sm font-semibold text-slate-800"
              >
                Period Duration
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="period-duration-number"
                  type="number"
                  min={2}
                  max={10}
                  value={settings.periodDuration}
                  onChange={(e) => handleDurationInput(e.target.value)}
                  className="w-16 min-h-[38px] px-2 py-1 text-center text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <span className="text-xs font-medium text-slate-500">days</span>
              </div>
            </div>
            <input
              aria-label="Period Duration Slider"
              type="range"
              min={2}
              max={10}
              value={settings.periodDuration}
              onChange={(e) =>
                onUpdateSettings({ periodDuration: Number(e.target.value) })
              }
              className="cycle-slider w-full cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 tabular-nums">
              <span>2 days</span>
              <span>5 avg</span>
              <span>10 days</span>
            </div>
          </div>

          {/* Collapsible Advanced Settings */}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              aria-expanded={showAdvanced}
              className="w-full min-h-[40px] flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-rose-500" />
                Advanced Settings (Luteal Phase: {settings.lutealPhase} days)
              </span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="luteal-phase-number"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Luteal Phase Length
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="luteal-phase-number"
                      type="number"
                      min={10}
                      max={16}
                      value={settings.lutealPhase}
                      onChange={(e) => handleLutealInput(e.target.value)}
                      className="w-14 min-h-[34px] px-2 py-1 text-center text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <span className="text-xs text-slate-500">days</span>
                  </div>
                </div>
                <input
                  aria-label="Luteal Phase Slider"
                  type="range"
                  min={10}
                  max={16}
                  value={settings.lutealPhase}
                  onChange={(e) =>
                    onUpdateSettings({ lutealPhase: Number(e.target.value) })
                  }
                  className="cycle-slider w-full cursor-pointer"
                />
                <p className="text-xs text-slate-500 leading-relaxed">
                  Days between ovulation and your next period. Defaults to 14 days
                  (range: 10–16 days).
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Symptom Trigger */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenTodayLog}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-full border border-slate-200 bg-slate-50/70 hover:bg-rose-50/60 hover:border-rose-200 text-sm font-semibold text-slate-700 hover:text-rose-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <NotebookPen className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{todayHasLog ? "Edit Today's Symptom Log" : "Log Today's Symptoms"}</span>
          </button>
        </div>
      </div>

      {/* Right Column: Instant Live Results */}
      <div className="lg:col-span-7 bg-white border border-rose-100/90 rounded-3xl p-5 sm:p-7 shadow-sm flex flex-col justify-between gap-5">
        {/* Countdown Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-rose-50 via-rose-50/70 to-amber-50/40 border border-rose-200/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-rose-700 mb-1 flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" />
              <span>Cycle Countdown</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{countdown.subtext}</span>
            </div>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums tracking-tight">
              {countdown.headline}
            </p>
            {(isOvulationToday || isFertileToday) && (
              <p className="text-xs font-semibold text-emerald-800 mt-1.5 flex items-center gap-1.5">
                {isOvulationToday ? (
                  <>
                    <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0" />
                    Today is your estimated Peak Ovulation Day
                  </>
                ) : (
                  <>
                    <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Today falls inside your estimated Fertile Window
                  </>
                )}
              </p>
            )}
          </div>
          <div className="shrink-0">
            <IcsExporter summary={summary} />
          </div>
        </div>

        {/* 3 Primary Result Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
          {/* Next Period */}
          <div className="min-h-[112px] h-full rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-1.5">
              <Droplets className="w-3.5 h-3.5 shrink-0" />
              <span>Next Period</span>
            </div>
            <p className="text-base sm:text-lg xl:text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
              {formatDisplayDate(summary.nextPeriodDate, {
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {formatDisplayDate(summary.nextPeriodDate, {
                weekday: 'long',
                year: 'numeric',
              })}
            </p>
          </div>

          {/* Peak Ovulation */}
          <div className="min-h-[112px] h-full rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1.5">
              <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0" />
              <span>Peak Ovulation</span>
            </div>
            <p className="text-base sm:text-lg xl:text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
              {formatDisplayDate(summary.ovulationDay, {
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              Cycle Day {summary.ovulationCycleDay} ·{' '}
              {formatDisplayDate(summary.ovulationDay, { weekday: 'short' })}
            </p>
          </div>

          {/* Fertile Window */}
          <div className="min-h-[112px] h-full rounded-2xl border border-emerald-200/90 bg-emerald-50/50 p-4 flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1.5">
              <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Fertile Window</span>
            </div>
            <p className="text-base sm:text-lg xl:text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
              {formatDateRangeCompact(summary.fertileStart, summary.fertileEnd)}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              Days {summary.fertileStartCycleDay}–{summary.fertileEndCycleDay} (7
              days)
            </p>
          </div>
        </div>

        {/* Mode-Specific Contextual Summary Row */}
        {mode === 'safe-days' ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">
                Estimated Lower-Fertility ("Safe") Days:{' '}
              </span>
              Outside your 7-day fertile window ({formatShortMonthDay(summary.fertileStart)}–
              {formatShortMonthDay(summary.fertileEnd)}) and menstruation. Late luteal days
              between{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatShortMonthDay(summary.fertileEnd)}
              </strong>{' '}
              and{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatShortMonthDay(summary.nextPeriodDate)}
              </strong>{' '}
              carry the lowest probability—never use calendar estimates alone for
              contraception.
            </div>
          </div>
        ) : mode === 'fertility-window' ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">
                Highest Conception Probability:{' '}
              </span>
              The 3 peak days are{' '}
              <strong className="text-slate-900 tabular-nums">
                Cycle Days {Math.max(1, summary.ovulationCycleDay - 2)}–
                {summary.ovulationCycleDay}
              </strong>{' '}
              (two days prior to and including ovulation on{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatShortMonthDay(summary.ovulationDay)}
              </strong>
              ).
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-500 block">Last Period</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {formatShortMonthDay(summary.lmp)} –{' '}
                {formatShortMonthDay(summary.periodEnd)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Cycle Length</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {summary.cycleLength} days
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Luteal Phase</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {summary.lutealPhase} days
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Follicular Phase</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                ~{summary.ovulationCycleDay - 1} days
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
