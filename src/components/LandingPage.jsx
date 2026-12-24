import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { DEMO_ACCOUNTS } from '../utils/constants.js';

export default function LandingPage({ onLogin }) {
  const prefersReducedMotion = useReducedMotion();

  const [citizenEmail, setCitizenEmail] = useState('');
  const [citizenPassword, setCitizenPassword] = useState('');
  const [citizenError, setCitizenError] = useState('');

  const [isRescuerModalOpen, setIsRescuerModalOpen] = useState(false);
  const [rescuerEmail, setRescuerEmail] = useState('');
  const [rescuerPassword, setRescuerPassword] = useState('');
  const [rescuerError, setRescuerError] = useState('');

  const handleCitizenSubmit = (e) => {
    e.preventDefault();
    const account = DEMO_ACCOUNTS.citizen;
    const emailEmpty = citizenEmail.trim() === '';
    const passEmpty = citizenPassword.trim() === '';

    if (
      (emailEmpty && passEmpty) ||
      (citizenEmail.trim().toLowerCase() === account.email &&
        citizenPassword.trim() === account.password)
    ) {
      setCitizenError('');
      onLogin(account);
      return;
    }
    setCitizenError(`Demo: ${account.email} / ${account.password}`);
  };

  const fillCitizenDemo = () => {
    setCitizenEmail(DEMO_ACCOUNTS.citizen.email);
    setCitizenPassword(DEMO_ACCOUNTS.citizen.password);
    setCitizenError('');
  };

  const handleRescuerSubmit = (e) => {
    e.preventDefault();
    const account = DEMO_ACCOUNTS.rescuer;
    if (
      rescuerEmail.trim().toLowerCase() === account.email &&
      rescuerPassword.trim() === account.password
    ) {
      setRescuerError('');
      setIsRescuerModalOpen(false);
      onLogin(account);
      return;
    }
    setRescuerError(`Demo: ${account.email} / ${account.password}`);
  };

  const fillRescuerDemo = () => {
    setRescuerEmail(DEMO_ACCOUNTS.rescuer.email);
    setRescuerPassword(DEMO_ACCOUNTS.rescuer.password);
    setRescuerError('');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#E6EBE4] text-[#273B30]">
      {/* Full-Screen Video Background Layer (or static poster for reduced motion) */}
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-[#E6EBE4]"
        aria-hidden="true"
      >
        {prefersReducedMotion ? (
          <img
            src="/hero-branch.png"
            alt=""
            className="h-full w-full object-cover object-center pointer-events-none select-none mix-blend-multiply"
          />
        ) : (
          <video
            src="/hero-bg.mp4"
            autoPlay
            loop
            muted
            playsInline
            poster="/hero-branch.png"
            className="h-full w-full object-cover object-center pointer-events-none select-none mix-blend-multiply"
          />
        )}
      </div>

      {/* Top Right: Single Outlined Rescuer Login Pill */}
      <motion.button
        type="button"
        onClick={() => {
          setRescuerError('');
          setIsRescuerModalOpen(true);
        }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="fixed right-6 top-6 z-30 rounded-full border border-[#273B30] bg-[#E6EBE4]/80 px-4 py-1.5 text-sm font-medium text-[#273B30] backdrop-blur-[2px] transition-colors hover:bg-[#273B30] hover:text-[#E6EBE4] sm:right-10 sm:top-8"
      >
        Rescuer Login
      </motion.button>

      {/* UI Overlay Aligned Around Open Spaces Above & Below the Horizontal Branch */}
      <main className="relative z-20 flex min-h-screen w-full flex-col items-center justify-between px-6 pb-[8vh] pt-[12vh] sm:pb-[11vh] sm:pt-[14vh]">
        {/* Center Upper: Floating Editorial Serif Title + Subtitle */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="select-none text-center"
        >
          <h1 className="font-serif text-6xl font-medium leading-none tracking-[-0.02em] text-[#223027] sm:text-7xl md:text-8xl">
            WildLine
          </h1>
          <p className="mt-3 text-sm font-medium tracking-[0.01em] text-[#223027] sm:text-base">
            Calm wildlife triage, live dispatch, and an open-book field journal.
          </p>
        </motion.div>

        {/* Center Lower: Minimal Citizen Login Form */}
        <motion.form
          onSubmit={handleCitizenSubmit}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[320px] space-y-5"
        >
          <div>
            <input
              type="email"
              value={citizenEmail}
              onChange={(e) => {
                setCitizenEmail(e.target.value);
                if (citizenError) setCitizenError('');
              }}
              placeholder="Email"
              aria-label="Citizen Email"
              className="w-full border-0 border-b border-[#4E6154] bg-transparent px-0.5 py-2 text-base font-medium text-[#223027] placeholder:text-[#44564A] outline-none transition-colors focus:border-[#223027] sm:text-lg"
            />
          </div>

          <div>
            <input
              type="password"
              value={citizenPassword}
              onChange={(e) => {
                setCitizenPassword(e.target.value);
                if (citizenError) setCitizenError('');
              }}
              placeholder="Password"
              aria-label="Citizen Password"
              className="w-full border-0 border-b border-[#4E6154] bg-transparent px-0.5 py-2 text-base font-medium text-[#223027] placeholder:text-[#44564A] outline-none transition-colors focus:border-[#223027] sm:text-lg"
            />
          </div>

          {citizenError && (
            <p className="text-center font-mono text-xs text-[#94524E]">
              {citizenError}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#273B30] px-6 py-3.5 text-base font-medium text-[#E6EBE4] transition-colors hover:bg-[#365341]"
          >
            <span>Continue as Citizen</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="pt-2.5 text-center">
            <button
              type="button"
              onClick={fillCitizenDemo}
              className="font-mono text-sm tracking-[0.02em] text-[#3B4D41] transition-colors hover:text-[#223027] sm:text-base"
              title="Click to auto-fill demo credentials"
            >
              {DEMO_ACCOUNTS.citizen.email} / {DEMO_ACCOUNTS.citizen.password}
            </button>
          </div>
        </motion.form>
      </main>

      {/* Rescuer Login Modal */}
      <AnimatePresence>
        {isRescuerModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#273B30]/30 p-4 backdrop-blur-[2px]"
          >
            <div
              className="absolute inset-0"
              onClick={() => setIsRescuerModalOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Rescuer Login"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-sm rounded-[20px] border border-[#C1CCC0] bg-[#E6EBE4] p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#5A6960]">
                    WARCO Tumakuru
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#273B30]">
                    Rescuer Login
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRescuerModalOpen(false)}
                  aria-label="Close rescuer login"
                  className="rounded-full border border-[#C1CCC0] p-1.5 text-[#5A6960] transition-colors hover:border-[#273B30] hover:text-[#273B30]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleRescuerSubmit} className="mt-5 space-y-4">
                <div>
                  <input
                    type="email"
                    value={rescuerEmail}
                    onChange={(e) => {
                      setRescuerEmail(e.target.value);
                      if (rescuerError) setRescuerError('');
                    }}
                    placeholder="Email"
                    className="w-full border-0 border-b border-[#273B30]/45 bg-transparent px-0.5 py-2 text-sm text-[#273B30] placeholder:text-[#5A6960] outline-none focus:border-[#273B30]"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    value={rescuerPassword}
                    onChange={(e) => {
                      setRescuerPassword(e.target.value);
                      if (rescuerError) setRescuerError('');
                    }}
                    placeholder="Password"
                    className="w-full border-0 border-b border-[#273B30]/45 bg-transparent px-0.5 py-2 text-sm text-[#273B30] placeholder:text-[#5A6960] outline-none focus:border-[#273B30]"
                  />
                </div>

                {rescuerError && (
                  <p className="font-mono text-[10px] text-[#94524E]">{rescuerError}</p>
                )}

                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#273B30] px-5 py-2.5 text-sm font-medium text-[#E6EBE4] transition-colors hover:bg-[#365341]"
                  >
                    <span>Enter Dispatch Queue</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onLogin(DEMO_ACCOUNTS.rescuer)}
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#273B30]/35 px-5 py-2 text-xs font-medium text-[#273B30] transition-colors hover:bg-[#DCE3D9]"
                  >
                    One-tap Demo Sign In
                  </button>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={fillRescuerDemo}
                    className="font-mono text-[11px] text-[#5A6960] transition-colors hover:text-[#273B30]"
                    title="Click to auto-fill rescuer demo credentials"
                  >
                    {DEMO_ACCOUNTS.rescuer.email} / {DEMO_ACCOUNTS.rescuer.password}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
