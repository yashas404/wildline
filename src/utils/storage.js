const TICKETS_KEY = 'wildline_tickets_v1';
const CHECKED_SPECIES_KEY = 'wildline_checked_species_v1';
const SESSION_KEY = 'wildline_session_v1';
export const WILDLINE_SYNC_EVENT = 'wildline:tickets-updated';

export function buildSeedTickets() {
  const now = Date.now();
  return [
    {
      id: 'WL-2401',
      speciesId: 'spectacled-cobra',
      speciesName: 'Spectacled Cobra',
      scientificName: 'Naja naja',
      category: 'Snakes',
      baseScore: 100,
      confidence: 92,
      confidenceLabel: 'Certain ID',
      isLookalike: false,
      isPrecautionaryP1: false,
      visualClues: ['Hood'],
      conditions: ['Inside Home', 'Human Conflict'],
      note: 'Coiled behind gas cylinder in ground-floor utility room. Kids moved upstairs.',
      lat: 13.3204,
      lng: 77.1528,
      locality: 'Kyathasandra',
      recommendedOrg: 'Wildlife Awareness & Reptiles Conservation Org',
      contactPhone: '8217236108',
      safetyNote: 'Keep 10+ ft distance; clear pets/kids; watch from afar until rescuer arrives.',
      status: 'Open',
      createdAt: new Date(now - 24 * 60000).toISOString(),
    },
    {
      id: 'WL-2402',
      speciesId: 'black-kite',
      speciesName: 'Black Kite',
      scientificName: 'Milvus migrans',
      category: 'Birds',
      baseScore: 72,
      confidence: 58,
      confidenceLabel: 'Somewhat Sure',
      isLookalike: true,
      isPrecautionaryP1: false,
      visualClues: ['Large Raptor', 'Injured'],
      conditions: ['Injured'],
      note: 'Manja kite-string tangled on right wing near park boundary; grounded under neem tree.',
      lat: 13.3324,
      lng: 77.1157,
      locality: 'SS Puram',
      recommendedOrg: 'Avishkar NGO',
      contactPhone: '9731329762',
      safetyNote: 'Watch out for talons; do not pull tangled manja yourself; keep in a dark box and call rescue.',
      status: 'Open',
      createdAt: new Date(now - 14 * 60000).toISOString(),
    },
    {
      id: 'WL-2403',
      speciesId: null,
      speciesName: 'Unidentified Banded Snake',
      scientificName: 'Unverified — confirm on arrival',
      category: 'Snakes',
      baseScore: 88,
      confidence: 18,
      confidenceLabel: 'Not Sure — Precautionary',
      isLookalike: true,
      isPrecautionaryP1: true,
      visualClues: ['Bands'],
      conditions: ['Roadside'],
      note: 'Dark snake with narrow pale bands spotted along compound drain near temple bend.',
      lat: 13.3742,
      lng: 77.2135,
      locality: 'Devarayanadurga Road',
      recommendedOrg: 'Wildlife Awareness & Reptiles Conservation Org',
      contactPhone: '8217236108',
      safetyNote: 'Unidentified snake — treat as venomous until confirmed by a trained WARCO rescuer.',
      status: 'Open',
      createdAt: new Date(now - 38 * 60000).toISOString(),
    },
  ];
}

export function loadTickets() {
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    if (!raw) {
      const seeded = buildSeedTickets();
      localStorage.setItem(TICKETS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = buildSeedTickets();
      localStorage.setItem(TICKETS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return buildSeedTickets();
  }
}

export function saveTickets(tickets) {
  try {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    window.dispatchEvent(new CustomEvent(WILDLINE_SYNC_EVENT, { detail: tickets }));
    return { ok: true };
  } catch (err) {
    // Still emit in-memory sync so the UI stays responsive in this session
    window.dispatchEvent(new CustomEvent(WILDLINE_SYNC_EVENT, { detail: tickets }));
    return {
      ok: false,
      error:
        err?.name === 'QuotaExceededError'
          ? 'Browser storage is full — remove older photos or tickets to keep saving locally.'
          : 'Could not persist tickets to localStorage.',
    };
  }
}

export function subscribeTickets(onChange) {
  const handleStorage = (e) => {
    if (e.key === TICKETS_KEY) {
      onChange(loadTickets());
    }
  };
  const handleCustom = (e) => {
    if (Array.isArray(e.detail)) {
      onChange(e.detail);
    } else {
      onChange(loadTickets());
    }
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(WILDLINE_SYNC_EVENT, handleCustom);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(WILDLINE_SYNC_EVENT, handleCustom);
  };
}

export function loadCheckedSpecies() {
  try {
    const raw = localStorage.getItem(CHECKED_SPECIES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCheckedSpecies(checkedMap) {
  try {
    localStorage.setItem(CHECKED_SPECIES_KEY, JSON.stringify(checkedMap));
  } catch {
    // Ignore storage errors
  }
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.role === 'citizen' || parsed?.role === 'rescuer' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}
