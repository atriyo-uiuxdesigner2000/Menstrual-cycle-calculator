import { StoredAppData } from '../types/cycle';
import { addDays, getTodayIso, isValidIsoDate } from './dateUtils';
import { clamp } from './cycleMath';

const STORAGE_KEY = 'cycleclarity_app_data_v1';

export function getDefaultAppData(): StoredAppData {
  const today = getTodayIso();
  return {
    version: 1,
    settings: {
      lmp: addDays(today, -14),
      cycleLength: 28,
      periodDuration: 5,
      lutealPhase: 14,
    },
    irregularInputs: {
      date1: addDays(today, -12),
      date2: addDays(today, -43),
      date3: addDays(today, -70),
    },
    dueDateInputs: {
      method: 'lmp',
      referenceDate: addDays(today, -56),
      cycleLength: 28,
    },
    symptomLogs: {},
  };
}

export function loadStoredData(): StoredAppData {
  const fallback = getDefaultAppData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredAppData>;
    return sanitizeAppData(parsed, fallback);
  } catch {
    return fallback;
  }
}

export function saveStoredData(data: StoredAppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearStoredData(): StoredAppData {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return getDefaultAppData();
}

export function sanitizeAppData(
  candidate: Partial<StoredAppData>,
  fallback: StoredAppData = getDefaultAppData()
): StoredAppData {
  const settings = candidate.settings;
  const irregular = candidate.irregularInputs;
  const due = candidate.dueDateInputs;

  return {
    version: 1,
    settings: {
      lmp:
        settings && isValidIsoDate(settings.lmp)
          ? settings.lmp
          : fallback.settings.lmp,
      cycleLength:
        settings && typeof settings.cycleLength === 'number'
          ? clamp(settings.cycleLength, 21, 45)
          : fallback.settings.cycleLength,
      periodDuration:
        settings && typeof settings.periodDuration === 'number'
          ? clamp(settings.periodDuration, 2, 10)
          : fallback.settings.periodDuration,
      lutealPhase:
        settings && typeof settings.lutealPhase === 'number'
          ? clamp(settings.lutealPhase, 10, 16)
          : fallback.settings.lutealPhase,
    },
    irregularInputs: {
      date1:
        irregular && isValidIsoDate(irregular.date1)
          ? irregular.date1
          : fallback.irregularInputs.date1,
      date2:
        irregular && isValidIsoDate(irregular.date2)
          ? irregular.date2
          : fallback.irregularInputs.date2,
      date3:
        irregular && isValidIsoDate(irregular.date3)
          ? irregular.date3
          : fallback.irregularInputs.date3,
    },
    dueDateInputs: {
      method:
        due && (due.method === 'lmp' || due.method === 'conception')
          ? due.method
          : fallback.dueDateInputs.method,
      referenceDate:
        due && isValidIsoDate(due.referenceDate)
          ? due.referenceDate
          : fallback.dueDateInputs.referenceDate,
      cycleLength:
        due && typeof due.cycleLength === 'number'
          ? clamp(due.cycleLength, 21, 45)
          : fallback.dueDateInputs.cycleLength,
    },
    symptomLogs:
      candidate.symptomLogs && typeof candidate.symptomLogs === 'object'
        ? candidate.symptomLogs
        : {},
  };
}
