import React, { useState } from 'react';
import { ArrowRight, Compass, PhoneCall, ShieldAlert, User } from 'lucide-react';
import Header from './Header.jsx';
import { DEMO_ACCOUNTS } from '../utils/constants.js';

export default function LandingView({ totalSpecies, criticalCount, onLogin }) {
  const [citizenEmail, setCitizenEmail] = useState('');
  const [citizenPassword, setCitizenPassword] = useState('');
  const [citizenError, setCitizenError] = useState('');

  const [rescuerEmail, setRescuerEmail] = useState('');
  const [rescuerPassword, setRescuerPassword] = useState('');
  const [rescuerError, setRescuerError] = useState('');

  const handleManualLogin = (roleKey, email, password, setError) => {
    const account = DEMO_ACCOUNTS[roleKey];
    if (
      email.trim().toLowerCase() === account.email &&
      password.trim() === account.password
    ) {
      setError('');
      onLogin(account);
    } else {
      setError(`Use demo credentials: ${account.email} / ${account.password}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        {/* Editorial Hero Card */}
        <section className="rounded-[20px] border border-borderline bg-card px-6 py-10 text-center sm:px-12 sm:py-14">
          <p className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
            Field Journal &amp; Dispatch • Tumakuru South
          </p>
          <h1 className="mx-auto max-w-2xl font-serif text-3xl font-medium leading-[1.15] tracking-tight text-ink sm:text-5xl">
            Report wildlife in need. Dispatch local rescue in seconds.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            A calm, high-contrast triage journal for citizens and responders across the
            50×50 km Tumakuru South corridor — from Devarayanadurga hills to urban wetlands.
          </p>

          <div className="mx-auto mt-8 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-borderline bg-paper px-5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-ink">
            <span>{totalSpecies || 382} Species Indexed</span>
            <span className="text-borderline">•</span>
            <span className="text-p1">{criticalCount || 21} Critical</span>
            <span className="text-borderline">•</span>
            <span className="text-moss">3 Local Rescue Teams</span>
          </div>
        </section>

        {/* Two Side-by-Side Sage Login Cards */}
        <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Citizen Card */}
          <div className="flex flex-col rounded-[20px] border border-borderline bg-card p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-borderline bg-paper text-moss">
                <User className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-full border border-borderline bg-paper px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                Reporter Portal
              </span>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-medium text-ink">
              Citizen / Reporter
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Log injured or displaced wildlife with guided ID confidence, pin the site, and browse the 382-species field index.
            </p>

            <div className="mt-4 rounded-[12px] border border-borderline bg-paper px-3.5 py-2.5 font-mono text-[11px] text-ink">
              <div className="text-[10px] uppercase tracking-[0.08em] text-muted">
                Demo Credentials
              </div>
              <div className="mt-0.5 break-all">
                {DEMO_ACCOUNTS.citizen.email} <span className="text-muted">/</span>{' '}
                {DEMO_ACCOUNTS.citizen.password}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLogin(DEMO_ACCOUNTS.citizen)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-moss px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-moss-dark"
            >
              <span>Enter as Citizen</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <form
              className="mt-4 space-y-2.5 border-t border-borderline pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleManualLogin('citizen', citizenEmail, citizenPassword, setCitizenError);
              }}
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="email"
                  value={citizenEmail}
                  onChange={(e) => setCitizenEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-full border border-borderline bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-muted/70 outline-none focus:border-moss"
                />
                <input
                  type="password"
                  value={citizenPassword}
                  onChange={(e) => setCitizenPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-full border border-borderline bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-muted/70 outline-none focus:border-moss"
                />
              </div>
              {citizenError && (
                <p className="font-mono text-[10px] text-p1">{citizenError}</p>
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCitizenEmail(DEMO_ACCOUNTS.citizen.email);
                    setCitizenPassword(DEMO_ACCOUNTS.citizen.password);
                    setCitizenError('');
                  }}
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-moss underline-offset-2 hover:underline"
                >
                  Auto-fill demo
                </button>
                <button
                  type="submit"
                  className="rounded-full border border-borderline bg-paper px-3.5 py-1 text-xs font-medium text-ink transition-colors hover:border-moss"
                >
                  Sign In
                </button>
              </div>
            </form>
          </div>

          {/* Rescuer Card */}
          <div className="flex flex-col rounded-[20px] border border-borderline bg-card p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-moss/30 bg-moss-soft text-moss">
                <ShieldAlert className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-full border border-moss/30 bg-moss-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                WARCO Tumakuru
              </span>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-medium text-ink">
              Rescuer / Responder
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Monitor the live urgency-ranked queue with dynamic aging, pin viewers, and one-tap Accept, En Route, and Resolve actions.
            </p>

            <div className="mt-4 rounded-[12px] border border-borderline bg-paper px-3.5 py-2.5 font-mono text-[11px] text-ink">
              <div className="text-[10px] uppercase tracking-[0.08em] text-muted">
                Demo Credentials
              </div>
              <div className="mt-0.5 break-all">
                {DEMO_ACCOUNTS.rescuer.email} <span className="text-muted">/</span>{' '}
                {DEMO_ACCOUNTS.rescuer.password}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onLogin(DEMO_ACCOUNTS.rescuer)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-moss px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-moss-dark"
            >
              <span>Enter Dispatch Queue</span>
              <Compass className="h-4 w-4" />
            </button>

            <form
              className="mt-4 space-y-2.5 border-t border-borderline pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleManualLogin('rescuer', rescuerEmail, rescuerPassword, setRescuerError);
              }}
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="email"
                  value={rescuerEmail}
                  onChange={(e) => setRescuerEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-full border border-borderline bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-muted/70 outline-none focus:border-moss"
                />
                <input
                  type="password"
                  value={rescuerPassword}
                  onChange={(e) => setRescuerPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-full border border-borderline bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-muted/70 outline-none focus:border-moss"
                />
              </div>
              {rescuerError && (
                <p className="font-mono text-[10px] text-p1">{rescuerError}</p>
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRescuerEmail(DEMO_ACCOUNTS.rescuer.email);
                    setRescuerPassword(DEMO_ACCOUNTS.rescuer.password);
                    setRescuerError('');
                  }}
                  className="font-mono text-[10px] uppercase tracking-[0.08em] text-moss underline-offset-2 hover:underline"
                >
                  Auto-fill demo
                </button>
                <button
                  type="submit"
                  className="rounded-full border border-borderline bg-paper px-3.5 py-1 text-xs font-medium text-ink transition-colors hover:border-moss"
                >
                  Sign In
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-borderline/80 bg-paper/80 py-4 text-center">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <PhoneCall className="h-3.5 w-3.5 text-p1" />
            Emergency Fallback:{' '}
            <a href="tel:112" className="font-semibold text-ink hover:text-moss">
              112
            </a>{' '}
            /{' '}
            <a href="tel:1962" className="font-semibold text-ink hover:text-moss">
              1962
            </a>
          </span>
          <span className="hidden text-borderline sm:inline">•</span>
          <span>WARCO: 8217236108</span>
          <span className="hidden text-borderline sm:inline">•</span>
          <span>Avishkar NGO: 9731329762</span>
        </div>
      </footer>
    </div>
  );
}
