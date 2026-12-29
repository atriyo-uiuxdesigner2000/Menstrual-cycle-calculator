import React from 'react';

export const ENABLE_AD_SLOTS = false;

interface AdSlotProps {
  label?: string;
  slotId?: string;
  variant?: 'leaderboard' | 'rectangle';
}

export const AdSlot: React.FC<AdSlotProps> = ({
  label = 'Advertisement',
  slotId = 'responsive-ad-slot',
  variant = 'leaderboard',
}) => {
  if (!ENABLE_AD_SLOTS) {
    return null;
  }

  const heightClass =
    variant === 'rectangle'
      ? 'min-h-[250px]'
      : 'min-h-[100px] sm:min-h-[120px]';

  return (
    <aside
      aria-label={label}
      data-ad-slot={slotId}
      className={`w-full ${heightClass} rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col items-center justify-center px-4 py-4 text-center`}
    >
      <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-1">
        {label}
      </span>
      {/* Paste live Google AdSense <ins className="adsbygoogle" ... /> unit here after site approval */}
    </aside>
  );
};
