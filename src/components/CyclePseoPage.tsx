import React from 'react';
import { Calendar, Droplets, Sprout, Star } from 'lucide-react';
import { CycleSummary } from '../types/cycle';
import { getCycleClassification } from '../data/pseoData';
import { addDays, formatDisplayDate, formatShortMonthDay } from '../utils/dateUtils';

interface CyclePseoPageProps {
  cycleDays: number;
  summary: CycleSummary;
}

export const CyclePseoPage: React.FC<CyclePseoPageProps> = ({
  cycleDays,
  summary,
}) => {
  const classification = getCycleClassification(cycleDays);
  const ovulationDayNumber = cycleDays - summary.lutealPhase + 1;
  const fertileStartDay = Math.max(1, ovulationDayNumber - 5);
  const fertileEndDay = Math.min(cycleDays, ovulationDayNumber + 1);

  const upcomingThreeCycles = [0, 1, 2].map((index) => {
    const start = addDays(summary.nextPeriodDate, index * cycleDays);
    const nextStart = addDays(start, cycleDays);
    const ov = addDays(nextStart, -summary.lutealPhase);
    const fStart = addDays(ov, -5);
    const fEnd = addDays(ov, 1);
    return {
      cycleNumber: index + 1,
      periodStart: start,
      fertileStart: fStart,
      fertileEnd: fEnd,
      ovulation: ov,
    };
  });

  return (
    <section
      aria-label={`${cycleDays}-Day Cycle Biological Breakdown`}
      className="bg-white border border-rose-100 rounded-2xl p-5 sm:p-6 shadow-xs space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-xs font-semibold text-rose-700">
            {classification.label}
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
            {cycleDays}-Day Menstrual Cycle Breakdown
          </h2>
        </div>
        <div className="text-xs font-medium text-slate-500 tabular-nums">
          Luteal phase: {summary.lutealPhase} days · Follicular phase: ~
          {ovulationDayNumber - 1} days
        </div>
      </div>

      <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-3xl">
        In a <strong>{cycleDays}-day cycle</strong>, ovulation typically occurs
        around <strong className="text-slate-900">Cycle Day {ovulationDayNumber}</strong>{' '}
        (counting Day 1 as the first day of menstrual bleeding), assuming a{' '}
        {summary.lutealPhase}-day luteal phase. Your 7-day fertile window spans{' '}
        <strong className="text-slate-900">
          Day {fertileStartDay} through Day {fertileEndDay}
        </strong>
        . {classification.summary}
      </p>

      {/* Phase Timeline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <Droplets className="w-3.5 h-3.5" />
            <span>Menstruation</span>
          </div>
          <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
            Days 1 – {summary.periodDuration}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Shedding of the uterine lining marks Cycle Day 1.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <Sprout className="w-3.5 h-3.5" />
            <span>Fertile Window</span>
          </div>
          <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
            Days {fertileStartDay} – {fertileEndDay}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Peak conception window when sperm can survive up to 5 days.
          </p>
        </div>

        <div className="rounded-xl border border-amber-200/90 bg-amber-50/50 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
            <span>Ovulation Day</span>
          </div>
          <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
            Cycle Day {ovulationDayNumber}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Egg release occurs {summary.lutealPhase} days before next period.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5" />
            <span>Luteal Phase</span>
          </div>
          <p className="text-base font-bold text-slate-900 mt-1 tabular-nums">
            Days {ovulationDayNumber + 1} – {cycleDays}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Progesterone rises while the cycle prepares for renewal.
          </p>
        </div>
      </div>

      {/* Upcoming 3 Cycles Table for this Cycle Length */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          Next 3 Projected {cycleDays}-Day Cycles (Based on Your LMP)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Cycle</th>
                <th className="py-2.5 px-4">Period Start</th>
                <th className="py-2.5 px-4">Fertile Window</th>
                <th className="py-2.5 px-4">Peak Ovulation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {upcomingThreeCycles.map((row) => (
                <tr key={row.cycleNumber} className="hover:bg-rose-50/30">
                  <td className="py-2.5 px-4 font-semibold text-slate-800">
                    Upcoming #{row.cycleNumber}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-rose-700">
                    {formatDisplayDate(row.periodStart, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800 font-medium">
                    {formatShortMonthDay(row.fertileStart)} –{' '}
                    {formatShortMonthDay(row.fertileEnd)}
                  </td>
                  <td className="py-2.5 px-4 text-amber-800 font-semibold">
                    {formatDisplayDate(row.ovulation, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
