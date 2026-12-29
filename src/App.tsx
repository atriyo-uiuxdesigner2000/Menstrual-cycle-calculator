import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import {
  CycleSettings,
  DueDateInputs,
  IrregularInputs,
  StoredAppData,
  SymptomTag,
} from './types/cycle';
import { resolveRouteConfig } from './data/pseoData';
import {
  calculateCycleSummary,
  calculateIrregularCycles,
  generateForecastMap,
} from './utils/cycleMath';
import { formatDisplayDate, getTodayIso } from './utils/dateUtils';
import {
  clearStoredData,
  loadStoredData,
  sanitizeAppData,
  saveStoredData,
} from './utils/storage';
import { SeoHead } from './components/SeoHead';
import { Calculator } from './components/Calculator';
import { CalendarView } from './components/CalendarView';
import { IrregularMode } from './components/IrregularMode';
import { DueDateMode } from './components/DueDateMode';
import { CyclePseoPage } from './components/CyclePseoPage';
import { SymptomModal } from './components/SymptomModal';
import { AdSlot } from './components/AdSlot';
import { DataControlsAndGuide } from './components/DataControlsAndGuide';
import { CompliancePage } from './components/CompliancePage';

const NAV_LINKS = [
  { path: '/', label: 'Period & Ovulation' },
  { path: '/irregular-period-calculator', label: 'Irregular' },
  { path: '/safe-days-calculator', label: 'Safe Days' },
  { path: '/fertility-window-calculator', label: 'Fertile Window' },
  { path: '/due-date-calculator', label: 'Due Date' },
];

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const routeConfig = useMemo(() => resolveRouteConfig(pathname), [pathname]);

  const [appData, setAppData] = useState<StoredAppData>(() => {
    const loaded = loadStoredData();
    const initialRoute = resolveRouteConfig(
      typeof window !== 'undefined' ? window.location.pathname : '/'
    );
    if (initialRoute.presetCycleLength) {
      return {
        ...loaded,
        settings: {
          ...loaded.settings,
          cycleLength: initialRoute.presetCycleLength,
        },
      };
    }
    return loaded;
  });

  const [selectedSymptomDate, setSelectedSymptomDate] = useState<string | null>(
    null
  );

  // Persist changes automatically to localStorage
  useEffect(() => {
    saveStoredData(appData);
  }, [appData]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      const nextRoute = resolveRouteConfig(nextPath);
      if (nextRoute.presetCycleLength) {
        setAppData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            cycleLength: nextRoute.presetCycleLength!,
          },
        }));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (targetPath: string) => {
      if (targetPath !== pathname) {
        window.history.pushState({}, '', targetPath);
        setPathname(targetPath);
      }
      const nextRoute = resolveRouteConfig(targetPath);
      if (nextRoute.presetCycleLength) {
        setAppData((prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            cycleLength: nextRoute.presetCycleLength!,
          },
        }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pathname]
  );

  const updateSettings = useCallback((patch: Partial<CycleSettings>) => {
    setAppData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateIrregularInputs = useCallback(
    (patch: Partial<IrregularInputs>) => {
      setAppData((prev) => ({
        ...prev,
        irregularInputs: { ...prev.irregularInputs, ...patch },
      }));
    },
    []
  );

  const updateDueDateInputs = useCallback((patch: Partial<DueDateInputs>) => {
    setAppData((prev) => ({
      ...prev,
      dueDateInputs: { ...prev.dueDateInputs, ...patch },
    }));
  }, []);

  const handleSaveSymptom = useCallback(
    (dateIso: string, tags: SymptomTag[], note: string) => {
      setAppData((prev) => ({
        ...prev,
        symptomLogs: {
          ...prev.symptomLogs,
          [dateIso]: {
            date: dateIso,
            tags,
            note,
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    []
  );

  const handleDeleteSymptom = useCallback((dateIso: string) => {
    setAppData((prev) => {
      const nextLogs = { ...prev.symptomLogs };
      delete nextLogs[dateIso];
      return {
        ...prev,
        symptomLogs: nextLogs,
      };
    });
  }, []);

  const handleExportJson = useCallback(() => {
    const payload = JSON.stringify(appData, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cycleclarity-backup-${getTodayIso()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [appData]);

  const handleImportJson = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as Partial<StoredAppData>;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          (!parsed.settings && !parsed.symptomLogs)
        ) {
          return {
            ok: false,
            message: 'Invalid backup file. Please select a CycleClarity JSON export.',
          };
        }
        const sanitized = sanitizeAppData(parsed);
        setAppData(sanitized);
        return {
          ok: true,
          message: 'Your cycle settings and symptom logs were restored privately.',
        };
      } catch {
        return {
          ok: false,
          message: 'Could not read that JSON file. Please verify the file format.',
        };
      }
    },
    []
  );

  const handleClearAll = useCallback(() => {
    const fresh = clearStoredData();
    if (routeConfig.presetCycleLength) {
      fresh.settings.cycleLength = routeConfig.presetCycleLength;
    }
    setAppData(fresh);
  }, [routeConfig.presetCycleLength]);

  const summary = useMemo(
    () => calculateCycleSummary(appData.settings),
    [appData.settings]
  );

  const irregularResult = useMemo(
    () =>
      calculateIrregularCycles(
        appData.irregularInputs,
        appData.settings.lutealPhase
      ),
    [appData.irregularInputs, appData.settings.lutealPhase]
  );

  const activeCalendarSettings = useMemo<CycleSettings>(() => {
    if (routeConfig.mode === 'irregular') {
      return {
        lmp: irregularResult.sortedDates[0],
        cycleLength: irregularResult.averageCycle,
        periodDuration: appData.settings.periodDuration,
        lutealPhase: appData.settings.lutealPhase,
      };
    }
    return appData.settings;
  }, [routeConfig.mode, irregularResult, appData.settings]);

  const forecastMap = useMemo(
    () => generateForecastMap(activeCalendarSettings, 9),
    [activeCalendarSettings]
  );

  const todayIso = getTodayIso();
  const todayHasLog = Boolean(appData.symptomLogs[todayIso]);

  const selectedDayPhaseSummary = useMemo(() => {
    if (!selectedSymptomDate) return undefined;
    const info = forecastMap.get(selectedSymptomDate);
    if (!info) return undefined;
    if (info.isPeriod) return `Predicted Period · Cycle Day ${info.cycleDay}`;
    if (info.isOvulation)
      return `Estimated Peak Ovulation · Cycle Day ${info.cycleDay}`;
    if (info.isFertile) return `Estimated Fertile Window · Cycle Day ${info.cycleDay}`;
    return `Lower-Fertility Day · Cycle Day ${info.cycleDay}`;
  }, [selectedSymptomDate, forecastMap]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDFD] text-[#1E293B]">
      <SeoHead config={routeConfig} />

      {/* Top Bar Contract: 3 zones, 1 row, clean typography */}
      <header className="sticky top-2.5 z-30 px-3 sm:px-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8 rounded-full bg-white/90 backdrop-blur-md border border-rose-100/90 shadow-sm">
          {/* Zone 1: Single text wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CycleClarity
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Calculator Modes"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.path ||
                (link.path === '/' && routeConfig.mode === 'cycle-pseo');
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-rose-700 ${
                    active
                      ? 'text-rose-700 font-semibold underline decoration-rose-400 decoration-2 underline-offset-8'
                      : ''
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setSelectedSymptomDate(todayIso)}
              className="min-h-[40px] px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Log Symptoms
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-7">
        {/* Above-the-Fold Header + Privacy Trust Badge */}
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
            <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              100% Private — Stored only in your browser. Zero server tracking.
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight text-balance">
            {routeConfig.h1}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            {routeConfig.subtitle}
          </p>

          {/* Mobile Mode Switcher (visible below md where top nav links collapse) */}
          <div
            aria-label="Mobile Calculator Mode Switcher"
            className="flex md:hidden items-center gap-2 overflow-x-auto pb-1 pt-1"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.path;
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.path);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 flex items-center transition-colors ${
                    active
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-rose-200'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        </div>

        {/* Active View: Editorial Compliance Page OR Calculator Engine */}
        {routeConfig.mode === 'about' ||
        routeConfig.mode === 'privacy' ||
        routeConfig.mode === 'terms' ||
        routeConfig.mode === 'contact' ? (
          <CompliancePage mode={routeConfig.mode} onNavigate={navigate} />
        ) : (
          <>
            {routeConfig.mode === 'irregular' ? (
              <IrregularMode
                inputs={appData.irregularInputs}
                settings={appData.settings}
                result={irregularResult}
                onUpdateInputs={updateIrregularInputs}
                onUpdateSettings={updateSettings}
              />
            ) : routeConfig.mode === 'due-date' ? (
              <DueDateMode
                inputs={appData.dueDateInputs}
                onUpdateInputs={updateDueDateInputs}
              />
            ) : (
              <Calculator
                settings={appData.settings}
                summary={summary}
                mode={routeConfig.mode}
                onUpdateSettings={updateSettings}
                onOpenTodayLog={() => setSelectedSymptomDate(todayIso)}
                todayHasLog={todayHasLog}
              />
            )}

            {/* Multi-Month Visual Calendar (shown on all cycle & fertility modes) */}
            {routeConfig.mode !== 'due-date' && (
              <CalendarView
                anchorDateIso={activeCalendarSettings.lmp}
                forecastMap={forecastMap}
                symptomLogs={appData.symptomLogs}
                onSelectDate={(iso) => setSelectedSymptomDate(iso)}
                mode={routeConfig.mode}
                widerFertileRange={
                  routeConfig.mode === 'irregular' && irregularResult.isValid
                    ? {
                        start: irregularResult.widerFertileStart,
                        end: irregularResult.widerFertileEnd,
                        earliestPeriod: irregularResult.earliestNextPeriod,
                        latestPeriod: irregularResult.latestNextPeriod,
                        earliestOvulation: irregularResult.earliestOvulation,
                        latestOvulation: irregularResult.latestOvulation,
                      }
                    : undefined
                }
              />
            )}

            {/* AdSlot #1: Below Main Result Summary & Calendar Section */}
            <AdSlot label="Advertisement" slotId="below-calendar-slot" />

            {/* Tailored pSEO Breakdown for /cycle/21-day-cycle .. /cycle/40-day-cycle */}
            {routeConfig.mode === 'cycle-pseo' &&
              routeConfig.presetCycleLength && (
                <CyclePseoPage
                  cycleDays={routeConfig.presetCycleLength}
                  summary={summary}
                />
              )}

            {/* Symptom History, Data Controls, Educational Guide, AdSlot #2, FAQs, Internal Linking */}
            <DataControlsAndGuide
              faqs={routeConfig.faqs}
              currentPath={routeConfig.path}
              symptomLogs={appData.symptomLogs}
              onNavigate={navigate}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onClearAll={handleClearAll}
              onEditLogDate={(dateIso) => setSelectedSymptomDate(dateIso)}
            />
          </>
        )}
      </main>

      {/* Clean Minimal Footer with AdSense Compliance Links */}
      <footer className="border-t border-rose-100 bg-white mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="font-display font-semibold text-slate-800">
              CycleClarity
            </span>
            <span aria-hidden="true">·</span>
            <span>Private browser-only period &amp; ovulation calculator</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatDisplayDate(todayIso)}
            </span>
          </div>

          <nav
            aria-label="Legal and Support Links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-medium text-slate-600"
          >
            {[
              { path: '/about', label: 'About' },
              { path: '/privacy-policy', label: 'Privacy Policy' },
              { path: '/terms', label: 'Terms of Use' },
              { path: '/contact', label: 'Contact' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`whitespace-nowrap hover:text-rose-700 transition-colors ${
                  pathname === item.path
                    ? 'text-rose-700 font-semibold underline underline-offset-4'
                    : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </footer>

      {/* Symptom & Mood Logger Modal */}
      <SymptomModal
        dateIso={selectedSymptomDate}
        existingLog={
          selectedSymptomDate
            ? appData.symptomLogs[selectedSymptomDate]
            : undefined
        }
        phaseSummary={selectedDayPhaseSummary}
        onSave={handleSaveSymptom}
        onDelete={handleDeleteSymptom}
        onClose={() => setSelectedSymptomDate(null)}
      />
    </div>
  );
}
