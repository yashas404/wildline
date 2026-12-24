import React, { useEffect, useMemo, useState } from 'react';
import LandingPage from './components/LandingPage.jsx';
import CitizenView from './components/CitizenView.jsx';
import RescuerView from './components/RescuerView.jsx';
import { useForestAmbience } from './hooks/useForestAmbience.js';
import { parseSpeciesCSV } from './utils/csv.js';
import {
  loadCheckedSpecies,
  loadSession,
  loadTickets,
  saveCheckedSpecies,
  saveSession,
  saveTickets,
  subscribeTickets,
} from './utils/storage.js';

export default function App() {
  const [speciesList, setSpeciesList] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(() => loadSession());
  const [tickets, setTickets] = useState(() => loadTickets());
  const [checkedSpecies, setCheckedSpecies] = useState(() => loadCheckedSpecies());
  const [toast, setToast] = useState('');
  const ambience = useForestAmbience();

  useEffect(() => {
    return subscribeTickets((nextTickets) => {
      setTickets(nextTickets);
    });
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/wildline_tumakuru_species.csv')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load species index CSV.');
        return res.text();
      })
      .then((text) => {
        if (!active) return;
        const parsed = parseSpeciesCSV(text);
        setSpeciesList(parsed);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || 'Failed to load species dataset.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const criticalCount = useMemo(
    () => speciesList.filter((sp) => sp.priority === 'P1').length,
    [speciesList]
  );

  const handleLogin = (account) => {
    const next = { role: account.role, email: account.email, label: account.label };
    setSession(next);
    saveSession(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setSession(null);
    saveSession(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChecked = (speciesId) => {
    setCheckedSpecies((prev) => {
      const next = { ...prev, [speciesId]: !prev[speciesId] };
      saveCheckedSpecies(next);
      return next;
    });
  };

  const handleAddTicket = (newTicket) => {
    setTickets((prev) => {
      const next = [newTicket, ...prev];
      const result = saveTickets(next);
      if (result && result.ok === false) {
        setToast(result.error);
        window.setTimeout(() => setToast(''), 5000);
      }
      return next;
    });
  };

  const handleUpdateTicketStatus = (ticketId, status) => {
    setTickets((prev) => {
      const next = prev.map((t) => (t.id === ticketId ? { ...t, status } : t));
      saveTickets(next);
      return next;
    });
  };

  const handleDeleteTicket = (ticketId) => {
    setTickets((prev) => {
      const next = prev.filter((t) => t.id !== ticketId);
      const result = saveTickets(next);
      if (result && result.ok === false) {
        setToast(result.error);
        window.setTimeout(() => setToast(''), 5000);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="rounded-[20px] border border-borderline bg-card px-8 py-6 text-center">
          <p className="font-serif text-xl text-ink">Opening Field Journal…</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Loading 382 Tumakuru South species
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4">
        <div className="max-w-md rounded-[20px] border border-p1/40 bg-card px-8 py-6 text-center">
          <p className="font-serif text-xl text-p1">Dataset Unavailable</p>
          <p className="mt-2 text-sm text-muted">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <LandingPage onLogin={handleLogin} />;
  }

  if (session.role === 'rescuer') {
    return (
      <RescuerView
        tickets={tickets}
        onUpdateStatus={handleUpdateTicketStatus}
        onSignOut={handleSignOut}
        ambience={ambience}
      />
    );
  }

  return (
    <>
      <CitizenView
        speciesList={speciesList}
        tickets={tickets}
        checkedSpecies={checkedSpecies}
        onToggleChecked={handleToggleChecked}
        onAddTicket={handleAddTicket}
        onDeleteTicket={handleDeleteTicket}
        onSignOut={handleSignOut}
        ambience={ambience}
      />
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded-full border border-[#694441] bg-[#2E2322] px-5 py-2.5 font-mono text-[11px] text-[#B86B66] shadow-sm"
        >
          {toast}
        </div>
      )}
    </>
  );
}
