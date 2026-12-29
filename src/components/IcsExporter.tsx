import React, { useState } from 'react';
import { CalendarPlus, Check } from 'lucide-react';
import { CycleSummary, DueDateResult } from '../types/cycle';
import { addDays } from '../utils/dateUtils';

interface IcsExporterProps {
  summary: CycleSummary;
}

function toIcsDate(iso: string): string {
  return iso.replace(/-/g, '');
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function buildDtstamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(
      now.getUTCDate()
    )}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(
      now.getUTCSeconds()
    )}Z`
  );
}

function triggerIcsDownload(filename: string, icsContent: string): void {
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadDueDateIcs(dueResult: DueDateResult): void {
  const stamp = buildDtstamp();
  const events = [
    {
      uid: `due-date-${dueResult.dueDate}@cycleclarity`,
      start: dueResult.dueDate,
      end: addDays(dueResult.dueDate, 1),
      summary: 'Estimated Pregnancy Due Date (40 Weeks)',
      description:
        'Cycle-adjusted estimated due date generated privately by CycleClarity.',
    },
    {
      uid: `trimester2-${dueResult.endFirstTrimester}@cycleclarity`,
      start: dueResult.endFirstTrimester,
      end: addDays(dueResult.endFirstTrimester, 1),
      summary: 'End of 1st Trimester Milestone',
      description: 'Approximate completion of Week 13.',
    },
    {
      uid: `trimester3-${dueResult.startThirdTrimester}@cycleclarity`,
      start: dueResult.startThirdTrimester,
      end: addDays(dueResult.startThirdTrimester, 1),
      summary: 'Start of 3rd Trimester (Week 28)',
      description: 'Approximate beginning of the third trimester.',
    },
  ];

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CycleClarity//Private Cycle Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const ev of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uid}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toIcsDate(ev.start)}`,
      `DTEND;VALUE=DATE:${toIcsDate(ev.end)}`,
      `SUMMARY:${escapeIcsText(ev.summary)}`,
      `DESCRIPTION:${escapeIcsText(ev.description)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  triggerIcsDownload('pregnancy-due-date-milestones.ics', lines.join('\r\n'));
}

export const IcsExporter: React.FC<IcsExporterProps> = ({ summary }) => {
  const [exported, setExported] = useState(false);

  const handleDownload = () => {
    const stamp = buildDtstamp();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//CycleClarity//Private Cycle Tracker//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    // Export next 3 predicted cycles (Next Period, Fertile Window Start, Peak Ovulation)
    for (let i = 0; i < 3; i++) {
      const periodStart = addDays(
        summary.nextPeriodDate,
        i * summary.cycleLength
      );
      const periodEndExclusive = addDays(periodStart, summary.periodDuration);
      const nextCyclePeriod = addDays(periodStart, summary.cycleLength);
      const ovulation = addDays(nextCyclePeriod, -summary.lutealPhase);
      const fertileStart = addDays(ovulation, -5);
      const fertileEndExclusive = addDays(ovulation, 2);

      // Include current cycle ovulation if it hasn't passed or for cycle 0
      if (i === 0) {
        lines.push(
          'BEGIN:VEVENT',
          `UID:ovulation-current-${summary.ovulationDay}@cycleclarity`,
          `DTSTAMP:${stamp}`,
          `DTSTART;VALUE=DATE:${toIcsDate(summary.ovulationDay)}`,
          `DTEND;VALUE=DATE:${toIcsDate(addDays(summary.ovulationDay, 1))}`,
          `SUMMARY:${escapeIcsText('Estimated Peak Ovulation Day')}`,
          `DESCRIPTION:${escapeIcsText(
            `Estimated ovulation day for your ${summary.cycleLength}-day cycle.`
          )}`,
          'END:VEVENT'
        );
      }

      lines.push(
        'BEGIN:VEVENT',
        `UID:period-${i}-${periodStart}@cycleclarity`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(periodStart)}`,
        `DTEND;VALUE=DATE:${toIcsDate(periodEndExclusive)}`,
        `SUMMARY:${escapeIcsText(`Predicted Period (${summary.periodDuration} days)`)}`,
        `DESCRIPTION:${escapeIcsText(
          `Estimated start of your ${summary.cycleLength}-day menstrual cycle.`
        )}`,
        'END:VEVENT',
        'BEGIN:VEVENT',
        `UID:fertile-${i}-${fertileStart}@cycleclarity`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(fertileStart)}`,
        `DTEND;VALUE=DATE:${toIcsDate(fertileEndExclusive)}`,
        `SUMMARY:${escapeIcsText('Estimated Fertile Window')}`,
        `DESCRIPTION:${escapeIcsText(
          '7-day estimated fertile window leading up to and including ovulation.'
        )}`,
        'END:VEVENT',
        'BEGIN:VEVENT',
        `UID:ovulation-${i}-${ovulation}@cycleclarity`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(ovulation)}`,
        `DTEND;VALUE=DATE:${toIcsDate(addDays(ovulation, 1))}`,
        `SUMMARY:${escapeIcsText('Estimated Peak Ovulation Day')}`,
        `DESCRIPTION:${escapeIcsText(
          `Estimated peak ovulation day (Cycle Day ${summary.ovulationCycleDay}).`
        )}`,
        'END:VEVENT'
      );
    }

    lines.push('END:VCALENDAR');
    triggerIcsDownload('cycleclarity-period-ovulation.ics', lines.join('\r\n'));

    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="min-h-[44px] px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap shadow-xs cursor-pointer"
    >
      {exported ? (
        <>
          <Check className="w-4 h-4 shrink-0" />
          <span>Downloaded (.ics)</span>
        </>
      ) : (
        <>
          <CalendarPlus className="w-4 h-4 shrink-0" />
          <span>Add to Calendar (.ics)</span>
        </>
      )}
    </button>
  );
};
