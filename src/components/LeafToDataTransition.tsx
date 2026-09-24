import { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

export default function LeafToDataTransition({ onComplete }: Props) {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [transitioningOut, setTransitioningOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(2), 1100);
    const t2 = setTimeout(() => setPhase(3), 2300);
    const t3 = setTimeout(() => setPhase(4), 3600);
    const t4 = setTimeout(() => {
      setTransitioningOut(true);
      setTimeout(onComplete, 500);
    }, 4600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  function handleSkip() {
    setTransitioningOut(true);
    setTimeout(onComplete, 300);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: phase >= 4 ? '#f5f1e8' : 'linear-gradient(160deg, #040c06 0%, #091a10 50%, #0e2417 100%)',
        opacity: transitioningOut ? 0 : 1,
        transition: 'background 1.2s ease, opacity 0.4s ease',
      }}
    >
      {/* Skip button */}
      <button
        onClick={handleSkip}
        className="absolute top-6 right-8 text-xs tracking-widest z-50 transition-opacity duration-300"
        style={{
          color: phase >= 4 ? 'rgba(48,104,68,0.7)' : 'rgba(110, 184, 136, 0.5)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.1em',
        }}
      >
        Skip transition →
      </button>

      {/* Main visual container */}
      <div className="relative w-full max-w-4xl h-[500px] flex items-center justify-center">

        {/* Phase 1 & 2: Leaf & Veins */}
        <svg
          viewBox="0 0 600 400"
          className="w-full h-full max-w-2xl absolute inset-0 m-auto transition-transform duration-1000 ease-out"
          style={{
            transform: phase === 1 ? 'scale(1)' : phase === 2 ? 'scale(1.4)' : 'scale(2.2)',
            opacity: phase <= 3 ? (phase === 3 ? 0.3 : 1) : 0,
            transition: 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease',
          }}
        >
          <defs>
            <linearGradient id="leafBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1a3d24" />
              <stop offset="100%" stopColor="#0b1c10" />
            </linearGradient>
            <linearGradient id="veinGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6eb888" />
              <stop offset="50%" stopColor="#cca840" />
              <stop offset="100%" stopColor="#4a9060" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Leaf outline */}
          <path
            d="M300 40 C420 80 500 180 470 280 C440 350 350 370 300 370 C250 370 160 350 130 280 C100 180 180 80 300 40 Z"
            fill="url(#leafBody)"
            stroke="rgba(74, 144, 96, 0.3)"
            strokeWidth="2"
            style={{
              opacity: phase >= 3 ? 0.1 : 0.8,
              transition: 'opacity 0.8s ease',
            }}
          />

          {/* Main vein */}
          <path
            d="M300 370 Q300 200 300 40"
            fill="none"
            stroke={phase >= 2 ? 'url(#veinGlow)' : 'rgba(74, 144, 96, 0.4)'}
            strokeWidth={phase >= 2 ? '3.5' : '2'}
            filter={phase >= 2 ? 'url(#glow)' : undefined}
            style={{ transition: 'all 0.8s ease' }}
          />

          {/* Side veins (left & right) */}
          {[
            'M300 320 Q240 280 190 270',
            'M300 270 Q220 220 160 200',
            'M300 210 Q230 150 180 130',
            'M300 150 Q250 100 220 80',
            'M300 320 Q360 280 410 270',
            'M300 270 Q380 220 440 200',
            'M300 210 Q370 150 420 130',
            'M300 150 Q350 100 380 80',
          ].map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={phase >= 2 ? 'url(#veinGlow)' : 'rgba(74, 144, 96, 0.3)'}
              strokeWidth={phase >= 2 ? '2' : '1.2'}
              filter={phase >= 2 ? 'url(#glow)' : undefined}
              style={{
                transition: `all 0.8s ${i * 60}ms ease`,
                strokeDasharray: phase >= 2 ? 'none' : '4 4',
              }}
            />
          ))}
        </svg>

        {/* Phase 3 & 4: Glowing data lines & live telemetry graph */}
        {(phase === 2 || phase === 3 || phase === 4) && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-700"
            style={{
              opacity: phase >= 3 ? 1 : 0,
              transform: phase === 4 ? 'scale(1.05)' : 'scale(1)',
              transition: 'opacity 0.6s ease, transform 0.8s ease',
            }}
          >
            {/* Animated Graph lines */}
            <svg viewBox="0 0 800 300" className="w-full h-64 overflow-visible">
              <defs>
                <linearGradient id="lineGrad1" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4a9060" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="#6eb888" stopOpacity="1" />
                  <stop offset="100%" stopColor="#cca840" stopOpacity="0.8" />
                </linearGradient>
                <linearGradient id="lineGrad2" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#c04428" stopOpacity="0.2" />
                  <stop offset="70%" stopColor="#e87858" stopOpacity="1" />
                  <stop offset="100%" stopColor="#c07830" stopOpacity="0.6" />
                </linearGradient>
              </defs>

              {/* Grid background */}
              <g opacity={phase >= 3 ? 0.15 : 0}>
                {[50, 100, 150, 200, 250].map(y => (
                  <line key={y} x1="50" y1={y} x2="750" y2={y} stroke="#6eb888" strokeDasharray="3 6" strokeWidth="1" />
                ))}
                {[150, 300, 450, 600].map(x => (
                  <line key={x} x1={x} y1="30" x2={x} y2="270" stroke="#6eb888" strokeDasharray="3 6" strokeWidth="1" />
                ))}
              </g>

              {/* Wave line 1: Temp & Humidity telemetry */}
              <path
                d="M 50 180 C 150 120, 220 220, 320 140 C 420 60, 520 200, 620 110 L 750 130"
                fill="none"
                stroke="url(#lineGrad1)"
                strokeWidth="3.5"
                className="svg-line-draw"
                filter="url(#glow)"
              />

              {/* Wave line 2: DSV & Disease risk telemetry */}
              <path
                d="M 50 220 C 180 250, 280 160, 380 210 C 480 260, 580 90, 680 80 L 750 90"
                fill="none"
                stroke="url(#lineGrad2)"
                strokeWidth="2.5"
                className="svg-line-draw"
                style={{ animationDelay: '0.3s' }}
              />

              {/* Telemetry data node badges */}
              {phase >= 3 && (
                <>
                  <g transform="translate(320, 140)" className="anim-scale-in">
                    <circle r="6" fill="#6eb888" />
                    <circle r="12" fill="none" stroke="#6eb888" strokeWidth="1.5" className="animate-ping" opacity="0.6" />
                    <rect x="-40" y="-36" width="80" height="24" rx="6" fill="rgba(8,22,14,0.85)" stroke="#6eb888" strokeWidth="1" />
                    <text x="0" y="-20" textAnchor="middle" fill="#d4ecdf" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
                      28.4°C · 72%
                    </text>
                  </g>

                  <g transform="translate(580, 90)" className="anim-scale-in" style={{ animationDelay: '0.2s' }}>
                    <circle r="6" fill="#c04428" />
                    <circle r="12" fill="none" stroke="#c04428" strokeWidth="1.5" className="animate-ping" opacity="0.6" />
                    <rect x="-50" y="-36" width="100" height="24" rx="6" fill="rgba(22,8,8,0.85)" stroke="#c04428" strokeWidth="1" />
                    <text x="0" y="-20" textAnchor="middle" fill="#f8d4cc" fontSize="11" fontFamily="var(--font-mono)" fontWeight="600">
                      DSV 4 · HIGH RISK
                    </text>
                  </g>
                </>
              )}
            </svg>
          </div>
        )}
      </div>

      {/* Caption & progress step */}
      <div className="absolute bottom-12 text-center px-6">
        <div className="h-8 flex items-center justify-center mb-2">
          <p
            className="text-xs font-mono tracking-[0.25em] uppercase font-medium transition-all duration-500"
            style={{
              color: phase >= 4 ? '#306844' : '#6eb888',
              letterSpacing: '0.22em',
            }}
          >
            {phase === 1 && 'Real Farm Sensor Data'}
            {phase === 2 && 'Leaf Micro-Climate Proxy'}
            {phase === 3 && 'AI Risk Model Processing'}
            {phase === 4 && 'Generating Farm Decision'}
          </p>
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3, 4].map(s => (
            <div
              key={s}
              className="h-1 rounded-full transition-all duration-500"
              style={{
                width: phase === s ? 28 : 8,
                background: phase === s
                  ? (phase >= 4 ? '#306844' : '#6eb888')
                  : (phase >= 4 ? 'rgba(48,104,68,0.2)' : 'rgba(110,184,136,0.2)'),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
