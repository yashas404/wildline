import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowLeft,
  Bird,
  CheckCircle2,
  Clock,
  Leaf,
  LogOut,
  MapPin,
  MessageCircle,
  Navigation,
  PawPrint,
  PhoneCall,
  Volume2,
  VolumeX,
} from 'lucide-react';
import PriorityStamp from './PriorityStamp.jsx';
import { TUMAKURU_BOUNDS, TUMAKURU_CENTER } from '../utils/constants.js';
import {
  buildPhoneHref,
  buildWhatsAppHref,
  formatRelativeTime,
  formatTimestamp,
  sortTicketsByUrgency,
} from '../utils/urgency.js';

const FILTER_TABS = [
  { id: 'all_open', label: 'All Open' },
  { id: 'p1', label: 'P1' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'resolved', label: 'Resolved' },
];

const TIER_COLORS = {
  P1: '#B86B66',
  P2: '#C2975B',
  P3: '#638D72',
};

const TIER_HOVER_BORDER = {
  P1: 'hover:border-[#B86B66]/50',
  P2: 'hover:border-[#C2975B]/50',
  P3: 'hover:border-[#638D72]/50',
};

function CategoryIcon({ category }) {
  const cat = String(category || '').toLowerCase();
  if (cat.includes('bird')) {
    return <Bird className="h-5 w-5 text-[#DCE4DC]" strokeWidth={1.6} />;
  }
  if (cat.includes('mammal')) {
    return <PawPrint className="h-5 w-5 text-[#DCE4DC]" strokeWidth={1.6} />;
  }
  // Minimalist monoline snake icon
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-[#DCE4DC]"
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

function UrgencyRing({ score, tier }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const size = 44;
  const strokeWidth = 3.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const color = TIER_COLORS[tier] || TIER_COLORS.P3;

  return (
    <div
      className="relative flex h-[44px] w-[44px] shrink-0 items-center justify-center"
      aria-label={`Urgency score ${clamped} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#314237"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span
        className="absolute font-mono text-[11px] font-semibold leading-none tracking-tight"
        style={{ color }}
      >
        {clamped}
      </span>
    </div>
  );
}

const STATUS_BADGE = {
  Open: 'border-[#35473C] bg-[#18221C] text-[#93A398]',
  Accepted: 'border-[#C2975B]/40 bg-p2/[0.08] text-[#E0BA83]',
  'En Route': 'border-[#638D72]/50 bg-[#2A3B31] text-[#9BC4A9]',
  Resolved: 'border-[#638D72]/40 bg-p3/[0.08] text-[#9BC4A9]',
};

function createCasePinIcon(tier, rank, isSelected) {
  const color = TIER_COLORS[tier] || TIER_COLORS.P3;
  const size = isSelected ? 34 : 28;
  const ring = isSelected ? `0 0 0 4px ${color}33, 0 4px 12px rgba(30,42,34,0.28)` : '0 2px 8px rgba(30,42,34,0.25)';

  return L.divIcon({
    className: 'wildline-case-pin',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 9999px;
        background: ${color};
        border: 2.5px solid #18221C;
        box-shadow: ${ring};
        display: flex;
        align-items: center;
        justify-content: center;
        color: #18221C;
        font-family: 'IBM Plex Mono', ui-monospace, monospace;
        font-size: ${isSelected ? '11px' : '10px'};
        font-weight: 700;
        transition: transform 0.15s ease;
        cursor: pointer;
      ">
        ${rank}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function RescuerView({ tickets, onUpdateStatus, onSignOut, ambience = null }) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeTab, setActiveTab] = useState('all_open');
  const [selectedId, setSelectedId] = useState(null);
  const [expandedPhoto, setExpandedPhoto] = useState(null);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  // Recalculate wait-time aging (+2 per 10 min) every minute
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const enrichedTickets = useMemo(
    () => sortTicketsByUrgency(tickets, nowMs),
    [tickets, nowMs]
  );

  const stats = useMemo(() => {
    const active = enrichedTickets.filter((t) => t.status !== 'Resolved');
    const openOnly = enrichedTickets.filter((t) => t.status === 'Open');
    return {
      openP1: openOnly.filter((t) => t.urgency.tier === 'P1').length,
      openP2: openOnly.filter((t) => t.urgency.tier === 'P2').length,
      totalActive: active.length,
    };
  }, [enrichedTickets]);

  const filteredTickets = useMemo(() => {
    if (activeTab === 'all_open') {
      return enrichedTickets.filter((t) => t.status === 'Open');
    }
    if (activeTab === 'p1') {
      return enrichedTickets.filter(
        (t) => t.status !== 'Resolved' && t.urgency.tier === 'P1'
      );
    }
    if (activeTab === 'accepted') {
      return enrichedTickets.filter(
        (t) => t.status === 'Accepted' || t.status === 'En Route'
      );
    }
    return enrichedTickets.filter((t) => t.status === 'Resolved');
  }, [enrichedTickets, activeTab]);

  // Clear selection if filtered out
  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return filteredTickets.findIndex((t) => t.id === selectedId);
  }, [filteredTickets, selectedId]);

  const selectedTicket = selectedIndex >= 0 ? filteredTickets[selectedIndex] : null;

  // Initialize persistent Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: TUMAKURU_CENTER,
      zoom: 12,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    L.rectangle(TUMAKURU_BOUNDS, {
      color: '#638D72',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#638D72',
      fillOpacity: 0.04,
      interactive: false,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Sync markers whenever filtered tickets or selection changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    filteredTickets.forEach((ticket, idx) => {
      const lat = Number(ticket.lat);
      const lng = Number(ticket.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      const isSelected = ticket.id === selectedId;
      const marker = L.marker([lat, lng], {
        icon: createCasePinIcon(ticket.urgency.tier, idx + 1, isSelected),
        zIndexOffset: isSelected ? 1000 : 100 - idx,
      });

      marker.on('click', () => {
        setSelectedId(ticket.id);
      });

      marker.bindTooltip(
        `<div style="font-family:'Source Sans 3',sans-serif;font-size:12px;">
          <strong>#${idx + 1} ${ticket.speciesName}</strong><br/>
          <span style="font-family:'IBM Plex Mono',monospace;font-size:10px;color:#5A6960;">
            ${ticket.urgency.tier} • ${ticket.urgency.urgencyScore} · ${ticket.locality}
          </span>
        </div>`,
        { direction: 'top', offset: [0, -14], opacity: 0.96 }
      );

      marker.addTo(layer);
    });
  }, [filteredTickets, selectedId]);

  // Fit bounds on filter change when nothing is specifically selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || selectedId) return;

    const coords = filteredTickets
      .map((t) => [Number(t.lat), Number(t.lng)])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

    if (coords.length === 0) {
      map.setView(TUMAKURU_CENTER, 11);
    } else if (coords.length === 1) {
      map.flyTo(coords[0], 13, { duration: 0.45 });
    } else {
      const bounds = L.latLngBounds(coords);
      map.flyToBounds(bounds.pad(0.28), { maxZoom: 13, duration: 0.45 });
    }
  }, [activeTab, filteredTickets.length, selectedId]);

  // Smoothly fly to selected pin when user clicks a tile or pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedTicket) return;
    const lat = Number(selectedTicket.lat);
    const lng = Number(selectedTicket.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    map.flyTo([lat, lng], Math.max(map.getZoom(), 13), {
      duration: 0.5,
    });
  }, [selectedId, selectedTicket?.id]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#18221C] text-[#DCE4DC]">
      {/* Compact Single-Row Top Bar */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#35473C] bg-[#18221C] px-4 sm:px-5">
        {/* Left: WildLine logo + RESCUER • WARCO pill */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#638D72]/40 bg-[#212E26] text-[#9BC4A9]">
              <Leaf className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-[#DCE4DC]">
              WildLine
            </span>
          </div>
          <span className="hidden rounded-full border border-[#638D72]/40 bg-[#2A3B31] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#9BC4A9] sm:inline-flex">
            Rescuer • WARCO
          </span>
        </div>

        {/* Center / Inline: Slim monospace stat strip + compact filter pills */}
        <div className="hidden min-w-0 items-center gap-3 lg:flex">
          <div className="flex items-center gap-2 whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#93A398]">
            <span className="text-[#DF9C97]">OPEN P1: {stats.openP1}</span>
            <span className="text-borderline">•</span>
            <span className="text-[#E0BA83]">OPEN P2: {stats.openP2}</span>
            <span className="text-borderline">•</span>
            <span className="text-[#9BC4A9]">ACTIVE: {stats.totalActive}</span>
          </div>

          <span className="h-4 w-px bg-borderline" />

          <div className="flex items-center gap-1">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedId(null);
                  }}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-[#638D72] bg-[#638D72] text-[#111A14]'
                      : 'border-[#35473C] bg-[#212E26] text-[#DCE4DC] hover:border-[#638D72]/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Ambience + Switch Role / Sign Out pills */}
        <div className="flex shrink-0 items-center gap-2">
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
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#35473C] bg-[#212E26] px-3.5 py-1.5 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72]/60 hover:bg-[#2A3B31]"
          >
            <LogOut className="h-3.5 w-3.5 text-[#93A398]" />
            <span className="hidden sm:inline">Switch Role / Sign Out</span>
            <span className="sm:hidden">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Compact secondary strip only on smaller screens (< lg) */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#35473C] bg-[#212E26] px-4 py-2 lg:hidden">
        <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.06em]">
          <span className="text-[#DF9C97]">P1: {stats.openP1}</span>
          <span className="text-borderline">•</span>
          <span className="text-[#E0BA83]">P2: {stats.openP2}</span>
          <span className="text-borderline">•</span>
          <span className="text-[#9BC4A9]">ACTIVE: {stats.totalActive}</span>
        </div>
        <div className="flex items-center gap-1">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedId(null);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                  active
                    ? 'border-[#638D72] bg-[#638D72] text-[#111A14]'
                    : 'border-[#35473C] bg-[#18221C] text-[#DCE4DC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left — Live Interactive Map (72%–75% width, full remaining height) */}
        <section className="relative isolate z-0 min-w-0 flex-1 bg-[#212E26]" aria-label="Live Dispatch Map">
          <div ref={mapContainerRef} className="wildline-map h-full w-full" />

          {/* Minimal floating map legend */}
          <div className="pointer-events-none absolute bottom-4 left-4 z-[400] inline-flex items-center gap-3 rounded-full border border-[#35473C] bg-[#18221C]/95 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#DCE4DC]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B86B66]" />
              P1
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C2975B]" />
              P2
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#638D72]" />
              P3
            </span>
          </div>
        </section>

        {/* Right — Scrollable Case Queue Rail (25%–28% width, min-w-[300px]) */}
        <aside
          aria-label="Case Queue"
          className="flex w-[27%] min-w-[300px] max-w-[400px] shrink-0 flex-col border-l border-[#35473C] bg-[#18221C]"
        >
          {selectedTicket ? (
            /* Case Detail Panel inside Right Rail */
            <div className="flex h-full flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-[#35473C] bg-[#212E26] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#18221C] px-3 py-1 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Queue</span>
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                  #{selectedTicket.id}
                </span>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {/* Header */}
                <div className="space-y-2.5 border-b border-[#35473C] pb-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-6 min-w-[2rem] items-center justify-center rounded-full bg-[#DCE4DC] px-2 font-mono text-[10px] font-semibold text-[#111A14]">
                      #{selectedIndex + 1}
                    </span>
                    <PriorityStamp
                      priority={selectedTicket.urgency.tier}
                      precautionary={selectedTicket.isPrecautionaryP1}
                    />
                    <span className="rounded-[5px] border border-[#5E7A67] bg-[#212E26] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#DCE4DC]">
                      URGENCY {selectedTicket.urgency.urgencyScore}/100
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl font-medium leading-tight text-[#DCE4DC]">
                    {selectedTicket.speciesName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-[#35473C] bg-[#212E26] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[#DCE4DC]">
                      {selectedTicket.confidenceLabel} ({selectedTicket.confidence}%)
                    </span>
                    {selectedTicket.isLookalike && (
                      <span className="rounded-full border border-[#C2975B]/40 bg-p2/[0.08] px-2.5 py-0.5 font-mono text-[10px] text-[#E0BA83]">
                        Unverified ID
                      </span>
                    )}
                  </div>

                  <p className="font-mono text-[10px] leading-relaxed text-[#93A398]">
                    {selectedTicket.urgency.breakdown}
                    {selectedTicket.urgency.rawScore > 100 && (
                      <span className="text-[#DF9C97]">
                        {' '}
                        (raw {selectedTicket.urgency.rawScore}, cap 100)
                      </span>
                    )}
                  </p>
                </div>

                {/* Attached Sighting Photo (full preview with click-to-expand) */}
                {selectedTicket.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setExpandedPhoto(selectedTicket.photoDataUrl)}
                    className="group relative block w-full overflow-hidden rounded-[14px] border border-[#35473C] bg-[#212E26]"
                  >
                    <img
                      src={selectedTicket.photoDataUrl}
                      alt={`Sighting photo of ${selectedTicket.speciesName}`}
                      className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2 right-2 rounded-full border border-[#35473C] bg-[#18221C]/90 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-[#DCE4DC]">
                      Click to expand
                    </span>
                  </button>
                )}

                {/* Reporter Notes & Conditions */}
                <div className="space-y-3 rounded-[16px] border border-[#35473C] bg-[#212E26] p-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedTicket.conditions || []).map((cond) => (
                      <span
                        key={cond}
                        className="rounded-full border border-[#35473C] bg-[#18221C] px-2.5 py-0.5 text-[11px] font-medium text-[#DCE4DC]"
                      >
                        {cond}
                      </span>
                    ))}
                  </div>

                  {selectedTicket.note ? (
                    <p className="text-xs leading-relaxed text-[#DCE4DC]">
                      &ldquo;{selectedTicket.note}&rdquo;
                    </p>
                  ) : (
                    <p className="text-xs italic text-[#93A398]">
                      No additional reporter note provided.
                    </p>
                  )}

                  <div className="space-y-1 border-t border-[#35473C]/80 pt-2.5 text-[11px] text-[#93A398]">
                    <div className="flex items-center gap-1.5 text-[#DCE4DC]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9BC4A9]" />
                      <strong className="font-medium">{selectedTicket.locality}</strong>
                    </div>
                    <div className="font-mono text-[10px]">
                      {Number(selectedTicket.lat).toFixed(5)},{' '}
                      {Number(selectedTicket.lng).toFixed(5)}
                    </div>
                    <div className="flex items-center gap-1 font-mono text-[10px]">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatTimestamp(selectedTicket.createdAt)} ·{' '}
                        {formatRelativeTime(selectedTicket.createdAt, nowMs)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Team & Reporter Contact */}
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                    Reporter Contact • {selectedTicket.recommendedOrg}
                  </div>
                  {(selectedTicket.reporterName || selectedTicket.reporterPhone) && (
                    <div className="rounded-[12px] border border-[#35473C] bg-[#212E26] px-3 py-2 text-xs text-[#DCE4DC]">
                      <span className="font-medium">
                        {selectedTicket.reporterName || 'Citizen Reporter'}
                      </span>
                      {selectedTicket.reporterPhone && (
                        <span className="ml-2 font-mono text-[11px] text-[#93A398]">
                          {selectedTicket.reporterPhone}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={buildPhoneHref(selectedTicket.reporterPhone || selectedTicket.contactPhone)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#638D72] px-4 py-2 text-xs font-medium text-[#111A14] transition-colors hover:bg-[#4E725B]"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>Call</span>
                    </a>
                    <a
                      href={buildWhatsAppHref(selectedTicket, selectedTicket.urgency)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#638D72]/50 bg-[#212E26] px-4 py-2 text-xs font-medium text-[#9BC4A9] transition-colors hover:bg-[#2A3B31]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Status Action Bar */}
              <div className="border-t border-[#35473C] bg-[#212E26] px-4 py-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                    Update Status
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.08em] ${
                      STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.Open
                    }`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(selectedTicket.id, 'Accepted')}
                    className={`rounded-full border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      selectedTicket.status === 'Accepted'
                        ? 'border-[#C2975B] bg-p2 text-[#111A14]'
                        : 'border-[#35473C] bg-[#18221C] text-[#DCE4DC] hover:border-[#C2975B] hover:text-[#E0BA83]'
                    }`}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(selectedTicket.id, 'En Route')}
                    className={`inline-flex items-center justify-center gap-1 rounded-full border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      selectedTicket.status === 'En Route'
                        ? 'border-[#638D72] bg-[#638D72] text-[#111A14]'
                        : 'border-[#35473C] bg-[#18221C] text-[#DCE4DC] hover:border-[#638D72] hover:text-[#9BC4A9]'
                    }`}
                  >
                    <Navigation className="h-3 w-3" />
                    <span>En Route</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(selectedTicket.id, 'Resolved')}
                    className={`inline-flex items-center justify-center gap-1 rounded-full border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      selectedTicket.status === 'Resolved'
                        ? 'border-[#638D72] bg-p3 text-[#111A14]'
                        : 'border-[#35473C] bg-[#18221C] text-[#DCE4DC] hover:border-[#638D72] hover:text-[#9BC4A9]'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Resolved</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Scrollable Queue List of Compact Case Tiles */
            <div className="flex h-full flex-col overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#35473C] bg-[#212E26] px-4 py-2.5">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[#93A398]">
                  Priority Queue
                </span>
                <span className="font-mono text-[10px] text-[#93A398]">
                  {filteredTickets.length} cases
                </span>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                {filteredTickets.length === 0 ? (
                  <div className="rounded-[16px] border border-[#35473C] bg-[#212E26] px-4 py-10 text-center">
                    <p className="font-serif text-lg text-[#DCE4DC]">No cases here</p>
                    <p className="mt-1 text-xs text-[#93A398]">
                      Switch filter pills in the top bar.
                    </p>
                  </div>
                ) : (
                  filteredTickets.map((ticket, index) => {
                    const tier = ticket.urgency.tier;
                    return (
                      <button
                        key={ticket.id}
                        type="button"
                        onClick={() => setSelectedId(ticket.id)}
                        className={`flex w-full items-center gap-3 rounded-[18px] border border-[#35473C] bg-[#212E26] p-3.5 text-left transition-colors ${
                          TIER_HOVER_BORDER[tier] || TIER_HOVER_BORDER.P3
                        } hover:bg-[#27372D]`}
                      >
                        {/* Left Section (20%): Category Icon Badge */}
                        <div className="flex w-[20%] shrink-0 items-center justify-center">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#35473C] bg-[#18221C]">
                            <CategoryIcon category={ticket.category} />
                          </div>
                        </div>

                        {/* Right Section (80%): Details + Urgency Ring */}
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            {ticket.photoDataUrl && (
                              <img
                                src={ticket.photoDataUrl}
                                alt=""
                                className="h-10 w-10 shrink-0 rounded-lg border border-[#35473C] object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] font-medium text-[#93A398]">
                                  #{index + 1}
                                </span>
                                <span
                                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium uppercase leading-none tracking-[0.06em] ${
                                    STATUS_BADGE[ticket.status] || STATUS_BADGE.Open
                                  }`}
                                >
                                  {ticket.status}
                                </span>
                              </div>

                              <h3 className="mt-1 truncate font-serif text-[16px] font-semibold leading-snug text-[#DCE4DC]">
                                {ticket.speciesName}
                              </h3>

                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#93A398]">
                                <MapPin className="h-3 w-3 shrink-0 text-[#DCE4DC]" />
                                <span className="truncate">{ticket.locality}</span>
                                <span className="text-borderline">•</span>
                                <span className="shrink-0 font-mono text-[10px]">
                                  {formatRelativeTime(ticket.createdAt, nowMs)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <UrgencyRing
                            score={ticket.urgency.urgencyScore}
                            tier={tier}
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Click-to-expand Photo Lightbox */}
      {expandedPhoto && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#DCE4DC]/75 p-4 backdrop-blur-[2px]"
          onClick={() => setExpandedPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Expanded sighting photo"
        >
          <img
            src={expandedPhoto}
            alt="Expanded wildlife sighting"
            className="max-h-[88vh] max-w-[92vw] rounded-[16px] border border-[#35473C] bg-[#18221C] object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
