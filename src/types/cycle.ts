export type ToolMode =
  | 'standard'
  | 'irregular'
  | 'safe-days'
  | 'due-date'
  | 'fertility-window'
  | 'cycle-pseo'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact';

export type DayPhase = 'period' | 'fertile' | 'ovulation' | 'regular';

export type SymptomTag =
  | 'Cramps'
  | 'Fatigue'
  | 'Headache'
  | 'Bloating'
  | 'Happy'
  | 'Low Energy';

export interface SymptomLogEntry {
  date: string; // YYYY-MM-DD
  tags: SymptomTag[];
  note: string;
  updatedAt: string;
}

export interface CycleSettings {
  lmp: string; // YYYY-MM-DD
  cycleLength: number; // 21-45
  periodDuration: number; // 2-10
  lutealPhase: number; // 10-16
}

export interface IrregularInputs {
  date1: string; // Most recent period start
  date2: string; // Previous period start
  date3: string; // Third most recent period start
}

export interface DueDateInputs {
  method: 'lmp' | 'conception';
  referenceDate: string; // YYYY-MM-DD
  cycleLength: number;
}

export interface StoredAppData {
  version: number;
  settings: CycleSettings;
  irregularInputs: IrregularInputs;
  dueDateInputs: DueDateInputs;
  symptomLogs: Record<string, SymptomLogEntry>;
}

export interface CycleSummary {
  lmp: string;
  cycleLength: number;
  periodDuration: number;
  lutealPhase: number;
  nextPeriodDate: string;
  ovulationDay: string;
  fertileStart: string;
  fertileEnd: string;
  periodEnd: string;
  ovulationCycleDay: number;
  fertileStartCycleDay: number;
  fertileEndCycleDay: number;
  daysUntilNextPeriod: number;
  currentCycleDay: number;
  isCurrentlyOnPeriod: boolean;
}

export interface ForecastDayInfo {
  date: string;
  phase: DayPhase;
  cycleIndex: number; // 0 = current cycle, 1 = next, etc.
  cycleDay: number;
  isFertile: boolean;
  isOvulation: boolean;
  isPeriod: boolean;
  isSafeDay: boolean;
  isWiderFertile?: boolean;
  isPossiblePeriod?: boolean;
}

export interface IrregularCalculationResult {
  isValid: boolean;
  error?: string;
  sortedDates: [string, string, string]; // newest to oldest
  cycle1Length: number;
  cycle2Length: number;
  averageCycle: number;
  shortestCycle: number;
  longestCycle: number;
  variationDays: number;
  earliestNextPeriod: string;
  latestNextPeriod: string;
  widerFertileStart: string;
  widerFertileEnd: string;
  earliestOvulation: string;
  latestOvulation: string;
}

export interface DueDateResult {
  dueDate: string;
  conceptionDate: string;
  lmpEquivalent: string;
  gestationalWeeks: number;
  gestationalDays: number;
  totalDaysPregnant: number;
  daysRemaining: number;
  trimester: 1 | 2 | 3;
  progressPercent: number;
  endFirstTrimester: string;
  anatomyScanStart: string;
  startThirdTrimester: string;
  isPastDue: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface RouteSeoConfig {
  path: string;
  mode: ToolMode;
  presetCycleLength?: number;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  faqs: FaqItem[];
}
