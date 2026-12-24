import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const BUTTERFLIES = [
  { id: 1, top: '20%', left: '14%', wing: '#DFC487', accent: '#B89452', driftX: 28, driftY: -18, dur: 9.5, delay: 0 },
  { id: 2, top: '28%', left: '66%', wing: '#D98B6F', accent: '#A85F47', driftX: -24, driftY: 20, dur: 11, delay: -2.2 },
  { id: 3, top: '66%', left: '16%', wing: '#DCE8D5', accent: '#8FA88B', driftX: 24, driftY: -22, dur: 10.2, delay: -4.1 },
  { id: 4, top: '62%', left: '62%', wing: '#C9D6DE', accent: '#7E98A6', driftX: -22, driftY: -16, dur: 12, delay: -1.4 },
  { id: 5, top: '42%', left: '10%', wing: '#E6D6B0', accent: '#AE9768', driftX: 20, driftY: -14, dur: 13.2, delay: -3.5 },
  { id: 6, top: '14%', left: '46%', wing: '#C8D9C5', accent: '#7D9878', driftX: -18, driftY: 16, dur: 12.6, delay: -5.1 },
];

function InteractiveButterfly({ bf, prefersReducedMotion }) {
  const [loopCount, setLoopCount] = useState(0);
  const [isLooping, setIsLooping] = useState(false);

  const triggerLoop = () => {
    if (prefersReducedMotion || isLooping) return;
    setIsLooping(true);
    setLoopCount((c) => c + 1);
    window.setTimeout(() => setIsLooping(false), 950);
  };

  return (
    <motion.div
      className="pointer-events-auto absolute z-[2] cursor-pointer select-none"
      style={{ top: bf.top, left: bf.left }}
      onMouseEnter={triggerLoop}
      animate={
        prefersReducedMotion
          ? undefined
          : {
              x: [0, bf.driftX, bf.driftX * 0.4, 0],
              y: [0, bf.driftY, bf.driftY * 1.35, 0],
            }
      }
      transition={{
        duration: bf.dur,
        delay: bf.delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      aria-hidden="true"
    >
      {/* 360° loop-the-loop wrapper triggered on hover */}
      <motion.div
        key={loopCount}
        initial={false}
        animate={
          isLooping
            ? {
                x: [0, 26, 18, -14, -18, 0],
                y: [0, -28, -56, -42, -12, 0],
                rotate: [0, -90, -180, -270, -360],
                scale: [1, 1.16, 1.18, 1.12, 1],
              }
            : { x: 0, y: 0, rotate: 0, scale: 1 }
        }
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-8 w-8 items-center justify-center"
      >
        <svg
          viewBox="0 0 32 32"
          className={`h-6 w-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] ${
            isLooping ? 'wl-butterfly-fast' : 'wl-butterfly-wing'
          }`}
        >
          {/* Left wing */}
          <g className="wl-wing-left" style={{ transformOrigin: '16px 16px' }}>
            <path
              d="M15.5 16 C11 9, 4 9, 5 15 C5.6 18, 10.5 18.5, 15.5 16 Z"
              fill={bf.wing}
              stroke={bf.accent}
              strokeWidth="0.7"
            />
            <path
              d="M15.5 16.8 C11 19, 7 23, 10.5 25 C13 26.2, 15.2 22, 15.5 16.8 Z"
              fill={bf.wing}
              stroke={bf.accent}
              strokeWidth="0.7"
              opacity="0.92"
            />
          </g>
          {/* Right wing */}
          <g className="wl-wing-right" style={{ transformOrigin: '16px 16px' }}>
            <path
              d="M16.5 16 C21 9, 28 9, 27 15 C26.4 18, 21.5 18.5, 16.5 16 Z"
              fill={bf.wing}
              stroke={bf.accent}
              strokeWidth="0.7"
            />
            <path
              d="M16.5 16.8 C21 19, 25 23, 21.5 25 C19 26.2, 16.8 22, 16.5 16.8 Z"
              fill={bf.wing}
              stroke={bf.accent}
              strokeWidth="0.7"
              opacity="0.92"
            />
          </g>
          {/* Delicate body */}
          <line
            x1="16"
            y1="12"
            x2="16"
            y2="21.5"
            stroke="#243127"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M15.6 12 Q13.8 9.2 12.6 9.8 M16.4 12 Q18.2 9.2 19.4 9.8"
            fill="none"
            stroke="#243127"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}

function createLeaves(count, width, height) {
  const palette = ['#4D7B59', '#64946E', '#7AA882', '#3F694A', '#94BA97'];
  const leaves = [];
  for (let i = 0; i < count; i += 1) {
    leaves.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.55 + Math.random() * 0.9,
      vy: 0.08 + Math.random() * 0.22,
      size: 4 + Math.random() * 6,
      aspect: 0.42 + Math.random() * 0.2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.035,
      swayFreq: 0.9 + Math.random() * 1.1,
      swayAmp: 0.25 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.34 + Math.random() * 0.38,
      color: palette[i % palette.length],
    });
  }
  return leaves;
}

function createRipples(count, width, height) {
  const ripples = [];
  for (let i = 0; i < count; i += 1) {
    ripples.push({
      x: Math.random() * width,
      y: height * (0.76 + Math.random() * 0.14),
      len: 26 + Math.random() * 68,
      speed: 0.18 + Math.random() * 0.3,
      alpha: 0.12 + Math.random() * 0.16,
    });
  }
  return ripples;
}

export default function ForestAtmosphere({ isHovered = false, gustTrigger = 0 }) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const hoverRef = useRef(isHovered);
  const gustRef = useRef(0);

  useEffect(() => {
    hoverRef.current = isHovered;
  }, [isHovered]);

  useEffect(() => {
    if (gustTrigger > 0) {
      gustRef.current = 1; // Triggers strong wind gust that eases back to calm
    }
  }, [gustTrigger]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 0;
    let height = 0;
    let leaves = [];
    let ripples = [];
    let simTime = 0;
    let lastTs = performance.now();
    let isHidden = document.hidden;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (leaves.length === 0) {
        leaves = createLeaves(34, width, height);
        ripples = createRipples(18, width, height);
      }
    };

    const drawLeaf = (l) => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.globalAlpha = l.alpha;
      ctx.fillStyle = l.color;

      // Delicate botanical leaf silhouette
      ctx.beginPath();
      ctx.moveTo(-l.size, 0);
      ctx.quadraticCurveTo(0, -l.size * l.aspect * 1.4, l.size, 0);
      ctx.quadraticCurveTo(0, l.size * l.aspect * 1.4, -l.size, 0);
      ctx.closePath();
      ctx.fill();

      // Tiny center vein
      ctx.strokeStyle = 'rgba(22, 38, 26, 0.35)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(-l.size * 0.8, 0);
      ctx.lineTo(l.size * 0.75, 0);
      ctx.stroke();

      ctx.restore();
    };

    const draw = (ts) => {
      if (isHidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      // Decay wind gust smoothly over ~2.6s
      if (gustRef.current > 0.005) {
        gustRef.current *= Math.pow(0.28, dt);
      } else {
        gustRef.current = 0;
      }

      const windBoost = (hoverRef.current ? 1.35 : 1) + gustRef.current * 2.8;
      simTime += dt * windBoost;

      ctx.clearRect(0, 0, width, height);

      // Gentle lake water ripples driven by wind
      for (let i = 0; i < ripples.length; i += 1) {
        const r = ripples[i];
        r.x += r.speed * windBoost * (dt * 42);
        if (r.x - r.len > width) {
          r.x = -r.len;
        }
        ctx.globalAlpha = r.alpha + gustRef.current * 0.12;
        ctx.strokeStyle = '#DCE8E0';
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + r.len, r.y);
        ctx.stroke();
      }

      // Blowing green leafy particles
      for (let i = 0; i < leaves.length; i += 1) {
        const l = leaves[i];
        l.x += l.vx * windBoost * (dt * 48);
        l.y += (l.vy + Math.sin(simTime * l.swayFreq + l.phase) * l.swayAmp) * (dt * 48);
        l.rot += l.rotSpeed * windBoost * (dt * 48);

        if (l.x > width + 24) {
          l.x = -24;
          l.y = Math.random() * height * 0.92;
        }
        if (l.y > height + 24) {
          l.y = -18;
          l.x = Math.random() * width;
        }
        if (l.y < -24) {
          l.y = height + 18;
        }

        drawLeaf(l);
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        lastTs = performance.now();
        if (!rafId) rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReducedMotion]);

  const isGusting = gustTrigger > 0;

  return (
    <>
      <style>{`
        @keyframes wl-vine-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(2.4deg); }
        }
        @keyframes wl-bush-sway {
          0%, 100% { transform: skewX(0deg); }
          50% { transform: skewX(1.6deg); }
        }
        .wl-vine-sway {
          transform-origin: top center;
          animation: wl-vine-sway 7.5s ease-in-out infinite;
        }
        .wl-vine-sway-slow {
          transform-origin: top center;
          animation: wl-vine-sway 9.5s ease-in-out -2.4s infinite;
        }
        .wl-bush-sway {
          transform-origin: bottom center;
          animation: wl-bush-sway 8.2s ease-in-out infinite;
        }
        @keyframes wl-flap-l {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.32); }
        }
        @keyframes wl-flap-r {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.32); }
        }
        .wl-butterfly-wing .wl-wing-left { animation: wl-flap-l 0.42s ease-in-out infinite; }
        .wl-butterfly-wing .wl-wing-right { animation: wl-flap-r 0.42s ease-in-out infinite; }
        .wl-butterfly-fast .wl-wing-left { animation: wl-flap-l 0.14s ease-in-out infinite; }
        .wl-butterfly-fast .wl-wing-right { animation: wl-flap-r 0.14s ease-in-out infinite; }
        @keyframes wl-tongue-flick {
          0%, 62%, 78%, 100% {
            opacity: 0;
            transform: scaleX(0.2) rotate(0deg);
          }
          66%, 72% {
            opacity: 1;
            transform: scaleX(1) rotate(-4deg);
          }
          69% {
            opacity: 1;
            transform: scaleX(1.1) rotate(6deg);
          }
          75% {
            opacity: 0.9;
            transform: scaleX(0.95) rotate(-3deg);
          }
        }
        .wl-tongue-flick {
          transform-origin: 54px 206px;
          animation: wl-tongue-flick 3.6s ease-in-out infinite;
        }
        .wl-gusting .wl-vine-sway,
        .wl-gusting .wl-vine-sway-slow {
          animation-duration: 2.8s;
        }
        .wl-gusting .wl-bush-sway {
          animation-duration: 3.1s;
        }
        @media (prefers-reduced-motion: reduce) {
          .wl-vine-sway,
          .wl-vine-sway-slow,
          .wl-bush-sway {
            animation: none !important;
          }
        }
      `}</style>

      {/* Scenic Rocky Scrub Hill (Devarayanadurga style) + Lake SVG (z-0) */}
      <div
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${
          isGusting ? 'wl-gusting' : ''
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1200 720"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            {/* Calm misty dawn sky gradient */}
            <linearGradient id="wl-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8CA89A" />
              <stop offset="48%" stopColor="#B8C8B9" />
              <stop offset="78%" stopColor="#D7DEC9" />
              <stop offset="100%" stopColor="#C4D0BD" />
            </linearGradient>

            {/* Distant mist glow */}
            <radialGradient id="wl-sun-mist" cx="62%" cy="46%" r="36%">
              <stop offset="0%" stopColor="#F0F0DF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F0F0DF" stopOpacity="0" />
            </radialGradient>

            {/* Serene lake water gradient */}
            <linearGradient id="wl-lake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8FA9A0" />
              <stop offset="45%" stopColor="#6D8D85" />
              <stop offset="100%" stopColor="#4F6E67" />
            </linearGradient>

            {/* Granite rocky hill gradients */}
            <linearGradient id="wl-hill-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C8E7E" />
              <stop offset="100%" stopColor="#94A491" />
            </linearGradient>
            <linearGradient id="wl-hill-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5C6F5C" />
              <stop offset="100%" stopColor="#6E826B" />
            </linearGradient>
            <linearGradient id="wl-hill-rock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5F6358" />
              <stop offset="100%" stopColor="#474E44" />
            </linearGradient>
          </defs>

          {/* Sky backdrop */}
          <rect x="0" y="0" width="1200" height="720" fill="url(#wl-sky)" />
          <rect x="0" y="0" width="1200" height="720" fill="url(#wl-sun-mist)" />

          {/* Far misty Deccan ridge */}
          <path
            fill="url(#wl-hill-far)"
            d="M0 540 L0 445 C75 412, 145 365, 235 352 C320 340, 395 390, 480 412 C565 432, 665 392, 748 338 C832 284, 912 246, 982 268 C1055 290, 1118 356, 1200 374 L1200 540 Z"
          />

          {/* Main Devarayanadurga-style rocky granite peak (right-center) */}
          <path
            fill="url(#wl-hill-rock)"
            d="M620 538 C675 462, 738 380, 818 318 C858 286, 898 258, 945 270 C992 282, 1022 328, 1068 385 C1118 446, 1160 492, 1200 520 L1200 542 Z"
          />
          {/* Subtle rocky ridge facets on peak */}
          <path
            fill="#4F5549"
            opacity="0.55"
            d="M845 304 C878 292, 912 316, 926 355 C902 385, 875 422, 858 468 C822 440, 816 368, 845 304 Z"
          />

          {/* Left rocky scrub hill */}
          <path
            fill="url(#wl-hill-mid)"
            d="M0 542 L0 398 C58 378, 118 355, 185 372 C248 388, 298 432, 372 470 C445 506, 515 524, 595 540 Z"
          />
          {/* Rounded granite boulders on left ridge */}
          <ellipse cx="145" cy="396" rx="46" ry="26" fill="#596053" opacity="0.6" />
          <ellipse cx="204" cy="408" rx="34" ry="20" fill="#4D5448" opacity="0.6" />
          <ellipse cx="72" cy="414" rx="52" ry="24" fill="#4B5246" opacity="0.5" />

          {/* Calm low-lying lake at base of the hills */}
          <rect x="0" y="534" width="1200" height="186" fill="url(#wl-lake)" />
          {/* Soft peak reflection in the lake */}
          <path
            fill="#3F5650"
            opacity="0.28"
            d="M660 536 C735 588, 825 636, 928 656 C1025 632, 1105 586, 1180 536 Z"
          />
          {/* Soft sun shimmer on water */}
          <ellipse cx="744" cy="566" rx="95" ry="12" fill="#E8EEDC" opacity="0.28" />
          <ellipse cx="744" cy="588" rx="64" ry="8" fill="#E8EEDC" opacity="0.2" />

          {/* Shoreline grassy banks */}
          <path
            fill="#466047"
            d="M0 645 C140 612, 285 648, 435 668 C610 692, 790 676, 945 642 C1050 620, 1135 595, 1200 610 L1200 720 L0 720 Z"
          />

          {/* Two Proportionate Blackbucks grounded on the visible shoreline bank (left of frosted rail) */}
          <g transform="translate(652, 608) scale(0.92)" opacity="0.96">
            {/* Soft ground contact shadows */}
            <ellipse cx="42" cy="64" rx="22" ry="3.2" fill="#2A3E2B" opacity="0.45" />
            <ellipse cx="104" cy="61" rx="20" ry="3" fill="#2A3E2B" opacity="0.42" />

            {/* Male Blackbuck (alert, dark-chocolate coat, spiraled horns, white belly) */}
            <g transform="translate(12, 4)">
              {/* Back legs */}
              <path d="M18 38 L15 58 M24 39 L23 59" stroke="#2D2721" strokeWidth="2.8" strokeLinecap="round" />
              {/* Front legs */}
              <path d="M40 38 L42 59 M45 38 L48 58" stroke="#2D2721" strokeWidth="2.8" strokeLinecap="round" />
              {/* Torso */}
              <path
                d="M14 34 C16 25, 28 24, 42 26 C48 27, 51 32, 48 39 C42 43, 24 43, 15 39 Z"
                fill="#302822"
              />
              {/* Characteristic white belly patch */}
              <path d="M18 38 C26 42, 39 42, 46 38 C40 37, 26 37, 18 38 Z" fill="#EAE5D8" opacity="0.92" />
              {/* Short tail */}
              <path d="M14 33 Q9 36 10 42" stroke="#302822" strokeWidth="2" fill="none" strokeLinecap="round" />
              {/* Graceful upright neck */}
              <path d="M42 28 C46 21, 50 14, 52 10 L58 12 C56 18, 52 26, 48 33 Z" fill="#302822" />
              {/* Pale throat patch */}
              <path d="M51 18 C52 23, 50 28, 47 32" stroke="#EAE5D8" strokeWidth="1.6" fill="none" opacity="0.82" />
              {/* Head */}
              <path d="M51 9 C55 7, 62 9, 64 13 C62 16, 56 16, 51 14 Z" fill="#302822" />
              {/* White eye-ring */}
              <circle cx="57" cy="11.2" r="1.7" fill="#EAE5D8" />
              <circle cx="57.2" cy="11.2" r="0.8" fill="#18221A" />
              {/* Ear */}
              <ellipse cx="50.5" cy="9" rx="3.2" ry="1.3" transform="rotate(-35 50.5 9)" fill="#302822" />
              {/* Long iconic spiraled horns */}
              <path
                d="M52.5 8 C50 2, 48 -4, 44 -9 C42 -12, 40 -14, 38 -16"
                fill="none"
                stroke="#3A3129"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M54.2 8 C53 2, 52 -5, 49 -10 C47 -13, 45 -15, 44 -17"
                fill="none"
                stroke="#4B4036"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>

            {/* Female Blackbuck (tawny-fawn coat, grazing/looking gently left) */}
            <g transform="translate(76, 10)">
              {/* Legs */}
              <path d="M18 32 L16 50 M24 33 L25 50 M38 32 L40 50 M43 32 L46 49" stroke="#9D7D54" strokeWidth="2.4" strokeLinecap="round" />
              {/* Torso */}
              <path
                d="M14 28 C16 21, 28 20, 40 22 C46 23, 48 28, 45 34 C39 37, 23 37, 15 33 Z"
                fill="#B39163"
              />
              {/* Cream belly */}
              <path d="M18 33 C25 36, 37 36, 43 33 C37 32, 25 32, 18 33 Z" fill="#EFE8D8" opacity="0.92" />
              {/* Tail */}
              <path d="M45 27 Q49 30 48 35" stroke="#9D7D54" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              {/* Neck turning gently down/left toward water */}
              <path d="M18 24 C14 19, 10 15, 8 12 L13 10 C16 14, 20 18, 22 23 Z" fill="#B39163" />
              {/* Head */}
              <path d="M12 10 C8 8, 2 10, 0 14 C3 16, 8 16, 13 13.5 Z" fill="#B39163" />
              {/* Ear */}
              <ellipse cx="13" cy="9" rx="2.8" ry="1.2" transform="rotate(30 13 9)" fill="#B39163" />
              {/* Eye */}
              <circle cx="6.8" cy="11.8" r="1.3" fill="#EFE8D8" />
              <circle cx="6.6" cy="11.8" r="0.65" fill="#2A241E" />
            </g>
          </g>

          {/* Layered Bushes & Scrub Foliage along lower & outer edges */}
          <g className="wl-bush-sway" fill="#3C5A40">
            <ellipse cx="185" cy="688" rx="68" ry="38" />
            <ellipse cx="268" cy="702" rx="58" ry="30" />
            <ellipse cx="342" cy="716" rx="46" ry="22" />
            <ellipse cx="890" cy="712" rx="52" ry="26" />
            <ellipse cx="962" cy="692" rx="70" ry="38" />
            <ellipse cx="1062" cy="672" rx="82" ry="44" />
          </g>
          <g className="wl-bush-sway" fill="#324B36">
            <ellipse cx="58" cy="682" rx="78" ry="48" />
            <ellipse cx="145" cy="694" rx="64" ry="40" />
            <ellipse cx="226" cy="710" rx="56" ry="32" />
            <ellipse cx="1015" cy="698" rx="70" ry="38" />
            <ellipse cx="1115" cy="678" rx="88" ry="50" />
            <ellipse cx="1185" cy="658" rx="62" ry="46" />
          </g>
          <g className="wl-bush-sway" fill="#273D2B">
            <ellipse cx="22" cy="708" rx="66" ry="38" />
            <ellipse cx="102" cy="718" rx="60" ry="32" />
            <ellipse cx="1085" cy="714" rx="78" ry="38" />
            <ellipse cx="1172" cy="706" rx="70" ry="40" />
          </g>
          {/* Small warm wildflower/leaf accents tucked into bushes */}
          <g opacity="0.72">
            <circle cx="88" cy="662" r="2.6" fill="#DCE4C6" />
            <circle cx="152" cy="674" r="2.2" fill="#DFC487" />
            <circle cx="212" cy="692" r="2.4" fill="#DCE4C6" />
            <circle cx="1018" cy="676" r="2.4" fill="#DFC487" />
            <circle cx="1108" cy="654" r="2.8" fill="#DCE4C6" />
            <circle cx="1152" cy="672" r="2.2" fill="#D98B6F" />
          </g>

        </svg>

        {/* Left Hanging Vines — anchored cleanly at top-0 so never clipped at any aspect ratio */}
        <svg
          viewBox="0 0 180 340"
          className="wl-vine-sway pointer-events-none absolute left-2 top-0 h-60 w-32 overflow-visible sm:left-4 sm:h-80 sm:w-44"
        >
          <g fill="none" stroke="#223A27" strokeWidth="2.4" strokeLinecap="round">
            <path d="M54 0 C64 72, 42 142, 68 220 C78 256, 62 288, 72 326" />
            <path d="M114 0 C102 60, 126 118, 108 188" />
          </g>
          <g fill="#2F5235">
            <ellipse cx="52" cy="52" rx="11" ry="5.5" transform="rotate(-32 52 52)" />
            <ellipse cx="68" cy="96" rx="12" ry="5.5" transform="rotate(28 68 96)" />
            <ellipse cx="48" cy="148" rx="11" ry="5.5" transform="rotate(-28 48 148)" />
            <ellipse cx="68" cy="202" rx="12" ry="5.5" transform="rotate(24 68 202)" />
            <ellipse cx="60" cy="256" rx="10" ry="5" transform="rotate(-34 60 256)" />
            <ellipse cx="70" cy="306" rx="9" ry="4.5" transform="rotate(22 70 306)" />
            <ellipse cx="110" cy="58" rx="10" ry="5" transform="rotate(26 110 58)" />
            <ellipse cx="118" cy="116" rx="11" ry="5" transform="rotate(-22 118 116)" />
            <ellipse cx="106" cy="168" rx="9" ry="4.5" transform="rotate(24 106 168)" />
          </g>
        </svg>

        {/* Right Hanging Vines + Coiled Bamboo Pit Viper — anchored cleanly inside upper corner of visible 75% stage */}
        <svg
          viewBox="0 0 180 340"
          className="wl-vine-sway-slow pointer-events-none absolute right-2 top-0 h-60 w-32 overflow-visible sm:h-80 sm:w-44 md:right-[26%]"
        >
          <g fill="none" strokeLinecap="round">
            {/* Back coils of Bamboo Pit Viper passing BEHIND the main vine */}
            <path d="M84 96 C66 104, 66 118, 86 126" stroke="#2D5429" strokeWidth="8.2" />
            <path d="M98 140 C74 150, 72 164, 92 174" stroke="#2D5429" strokeWidth="8.4" />
            <path d="M90 184 C70 192, 68 204, 82 210" stroke="#2D5429" strokeWidth="7.8" />

            {/* Hanging vines */}
            <path d="M94 0 C82 68, 108 134, 82 210 C72 246, 88 280, 78 318" stroke="#223A27" strokeWidth="2.4" />
            <path d="M142 0 C130 52, 150 104, 134 162" stroke="#223A27" strokeWidth="2.2" />

            {/* Vine leaves */}
            <g fill="#2F5235">
              <ellipse cx="92" cy="48" rx="11" ry="5.2" transform="rotate(30 92 48)" />
              <ellipse cx="78" cy="106" rx="12" ry="5.2" transform="rotate(-24 78 106)" />
              <ellipse cx="96" cy="162" rx="11" ry="5.2" transform="rotate(28 96 162)" />
              <ellipse cx="78" cy="236" rx="10" ry="5" transform="rotate(-28 78 236)" />
              <ellipse cx="86" cy="292" rx="9" ry="4.5" transform="rotate(24 86 292)" />
              <ellipse cx="140" cy="54" rx="10" ry="4.8" transform="rotate(-26 140 54)" />
              <ellipse cx="136" cy="108" rx="10.5" ry="4.8" transform="rotate(22 136 108)" />
              <ellipse cx="134" cy="150" rx="8.5" ry="4.2" transform="rotate(-22 134 150)" />
            </g>

            {/* Tapered tail curving cleanly along upper vine */}
            <path d="M84 82 C80 72, 86 64, 92 56" stroke="#477E3E" strokeWidth="4.4" />

            {/* Front coils of Bamboo Pit Viper wrapping IN FRONT of the vine */}
            <path d="M84 82 C104 88, 104 94, 84 96" stroke="#5A9A4F" strokeWidth="8.2" />
            <path d="M86 126 C108 130, 110 136, 98 140" stroke="#5A9A4F" strokeWidth="8.4" />
            <path d="M92 174 C108 178, 106 182, 90 184" stroke="#5A9A4F" strokeWidth="7.8" />
            {/* Thin pale cream lateral stripe across front coils */}
            <path
              d="M86 85 C100 89, 100 93, 86 95 M88 129 C104 132, 106 136, 96 139 M92 176 C104 179, 102 182, 89 184"
              stroke="#E2EBB2"
              strokeWidth="1.2"
              opacity="0.72"
            />

            {/* Neck & Triangular Bamboo Pit Viper Head */}
            <path d="M82 210 C75 208, 69 206, 65 205" stroke="#5E9E52" strokeWidth="6.8" />
            {/* Waving forked red tongue */}
            <path
              d="M54 206 L38 209 M38 209 L32 206 M38 209 L33 213"
              stroke="#B84B47"
              strokeWidth="1.35"
              className="wl-tongue-flick"
            />
            <path
              d="M69 197 C74 202, 72 212, 63 214 C57 215, 52 212, 50 207 C53 200, 61 196, 69 197 Z"
              fill="#67A858"
              stroke="#203C1E"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Golden-amber slit eye */}
            <circle cx="62" cy="204.5" r="2.5" fill="#DFC05B" stroke="#203C1E" strokeWidth="0.65" />
            <ellipse cx="62" cy="204.5" rx="0.6" ry="1.9" fill="#18221A" />
            {/* Heat-sensing pit */}
            <circle cx="55.2" cy="207.2" r="0.8" fill="#203C1E" />
          </g>
        </svg>
      </div>

      {/* Blowing Green Leafy Particles & Wind Ripples Canvas (z-[1]) */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        />
      )}

      {/* Interactive Loop-on-Hover Butterflies (z-[2]) */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
        {BUTTERFLIES.map((bf) => (
          <InteractiveButterfly
            key={bf.id}
            bf={bf}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </>
  );
}
