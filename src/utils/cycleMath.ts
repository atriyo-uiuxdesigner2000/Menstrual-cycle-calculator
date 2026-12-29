import {
  CycleSettings,
  CycleSummary,
  DueDateInputs,
  DueDateResult,
  ForecastDayInfo,
  IrregularCalculationResult,
  IrregularInputs,
} from '../types/cycle';
import { addDays, diffDays, getTodayIso, isValidIsoDate } from './dateUtils';

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(val)));
}

/**
 * Core Cycle Math:
 * - Next Period Date = LMP + Cycle Length
 * - Ovulation Day = Next Period Date - Luteal Phase
 * - Fertile Window = Ovulation Day - 5 days to Ovulation Day + 1 day (7 days total)
 */
export function calculateCycleSummary(
  settings: CycleSettings,
  todayIso: string = getTodayIso()
): CycleSummary {
  const lmp = isValidIsoDate(settings.lmp) ? settings.lmp : addDays(todayIso, -14);
  const cycleLength = clamp(settings.cycleLength, 21, 45);
  const periodDuration = clamp(settings.periodDuration, 2, 10);
  const lutealPhase = clamp(settings.lutealPhase, 10, 16);

  const nextPeriodDate = addDays(lmp, cycleLength);
  const ovulationDay = addDays(nextPeriodDate, -lutealPhase);
  const fertileStart = addDays(ovulationDay, -5);
  const fertileEnd = addDays(ovulationDay, 1);
  const periodEnd = addDays(lmp, periodDuration - 1);

  const ovulationCycleDay = cycleLength - lutealPhase + 1;
  const fertileStartCycleDay = Math.max(1, ovulationCycleDay - 5);
  const fertileEndCycleDay = Math.min(cycleLength, ovulationCycleDay + 1);

  const daysUntilNextPeriod = diffDays(todayIso, nextPeriodDate);
  const rawCycleDay = diffDays(lmp, todayIso) + 1;
  const currentCycleDay = rawCycleDay >= 1 ? rawCycleDay : 1;
  const isCurrentlyOnPeriod =
    rawCycleDay >= 1 && rawCycleDay <= periodDuration;

  return {
    lmp,
    cycleLength,
    periodDuration,
    lutealPhase,
    nextPeriodDate,
    ovulationDay,
    fertileStart,
    fertileEnd,
    periodEnd,
    ovulationCycleDay,
    fertileStartCycleDay,
    fertileEndCycleDay,
    daysUntilNextPeriod,
    currentCycleDay,
    isCurrentlyOnPeriod,
  };
}

/**
 * Generates a lookup map of ForecastDayInfo across multiple cycles
 * covering at least 7 months forward so a 6-month calendar view is always populated.
 */
export function generateForecastMap(
  settings: CycleSettings,
  cyclesForward: number = 9
): Map<string, ForecastDayInfo> {
  const map = new Map<string, ForecastDayInfo>();
  const lmp = isValidIsoDate(settings.lmp) ? settings.lmp : addDays(getTodayIso(), -14);
  const cycleLength = clamp(settings.cycleLength, 21, 45);
  const periodDuration = clamp(settings.periodDuration, 2, 10);
  const lutealPhase = clamp(settings.lutealPhase, 10, 16);

  for (let c = 0; c < cyclesForward; c++) {
    const cycleStart = addDays(lmp, c * cycleLength);
    const nextCycleStart = addDays(cycleStart, cycleLength);
    const ovulationDate = addDays(nextCycleStart, -lutealPhase);
    const fertileStart = addDays(ovulationDate, -5);
    const fertileEnd = addDays(ovulationDate, 1);

    for (let d = 0; d < cycleLength; d++) {
      const dateIso = addDays(cycleStart, d);
      const cycleDay = d + 1;

      const isPeriod = d < periodDuration;
      const isOvulation = dateIso === ovulationDate;
      const isFertile =
        dateIso >= fertileStart && dateIso <= fertileEnd;

      let phase: ForecastDayInfo['phase'] = 'regular';
      if (isPeriod) {
        phase = 'period';
      } else if (isOvulation) {
        phase = 'ovulation';
      } else if (isFertile) {
        phase = 'fertile';
      }

      map.set(dateIso, {
        date: dateIso,
        phase,
        cycleIndex: c,
        cycleDay,
        isPeriod,
        isOvulation,
        isFertile,
        isSafeDay: !isPeriod && !isFertile && !isOvulation,
      });
    }
  }

  return map;
}

/**
 * Irregular Period Calculator from last 3 period start dates.
 */
