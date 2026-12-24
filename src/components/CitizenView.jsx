import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bird,
  BookOpen,
  Clock,
  MapPin,
  MessageCircle,
  PawPrint,
  PhoneCall,
  Trash2,
  X,
} from 'lucide-react';
import Header from './Header.jsx';
import PriorityStamp from './PriorityStamp.jsx';
import ReportModal from './ReportModal.jsx';
import BookshelfModal from './BookshelfModal.jsx';
import FieldNoteDrawer from './FieldNoteDrawer.jsx';
import ForestAtmosphere from './ForestAtmosphere.jsx';
import {
  buildPhoneHref,
  buildWhatsAppHref,
  computeUrgency,
  formatRelativeTime,
  formatTimestamp,
} from '../utils/urgency.js';

function ReportCategoryIcon({ category }) {
  const cat = String(category || '').toLowerCase();
  if (cat.includes('bird')) {
    return <Bird className="h-4 w-4 text-[#9DC0A9]" strokeWidth={1.6} />;
  }
  if (cat.includes('mammal')) {
    return <PawPrint className="h-4 w-4 text-[#9DC0A9]" strokeWidth={1.6} />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 text-[#9DC0A9]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.5 7.5a2 2 0 0 0-2-2h-2c-1.8 0-3 1.2-3 2.8s1.2 2.7 3 2.7h.5c1.9 0 3.2 1.2 3.2 2.9s-1.3 3.1-3.2 3.1H7.5a2 2 0 0 0-2 2" />
      <circle cx="16.5" cy="5.5" r="0.6" fill="currentColor" stroke="none" />
      <path d="M19 6.2l1.6-0.7" />
    </svg>
  );
}

const SPORES = [
  { id: 1, top: '12%', left: '14%', size: 4, color: '#638D72', opacity: 0.34, dur: '9s', delay: '0s', dx: '8px', dy: '-16px' },
  { id: 2, top: '22%', left: '8%', size: 5, color: '#7FA18A', opacity: 0.24, dur: '11s', delay: '-2s', dx: '5px', dy: '-12px' },
  { id: 3, top: '36%', left: '6%', size: 3, color: '#DCE4DC', opacity: 0.28, dur: '8.5s', delay: '-4s', dx: '6px', dy: '-14px' },
  { id: 4, top: '52%', left: '9%', size: 6, color: '#638D72', opacity: 0.2, dur: '13s', delay: '-1s', dx: '9px', dy: '-18px' },
  { id: 5, top: '68%', left: '12%', size: 4, color: '#7FA18A', opacity: 0.36, dur: '10s', delay: '-5s', dx: '4px', dy: '-13px' },
  { id: 6, top: '80%', left: '20%', size: 3, color: '#DCE4DC', opacity: 0.22, dur: '12s', delay: '-3s', dx: '-5px', dy: '-16px' },
  { id: 7, top: '86%', left: '38%', size: 5, color: '#638D72', opacity: 0.26, dur: '14s', delay: '-6s', dx: '6px', dy: '-12px' },
  { id: 8, top: '84%', left: '62%', size: 4, color: '#7FA18A', opacity: 0.32, dur: '9.5s', delay: '-2.5s', dx: '-6px', dy: '-15px' },
  { id: 9, top: '78%', left: '78%', size: 3, color: '#DCE4DC', opacity: 0.25, dur: '11.5s', delay: '-7s', dx: '-4px', dy: '-11px' },
  { id: 10, top: '66%', left: '89%', size: 5, color: '#638D72', opacity: 0.38, dur: '10.5s', delay: '-1.5s', dx: '-7px', dy: '-17px' },
  { id: 11, top: '48%', left: '92%', size: 4, color: '#7FA18A', opacity: 0.22, dur: '12.5s', delay: '-4.5s', dx: '-5px', dy: '-14px' },
  { id: 12, top: '32%', left: '90%', size: 6, color: '#638D72', opacity: 0.19, dur: '13.5s', delay: '-3.2s', dx: '-8px', dy: '-15px' },
  { id: 13, top: '18%', left: '84%', size: 3, color: '#DCE4DC', opacity: 0.4, dur: '8.8s', delay: '-5.8s', dx: '-5px', dy: '-13px' },
  { id: 14, top: '10%', left: '70%', size: 4, color: '#7FA18A', opacity: 0.29, dur: '11.2s', delay: '-0.8s', dx: '4px', dy: '-12px' },
  { id: 15, top: '8%', left: '52%', size: 3, color: '#638D72', opacity: 0.33, dur: '10.2s', delay: '-6.4s', dx: '-6px', dy: '-14px' },
  { id: 16, top: '11%', left: '34%', size: 5, color: '#7FA18A', opacity: 0.21, dur: '12.8s', delay: '-2.2s', dx: '7px', dy: '-16px' },
  { id: 17, top: '42%', left: '16%', size: 3, color: '#DCE4DC', opacity: 0.26, dur: '9.8s', delay: '-3.7s', dx: '5px', dy: '-12px' },
  { id: 18, top: '58%', left: '84%', size: 4, color: '#7FA18A', opacity: 0.3, dur: '11.8s', delay: '-4.9s', dx: '-6px', dy: '-14px' },
];

const STATUS_BADGE = {
  Open: 'border-[#35473C] bg-[#18221C] text-[#93A398]',
  Accepted: 'border-[#C2975B]/45 bg-[#C2975B]/12 text-[#D5AF78]',
  'En Route': 'border-[#638D72]/50 bg-[#638D72]/15 text-[#9BC4A9]',
  Resolved: 'border-[#638D72]/40 bg-[#18221C] text-[#8BB399]',
};

function FieldGuideButton({ totalSpecies, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={onClick}
        className="group relative w-full overflow-hidden rounded-t-[16px] rounded-b-[10px] border border-[#4A3C2F]/80 border-b-4 border-b-[#4A3728]/90 bg-[#2A382F]/85 text-left shadow-[0_12px_28px_rgba(0,0,0,0.36)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#625040] hover:border-b-[#5B4533] hover:bg-[#2F4035]/90 focus:outline-none"
      >
        {!imgFailed && (
          <img
            src="/guide-cover.png"
            alt="Field Journal cover"
            onError={() => setImgFailed(true)}
            className="h-32 w-full object-cover brightness-[0.88] contrast-[0.96]"
          />
        )}

        {imgFailed && (
          <div
            className="relative flex min-h-[124px] overflow-hidden"
            style={{
              backgroundImage:
                'radial-gradient(rgba(200, 211, 198, 0.06) 1px, transparent 1px)',
              backgroundSize: '8px 8px',
            }}
          >
            {/* Spine & book-edge vertical dividers */}
            <div className="flex shrink-0 border-r border-black/35 bg-[#1B251E]">
              <div className="w-2.5 border-r border-[#4A3C2F]/45" />
              <div className="w-1.5 border-r border-[#35473C]/50 bg-[#232F27]" />
            </div>

            <div className="relative flex flex-1 flex-col justify-between p-4 pr-8">
              {/* Subtle stitched inner border */}
              <div className="pointer-events-none absolute inset-2 rounded-[10px] border border-dashed border-[#9DB2A0]/30" />

              <div className="relative z-10 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#9FB3A2]">
                <BookOpen className="h-3.5 w-3.5 text-[#C8D3C6]" />
                <span>Botanical Archive</span>
              </div>

              <div className="relative z-10 mt-2">
                <div className="font-serif text-2xl font-medium leading-none tracking-tight text-[#D8E1D6]">
                  Field Journal
                </div>
                <div className="mt-1.5 text-xs font-medium text-[#B1C1B3]">
                  Browse {totalSpecies || 382} regional species →
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Warm bookmark ribbon */}
        <span
          className="pointer-events-none absolute right-4 top-0 h-8 w-2.5 bg-[#B88B5A] shadow-sm transition-transform duration-200 group-hover:translate-y-0.5"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)' }}
          aria-hidden="true"
        />
      </button>

      {/* Stepped wooden bookshelf ledge lip beneath the Field Journal */}
      <div
        className="mx-1 h-1.5 rounded-b-md border-x border-b border-[#3A2B1F]/80 bg-gradient-to-b from-[#5B4533]/85 to-[#3D2E22]/90 shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
        aria-hidden="true"
      />
    </div>
  );
}

export default function CitizenView({
  speciesList,
  tickets = [],
  checkedSpecies,
  onToggleChecked,
  onAddTicket,
  onDeleteTicket,
  onSignOut,
  ambience,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportSpecies, setReportSpecies] = useState(null);
  const [isBookshelfOpen, setIsBookshelfOpen] = useState(false);
  const [drawerSpecies, setDrawerSpecies] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [gustTrigger, setGustTrigger] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const sortedTickets = useMemo(() => {
    return [...tickets].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [tickets]);

  const activeSelectedReport = useMemo(() => {
    if (!selectedReport) return null;
    return tickets.find((t) => t.id === selectedReport.id) || selectedReport;
  }, [tickets, selectedReport]);

  const openReport = (species = null) => {
    setDrawerSpecies(null);
    setIsBookshelfOpen(false);
    setReportSpecies(species);
    setIsReportOpen(true);
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#18221C] text-[#DCE4DC]">
      <Header role="citizen" onSignOut={onSignOut} ambience={ambience} />

      {/* Main 75 / 25 Split Workspace with Full-Viewport Scenery Backdrop */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Expanded Full-Viewport Background Scenery behind both 75% stage and translucent rail */}
        <ForestAtmosphere isHovered={isHeroHovered} gustTrigger={gustTrigger} />

        {/* Subtle Canopy Vignette to ground the hero card calmly inside the scene */}
        <div
          className="pointer-events-none absolute inset-0 z-[3]"
          style={{
            background:
              'radial-gradient(ellipse 66% 64% at 38% 50%, rgba(20, 29, 24, 0.45) 0%, rgba(20, 29, 24, 0.22) 55%, rgba(20, 29, 24, 0) 100%), linear-gradient(180deg, rgba(20, 29, 24, 0.2) 0%, rgba(20, 29, 24, 0.08) 45%, rgba(20, 29, 24, 0.34) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Left — Primary Action Stage (75% width) */}
        <section className="relative z-10 flex min-w-0 flex-1 items-center justify-center overflow-hidden p-10 sm:p-14">

          {/* Whole-Card Hover Container */}
          <motion.div
            onHoverStart={() => setIsHeroHovered(true)}
            onHoverEnd={() => setIsHeroHovered(false)}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="group relative z-10 w-full max-w-xl"
          >
            {/* Soft Radial Moss Glow behind card */}
            <div
              className={`pointer-events-none absolute -inset-6 rounded-[36px] bg-[#3C5E48]/20 blur-2xl transition-opacity duration-500 ${
                isHeroHovered ? 'opacity-100' : 'opacity-0'
              }`}
              aria-hidden="true"
            />

            {/* Four Subtle Outer Corner Brackets (cleanly outside card bounds) */}
            <span
              className={`pointer-events-none absolute -left-2.5 -top-2.5 h-5 w-5 rounded-tl-[6px] border-l-2 border-t-2 transition-all duration-300 ${
                isHeroHovered && !prefersReducedMotion
                  ? '-translate-x-1 -translate-y-1 border-[#87AB93]'
                  : 'border-[#55705E]/75'
              }`}
              aria-hidden="true"
            />
            <span
              className={`pointer-events-none absolute -right-2.5 -top-2.5 h-5 w-5 rounded-tr-[6px] border-r-2 border-t-2 transition-all duration-300 ${
                isHeroHovered && !prefersReducedMotion
                  ? 'translate-x-1 -translate-y-1 border-[#87AB93]'
                  : 'border-[#55705E]/75'
              }`}
              aria-hidden="true"
            />
            <span
              className={`pointer-events-none absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-bl-[6px] border-b-2 border-l-2 transition-all duration-300 ${
                isHeroHovered && !prefersReducedMotion
                  ? '-translate-x-1 translate-y-1 border-[#87AB93]'
                  : 'border-[#55705E]/75'
              }`}
              aria-hidden="true"
            />
            <span
              className={`pointer-events-none absolute -bottom-2.5 -right-2.5 h-5 w-5 rounded-br-[6px] border-b-2 border-r-2 transition-all duration-300 ${
                isHeroHovered && !prefersReducedMotion
                  ? 'translate-x-1 translate-y-1 border-[#87AB93]'
                  : 'border-[#55705E]/75'
              }`}
              aria-hidden="true"
            />

            {/* Centered Dark Jungle Hero Card */}
            <div className="relative rounded-[24px] border border-[#35473C] bg-[#212E26]/95 px-7 py-12 text-center shadow-[0_20px_50px_rgba(0,0,0,0.38)] backdrop-blur-[2px] transition-colors duration-300 group-hover:border-[#5E7A67] group-hover:bg-[#24332A] sm:px-14 sm:py-16">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#93A398]">
                Emergency Wildlife Triage
              </p>

              <h1 className="mx-auto mt-4 max-w-xl font-serif text-3xl font-medium leading-[1.15] tracking-tight text-[#DCE4DC] sm:text-5xl">
                Found injured or displaced wildlife?
              </h1>

              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#93A398] sm:text-base">
                Follow a calm 3-step guide to pin the location and alert the nearest rescue team.
              </p>

              <div className="mt-9 flex flex-col items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openReport(null)}
                  className="group/cta inline-flex w-full max-w-md items-center justify-center gap-2.5 rounded-xl border border-[#9AC2A8]/40 bg-gradient-to-b from-[#6F9B7E] to-[#557E63] px-8 py-4 text-base font-semibold tracking-[0.01em] text-[#EBF2EC] shadow-[0_12px_32px_rgba(99,141,114,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#79A688] hover:to-[#5E896D] hover:shadow-[0_16px_38px_rgba(99,141,114,0.32),inset_0_1px_0_rgba(255,255,255,0.26)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9AC2A8]/70 active:scale-[0.98] sm:text-lg"
                >
                  <span>Report Sighting</span>
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover/cta:translate-x-1 group-focus-visible/cta:translate-x-1" />
                </button>

                <a
                  href="tel:112"
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.04em] text-[#93A398]/80 transition-colors hover:text-[#DCE4DC]"
                >
                  <PhoneCall className="h-3 w-3 text-[#B86B66]/85" />
                  <span>Emergency fallback: 112 / 1962</span>
                </a>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Right — Frosted Translucent Citizen Panel (25% width) */}
        <aside
          aria-label="My Reports and Field Journal"
          className="relative z-10 hidden w-[25%] min-w-[300px] max-w-[380px] shrink-0 flex-col border-l border-[#3E5446]/60 bg-[#18221C]/88 backdrop-blur-md md:flex md:bg-[#18221C]/72"
        >
          {/* Upper Half — My Previous Reports */}
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-[#3E5446]/55 bg-[#212E26]/70 px-4 py-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D1E0D5]">
                My Reports
              </span>
              <span className="rounded-full border border-[#4E6B5A]/70 bg-[#18221C]/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#EEF4EE] tabular-nums">
                {sortedTickets.length}
              </span>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {sortedTickets.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-[16px] border border-dashed border-[#3E5446]/70 bg-[#212E26]/45 px-4 py-8 text-center">
                  <p className="font-serif text-base text-[#DCE4DC]">
                    No reports submitted yet.
                  </p>
                  <p className="mt-1 text-xs text-[#93A398]">
                    Submitted sightings appear here with live rescue status.
                  </p>
                </div>
              ) : (
                sortedTickets.map((ticket) => {
                  const urgency = computeUrgency(ticket, nowMs);
                  const isConfirming = confirmDeleteId === ticket.id;
                  return (
                    <div
                      key={ticket.id}
                      onClick={() => setSelectedReport(ticket)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedReport(ticket);
                        }
                      }}
                      className="flex w-full min-w-0 cursor-pointer items-start gap-2.5 overflow-hidden rounded-[16px] border border-[#35473C]/80 bg-[#212E26]/75 p-3 text-left transition-colors hover:border-[#5E7A67] hover:bg-[#27362D]/85"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#35473C]/80 bg-[#18221C]/80">
                        <ReportCategoryIcon category={ticket.category} />
                      </div>

                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5 overflow-hidden">
                          <PriorityStamp
                            priority={urgency.tier}
                            precautionary={ticket.isPrecautionaryP1}
                          />
                          <div className="flex min-w-0 shrink-0 items-center gap-1">
                            <span
                              className={`shrink-0 whitespace-nowrap rounded-full border px-1.5 py-0.5 font-mono text-[8.5px] font-medium uppercase leading-none tracking-[0.06em] ${
                                STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                              }`}
                            >
                              {ticket.status}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isConfirming) {
                                  onDeleteTicket(ticket.id);
                                  setConfirmDeleteId(null);
                                  if (selectedReport?.id === ticket.id) setSelectedReport(null);
                                } else {
                                  setConfirmDeleteId(ticket.id);
                                }
                              }}
                              aria-label={isConfirming ? `Confirm delete ${ticket.speciesName}` : `Delete ${ticket.speciesName}`}
                              className={`shrink-0 whitespace-nowrap rounded-full border px-1.5 py-0.5 font-mono text-[9px] transition-colors ${
                                isConfirming
                                  ? 'border-[#B86B66] bg-[#B86B66] text-[#111A14]'
                                  : 'border-transparent text-[#93A398] hover:border-[#B86B66]/50 hover:bg-[#B86B66]/15 hover:text-[#DF9C97]'
                              }`}
                            >
                              {isConfirming ? 'Confirm?' : <Trash2 className="h-3 w-3" />}
                            </button>
                          </div>
                        </div>

                        <h3 className="mt-1.5 truncate font-serif text-base font-medium leading-snug text-[#DCE4DC]">
                          {ticket.speciesName}
                        </h3>

                        <div className="mt-1 flex min-w-0 items-center justify-between gap-2 text-[11px] text-[#93A398]">
                          <span className="inline-flex min-w-0 items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-[#638D72]" />
                            <span className="truncate">{ticket.locality}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[10px] tabular-nums">
                            <Clock className="h-2.5 w-2.5" />
                            {formatRelativeTime(ticket.createdAt, nowMs)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Lower Half — Semi-Translucent Aged-Moss Field Guidebook Button */}
          <div className="shrink-0 border-t border-[#3E5446]/55 bg-[#18221C]/45 p-4">
            <FieldGuideButton
              totalSpecies={speciesList.length}
              onClick={() => setIsBookshelfOpen(true)}
            />
          </div>
        </aside>
      </div>

      {/* Mobile compact Field Journal trigger (< md) */}
      <div className="relative z-10 shrink-0 border-t border-[#3E5446]/60 bg-[#18221C]/88 px-4 py-3 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setIsBookshelfOpen(true)}
          className="flex w-full items-center justify-between rounded-full border border-[#5E7A67]/60 bg-[#18221C] px-4 py-2 text-xs font-medium text-[#DCE4DC]"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-[#638D72]" />
            <span>Field Journal ({speciesList.length || 382} species)</span>
          </span>
          <span>Open →</span>
        </button>
      </div>

      <ReportModal
        isOpen={isReportOpen}
        speciesList={speciesList}
        initialSpecies={reportSpecies}
        onClose={() => setIsReportOpen(false)}
        onSubmitTicket={(ticket) => {
          onAddTicket(ticket);
          setGustTrigger((prev) => prev + 1);
        }}
      />

      <BookshelfModal
        isOpen={isBookshelfOpen}
        speciesList={speciesList}
        checkedSpecies={checkedSpecies}
        onToggleChecked={onToggleChecked}
        onClose={() => setIsBookshelfOpen(false)}
      />

      <FieldNoteDrawer
        species={drawerSpecies}
        isChecked={drawerSpecies ? Boolean(checkedSpecies[drawerSpecies.id]) : false}
        onToggleChecked={onToggleChecked}
        onClose={() => setDrawerSpecies(null)}
        onReportSpecies={openReport}
      />

      {/* Read-Only Report Status Summary Modal */}
      {activeSelectedReport && (() => {
        const urgency = computeUrgency(activeSelectedReport, nowMs);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
            <div
              className="absolute inset-0"
              onClick={() => setSelectedReport(null)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Status summary for ${activeSelectedReport.speciesName}`}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-[20px] border border-[#35473C] bg-[#18221C]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#35473C] bg-[#212E26] px-5 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PriorityStamp
                      priority={urgency.tier}
                      precautionary={activeSelectedReport.isPrecautionaryP1}
                    />
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] ${
                        STATUS_BADGE[activeSelectedReport.status] || STATUS_BADGE.Open
                      }`}
                    >
                      {activeSelectedReport.status}
                    </span>
                    <span className="font-mono text-[10px] text-[#93A398]">
                      #{activeSelectedReport.id}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-medium text-[#DCE4DC]">
                    {activeSelectedReport.speciesName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  aria-label="Close report summary"
                  className="rounded-full border border-[#35473C] bg-[#18221C] p-1.5 text-[#93A398] hover:border-[#5E7A67] hover:text-[#DCE4DC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div className="rounded-[14px] border border-[#35473C] bg-[#212E26] px-4 py-2.5 font-mono text-[11px] text-[#93A398]">
                  <div className="flex items-center justify-between text-[#DCE4DC]">
                    <span>Urgency Score</span>
                    <strong className="font-semibold">{urgency.urgencyScore}/100</strong>
                  </div>
                  <div className="mt-1 text-[10px]">{urgency.breakdown}</div>
                </div>

                {activeSelectedReport.note && (
                  <p className="text-sm leading-relaxed text-[#DCE4DC]">
                    &ldquo;{activeSelectedReport.note}&rdquo;
                  </p>
                )}

                <dl className="grid grid-cols-1 gap-2.5 border-t border-[#35473C] pt-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                      Location
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#DCE4DC]">
                      {activeSelectedReport.locality}
                    </dd>
                    <dd className="font-mono text-[10px] text-[#93A398]">
                      {Number(activeSelectedReport.lat).toFixed(5)},{' '}
                      {Number(activeSelectedReport.lng).toFixed(5)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                      Submitted
                    </dt>
                    <dd className="mt-0.5 font-mono text-[11px] text-[#DCE4DC]">
                      {formatTimestamp(activeSelectedReport.createdAt)}
                    </dd>
                    <dd className="font-mono text-[10px] text-[#93A398]">
                      {formatRelativeTime(activeSelectedReport.createdAt, nowMs)}
                    </dd>
                  </div>
                </dl>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href={buildPhoneHref(activeSelectedReport.contactPhone)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#638D72] px-4 py-2 text-xs font-semibold text-[#111A14] hover:bg-[#77A387]"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>Call Team</span>
                  </a>
                  <a
                    href={buildWhatsAppHref(activeSelectedReport, urgency)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#5E7A67] bg-[#212E26] px-4 py-2 text-xs font-medium text-[#DCE4DC] hover:bg-[#27372D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                <div className="flex justify-end border-t border-[#35473C] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmDeleteId === activeSelectedReport.id) {
                        onDeleteTicket(activeSelectedReport.id);
                        setConfirmDeleteId(null);
                        setSelectedReport(null);
                      } else {
                        setConfirmDeleteId(activeSelectedReport.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      confirmDeleteId === activeSelectedReport.id
                        ? 'border-[#B86B66] bg-[#B86B66] text-[#111A14]'
                        : 'border-[#B86B66]/45 bg-[#B86B66]/12 text-[#DF9C97] hover:bg-[#B86B66]/20'
                    }`}
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>
                      {confirmDeleteId === activeSelectedReport.id ? 'Confirm Delete?' : 'Delete Report'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
