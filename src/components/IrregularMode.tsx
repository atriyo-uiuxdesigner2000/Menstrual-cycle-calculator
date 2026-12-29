import React from 'react';
import {
  AlertCircle,
  CalendarRange,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import {
  CycleSettings,
  IrregularCalculationResult,
  IrregularInputs,
} from '../types/cycle';
import { clamp } from '../utils/cycleMath';
import { formatDisplayDate, formatShortMonthDay } from '../utils/dateUtils';

interface IrregularModeProps {
  inputs: IrregularInputs;
  settings: CycleSettings;
  result: IrregularCalculationResult;
  onUpdateInputs: (patch: Partial<IrregularInputs>) => void;
  onUpdateSettings: (patch: Partial<CycleSettings>) => void;
}

export const IrregularMode: React.FC<IrregularModeProps> = ({
  inputs,
  settings,
  result,
  onUpdateInputs,
  onUpdateSettings,
}) => {
  return (
    <section
      aria-label="Irregular Period Calculator"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* Inputs Card */}
      <div className="lg:col-span-5 bg-white border border-rose-100 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="pb-3 border-b border-rose-50 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Last 3 Period Start Dates
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Auto-sorted
          </span>
        </div>

        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="irr-date-1"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Most Recent Period Start Date
            </label>
            <input
              id="irr-date-1"
              type="date"
              value={inputs.date1}
              onChange={(e) =>
                e.target.value && onUpdateInputs({ date1: e.target.value })
              }
              className="w-full min-h-[44px] px-3.5 py-2 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label
              htmlFor="irr-date-2"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Previous Period Start Date
            </label>
            <input
              id="irr-date-2"
              type="date"
              value={inputs.date2}
              onChange={(e) =>
                e.target.value && onUpdateInputs({ date2: e.target.value })
              }
              className="w-full min-h-[44px] px-3.5 py-2 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label
              htmlFor="irr-date-3"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              Third Most Recent Period Start Date
            </label>
            <input
              id="irr-date-3"
              type="date"
              value={inputs.date3}
              onChange={(e) =>
                e.target.value && onUpdateInputs({ date3: e.target.value })
              }
              className="w-full min-h-[44px] px-3.5 py-2 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        {/* Duration & Luteal Phase */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="irr-duration"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Period Days
            </label>
            <input
              id="irr-duration"
              type="number"
              min={2}
              max={10}
              value={settings.periodDuration}
              onChange={(e) =>
                onUpdateSettings({
                  periodDuration: clamp(Number(e.target.value) || 5, 2, 10),
                })
              }
              className="w-full min-h-[40px] px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="irr-luteal"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Luteal Phase (Days)
            </label>
            <input
              id="irr-luteal"
              type="number"
              min={10}
              max={16}
              value={settings.lutealPhase}
              onChange={(e) =>
                onUpdateSettings({
                  lutealPhase: clamp(Number(e.target.value) || 14, 10, 16),
                })
              }
              className="w-full min-h-[40px] px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900 tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Results Card */}
      <div className="lg:col-span-7 bg-white border border-rose-100 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
        {!result.isValid && result.error && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-2.5 text-sm text-amber-950">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <p>{result.error}</p>
          </div>
        )}

        {/* Cycle Range Banner */}
        <div className="rounded-xl bg-gradient-to-br from-rose-50 via-rose-50/60 to-emerald-50/40 border border-rose-200/70 p-4 sm:p-5">
          <div className="text-xs font-semibold text-rose-700 mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            <span>Calculated Cycle Profile</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Recent cycles: {result.cycle1Length}d &amp; {result.cycle2Length}d
            </span>
          </div>
          <p className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
            Average {result.averageCycle} days{' '}
            <span className="text-base sm:text-lg font-sans font-medium text-slate-600">
              (Range: {result.shortestCycle}–{result.longestCycle} days)
            </span>
          </p>
          <p className="text-xs text-slate-600 mt-1.5 tabular-nums">
            Cycle variation: ±{result.variationDays} days between shortest and
            longest recent cycle.
          </p>
        </div>

        {/* Predictions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-1.5">
              <CalendarRange className="w-3.5 h-3.5 shrink-0" />
              <span>Expected Next Period Window</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
              {formatShortMonthDay(result.earliestNextPeriod)} –{' '}
              {formatShortMonthDay(result.latestNextPeriod)}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              Earliest ({result.shortestCycle}d):{' '}
              {formatDisplayDate(result.earliestNextPeriod, {
                month: 'short',
                day: 'numeric',
              })}{' '}
              · Latest ({result.longestCycle}d):{' '}
              {formatDisplayDate(result.latestNextPeriod, {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 mb-1.5">
              <Sprout className="w-3.5 h-3.5 shrink-0" />
              <span>Wider Fertile Window</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
              {formatShortMonthDay(result.widerFertileStart)} –{' '}
              {formatShortMonthDay(result.widerFertileEnd)}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              Possible ovulation window:{' '}
              {formatShortMonthDay(result.earliestOvulation)} –{' '}
              {formatShortMonthDay(result.latestOvulation)}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <strong className="text-slate-900">How this works: </strong>
          Because irregular cycles vary, your fertile window spans from 5 days
          before your earliest possible ovulation ({formatShortMonthDay(result.earliestOvulation)})
          to 1 day after your latest possible ovulation ({formatShortMonthDay(result.latestOvulation)}).
          The calendar below highlights both this wider fertile range and your
          expected period window.
        </div>
      </div>
    </section>
  );
};
