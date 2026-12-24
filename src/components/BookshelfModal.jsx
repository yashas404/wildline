import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bird,
  CheckSquare,
  PawPrint,
  PhoneCall,
  Search,
  Square,
  X,
} from 'lucide-react';
import PriorityStamp from './PriorityStamp.jsx';
import { buildPhoneHref } from '../utils/urgency.js';

const BOOKS = [
  {
    id: 'Birds',
    title: 'Birds',
    subtitle: 'Avian Field Volume',
    count: 323,
    coverSrc: '/book-birds.png',
    bgClass: 'bg-[#4D635B]',
    spineClass: 'bg-[#3C4E48]',
    frameClass: 'bg-[#4D635B] border-[#3C4E48]',
    accentClass: 'border-[#D9CFC0]/45',
    textClass: 'text-[#F3F0E8]',
  },
  {
    id: 'Snakes',
    title: 'Snakes',
    subtitle: 'Reptile Field Volume',
    count: 35,
    coverSrc: '/book-snakes.png',
    bgClass: 'bg-[#8B5A4C]',
    spineClass: 'bg-[#70463A]',
    frameClass: 'bg-[#8B5A4C] border-[#70463A]',
    accentClass: 'border-[#EBD9C8]/45',
    textClass: 'text-[#F7EFE6]',
  },
  {
    id: 'Mammals',
    title: 'Mammals',
    subtitle: 'Mammal Field Volume',
    count: 24,
    coverSrc: '/book-mammals.png',
    bgClass: 'bg-[#384D38]',
    spineClass: 'bg-[#2A3B2A]',
    frameClass: 'bg-[#384D38] border-[#2A3B2A]',
    accentClass: 'border-[#DDD2B8]/45',
    textClass: 'text-[#F3F0E6]',
  },
];

// Explicit aliases for sticker filenames that differ slightly from CSV ids
const STICKER_ALIASES = {
  'gray-slender-loris': ['slender-loris', 'gray-slender-loris'],
  'indian-palm-squirrel': ['palm-squirrel', 'squirrel', 'indian-palm-squirrel'],
  'indian-crested-porcupine': ['crested-porcupine', 'indian-crested-porcupine'],
  'indian-grey-mongoose': ['grey-mongoose', 'gray-mongoose', 'indian-grey-mongoose'],
  'honey-badger-ratel': ['honey-badger', 'honey-badger-ratel'],
  'spotted-deer-chital': ['spotted-deer', 'chital', 'spotted-deer-chital'],
  'tufted-gray-langur': ['tufted-grey-langur', 'tufted-gray-langur'],
  'russell-s-viper': ['russells-viper', 'russell-s-viper'],
  'black-bellied-tern': ['black-bellied-tern', 'blck-bellied-tern'],
};

function slugifyName(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getStickerCandidates(species) {
  if (!species) return [];
  const idSlug = species.id || slugifyName(species.common_name);
  const nameSlug = slugifyName(species.common_name);
  const set = new Set();

  if (STICKER_ALIASES[idSlug]) {
    STICKER_ALIASES[idSlug].forEach((s) => set.add(`/stickers/${s}.png`));
  }
  if (idSlug) {
    set.add(`/stickers/${idSlug}.png`);
    if (idSlug.includes('gray')) set.add(`/stickers/${idSlug.replace(/gray/g, 'grey')}.png`);
    if (idSlug.includes('grey')) set.add(`/stickers/${idSlug.replace(/grey/g, 'gray')}.png`);
  }
  if (nameSlug) set.add(`/stickers/${nameSlug}.png`);
  if (nameSlug.includes('slender-loris')) set.add('/stickers/slender-loris.png');
  if (nameSlug.includes('palm-squirrel') || nameSlug.includes('squirrel')) {
    set.add('/stickers/palm-squirrel.png');
    set.add('/stickers/squirrel.png');
  }

  return Array.from(set);
}

function CategoryGlyph({ id, className = 'h-9 w-9 opacity-90' }) {
  if (id === 'Birds') {
    return <Bird className={className} strokeWidth={1.35} />;
  }
  if (id === 'Mammals') {
    return <PawPrint className={className} strokeWidth={1.35} />;
  }
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 8.5a2.4 2.4 0 0 0-2.4-2.4h-2.2c-2.2 0-3.6 1.4-3.6 3.3s1.4 3.2 3.6 3.2h.6c2.2 0 3.7 1.4 3.7 3.4s-1.5 3.6-3.7 3.6H8.5a2.4 2.4 0 0 0-2.4 2.4" />
      <circle cx="18.8" cy="6.4" r="0.7" fill="currentColor" stroke="none" />
      <path d="M21.6 7l2-0.8" />
    </svg>
  );
}

