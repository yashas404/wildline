import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bird,
  Camera,
  Check,
  PawPrint,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import PriorityStamp from './PriorityStamp.jsx';
import TumakuruMap from './TumakuruMap.jsx';
import {
  CONDITIONS,
  LOCALITIES,
  RESCUE_ORGS,
  TUMAKURU_CENTER,
  UNIDENTIFIED_BASE_SCORES,
  VISUAL_CLUES,
} from '../utils/constants.js';
import { computeUrgency } from '../utils/urgency.js';

function getConfidenceBand(value) {
  if (value <= 33) {
    return {
      key: 'low',
      label: 'Unsure',
      shortLabel: 'Unsure / Unidentified',
      hint: 'Pick a broad category and optional clues for safe precautionary triage.',
    };
  }
  if (value <= 66) {
    return {
      key: 'mid',
      label: 'Fairly Sure',
      shortLabel: 'Fairly Sure',
      hint: 'Search for your closest match and check lookalike if unsure (+8 safety buffer).',
    };
  }
  return {
    key: 'high',
    label: 'Certain',
    shortLabel: 'Certain ID',
    hint: 'Pick the exact species from the regional index.',
  };
}

function generateTicketId() {
  return `WL-${Math.floor(2500 + Math.random() * 7400)}`;
}

const CONFIDENCE_TICKS = [
  { key: 'low', label: 'Unsure', value: 20, align: 'text-left' },
  { key: 'mid', label: 'Fairly Sure', value: 52, align: 'text-center' },
  { key: 'high', label: 'Certain', value: 88, align: 'text-right' },
];

const UNID_CATEGORIES = [
  { id: 'Snakes', title: 'Unidentified Snake', base: UNIDENTIFIED_BASE_SCORES.Snakes },
  { id: 'Birds', title: 'Unidentified Bird', base: UNIDENTIFIED_BASE_SCORES.Birds },
  { id: 'Mammals', title: 'Unidentified Mammal', base: UNIDENTIFIED_BASE_SCORES.Mammals },
];

