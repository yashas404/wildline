import React, { useEffect, useState } from 'react';
import { Leaf, LogOut, Volume2, VolumeX } from 'lucide-react';

export default function Header({ role = null, onSignOut = null, ambience = null }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#35473C] bg-[#18221C]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#638D72]/40 bg-[#212E26] text-[#9BC4A9]">
              <Leaf className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-[#DCE4DC]">
              WildLine
            </span>
          </div>

          <span className="hidden h-4 w-px bg-borderline sm:inline-block" />

          {role === 'citizen' ? (
            <span className="inline-flex items-center rounded-full border border-[#35473C] bg-[#212E26] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#93A398]">
              Citizen
            </span>
          ) : role === 'rescuer' ? (
            <span className="inline-flex items-center rounded-full border border-[#638D72]/40 bg-[#2A3B31] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#9BC4A9]">
              Rescuer • WARCO
            </span>
          ) : (
            <span className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-[#93A398]">
              Tumakuru South • 50×50 km
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {role === 'rescuer' && (
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#93A398] md:inline">
              Tumakuru South • 50×50 km
            </span>
          )}
          {ambience && (
            <button
              type="button"
              onClick={ambience.toggle}
              title={
                ambience.isUnavailable
                  ? 'Add /audio/forest-lofi.mp3 to public/audio/ to enable ambience'
                  : ambience.isPlaying
                  ? 'Pause forest ambience'
                  : 'Play forest ambience'
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                ambience.isPlaying
                  ? 'border-[#638D72] bg-[#2A3B31] text-[#DCE4DC]'
                  : 'border-[#35473C] bg-[#212E26] text-[#93A398] hover:border-[#5E7A67] hover:text-[#DCE4DC]'
              }`}
            >
              {ambience.isPlaying ? (
                <Volume2 className="h-3.5 w-3.5 text-[#8BB399]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Ambience</span>
            </button>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#212E26] px-3.5 py-1.5 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72]/60 hover:bg-[#2A3B31]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#93A398]" />
              <span>Switch Role / Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