function SpeciesSticker({ species }) {
  const candidates = useMemo(() => getStickerCandidates(species), [species]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [species?.id]);

  if (!species || idx >= candidates.length) {
    return (
      <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-dashed border-[#CBBBA0] bg-[#E5D8C0] text-[#5B4D3C]/75">
        <CategoryGlyph id={species?.category} className="h-12 w-12" />
      </div>
    );
  }

  return (
    <img
      src={candidates[idx]}
      alt={species.common_name}
      onError={() => setIdx((prev) => prev + 1)}
      className="mx-auto max-h-32 select-none object-contain drop-shadow-sm brightness-[0.96] contrast-[0.96] sm:max-h-36"
    />
  );
}

function HardcoverBook({
  book,
  index,
  liveCount,
  selectedVolume,
  isTransitioning,
  prefersReducedMotion,
  onSelect,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const isAnySelected = selectedVolume !== null;
  const isThisSelected = selectedVolume === book.id;
  const isDismissed = isAnySelected && !isThisSelected;

  const selectedIdx = BOOKS.findIndex((b) => b.id === selectedVolume);
  const tiltDir = index < selectedIdx ? -18 : 18;

  const animateState = prefersReducedMotion
    ? { opacity: isDismissed ? 0 : 1, y: 0, rotate: 0, scale: 1 }
    : isDismissed
    ? {
        opacity: 0,
        y: 260,
        rotate: tiltDir,
        scale: 0.96,
        transition: { duration: 0.35, ease: [0.32, 0.72, 0, 1] },
      }
    : isThisSelected
    ? {
        opacity: 1,
        y: -16,
        rotate: 0,
        scale: 1.04,
        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
      }
    : {
        opacity: 1,
        y: 0,
        rotate: 0,
        scale: 1,
        transition: {
          duration: 0.42,
          delay: index * 0.06,
          ease: [0.22, 1, 0.36, 1],
        },
      };

  return (
    <motion.button
      type="button"
      disabled={isTransitioning || isDismissed}
      onClick={() => onSelect(book.id)}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: 40, rotate: index === 0 ? -6 : index === 2 ? 6 : 0 }
      }
      animate={animateState}
      whileHover={
        !isAnySelected && !prefersReducedMotion ? { y: -10, rotate: -0.6 } : undefined
      }
      whileTap={!isAnySelected && !prefersReducedMotion ? { y: -4, scale: 0.99 } : undefined}
      style={{
        pointerEvents: isDismissed ? 'none' : 'auto',
        zIndex: isThisSelected ? 20 : 10,
      }}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      <div
        className={`relative flex h-64 w-44 overflow-hidden rounded-l-[4px] rounded-r-[12px] border border-ink/15 shadow-[0_12px_24px_rgba(30,42,34,0.18)] brightness-[0.96] contrast-[0.96] sm:h-72 sm:w-48 ${book.bgClass}`}
      >
        <div className={`h-full w-3.5 shrink-0 border-r border-black/15 ${book.spineClass}`} />

        {!imgFailed ? (
          <img
            src={book.coverSrc}
            alt={`${book.title} field guide cover`}
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className={`relative flex flex-1 flex-col justify-between p-4 text-left ${book.textClass}`}>
            <div
              className={`pointer-events-none absolute inset-2.5 rounded-[7px] border border-dashed ${book.accentClass}`}
            />

            <div className="relative z-10 flex items-center justify-between pt-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] opacity-75">
                Vol. {book.id === 'Birds' ? 'I' : book.id === 'Snakes' ? 'II' : 'III'}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] opacity-75">
                {liveCount} spp.
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center py-2 text-center">
              <CategoryGlyph id={book.id} className="h-9 w-9 opacity-90" />
              <h3 className="mt-4 font-serif text-3xl font-medium leading-none tracking-tight">
                {book.title}
              </h3>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] opacity-75">
                {book.subtitle}
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-center pb-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] opacity-75 transition-opacity group-hover:opacity-100">
                Open Volume →
              </span>
            </div>
          </div>
        )}

        <span
          className="absolute bottom-0 right-5 h-5 w-2 bg-[#D9C7A3]/85 shadow-sm transition-transform group-hover:translate-y-0.5"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
          aria-hidden="true"
        />
      </div>
    </motion.button>
  );
}