export function calculateIrregularCycles(
  inputs: IrregularInputs,
  lutealPhase: number = 14
): IrregularCalculationResult {
  const dates = [inputs.date1, inputs.date2, inputs.date3];
  if (!dates.every(isValidIsoDate)) {
    return {
      isValid: false,
      error: 'Please enter three valid period start dates.',
      sortedDates: [inputs.date1, inputs.date2, inputs.date3],
      cycle1Length: 28,
      cycle2Length: 28,
      averageCycle: 28,
      shortestCycle: 28,
      longestCycle: 28,
      variationDays: 0,
      earliestNextPeriod: addDays(getTodayIso(), 14),
      latestNextPeriod: addDays(getTodayIso(), 20),
      widerFertileStart: addDays(getTodayIso(), 1),
      widerFertileEnd: addDays(getTodayIso(), 8),
      earliestOvulation: addDays(getTodayIso(), 4),
      latestOvulation: addDays(getTodayIso(), 8),
    };
  }

  // Sort newest -> oldest
  const sorted = [...dates].sort((a, b) => b.localeCompare(a)) as [
    string,
    string,
    string
  ];
  const cycle1Length = diffDays(sorted[1], sorted[0]);
  const cycle2Length = diffDays(sorted[2], sorted[1]);

  if (cycle1Length < 15 || cycle2Length < 15) {
    return {
      isValid: false,
      error: 'Period start dates should be at least 15 days apart.',
      sortedDates: sorted,
      cycle1Length,
      cycle2Length,
      averageCycle: 28,
      shortestCycle: 28,
      longestCycle: 28,
      variationDays: 0,
      earliestNextPeriod: addDays(sorted[0], 28),
      latestNextPeriod: addDays(sorted[0], 28),
      widerFertileStart: addDays(sorted[0], 10),
      widerFertileEnd: addDays(sorted[0], 17),
      earliestOvulation: addDays(sorted[0], 14),
      latestOvulation: addDays(sorted[0], 14),
    };
  }

  if (cycle1Length > 90 || cycle2Length > 90) {
    return {
      isValid: false,
      error:
        'Cycles longer than 90 days fall outside standard calculator estimates. Please consult a healthcare provider.',
      sortedDates: sorted,
      cycle1Length,
      cycle2Length,
      averageCycle: Math.round((cycle1Length + cycle2Length) / 2),
      shortestCycle: Math.min(cycle1Length, cycle2Length),
      longestCycle: Math.max(cycle1Length, cycle2Length),
      variationDays: Math.abs(cycle1Length - cycle2Length),
      earliestNextPeriod: addDays(sorted[0], Math.min(cycle1Length, cycle2Length)),
      latestNextPeriod: addDays(sorted[0], Math.max(cycle1Length, cycle2Length)),
      widerFertileStart: addDays(sorted[0], 10),
      widerFertileEnd: addDays(sorted[0], 25),
      earliestOvulation: addDays(sorted[0], 15),
      latestOvulation: addDays(sorted[0], 20),
    };
  }

  const shortestCycle = Math.min(cycle1Length, cycle2Length);
  const longestCycle = Math.max(cycle1Length, cycle2Length);
  const averageCycle = Math.round((cycle1Length + cycle2Length) / 2);
  const variationDays = longestCycle - shortestCycle;

  const mostRecentLmp = sorted[0];
  const earliestNextPeriod = addDays(mostRecentLmp, shortestCycle);
  const latestNextPeriod = addDays(mostRecentLmp, longestCycle);

  const clampedLuteal = clamp(lutealPhase, 10, 16);
  const earliestOvulation = addDays(earliestNextPeriod, -clampedLuteal);
  const latestOvulation = addDays(latestNextPeriod, -clampedLuteal);

  // Wider fertile window combining earliest ovulation - 5 and latest ovulation + 1
  const widerFertileStart = addDays(earliestOvulation, -5);
  const widerFertileEnd = addDays(latestOvulation, 1);

  return {
    isValid: true,
    sortedDates: sorted,
    cycle1Length,
    cycle2Length,
    averageCycle,
    shortestCycle,
    longestCycle,
    variationDays,
    earliestNextPeriod,
    latestNextPeriod,
    widerFertileStart,
    widerFertileEnd,
    earliestOvulation,
    latestOvulation,
  };
}

/**
 * Pregnancy Due Date Calculator (Naegele's Rule adjusted for cycle length):
 * Due Date = LMP + 280 days + (Cycle Length - 28)
 */
export function calculateDueDate(
  inputs: DueDateInputs,
  todayIso: string = getTodayIso()
): DueDateResult {
  const ref = isValidIsoDate(inputs.referenceDate)
    ? inputs.referenceDate
    : addDays(todayIso, -42);
  const cycleLength = clamp(inputs.cycleLength, 21, 45);
  const cycleOffset = cycleLength - 28;

  let dueDate: string;
  let conceptionDate: string;
  let lmpEquivalent: string;

  if (inputs.method === 'conception') {
    conceptionDate = ref;
    dueDate = addDays(conceptionDate, 266);
    lmpEquivalent = addDays(conceptionDate, -14);
  } else {
    lmpEquivalent = ref;
    dueDate = addDays(lmpEquivalent, 280 + cycleOffset);
    conceptionDate = addDays(lmpEquivalent, 14 + cycleOffset);
  }

  // Gestational age is measured from adjusted LMP equivalent
  const adjustedLmpForGa = addDays(dueDate, -280);
  const rawDaysPregnant = diffDays(adjustedLmpForGa, todayIso);
  const totalDaysPregnant = Math.max(0, rawDaysPregnant);
  const gestationalWeeks = Math.floor(totalDaysPregnant / 7);
  const gestationalDays = totalDaysPregnant % 7;

  const daysRemaining = diffDays(todayIso, dueDate);
  const isPastDue = daysRemaining < 0;

  let trimester: 1 | 2 | 3 = 1;
  if (gestationalWeeks >= 28) {
    trimester = 3;
  } else if (gestationalWeeks >= 14) {
    trimester = 2;
  }

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((totalDaysPregnant / 280) * 100))
  );

  return {
    dueDate,
    conceptionDate,
    lmpEquivalent,
    gestationalWeeks,
    gestationalDays,
    totalDaysPregnant,
    daysRemaining,
    trimester,
    progressPercent,
    endFirstTrimester: addDays(adjustedLmpForGa, 13 * 7 + 6),
    anatomyScanStart: addDays(adjustedLmpForGa, 18 * 7),
    startThirdTrimester: addDays(adjustedLmpForGa, 28 * 7),
    isPastDue,
  };
}
