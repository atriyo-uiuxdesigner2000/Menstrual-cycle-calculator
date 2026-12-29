import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  NotebookPen,
  Sprout,
  Star,
} from 'lucide-react';
import {
  ForecastDayInfo,
  SymptomLogEntry,
  ToolMode,
} from '../types/cycle';
import {
  getMonthCalendarCells,
  getMonthTitle,
  getTodayIso,
  getUpcomingMonths,
  parseIsoDate,
} from '../utils/dateUtils';

interface CalendarViewProps {
  anchorDateIso: string;
  forecastMap: Map<string, ForecastDayInfo>;
  symptomLogs: Record<string, SymptomLogEntry>;
  onSelectDate: (isoDate: string) => void;
  mode?: ToolMode;
  widerFertileRange?: {
    start: string;
    end: string;
    earliestPeriod: string;
    latestPeriod: string;
    earliestOvulation: string;
    latestOvulation: string;
  };
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  anchorDateIso,
  forecastMap,
  symptomLogs,
  onSelectDate,
  mode = 'standard',
  widerFertileRange,
}) => {
  const [monthsToShow, setMonthsToShow] = useState<3 | 6>(3);
  const [monthOffset, setMonthOffset] = useState(0);

  const todayIso = getTodayIso();

  // Anchor the initial month on today or anchorDateIso so current and upcoming cycles are visible
  const startMonthIso = useMemo(() => {
    const base = parseIsoDate(todayIso);
    const shifted = new Date(
      base.getFullYear(),
      base.getMonth() + monthOffset,
      1,
      12,
      0,
      0,
      0
    );
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}-01`;
  }, [todayIso, monthOffset, anchorDateIso]);

  const months = useMemo(
    () => getUpcomingMonths(startMonthIso, monthsToShow),
    [startMonthIso, monthsToShow]
  );

  return (
    <section
      aria-label="Multi-Month Cycle Forecast Calendar"
      className="bg-white border border-rose-100/90 rounded-3xl p-5 sm:p-7 shadow-sm"
    >
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {monthsToShow}-Month Cycle Forecast Calendar
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Click any date to log daily symptoms, mood, or private notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Month Navigation */}
          <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-full">
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m - 1)}
              aria-label="Previous month"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-slate-600 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMonthOffset(0)}
              className="min-h-[36px] px-3 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-white rounded-full transition-colors whitespace-nowrap cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setMonthOffset((m) => m + 1)}
              aria-label="Next month"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-slate-600 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3-Month / 6-Month Segmented Toggle */}
          <div
            role="group"
            aria-label="Forecast duration"
            className="flex items-center gap-1 p-1 bg-rose-50/80 rounded-full border border-rose-100"
          >
            <button
              type="button"
              onClick={() => setMonthsToShow(3)}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                monthsToShow === 3
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3 Months
            </button>
            <button
              type="button"
              onClick={() => setMonthsToShow(6)}
              className={`min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                monthsToShow === 6
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 Months
            </button>
          </div>
        </div>
      </div>

      {/* Color-Coded Legend with Non-Hue-Only Icons */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5 text-xs font-medium text-slate-700 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-rose-500 text-white flex items-center justify-center">
            <Droplets className="w-3 h-3" />
          </span>
          <span>Period Days</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-emerald-100 border border-emerald-400 text-emerald-800 flex items-center justify-center">
            <Sprout className="w-3 h-3" />
          </span>
          <span>
            {mode === 'irregular' ? 'Wider Fertile Window' : 'Fertile Window'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-amber-400 text-amber-950 flex items-center justify-center">
            <Star className="w-3 h-3 fill-amber-950" />
          </span>
          <span>Peak Ovulation</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 flex items-center justify-center text-[10px]">
            15
          </span>
          <span>
            {mode === 'safe-days'
              ? 'Lower-Fertility ("Safe") Days'
              : 'Regular / Lower Fertility'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-md bg-white border border-slate-300 text-rose-600 flex items-center justify-center">
            <NotebookPen className="w-3 h-3" />
          </span>
          <span>Logged Symptom / Note</span>
        </div>
      </div>

      {/* Multi-Month Grid */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {months.map(({ year, month }) => {
          const cells = getMonthCalendarCells(year, month);
          const monthTitle = getMonthTitle(year, month);

          return (
            <div
              key={`${year}-${month}`}
              className="rounded-2xl border border-slate-200/80 bg-[#FFFDFD] p-4"
            >
              <h3 className="text-sm font-bold text-slate-900 text-center mb-3">
                {monthTitle}
              </h3>

              <div className="grid grid-cols-7 gap-1 mb-1.5">
                {WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    className="text-center text-[11px] font-semibold text-slate-400 py-1"
                  >
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {cells.map((cell) => {
                  if (!cell.inCurrentMonth) {
                    return (
                      <div
                        key={cell.iso}
                        className="h-10 sm:h-10 rounded-lg flex items-center justify-center text-xs text-slate-300 select-none tabular-nums"
                      >
                        {cell.dayNumber}
                      </div>
                    );
                  }

                  const dayInfo = forecastMap.get(cell.iso);
                  const hasLog = Boolean(symptomLogs[cell.iso]);
                  const isToday = cell.iso === todayIso;

                  // Irregular mode wider highlights for the current cycle
                  const inWiderFertile =
                    widerFertileRange &&
                    cell.iso >= widerFertileRange.start &&
                    cell.iso <= widerFertileRange.end;
                  const isIrregularOvulation =
                    widerFertileRange &&
                    (cell.iso === widerFertileRange.earliestOvulation ||
                      cell.iso === widerFertileRange.latestOvulation);
                  const inIrregularPeriodWindow =
                    widerFertileRange &&
                    cell.iso >= widerFertileRange.earliestPeriod &&
                    cell.iso <= widerFertileRange.latestPeriod;

                  let cellClasses =
                    'bg-slate-50/70 text-slate-700 hover:bg-slate-100 border border-transparent';
                  let phaseLabel = 'Lower-fertility day';
                  let phaseIcon: React.ReactNode = null;

                  if (dayInfo?.isPeriod) {
                    cellClasses =
                      'bg-rose-500 text-white font-semibold hover:bg-rose-600 shadow-2xs';
                    phaseLabel = `Period Day (Cycle Day ${dayInfo.cycleDay})`;
                    phaseIcon = (
                      <Droplets className="w-2.5 h-2.5 opacity-90" />
                    );
                  } else if (dayInfo?.isOvulation || isIrregularOvulation) {
                    cellClasses =
                      'bg-amber-400 text-amber-950 font-bold hover:bg-amber-500 shadow-2xs';
                    phaseLabel = 'Peak Ovulation Day';
                    phaseIcon = (
                      <Star className="w-2.5 h-2.5 fill-amber-950" />
                    );
                  } else if (dayInfo?.isFertile || inWiderFertile) {
                    cellClasses =
                      'bg-emerald-100 text-emerald-900 font-semibold border border-emerald-300 hover:bg-emerald-200/80';
                    phaseLabel =
                      mode === 'irregular'
                        ? 'Wider Fertile Window'
                        : 'Fertile Window';
                    phaseIcon = (
                      <Sprout className="w-2.5 h-2.5 text-emerald-700" />
                    );
                  } else if (inIrregularPeriodWindow) {
                    cellClasses =
                      'bg-rose-100/80 text-rose-900 font-semibold border border-dashed border-rose-400 hover:bg-rose-200/60';
                    phaseLabel = 'Possible Next Period Window';
                  } else if (mode === 'safe-days') {
                    cellClasses =
                      'bg-sky-50/70 text-slate-700 border border-sky-200/70 hover:bg-sky-100/60';
                    phaseLabel = 'Estimated lower-fertility day';
                  }

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => onSelectDate(cell.iso)}
                      title={`${cell.iso}: ${phaseLabel}${
                        hasLog ? ' (Has symptom log)' : ''
                      }`}
                      aria-label={`${cell.iso}, ${phaseLabel}${
                        hasLog ? ', has logged symptoms' : ''
                      }`}
                      className={`relative h-10 sm:h-10 rounded-lg flex flex-col items-center justify-center text-xs tabular-nums transition-transform active:scale-95 cursor-pointer ${cellClasses} ${
                        isToday ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                      }`}
                    >
                      <span className="leading-none">{cell.dayNumber}</span>
                      {phaseIcon && (
                        <span className="mt-0.5 leading-none">{phaseIcon}</span>
                      )}
                      {hasLog && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                            dayInfo?.isPeriod ? 'bg-white' : 'bg-rose-600'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