function JournalPage({
  species,
  pageNumber,
  isChecked,
  onToggleChecked,
  side,
  onFlip,
  canFlip,
}) {
  const handlePageClick = (e) => {
    if (!canFlip || !onFlip) return;
    if (e.target.closest('button, a')) return;
    onFlip();
  };

  if (!species) {
    return (
      <div
        onClick={handlePageClick}
        className={`flex min-h-0 flex-1 flex-col items-center justify-center bg-[#EFE5D1] p-4 text-center ${
          canFlip ? 'cursor-pointer hover:bg-[#EAE0CA]' : ''
        } ${side === 'left' ? 'rounded-l-[6px]' : 'rounded-r-[6px]'}`}
      >
        <p className="font-serif text-lg italic text-[#6D5E4C]">End of Volume</p>
        <span className="mt-2 font-mono text-[10px] tracking-[0.14em] text-[#7B6B57]">
          {String(pageNumber).padStart(2, '0')}
        </span>
      </div>
    );
  }

  return (
    <article
      onClick={handlePageClick}
      title={canFlip ? (side === 'left' ? 'Click page for previous spread' : 'Click page for next spread') : undefined}
      className={`flex min-h-0 flex-1 flex-col justify-between bg-[#EFE5D1] p-4 transition-colors sm:p-5 ${
        canFlip ? 'cursor-pointer hover:bg-[#EAE0CA]' : ''
      } ${side === 'left' ? 'rounded-l-[6px]' : 'rounded-r-[6px]'}`}
    >
      <div>
        {/* Page top header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#D2C3A8] pb-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <PriorityStamp priority={species.priority} />
            <span className="rounded-full border border-[#CBBBA0] bg-[#E5D8C0] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[#5B4C3C]">
              IUCN {species.iucn_status || 'LC'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleChecked(species.id)}
            aria-label={`Mark ${species.common_name} as spotted`}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors ${
              isChecked
                ? 'border-[#3E6248]/55 bg-[#D5E1D4] text-[#26422E]'
                : 'border-[#CBBBA0] bg-[#E5D8C0] text-[#5B4C3C] hover:border-[#3E6248]'
            }`}
          >
            {isChecked ? <CheckSquare className="h-3 w-3" /> : <Square className="h-3 w-3" />}
            <span>{isChecked ? 'Logged' : 'Log'}</span>
          </button>
        </div>

        {/* Sticker / Category Specimen Plate */}
        <div className="my-2.5 flex h-[136px] items-center justify-center sm:h-[148px]">
          <SpeciesSticker species={species} />
        </div>

        {/* Species Titles */}
        <div className="text-center">
          <h3 className="font-serif text-xl font-medium leading-tight text-[#2B231B] sm:text-2xl">
            {species.common_name}
          </h3>
          {(species.kannada_name || species.scientific_name) && (
            <p className="mt-0.5 truncate text-xs text-[#645544]">
              {species.kannada_name && (
                <span className="font-medium text-[#3F3428]">{species.kannada_name}</span>
              )}
              {species.kannada_name && species.scientific_name && ' · '}
              {species.scientific_name && (
                <span className="italic">{species.scientific_name}</span>
              )}
            </p>
          )}
        </div>

        {/* Tags Strip */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[#5B4C3C]">
          <span className="rounded-full border border-[#CBBBA0] bg-[#E5D8C0] px-2 py-0.5">
            {species.wpa_schedule_2022 || 'Not Listed'}
          </span>
          <span className="rounded-full border border-[#CBBBA0] bg-[#E5D8C0] px-2 py-0.5 font-medium text-[#2B231B]">
            SCORE {species.priority_score}
          </span>
        </div>

        {/* Field Safety Note */}
        <p className="mt-2.5 line-clamp-2 rounded-[10px] border border-[#D2C3A8] bg-[#E6DAC3]/85 px-3 py-2 text-[11px] leading-snug text-[#3F3428]">
          {species.safety_note || species.venom_or_threat}
        </p>
      </div>

      {/* Page Footer: Call Rescuer + Page Number */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#D2C3A8] pt-2.5">
        <a
          href={buildPhoneHref(species.contact_phone)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2F4F3A] px-3.5 py-1.5 text-[11px] font-semibold text-[#F3EDE0] transition-colors hover:bg-[#243E2D]"
        >
          <PhoneCall className="h-3 w-3" />
          <span>Call Rescuer</span>
        </a>
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-[#6D5E4C]">
          {canFlip && (
            <span className="hidden text-[9px] uppercase opacity-75 sm:inline">
              {side === 'left' ? '← Click' : 'Click →'}
            </span>
          )}
          <span className="text-[11px] font-medium text-[#3B3025]">
            {String(pageNumber).padStart(2, '0')}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function BookshelfModal({
  isOpen,
  speciesList,
  checkedSpecies,
  onToggleChecked,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedVolume, setSelectedVolume] = useState(null);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState(1);
  const [turningLeaf, setTurningLeaf] = useState(null); // { id, dir }
  const timersRef = useRef([]);
  const touchStartRef = useRef(null);

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches?.[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Ignore vertical scrolls or tiny taps
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;

    if (dx < 0) {
      goToSpread(spreadIndex + 1, 1);
    } else {
      goToSpread(spreadIndex - 1, -1);
    }
  };

  const goToSpread = (nextIdx, dir) => {
    const clamped = Math.max(0, Math.min(totalSpreads - 1, nextIdx));
    if (clamped === spreadIndex) return;
    setFlipDirection(dir);
    setSpreadIndex(clamped);
    if (!prefersReducedMotion) {
      const leafId = Date.now();
      setTurningLeaf({ id: leafId, dir });
      const t = window.setTimeout(() => {
        setTurningLeaf((curr) => (curr?.id === leafId ? null : curr));
      }, 420);
      timersRef.current.push(t);
    }
  };

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const resetAndClose = () => {
    clearTimers();
    setSelectedVolume(null);
    setIsBookOpen(false);
    setIsTransitioning(false);
    setSearchQuery('');
    setSpreadIndex(0);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
      setSelectedVolume(null);
      setIsBookOpen(false);
      setIsTransitioning(false);
      return;
    }
    setSelectedVolume(null);
    setIsBookOpen(false);
    setIsTransitioning(false);
    setSearchQuery('');
    setSpreadIndex(0);
    const handleKey = (e) => {
      if (e.key === 'Escape') resetAndClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimers();
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  const handleSelectVolume = (bookId) => {
    if (isTransitioning || isBookOpen) return;
    setSearchQuery('');
    setSpreadIndex(0);

    if (prefersReducedMotion) {
      setSelectedVolume(bookId);
      setIsBookOpen(true);
      return;
    }

    setIsTransitioning(true);
    setSelectedVolume(bookId);

    const openTimer = window.setTimeout(() => {
      setIsBookOpen(true);
      const unlockTimer = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 260);
      timersRef.current.push(unlockTimer);
    }, 360);
    timersRef.current.push(openTimer);
  };

  const handleBackToShelf = () => {
    if (isTransitioning) return;

    if (prefersReducedMotion) {
      setIsBookOpen(false);
      setSelectedVolume(null);
      setSearchQuery('');
      setSpreadIndex(0);
      return;
    }

    setIsTransitioning(true);
    setIsBookOpen(false);
    setSearchQuery('');
    setSpreadIndex(0);

    const shelfTimer = window.setTimeout(() => {
      setSelectedVolume(null);
      const unlockTimer = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 360);
      timersRef.current.push(unlockTimer);
    }, 220);
    timersRef.current.push(shelfTimer);
  };

  const countsByCategory = useMemo(() => {
    return speciesList.reduce(
      (acc, sp) => {
        acc[sp.category] = (acc[sp.category] || 0) + 1;
        return acc;
      },
      { Birds: 0, Snakes: 0, Mammals: 0 }
    );
  }, [speciesList]);

  const filteredSpecies = useMemo(() => {
    if (!selectedVolume) return [];
    const q = searchQuery.trim().toLowerCase();
    return speciesList.filter((sp) => {
      if (sp.category !== selectedVolume) return false;
      if (!q) return true;
      return (
        sp.common_name.toLowerCase().includes(q) ||
        (sp.kannada_name && sp.kannada_name.toLowerCase().includes(q)) ||
        (sp.scientific_name && sp.scientific_name.toLowerCase().includes(q))
      );
    });
  }, [speciesList, selectedVolume, searchQuery]);

  const totalSpreads = Math.max(1, Math.ceil(filteredSpecies.length / 2));

  useEffect(() => {
    setSpreadIndex(0);
  }, [selectedVolume, searchQuery]);

  // Left / Right keyboard navigation inside the open book
  useEffect(() => {
    if (!isOpen || !isBookOpen) return;
    const handleNav = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') {
        goToSpread(spreadIndex + 1, 1);
      } else if (e.key === 'ArrowLeft') {
        goToSpread(spreadIndex - 1, -1);
      }
    };
    window.addEventListener('keydown', handleNav);
    return () => window.removeEventListener('keydown', handleNav);
  }, [isOpen, isBookOpen, totalSpreads, spreadIndex]);

  const activeBook = BOOKS.find((b) => b.id === selectedVolume);
  const leftSpecies = filteredSpecies[spreadIndex * 2] || null;
  const rightSpecies = filteredSpecies[spreadIndex * 2 + 1] || null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#DCE4DC]/45 p-3 backdrop-blur-[3px] sm:p-4"
        >
          <div className="absolute inset-0" onClick={resetAndClose} aria-hidden="true" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Field Journal Bookshelf"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 flex max-h-[94vh] w-full flex-col overflow-hidden rounded-[24px] border border-[#35473C] bg-[#18221C] transition-[max-width] duration-300 ${
              isBookOpen ? 'max-w-5xl' : 'max-w-3xl'
            }`}
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#35473C] bg-[#212E26] px-5 py-2.5 sm:px-6">
              <div className="flex items-center gap-3">
                {isBookOpen && (
                  <button
                    type="button"
                    disabled={isTransitioning}
                    onClick={handleBackToShelf}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#18221C] px-3 py-1.5 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72] disabled:opacity-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Bookshelf</span>
                  </button>
                )}
                <div>
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#93A398]">
                    {isBookOpen
                      ? `Open Field Volume • ${filteredSpecies.length} Entries`
                      : 'Naturalist Archive'}
                  </p>
                  <h2 className="font-serif text-xl font-medium leading-tight text-[#DCE4DC] sm:text-2xl">
                    {isBookOpen ? `${selectedVolume} Field Journal` : 'Field Journal Bookshelf'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close bookshelf"
                className="rounded-full border border-[#35473C] bg-[#18221C] p-2 text-[#93A398] transition-colors hover:border-[#638D72] hover:text-[#DCE4DC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body: Animated Bookshelf <-> Open 2-Page Spread */}
            <AnimatePresence mode="wait">
              {!isBookOpen ? (
                <motion.div
                  key="bookshelf-stage"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.03, transition: { duration: 0.18 } }
                  }
                  className="flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-10 sm:py-12"
                >
                  <p className="mb-8 text-center text-sm text-[#93A398]">
                    Choose a field volume to browse documented species, safety notes, and rescue contacts.
                  </p>

                  <div className="relative flex flex-wrap items-end justify-center gap-6 px-4 pb-1 sm:gap-8">
                    {BOOKS.map((book, idx) => (
                      <HardcoverBook
                        key={book.id}
                        book={book}
                        index={idx}
                        liveCount={countsByCategory[book.id] || book.count}
                        selectedVolume={selectedVolume}
                        isTransitioning={isTransitioning}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelect={handleSelectVolume}
                      />
                    ))}
                  </div>

                  {/* Wooden/sage shelf ledge stays visible during the drop */}
                  <div className="relative z-10 w-full max-w-2xl">
                    <div className="h-3.5 rounded-full border border-[#A8967A]/60 bg-gradient-to-b from-[#C7B69A] to-[#A69274] shadow-[0_6px_14px_rgba(30,42,34,0.16)]" />
                    <div className="mx-auto h-2 w-[92%] rounded-b-md bg-[#DCE4DC]/10" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="open-spread-stage"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, scale: 0.9, scaleX: 0.72 }
                  }
                  animate={{ opacity: 1, scale: 1, scaleX: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.9, scaleX: 0.72 }
                  }
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3 sm:px-5 sm:py-3.5 md:overflow-hidden"
                >
                  {/* Compact Search Bar Above the Open Book */}
                  <div className="mb-2.5 flex shrink-0 flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-[220px] max-w-md flex-1">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#93A398]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={`Jump to ${selectedVolume.toLowerCase()} (English, Kannada, scientific)…`}
                        className="w-full rounded-full border border-[#35473C] bg-[#212E26] py-1.5 pl-9 pr-4 text-xs text-[#DCE4DC] placeholder:text-[#93A398] outline-none transition-colors focus:border-[#638D72]"
                      />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#93A398]">
                      Spread {spreadIndex + 1} / {totalSpreads} · Use ← / → keys
                    </span>
                  </div>

                  {filteredSpecies.length === 0 ? (
                    <div className="rounded-[18px] border border-[#35473C] bg-[#212E26] px-6 py-16 text-center">
                      <p className="font-serif text-xl text-[#DCE4DC]">No matching entries</p>
                      <p className="mt-1 text-xs text-[#93A398]">
                        Try a different name or clear the search box.
                      </p>
                    </div>
                  ) : (
                    /* Hardcover-Framed Open 2-Page Spread */
                    <div
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      className={`touch-pan-y rounded-[16px] border p-2.5 shadow-[0_14px_30px_rgba(30,42,34,0.16)] sm:p-3 ${
                        activeBook?.frameClass || 'bg-[#DCE4DC] border-[#27372D]'
                      }`}
                      style={{ perspective: '1600px' }}
                    >
                      <div className="relative overflow-hidden rounded-[8px] border border-[#CBBBA0] bg-[#EFE5D1]">
                        {/* Subtle center spine crease shadow */}
                        <div
                          className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#BFA988]/55 to-transparent md:block"
                          aria-hidden="true"
                        />

                        {/* Animated Turning Paper Leaf Overlay */}
                        {turningLeaf && !prefersReducedMotion && (
                          <motion.div
                            key={turningLeaf.id}
                            aria-hidden="true"
                            initial={{ rotateY: 0, opacity: 0.92 }}
                            animate={{
                              rotateY: turningLeaf.dir > 0 ? -168 : 168,
                              opacity: [0.92, 0.96, 0],
                            }}
                            transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
                            style={{
                              transformOrigin:
                                turningLeaf.dir > 0 ? 'left center' : 'right center',
                              transformStyle: 'preserve-3d',
                            }}
                            className={`pointer-events-none absolute inset-y-0 z-20 hidden w-1/2 border-[#D2C3A8] bg-gradient-to-r from-[#E6DAC2] via-[#F2E9D7] to-[#E2D4BA] shadow-[0_12px_28px_rgba(43,35,27,0.22)] md:block ${
                              turningLeaf.dir > 0
                                ? 'left-1/2 border-l'
                                : 'right-1/2 border-r'
                            }`}
                          />
                        )}

                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={`${selectedVolume}-${spreadIndex}`}
                            initial={
                              prefersReducedMotion
                                ? { opacity: 1 }
                                : {
                                    opacity: 0.35,
                                    rotateY: flipDirection > 0 ? 12 : -12,
                                    scale: 0.985,
                                  }
                            }
                            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : {
                                    opacity: 0.25,
                                    rotateY: flipDirection > 0 ? -12 : 12,
                                    scale: 0.985,
                                  }
                            }
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            style={{ transformStyle: 'preserve-3d' }}
                            className="grid grid-cols-1 divide-y divide-[#D2C3A8] bg-[#EFE5D1] md:grid-cols-2 md:divide-x md:divide-y-0"
                          >
                            <JournalPage
                              species={leftSpecies}
                              pageNumber={spreadIndex * 2 + 1}
                              isChecked={leftSpecies ? Boolean(checkedSpecies[leftSpecies.id]) : false}
                              onToggleChecked={onToggleChecked}
                              side="left"
                              canFlip={spreadIndex > 0}
                              onFlip={() => goToSpread(spreadIndex - 1, -1)}
                            />

                            <JournalPage
                              species={rightSpecies}
                              pageNumber={spreadIndex * 2 + 2}
                              isChecked={rightSpecies ? Boolean(checkedSpecies[rightSpecies.id]) : false}
                              onToggleChecked={onToggleChecked}
                              side="right"
                              canFlip={spreadIndex < totalSpreads - 1}
                              onFlip={() => goToSpread(spreadIndex + 1, 1)}
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>
                  )}

                  {/* Spread Pagination Controls (Accessible Mobile + Desktop) */}
                  <nav
                    aria-label="Field journal page navigation"
                    className="mt-3 flex shrink-0 items-center justify-between gap-2 pb-1 sm:mt-2.5"
                  >
                    <button
                      type="button"
                      disabled={spreadIndex === 0}
                      aria-label="Previous page"
                      onClick={() => goToSpread(spreadIndex - 1, -1)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#212E26] px-3.5 py-2 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:py-1.5"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                      <span>Previous Page</span>
                    </button>

                    <span
                      aria-live="polite"
                      className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.1em] text-[#93A398] tabular-nums"
                    >
                      Page {spreadIndex + 1} of {totalSpreads}
                    </span>

                    <button
                      type="button"
                      disabled={spreadIndex >= totalSpreads - 1}
                      aria-label="Next page"
                      onClick={() => goToSpread(spreadIndex + 1, 1)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#35473C] bg-[#212E26] px-3.5 py-2 text-xs font-medium text-[#DCE4DC] transition-colors hover:border-[#638D72] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:py-1.5"
                    >
                      <span>Next Page</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
