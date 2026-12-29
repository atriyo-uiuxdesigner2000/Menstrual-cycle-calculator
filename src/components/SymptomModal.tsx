import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { SymptomLogEntry, SymptomTag } from '../types/cycle';
import { formatDisplayDate } from '../utils/dateUtils';

interface SymptomModalProps {
  dateIso: string | null;
  existingLog?: SymptomLogEntry;
  phaseSummary?: string;
  onSave: (dateIso: string, tags: SymptomTag[], note: string) => void;
  onDelete: (dateIso: string) => void;
  onClose: () => void;
}

const SYMPTOM_TAGS: SymptomTag[] = [
  'Cramps',
  'Fatigue',
  'Headache',
  'Bloating',
  'Happy',
  'Low Energy',
];

export const SymptomModal: React.FC<SymptomModalProps> = ({
  dateIso,
  existingLog,
  phaseSummary,
  onSave,
  onDelete,
  onClose,
}) => {
  const [selectedTags, setSelectedTags] = useState<SymptomTag[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (dateIso) {
      setSelectedTags(existingLog?.tags ?? []);
      setNote(existingLog?.note ?? '');
    }
  }, [dateIso, existingLog]);

  useEffect(() => {
    if (!dateIso) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dateIso, onClose]);

  if (!dateIso) return null;

  const toggleTag = (tag: SymptomTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTags.length === 0 && note.trim() === '') {
      onDelete(dateIso);
    } else {
      onSave(dateIso, selectedTags, note.trim());
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="symptom-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-rose-100 shadow-xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
          <div>
            <h3
              id="symptom-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {formatDisplayDate(dateIso, {
                weekday: 'short',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </h3>
            {phaseSummary && (
              <p className="text-xs font-medium text-rose-700 mt-0.5">
                {phaseSummary}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close symptom logger"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Symptoms &amp; Mood Tags
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SYMPTOM_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-rose-300 hover:bg-rose-50/40'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="symptom-note-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Private Note (saved only in your browser)
            </label>
            <textarea
              id="symptom-note-input"
              rows={3}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (e.g., BBT reading, cervical mucus, mild cramps)..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {existingLog ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(dateIso);
                  onClose();
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Save Log
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
