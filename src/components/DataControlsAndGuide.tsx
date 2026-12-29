import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  Info,
  NotebookPen,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { FaqItem, SymptomLogEntry } from '../types/cycle';
import { CYCLE_PSEO_LENGTHS } from '../data/pseoData';
import { formatDisplayDate } from '../utils/dateUtils';
import { AdSlot } from './AdSlot';

interface DataControlsAndGuideProps {
  faqs: FaqItem[];
  currentPath: string;
  symptomLogs: Record<string, SymptomLogEntry>;
  onNavigate: (path: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<{ ok: boolean; message: string }>;
  onClearAll: () => void;
  onEditLogDate: (dateIso: string) => void;
}

const RELATED_CALCULATORS = [
  {
    path: '/',
    title: 'Period & Ovulation Calculator',
    desc: 'Next period countdown, ovulation day, and 6-month forecast.',
  },
  {
    path: '/irregular-period-calculator',
    title: 'Irregular Period Calculator',
    desc: 'Analyze your last 3 period dates for cycle range & wider fertile window.',
  },
  {
    path: '/safe-days-calculator',
    title: 'Safe Days Calculator',
    desc: 'View lower-fertility days alongside educational cycle guidance.',
  },
  {
    path: '/due-date-calculator',
    title: 'Pregnancy Due Date Calculator',
    desc: 'Cycle-adjusted Naegele’s Rule with gestational weeks & trimesters.',
  },
  {
    path: '/fertility-window-calculator',
    title: 'Fertile Window & Conception Calculator',
    desc: 'Pinpoint peak O-2, O-1, and Ovulation conception days.',
  },
];

export const DataControlsAndGuide: React.FC<DataControlsAndGuideProps> = ({
  faqs,
  currentPath,
  symptomLogs,
  onNavigate,
  onExportJson,
  onImportJson,
  onClearAll,
  onEditLogDate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const recentLogs = Object.values(symptomLogs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await onImportJson(file);
    setStatusMessage(res.message);
    e.target.value = '';
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleConfirmClear = () => {
    onClearAll();
    setConfirmClear(false);
    setStatusMessage('All locally saved cycle data and notes have been cleared.');
    window.setTimeout(() => setStatusMessage(null), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Recent Symptom Logs & Data Ownership Controls */}
      <section
        aria-label="Data Ownership and Symptom History"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Recent Symptom Logs */}
        <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <NotebookPen className="w-4 h-4 text-rose-600" />
              <span>Recent Symptom &amp; Mood Logs</span>
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {Object.keys(symptomLogs).length} saved
            </span>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              No symptoms logged yet. Click any date on the calendar above to
              record cramps, fatigue, mood, or private notes.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 mt-2">
              {recentLogs.map((entry) => (
                <li
                  key={entry.date}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800 tabular-nums">
                      {formatDisplayDate(entry.date, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                    {entry.tags.length > 0 && (
                      <div className="text-xs text-rose-700 font-medium mt-0.5">
                        {entry.tags.join(' · ')}
                      </div>
                    )}
                    {entry.note && (
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditLogDate(entry.date)}
                    className="min-h-[34px] px-3.5 text-xs font-semibold text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Data Ownership Controls */}
        <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-7 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your Data, Your Device
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Every date, cycle setting, and symptom note stays in your browser&apos;s{' '}
              <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                localStorage
              </code>
              . Back up your history as JSON anytime, move it to another device,
              or wipe it completely.
            </p>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900"
            >
              {statusMessage}
            </div>
          )}

          {confirmClear ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-rose-900">
                Permanently erase all saved cycle settings and symptom logs from
                this browser?
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="min-h-[40px] px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Yes, Clear All Data
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onExportJson}
                className="min-h-[44px] px-4 py-2 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>Export Data (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-4 py-2 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-800 flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-600" />
                <span>Import Data (JSON)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Import CycleClarity JSON backup"
              />

              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] px-4 py-2 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-xs sm:text-sm font-semibold text-rose-700 flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Data</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Educational Guide + Medical Disclaimer */}
      <section
        aria-label="Cycle Science Guide and Medical Disclaimer"
        className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-rose-600 shrink-0" />
          <h2 className="text-xl font-semibold text-slate-900">
            How Menstrual Cycle &amp; Ovulation Timing Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-700 leading-relaxed">
          <div>
            <h3 className="font-bold text-slate-900 mb-1.5">
              1. Follicular Phase &amp; Ovulation
            </h3>
            <p>
              Cycle Day 1 begins on the first day of bright red menstrual
              bleeding. While the pre-ovulatory follicular phase varies depending
              on your cycle length, the post-ovulatory luteal phase typically
              stays steady around 12–16 days (14 days on average).
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-1.5">
              2. The 7-Day Fertile Window
            </h3>
            <p>
              An egg survives 12 to 24 hours after release, whereas sperm can
              live up to 5 days in fertile cervical mucus. That biological
              overlap creates a fertile window spanning 5 days before ovulation
              through 1 day after ovulation.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 mb-1.5">
              3. When Cycles Fluctuate
            </h3>
            <p>
              Travel, illness, stress, sleep changes, PCOS, or postpartum shifts
              can delay ovulation—pushing your next period later. For cycles that
              vary from month to month, try our Irregular Period Calculator mode.
            </p>
          </div>
        </div>

        {/* Calm, Visible Medical Disclaimer */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong className="text-slate-900">Medical Disclaimer: </strong>
            Cycle, ovulation, safe-day, and due-date calculations are biological
            estimates for educational and planning purposes only. They are not
            medical advice and should{' '}
            <strong>not be relied upon as a form of contraception</strong> or to
            diagnose any health condition. Consult a qualified healthcare
            professional for personalized medical guidance.
          </div>
        </div>
      </section>

      {/* AdSlot #2: Between Educational Guide and FAQ Accordion */}
      <AdSlot label="Advertisement" slotId="mid-guide-faq-slot" />

      {/* FAQ Accordion */}
      <section
        aria-label="Frequently Asked Questions"
        className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-7 shadow-sm"
      >
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-100">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full min-h-[44px] flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-rose-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed pr-6">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Internal Linking Matrix: Related Calculators & 21–40 Day Cycle Grid */}
      <section
        aria-label="Related Calculators and Browse by Cycle Length"
        className="space-y-6 pt-2"
      >
        {/* Related Calculators */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Related Cycle &amp; Fertility Calculators
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {RELATED_CALCULATORS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.path);
                  }}
                  className={`rounded-xl border p-3.5 transition-colors block ${
                    isActive
                      ? 'border-rose-300 bg-rose-50/60'
                      : 'border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/30'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </a>
              );
            })}
          </div>
        </div>

        {/* Browse by Cycle Length (21–40 Days) */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Browse by Cycle Length (21–40 Days)
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Select your typical cycle length for tailored ovulation days and
            cycle-specific guidance.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-2">
            {CYCLE_PSEO_LENGTHS.map((days) => {
              const targetPath = `/cycle/${days}-day-cycle`;
              const isActive = currentPath === targetPath;
              return (
                <a
                  key={days}
                  href={targetPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(targetPath);
                  }}
                  className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-center text-xs font-semibold tabular-nums flex items-center justify-center whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-rose-600 border-rose-600 text-white'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'
                  }`}
                >
                  {days} Days
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
