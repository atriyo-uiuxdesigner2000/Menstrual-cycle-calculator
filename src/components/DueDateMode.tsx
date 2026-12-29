import React, { useMemo } from 'react';
import {
  Baby,
  CalendarCheck,
  Clock,
  Download,
  HeartHandshake,
} from 'lucide-react';
import { DueDateInputs } from '../types/cycle';
import { calculateDueDate, clamp } from '../utils/cycleMath';
import { formatDisplayDate, formatShortMonthDay } from '../utils/dateUtils';
import { downloadDueDateIcs } from './IcsExporter';

interface DueDateModeProps {
  inputs: DueDateInputs;
  onUpdateInputs: (patch: Partial<DueDateInputs>) => void;
}

export const DueDateMode: React.FC<DueDateModeProps> = ({
  inputs,
  onUpdateInputs,
}) => {
  const result = useMemo(() => calculateDueDate(inputs), [inputs]);

  return (
    <section
      aria-label="Pregnancy Due Date Calculator"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* Inputs */}
      <div className="lg:col-span-5 bg-white border border-rose-100 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="pb-3 border-b border-rose-50 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Due Date Details
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Naegele&apos;s Rule
          </span>
        </div>

        {/* Method Selector */}
        <div>
          <span className="block text-sm font-semibold text-slate-800 mb-2">
            Calculation Method
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-rose-50/70 rounded-xl border border-rose-100">
            <button
              type="button"
              onClick={() => onUpdateInputs({ method: 'lmp' })}
              className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                inputs.method === 'lmp'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Last Period (LMP)
            </button>
            <button
              type="button"
              onClick={() => onUpdateInputs({ method: 'conception' })}
              className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                inputs.method === 'conception'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Conception Date
            </button>
          </div>
        </div>

        {/* Date Input */}
        <div>
          <label
            htmlFor="due-ref-date"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            {inputs.method === 'lmp'
              ? 'First Day of Last Menstrual Period'
              : 'Estimated Conception / Ovulation Date'}
          </label>
          <input
            id="due-ref-date"
            type="date"
            value={inputs.referenceDate}
            onChange={(e) =>
              e.target.value && onUpdateInputs({ referenceDate: e.target.value })
            }
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-rose-50/40 border border-rose-200 rounded-xl text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Cycle Length Adjustment (only relevant in LMP mode) */}
        {inputs.method === 'lmp' && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <label
                htmlFor="due-cycle-length"
                className="text-sm font-semibold text-slate-800"
              >
                Usual Cycle Length
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="due-cycle-length"
                  type="number"
                  min={21}
                  max={45}
                  value={inputs.cycleLength}
                  onChange={(e) =>
                    onUpdateInputs({
                      cycleLength: clamp(Number(e.target.value) || 28, 21, 45),
                    })
                  }
                  className="w-16 min-h-[38px] px-2 py-1 text-center text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg tabular-nums"
                />
                <span className="text-xs text-slate-500">days</span>
              </div>
            </div>
            <input
              aria-label="Usual Cycle Length Slider"
              type="range"
              min={21}
              max={45}
              value={inputs.cycleLength}
              onChange={(e) =>
                onUpdateInputs({ cycleLength: Number(e.target.value) })
              }
              className="cycle-slider w-full cursor-pointer"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              Adjusts the standard 280-day Naegele&apos;s rule by{' '}
              <span className="font-semibold tabular-nums">
                {inputs.cycleLength - 28 >= 0
                  ? `+${inputs.cycleLength - 28}`
                  : inputs.cycleLength - 28}{' '}
                days
              </span>
              .
            </p>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="lg:col-span-7 bg-white border border-rose-100 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
        {/* Hero Due Date Banner */}
        <div className="rounded-xl bg-gradient-to-br from-rose-50 via-rose-50/70 to-amber-50/40 border border-rose-200/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-rose-700 mb-1 flex items-center gap-1.5">
              <Baby className="w-4 h-4 shrink-0" />
              <span>Estimated Due Date (40 Weeks)</span>
            </div>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
              {formatDisplayDate(result.dueDate, {
                weekday: 'short',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">
              {result.isPastDue
                ? `${Math.abs(result.daysRemaining)} days past estimated due date`
                : `${result.daysRemaining} days remaining`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => downloadDueDateIcs(result)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Add Due Date (.ics)</span>
          </button>
        </div>

        {/* Gestational Progress */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-900 flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-rose-600" />
              Currently {result.gestationalWeeks} weeks,{' '}
              {result.gestationalDays} days
            </span>
            <span className="text-xs font-semibold text-rose-700 tabular-nums">
              Trimester {result.trimester} · {result.progressPercent}% complete
            </span>
          </div>
          <div className="w-full h-2.5 bg-rose-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 rounded-full transition-all duration-300"
              style={{ width: `${result.progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
            <span>Week 1</span>
            <span>Week 14 (2nd Tri)</span>
            <span>Week 28 (3rd Tri)</span>
            <span>Week 40</span>
          </div>
        </div>

        {/* Key Milestones */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-rose-500" />
              Est. Conception
            </span>
            <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
              {formatShortMonthDay(result.conceptionDate)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
              {formatDisplayDate(result.conceptionDate, { year: 'numeric' })}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
              2nd Trimester Starts
            </span>
            <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
              {formatShortMonthDay(result.endFirstTrimester)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Week 14 milestone
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
              3rd Trimester Starts
            </span>
            <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
              {formatShortMonthDay(result.startThirdTrimester)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Week 28 milestone
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
