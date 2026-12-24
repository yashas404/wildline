import React, { useEffect } from 'react';
import { PhoneCall, ShieldCheck, X, ArrowUpRight, AlertTriangle } from 'lucide-react';
import PriorityStamp from './PriorityStamp.jsx';
import { buildPhoneHref } from '../utils/urgency.js';

export default function FieldNoteDrawer({ species, isChecked, onToggleChecked, onClose, onReportSpecies }) {
  useEffect(() => {
    if (!species) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [species, onClose]);

  if (!species) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#DCE4DC]/30 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${species.common_name} field note`}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#35473C] bg-[#18221C]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#35473C] bg-[#212E26] px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PriorityStamp priority={species.priority} />
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                {species.category} • Score {species.priority_score}
              </span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-medium leading-tight text-[#DCE4DC]">
              {species.common_name}
            </h2>
            {(species.kannada_name || species.scientific_name) && (
              <p className="mt-1 text-sm text-[#93A398]">
                {species.kannada_name && (
                  <span className="font-medium text-[#DCE4DC]/80">{species.kannada_name}</span>
                )}
                {species.kannada_name && species.scientific_name && ' · '}
                {species.scientific_name && (
                  <span className="italic">{species.scientific_name}</span>
                )}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close field note"
            className="rounded-full border border-[#35473C] bg-[#18221C] p-2 text-[#93A398] transition-colors hover:border-[#638D72] hover:text-[#DCE4DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Conservation / Legal Strip */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[14px] border border-[#35473C] bg-[#212E26] p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                IUCN Status
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#DCE4DC]">
                {species.iucn_status || '—'}
              </div>
            </div>
            <div className="rounded-[14px] border border-[#35473C] bg-[#212E26] p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                WPA 2022
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#DCE4DC]">
                {species.wpa_schedule_2022 || 'Not Listed'}
              </div>
            </div>
          </div>

          {/* Threat / Venom Note */}
          <div className="rounded-[16px] border border-[#35473C] bg-[#212E26] p-4">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E0BA83]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Venom / Threat Profile</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#DCE4DC]">
              {species.venom_or_threat || 'No specific threat recorded.'}
            </p>
          </div>

          {/* Safety Note */}
          <div className="rounded-[16px] border border-[#638D72]/40 bg-[#2A3B31]/85 p-4">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9BC4A9]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Safety Guidance</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#DCE4DC]">
              {species.safety_note || 'Maintain a safe distance and contact local rescue.'}
            </p>
          </div>

          {/* Local Status */}
          <div className="space-y-2 rounded-[16px] border border-[#35473C] bg-[#212E26] p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#93A398]">
              Local Status (Tumakuru South)
            </div>
            <p className="text-sm text-[#DCE4DC]">{species.local_status || 'Unverified'}</p>
            {species.ebird_avg_freq !== null && (
              <p className="font-mono text-[11px] text-[#93A398]">
                eBird avg frequency: {(species.ebird_avg_freq * 100).toFixed(2)}%
              </p>
            )}
          </div>

          {/* Matched Responder */}
          <div className="rounded-[16px] border border-[#35473C] bg-[#212E26] p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#93A398]">
              Recommended Responder
            </div>
            <p className="mt-1.5 font-serif text-lg font-medium text-[#DCE4DC]">
              {species.recommended_org}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#9BC4A9]">{species.contact_phone}</p>
          </div>

          {/* Field Journal Tick-Off */}
          <label className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-[#35473C] bg-[#18221C] px-4 py-3 text-sm text-[#DCE4DC] transition-colors hover:border-[#638D72]/60">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => onToggleChecked(species.id)}
              className="h-4 w-4 rounded border-[#35473C] accent-moss"
            />
            <span>Mark as spotted in my field journal</span>
          </label>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#35473C] bg-[#212E26] px-6 py-4">
          <a
            href={buildPhoneHref(species.contact_phone)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#638D72] px-5 py-2.5 text-sm font-medium text-[#111A14] transition-colors hover:bg-[#4E725B]"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Call Rescuer ({species.contact_phone})</span>
          </a>
          <button
            type="button"
            onClick={() => onReportSpecies(species)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#35473C] bg-[#18221C] px-5 py-2 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72]"
          >
            <span>Report This Species</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>
    </div>
  );
}