function CategoryGlyph({ id, active }) {
  const colorClass = active ? 'text-[#18221C]' : 'text-[#DCE4DC]';
  if (id === 'Birds') {
    return <Bird className={`h-4 w-4 shrink-0 ${colorClass}`} strokeWidth={1.65} />;
  }
  if (id === 'Mammals') {
    return <PawPrint className={`h-4 w-4 shrink-0 ${colorClass}`} strokeWidth={1.65} />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 shrink-0 ${colorClass}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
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

/**
 * Compress an uploaded image using an offscreen canvas:
 * max longest edge 800px, image/jpeg at 0.72 quality.
 */
function compressImageToDataUrl(file, maxEdge = 800, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image.'));
      img.onload = () => {
        const { naturalWidth: w, naturalHeight: h } = img;
        const scale = Math.min(1, maxEdge / Math.max(w, h));
        const targetW = Math.max(1, Math.round(w * scale));
        const targetH = Math.max(1, Math.round(h * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ReportModal({
  isOpen,
  speciesList,
  initialSpecies = null,
  onClose,
  onSubmitTicket,
}) {
  const [step, setStep] = useState(1); // 1, 2, 3
  const [confidence, setConfidence] = useState(20);
  const [unidCategory, setUnidCategory] = useState('Snakes');
  const [visualClues, setVisualClues] = useState([]);
  const [selectedSpecies, setSelectedSpecies] = useState(null);
  const [isLookalike, setIsLookalike] = useState(false);
  const [speciesSearch, setSpeciesSearch] = useState('');
  const [conditions, setConditions] = useState(['Injured']);
  const [note, setNote] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [lat, setLat] = useState(TUMAKURU_CENTER[0]);
  const [lng, setLng] = useState(TUMAKURU_CENTER[1]);
  const [locality, setLocality] = useState(LOCALITIES[0].name);
  const [confirmedTicket, setConfirmedTicket] = useState(null);
  const fileInputRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setConfirmedTicket(null);
    setVisualClues([]);
    setNote('');
    setReporterName('');
    setReporterPhone('');
    setPhotoDataUrl(null);
    setPhotoError('');
    setCompressing(false);
    setConditions(['Injured']);
    setLat(TUMAKURU_CENTER[0]);
    setLng(TUMAKURU_CENTER[1]);
    setLocality(LOCALITIES[0].name);
    setSpeciesSearch('');

    if (initialSpecies) {
      setConfidence(88);
      setSelectedSpecies(initialSpecies);
      setIsLookalike(false);
    } else {
      setConfidence(20);
      setSelectedSpecies(null);
      setIsLookalike(false);
      setUnidCategory('Snakes');
    }
  }, [isOpen, initialSpecies]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!confirmedTicket) return;
    const timer = window.setTimeout(() => {
      onClose();
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [confirmedTicket, onClose]);

  const band = getConfidenceBand(confidence);

  const filteredSpecies = useMemo(() => {
    const q = speciesSearch.trim().toLowerCase();
    const list = q
      ? speciesList.filter(
          (s) =>
            s.common_name.toLowerCase().includes(q) ||
            (s.kannada_name && s.kannada_name.toLowerCase().includes(q)) ||
            (s.scientific_name && s.scientific_name.toLowerCase().includes(q)) ||
            s.category.toLowerCase().includes(q)
        )
      : speciesList;
    return list.slice(0, 36);
  }, [speciesList, speciesSearch]);

  if (!isOpen) return null;

  const toggleClue = (clue) => {
    setVisualClues((prev) =>
      prev.includes(clue) ? prev.filter((c) => c !== clue) : [...prev, clue]
    );
  };

  const toggleCondition = (condId) => {
    setConditions((prev) =>
      prev.includes(condId) ? prev.filter((c) => c !== condId) : [...prev, condId]
    );
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    setCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 800, 0.72);
      setPhotoDataUrl(dataUrl);
    } catch (err) {
      setPhotoError(err?.message || 'Could not process that image.');
    } finally {
      setCompressing(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoDataUrl(null);
    setPhotoError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleMapChange = (next) => {
    setLat(next.lat);
    setLng(next.lng);
    if (next.locality) {
      setLocality(next.locality);
    }
  };

  const canProceedStep1 =
    band.key === 'low' ? Boolean(unidCategory) : Boolean(selectedSpecies);

  const canProceedStep2 = conditions.length > 0;

  const buildTicket = () => {
    const isLow = band.key === 'low';
    const isPrecautionaryP1 = isLow && unidCategory === 'Snakes';
    const category =
      isLow || !selectedSpecies ? unidCategory : selectedSpecies.category || 'Snakes';
    const orgInfo = RESCUE_ORGS[category] || RESCUE_ORGS.Snakes;

    const cluePrefix = visualClues.length > 0 ? `${visualClues[0]} ` : '';
    const singularCat =
      category === 'Snakes' ? 'Snake' : category === 'Birds' ? 'Bird' : 'Mammal';
    const speciesName =
      isLow || !selectedSpecies
        ? `Unidentified ${cluePrefix}${singularCat}`.trim()
        : selectedSpecies.common_name;

    const baseScore =
      isLow || !selectedSpecies
        ? UNIDENTIFIED_BASE_SCORES[category] ?? 72
        : selectedSpecies.priority_score;

    const applyLookalike = band.key === 'mid' ? isLookalike : isLow ? true : false;

    const draft = {
      id: generateTicketId(),
      speciesId: isLow || !selectedSpecies ? null : selectedSpecies.id,
      speciesName,
      scientificName:
        isLow || !selectedSpecies
          ? 'Unverified ID — confirm on arrival'
          : applyLookalike
          ? `${selectedSpecies.scientific_name || selectedSpecies.category} • Unverified ID`
          : selectedSpecies.scientific_name || '',
      category,
      baseScore,
      confidence,
      confidenceLabel: band.shortLabel,
      isLookalike: applyLookalike,
      isPrecautionaryP1,
      visualClues: isLow ? visualClues : [],
      conditions,
      note: note.trim(),
      reporterName: reporterName.trim() || 'Citizen Reporter',
      reporterPhone: reporterPhone.trim() || '9845000123',
      photoDataUrl: photoDataUrl || null,
      lat,
      lng,
      locality: locality.trim() || 'Pinned Location',
      recommendedOrg:
        isLow || !selectedSpecies
          ? orgInfo.name
          : selectedSpecies.recommended_org || orgInfo.name,
      contactPhone:
        isLow || !selectedSpecies
          ? orgInfo.phone
          : selectedSpecies.contact_phone || orgInfo.phone,
      safetyNote:
        isLow || !selectedSpecies
          ? isPrecautionaryP1
            ? 'Unidentified snake — treat as venomous until confirmed by a trained rescuer.'
            : 'Keep distance, reduce noise/crowd, and wait for the local rescue team.'
          : selectedSpecies.safety_note,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };

    const urgency = computeUrgency(draft);
    return {
      ...draft,
      urgencyScore: urgency.urgencyScore,
      priority: urgency.tier,
    };
  };

  const handleSubmit = () => {
    const ticket = buildTicket();
    onSubmitTicket(ticket);
    setConfirmedTicket(ticket);
  };

  const previewUrgency = computeUrgency(buildTicket());

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#111A14]/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Report Wildlife Sighting"
        className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[20px] border border-[#35473C] bg-[#18221C] sm:rounded-[20px]"
      >
        {/* Confirmation Overlay State */}
        {confirmedTicket ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#DCE4DC] bg-[#2A3B31]/80"
            >
              <svg
                viewBox="0 0 36 36"
                className="h-10 w-10 text-[#DCE4DC]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <motion.path
                  d="M8 18.5 L15 25.5 L28 11.5"
                  initial={prefersReducedMotion ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: 'easeOut' }}
                />
              </svg>
            </motion.div>

            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.2 }}
              className="mt-5 font-serif text-3xl font-medium text-[#DCE4DC]"
            >
              Sighting Reported
            </motion.h2>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.3 }}
              className="mt-3 flex flex-wrap items-center justify-center gap-2"
            >
              <span className="rounded-full border border-[#35473C] bg-[#212E26] px-3 py-1 font-mono text-xs font-medium text-[#DCE4DC]">
                #{confirmedTicket.id}
              </span>
              <PriorityStamp
                priority={confirmedTicket.priority}
                precautionary={confirmedTicket.isPrecautionaryP1}
                size="md"
              />
            </motion.div>

            <p className="mt-3 text-xs text-[#93A398]">
              Logged to your reports and synced with the dispatch queue.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#DCE4DC] px-6 py-2.5 text-xs font-medium text-[#18221C] transition-colors hover:bg-[#27372D]"
            >
              <span>View in My Reports</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
        <>
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[#35473C] bg-[#212E26] px-5 py-3.5 sm:px-6">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#93A398]">
              Report Sighting • Step {step} of 3
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-medium text-[#DCE4DC] sm:text-2xl">
              {step === 1 && 'Species & ID Confidence'}
              {step === 2 && 'Condition, Notes & Photo'}
              {step === 3 && 'Pin the Sighting Location'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="rounded-full border border-[#35473C] bg-[#18221C] p-2 text-[#93A398] transition-colors hover:border-[#DCE4DC] hover:text-[#DCE4DC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step progress strip */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#35473C] bg-[#18221C] px-5 py-2 sm:px-6">
          {[
            { num: 1, label: 'Species & ID' },
            { num: 2, label: 'Condition' },
            { num: 3, label: 'Location Pin' },
          ].map((item) => (
            <div key={item.num} className="space-y-1">
              <div
                className={`h-1 rounded-full transition-colors ${
                  step >= item.num ? 'bg-[#DCE4DC]' : 'bg-[#35473C]'
                }`}
              />
              <div
                className={`font-mono text-[10px] uppercase tracking-[0.06em] ${
                  step === item.num ? 'font-semibold text-[#DCE4DC]' : 'text-[#93A398]'
                }`}
              >
                {item.num}. {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          {/* STEP 1 — Unified Confidence Control & Refined Category Cards */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Single clean Confidence Card */}
              <div className="rounded-[18px] border border-[#35473C] bg-[#212E26] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#93A398]">
                    ID Confidence
                  </span>
                  <span className="rounded-full border border-[#DCE4DC]/30 bg-[#18221C] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#DCE4DC]">
                    {confidence}%
                  </span>
                </div>

                <div className="mt-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={confidence}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setConfidence(val);
                      if (val > 66) setIsLookalike(false);
                    }}
                    className="confidence-slider"
                    style={{
                      background: `linear-gradient(to right, #638D72 0%, #638D72 ${confidence}%, #35473C ${confidence}%, #35473C 100%)`,
                    }}
                  />
                  {/* 3 Clickable Tick Labels */}
                  <div className="mt-2 grid grid-cols-3">
                    {CONFIDENCE_TICKS.map((tick) => {
                      const active = band.key === tick.key;
                      return (
                        <button
                          key={tick.key}
                          type="button"
                          onClick={() => {
                            setConfidence(tick.value);
                            if (tick.key === 'high') setIsLookalike(false);
                          }}
                          className={`font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${tick.align} ${
                            active
                              ? 'font-semibold text-[#DCE4DC]'
                              : 'text-[#93A398] hover:text-[#DCE4DC]'
                          }`}
                        >
                          {tick.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#93A398]">{band.hint}</p>
              </div>

              {/* Unidentified / Unsure */}
              {band.key === 'low' && (
                <div className="space-y-3.5">
                  {/* Compact Tactile Category Tiles */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {UNID_CATEGORIES.map((cat) => {
                      const active = unidCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setUnidCategory(cat.id)}
                          className={`flex items-center gap-3 rounded-[18px] border px-3.5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                            active
                              ? 'border-[#DCE4DC] bg-[#DCE4DC] text-[#18221C]'
                              : 'border-[#35473C] bg-[#212E26] text-[#DCE4DC] hover:border-[#DCE4DC]/55'
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#18221C]/25 bg-[#18221C]/10'
                                : 'border-[#35473C] bg-[#18221C]'
                            }`}
                          >
                            <CategoryGlyph id={cat.id} active={active} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-serif text-sm font-medium leading-tight">
                              {cat.title}
                            </div>
                            <span
                              className={`mt-1 inline-block font-mono text-[9px] uppercase tracking-[0.08em] ${
                                active ? 'text-[#18221C]/80' : 'text-[#93A398]'
                              }`}
                            >
                              BASE {cat.base}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Calm Editorial Precautionary Callout */}
                  {unidCategory === 'Snakes' && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#694441] border-l-[3px] border-l-[#B86B66] bg-[#2E2322]/80 px-4 py-3 text-xs text-[#DCE4DC]">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B66]" />
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B86B66]">
                          PRECAUTIONARY P1 • BASE 88
                        </span>
                        <p className="mt-0.5 leading-relaxed text-[#D4BBB8]">
                          Unidentified snakes are prioritized as P1 until a trained rescuer confirms species on arrival.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Compact Quick Visual Clues */}
                  <div>
                    <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#93A398]">
                      Quick Visual Clues (Optional)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {VISUAL_CLUES.map((clue) => {
                        const active = visualClues.includes(clue);
                        return (
                          <button
                            key={clue}
                            type="button"
                            onClick={() => toggleClue(clue)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#DCE4DC] bg-[#2A3B31] text-[#DCE4DC]'
                                : 'border-[#35473C] bg-[#212E26]/60 text-[#DCE4DC] hover:border-[#DCE4DC]/50'
                            }`}
                          >
                            {active ? '✓ ' : ''}
                            {clue}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Searchable Species Picker (Fairly Sure / Certain) */}
              {band.key !== 'low' && (
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A398]" />
                    <input
                      type="text"
                      value={speciesSearch}
                      onChange={(e) => setSpeciesSearch(e.target.value)}
                      placeholder="Search English, Kannada, or scientific name…"
                      className="w-full rounded-full border border-[#35473C] bg-[#212E26] py-2 pl-10 pr-4 text-sm text-[#DCE4DC] placeholder:text-[#93A398]/85 outline-none focus:border-[#DCE4DC]"
                    />
                  </div>

                  {band.key === 'mid' && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#C2975B]/35 bg-p2/[0.06] px-4 py-2.5 text-xs text-[#DCE4DC]">
                      <input
                        type="checkbox"
                        checked={isLookalike}
                        onChange={(e) => setIsLookalike(e.target.checked)}
                        className="h-4 w-4 accent-p2"
                      />
                      <span>
                        <strong className="font-medium">Could be a lookalike</strong>{' '}
                        <span className="text-[#93A398]">
                          (adds +8 buffer &amp; unverified ID tag)
                        </span>
                      </span>
                    </label>
                  )}

                  {selectedSpecies && (
                    <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#DCE4DC]/35 bg-[#2A3B31]/90 px-4 py-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <PriorityStamp priority={selectedSpecies.priority} />
                          <span className="truncate font-serif text-base font-medium text-[#DCE4DC]">
                            {selectedSpecies.common_name}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] text-[#93A398]">
                          Base {selectedSpecies.priority_score} • {selectedSpecies.recommended_org}
                        </p>
                      </div>
                      <Check className="h-4 w-4 shrink-0 text-[#DCE4DC]" />
                    </div>
                  )}

                  <div className="max-h-48 divide-y divide-[#35473C]/70 overflow-y-auto rounded-[16px] border border-[#35473C] bg-[#212E26]">
                    {filteredSpecies.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-[#93A398]">
                        No species matched &ldquo;{speciesSearch}&rdquo;. Slide down to Unsure to report quickly.
                      </div>
                    ) : (
                      filteredSpecies.map((sp) => {
                        const active = selectedSpecies?.id === sp.id;
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => setSelectedSpecies(sp)}
                            className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                              active ? 'bg-[#2A3B31]' : 'hover:bg-[#18221C]/70'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate font-serif text-sm font-medium text-[#DCE4DC]">
                                  {sp.common_name}
                                </span>
                                {sp.kannada_name && (
                                  <span className="hidden truncate text-xs text-[#93A398] sm:inline">
                                    {sp.kannada_name}
                                  </span>
                                )}
                              </div>
                              <div className="font-mono text-[10px] text-[#93A398]">
                                {sp.category}
                                {sp.scientific_name ? ` · ${sp.scientific_name}` : ''}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="font-mono text-[11px] font-medium text-[#DCE4DC]">
                                {sp.priority_score}
                              </span>
                              <PriorityStamp priority={sp.priority} />
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2 — Condition, Notes & Compressed Photo Attachment */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((cond) => {
                  const active = conditions.includes(cond.id);
                  return (
                    <button
                      key={cond.id}
                      type="button"
                      onClick={() => toggleCondition(cond.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#DCE4DC] bg-[#DCE4DC] text-[#18221C]'
                          : 'border-[#35473C] bg-[#212E26] text-[#DCE4DC] hover:border-[#DCE4DC]/60'
                      }`}
                    >
                      <span>{cond.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          active ? 'bg-[#18221C]/20 text-[#18221C]' : 'bg-[#18221C] text-[#93A398]'
                        }`}
                      >
                        +{cond.boost}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="report-note"
                  className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]"
                >
                  Reporter Notes (Optional)
                </label>
                <textarea
                  id="report-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Describe injury, exact hiding spot, landmark, or crowd situation…"
                  className="w-full rounded-[16px] border border-[#35473C] bg-[#212E26] px-4 py-2.5 text-sm text-[#DCE4DC] placeholder:text-[#93A398]/85 outline-none focus:border-[#DCE4DC]"
                />
              </div>

              {/* Optional Compressed Photo Upload */}
              <div className="rounded-[16px] border border-[#35473C] bg-[#212E26] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]">
                      Attach Photo (Optional)
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#93A398]">
                      Auto-compressed (max 800px JPEG) for fast local dispatch.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    id="report-photo-input"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  <label
                    htmlFor="report-photo-input"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DCE4DC]/40 bg-[#18221C] px-3.5 py-1.5 text-xs font-medium text-[#DCE4DC] transition-colors hover:bg-[#2A3B31]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{compressing ? 'Compressing…' : photoDataUrl ? 'Replace Photo' : 'Attach Photo'}</span>
                  </label>
                </div>

                {photoError && (
                  <p className="mt-2 font-mono text-[10px] text-[#B86B66]">{photoError}</p>
                )}

                {photoDataUrl && (
                  <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-[#35473C] bg-[#18221C] p-2">
                    <img
                      src={photoDataUrl}
                      alt="Attached wildlife sighting preview"
                      className="h-16 w-16 shrink-0 rounded-lg border border-[#35473C] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#DCE4DC]">
                        Photo Attached
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#93A398]">
                        Ready to share with the assigned rescue team.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      aria-label="Remove attached photo"
                      className="inline-flex items-center gap-1 rounded-full border border-[#694441] bg-[#2E2322] px-2.5 py-1 text-[11px] font-medium text-[#B86B66] hover:bg-[#F2E0DD]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reporter-name"
                    className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]"
                  >
                    Reporter Name (Optional)
                  </label>
                  <input
                    id="reporter-name"
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Citizen Reporter"
                    className="w-full rounded-full border border-[#35473C] bg-[#212E26] px-4 py-2 text-sm text-[#DCE4DC] placeholder:text-[#93A398]/85 outline-none focus:border-[#DCE4DC]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reporter-phone"
                    className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]"
                  >
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    id="reporter-phone"
                    type="tel"
                    value={reporterPhone}
                    onChange={(e) => setReporterPhone(e.target.value)}
                    placeholder="9845000123"
                    className="w-full rounded-full border border-[#35473C] bg-[#212E26] px-4 py-2 font-mono text-xs text-[#DCE4DC] placeholder:text-[#93A398]/85 outline-none focus:border-[#DCE4DC]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#35473C] bg-[#212E26] px-4 py-2 font-mono text-[11px] text-[#93A398]">
                <span>Live urgency: {previewUrgency.breakdown}</span>
                <span className="font-semibold text-[#DCE4DC]">
                  {previewUrgency.urgencyScore}/100 ({previewUrgency.tier})
                </span>
              </div>
            </div>
          )}

          {/* STEP 3 — Location Pin (Leaflet) */}
          {step === 3 && (
            <div className="space-y-4">
              <TumakuruMap
                lat={lat}
                lng={lng}
                locality={locality}
                onChange={handleMapChange}
                heightClass="h-64"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="locality-label"
                    className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]"
                  >
                    Area / Locality Label
                  </label>
                  <input
                    id="locality-label"
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g., Kyathasandra, Near Bus Stand"
                    className="w-full rounded-full border border-[#35473C] bg-[#212E26] px-4 py-2 text-sm text-[#DCE4DC] placeholder:text-[#93A398]/85 outline-none focus:border-[#DCE4DC]"
                  />
                </div>

                <div>
                  <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#93A398]">
                    Coordinates
                  </div>
                  <div className="flex h-[38px] items-center rounded-full border border-[#35473C] bg-[#212E26] px-4 font-mono text-xs text-[#DCE4DC]">
                    {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#35473C] bg-[#212E26] px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <PriorityStamp
                    priority={previewUrgency.tier}
                    precautionary={band.key === 'low' && unidCategory === 'Snakes'}
                  />
                  <span className="font-mono text-[11px] text-[#93A398]">
                    {previewUrgency.breakdown}
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#DCE4DC]">
                  {previewUrgency.urgencyScore}/100
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Framed Footer Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-[#35473C] bg-[#212E26] px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep(step - 1))}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#18221C] px-4 py-2 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#DCE4DC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{step === 1 ? 'Cancel' : 'Back'}</span>
          </button>

          {step < 3 ? (
            <button
              type="button"
              disabled={(step === 1 && !canProceedStep1) || (step === 2 && !canProceedStep2)}
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE4DC] px-5 py-2 text-xs font-medium text-[#18221C] transition-colors hover:bg-[#27372D] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span>Next Step</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE4DC] px-6 py-2 text-xs font-medium text-[#18221C] transition-colors hover:bg-[#27372D]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Submit Sighting</span>
            </button>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}
