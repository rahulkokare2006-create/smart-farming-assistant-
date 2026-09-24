import { useEffect, useState } from 'react';

interface Props {
  onComplete?: () => void;
  autoStart?: boolean;
}

const STAGE_WORD: Record<number, string> = {
  1: 'SENSE',
  2: 'SENSE',
  3: 'UNDERSTAND',
  4: 'PREDICT',
  5: 'PREDICT',
  6: 'PROTECT',
  7: 'GROW',
  8: 'GROW',
};

const STAGE_DESCS: Record<number, string> = {
  1: 'Seed planted in rich agricultural soil',
  2: 'Absorbing moisture & germinating',
  3: 'Stem unrolling upwards like a living vine',
  4: 'Compound leaves unfolding along vine nodes',
  5: 'Vegetative growth & foliage expansion',
  6: 'Yellow tomato flower blooming',
  7: 'Green tomato fruit developing',
  8: 'Healthy ripe tomato harvest',
};

export default function PlantGrowth({ onComplete, autoStart = true }: Props) {
  const [stage, setStage] = useState(0);
  const [wordVisible, setWordVisible] = useState(false);
  const [currentWord, setCurrentWord] = useState('');

  useEffect(() => {
    if (!autoStart) return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let s = 1; s <= 8; s++) {
      timers.push(
        setTimeout(() => {
          setStage(s);
          const w = STAGE_WORD[s];
          if (w !== currentWord) {
            setWordVisible(false);
            setTimeout(() => {
              setCurrentWord(w);
              setWordVisible(true);
            }, 180);
          }
        }, s * 950 - 200)
      );
    }

    if (onComplete) {
      timers.push(setTimeout(onComplete, 8 * 950 + 1800));
    }

    return () => timers.forEach(clearTimeout);
  }, [autoStart]);

  const soilY = 285;
  const show = (minStage: number) => stage >= minStage;

  // Calculate stroke dashoffset for organic snake-vine unrolling
  // Total path length is ~280px
  const getStemDashOffset = () => {
    if (stage < 3) return 280;
    if (stage === 3) return 190;
    if (stage === 4) return 120;
    if (stage === 5) return 50;
    return 0; // Fully grown
  };

  return (
    <div className="relative flex flex-col items-center select-none w-full max-w-sm">
      {/* Stage typography badge */}
      <div className="h-14 mb-2 flex flex-col items-center justify-center">
        <span
          className="font-mono text-xs tracking-[0.35em] font-semibold transition-all duration-500 uppercase"
          style={{
            color: '#6eb888',
            opacity: wordVisible && stage >= 1 ? 1 : 0,
            transform: wordVisible ? 'translateY(0)' : 'translateY(8px)',
            textShadow: '0 0 12px rgba(110,184,136,0.3)',
          }}
        >
          {currentWord}
        </span>
        <span
          className="text-[11px] font-sans transition-all duration-500 mt-1"
          style={{
            color: 'rgba(174, 220, 195, 0.75)',
            opacity: wordVisible && stage >= 1 ? 1 : 0,
          }}
        >
          {STAGE_DESCS[stage] || ''}
        </span>
      </div>

      {/* Premium Botanical Snake-Vine SVG */}
      <svg
        width="290"
        height="360"
        viewBox="0 0 290 360"
        className="overflow-visible filter drop-shadow-xl"
      >
        <defs>
          {/* Soil gradients */}
          <linearGradient id="soilDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3c2618" />
            <stop offset="40%" stopColor="#2a180e" />
            <stop offset="100%" stopColor="#140a04" />
          </linearGradient>
          <linearGradient id="soilSurface" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4a3220" />
            <stop offset="50%" stopColor="#62442c" />
            <stop offset="100%" stopColor="#4a3220" />
          </linearGradient>

          {/* Plant Snake Stem gradient */}
          <linearGradient id="stemSnakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b4221" />
            <stop offset="40%" stopColor="#30683b" />
            <stop offset="80%" stopColor="#4e8e54" />
            <stop offset="100%" stopColor="#6eb888" />
          </linearGradient>

          {/* Leaf Gradients */}
          <linearGradient id="leafTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a8c50" />
            <stop offset="50%" stopColor="#326c38" />
            <stop offset="100%" stopColor="#1c4822" />
          </linearGradient>

          {/* Flower Gradients */}
          <radialGradient id="flowerPetal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff480" />
            <stop offset="70%" stopColor="#f5ce28" />
            <stop offset="100%" stopColor="#d49e10" />
          </radialGradient>
          <radialGradient id="flowerCenter" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e89c10" />
            <stop offset="100%" stopColor="#9e6200" />
          </radialGradient>

          {/* Fruit Gradients */}
          <radialGradient id="greenTomato" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#92c468" />
            <stop offset="55%" stopColor="#4e8832" />
            <stop offset="100%" stopColor="#2c541c" />
          </radialGradient>

          <radialGradient id="ripeTomato" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ff7858" />
            <stop offset="25%" stopColor="#e83820" />
            <stop offset="70%" stopColor="#b81c0c" />
            <stop offset="100%" stopColor="#660802" />
          </radialGradient>

          {/* Glow filter */}
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="fruitShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Ambient Sunlight aura */}
        <ellipse
          cx="145"
          cy={soilY - 140}
          rx="130"
          ry="130"
          fill="radial-gradient(circle, rgba(110,184,136,0.14) 0%, transparent 70%)"
          opacity={show(4) ? 0.75 : 0.2}
          style={{ transition: 'opacity 1.5s ease' }}
        />

        {/* Soil Base Layer */}
        <g opacity={show(1) ? 1 : 0} style={{ transition: 'opacity 0.8s ease' }}>
          <ellipse cx="145" cy={soilY} rx="120" ry="14" fill="url(#soilSurface)" />
          <path
            d={`M25 285 Q145 278 265 285 L265 355 C265 358 260 360 255 360 L35 360 C30 360 25 358 25 355 Z`}
            fill="url(#soilDark)"
          />
          <circle cx="70" cy="305" r="2" fill="#583c28" opacity="0.6" />
          <circle cx="120" cy="325" r="2.5" fill="#583c28" opacity="0.4" />
          <circle cx="190" cy="310" r="2" fill="#583c28" opacity="0.5" />
          <circle cx="225" cy="335" r="1.5" fill="#583c28" opacity="0.6" />
        </g>

        {/* Stage 1 & 2: Seed & Soil Absorption */}
        {show(1) && !show(3) && (
          <g
            style={{
              transformOrigin: '145px 283px',
              animation: show(2) ? 'pulse 2s ease-in-out infinite' : 'none',
            }}
          >
            <ellipse cx="145" cy="283" rx="10" ry="6.5" fill="#8c622d" stroke="#5a3d16" strokeWidth="1" />
            <ellipse cx="145" cy="282" rx="7" ry="4" fill="#aa7c3d" opacity="0.7" />
            {show(2) && (
              <circle
                cx="145"
                cy="283"
                r="16"
                fill="none"
                stroke="#6eb888"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
            )}
          </g>
        )}

        {/* Stage 3+: Underground Branching Root System */}
        {show(3) && (
          <g style={{ transition: 'opacity 0.8s ease', opacity: show(3) ? 1 : 0 }}>
            <path d="M145 285 Q144 315 146 342" stroke="#b59463" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M145 298 Q125 310 112 318" stroke="#b59463" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M145 305 Q167 318 179 326" stroke="#b59463" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M145 322 Q130 332 120 340" stroke="#b59463" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* ORGANIC SNAKE / VINE GROWING STEM */}
        {/* Curving S-Path: M145 285 C 125 240, 168 200, 138 150 C 118 115, 155 85, 145 60 */}
        {show(3) && (
          <g>
            <path
              d="M145 285 C 125 240, 168 200, 138 150 C 118 115, 155 85, 145 60"
              fill="none"
              stroke="url(#stemSnakeGrad)"
              strokeWidth={stage >= 5 ? '5' : '3.8'}
              strokeLinecap="round"
              style={{
                strokeDasharray: 280,
                strokeDashoffset: getStemDashOffset(),
                transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1), stroke-width 0.5s ease',
              }}
            />

            {/* Vine internode sheen line */}
            <path
              d="M145 285 C 125 240, 168 200, 138 150 C 118 115, 155 85, 145 60"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
              strokeLinecap="round"
              style={{
                strokeDasharray: 280,
                strokeDashoffset: getStemDashOffset(),
                transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </g>
        )}

        {/* Stage 4+: First Lower Compound Leaves (Branching at Curve 1: Node 225) */}
        {show(4) && (
          <g className="plant-leaf-l" style={{ transformOrigin: '136px 225px' }}>
            {/* Left Curve Leaf Petiole */}
            <path d="M136 225 Q98 205 65 215" stroke="url(#stemSnakeGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Terminal Leaflet */}
            <path d="M65 215 Q45 198 40 215 Q55 232 65 215 Z" fill="url(#leafTop)" filter="url(#softGlow)" />
            <path d="M65 215 Q52 208 42 215" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
            {/* Side leaflets */}
            <path d="M88 214 Q75 198 70 208 Q81 222 88 214 Z" fill="url(#leafTop)" />
            <path d="M110 220 Q100 204 94 213 Q105 226 110 220 Z" fill="url(#leafTop)" />
          </g>
        )}

        {show(4) && (
          <g className="plant-leaf-r" style={{ transformOrigin: '152px 200px' }}>
            {/* Right Curve Leaf Petiole */}
            <path d="M152 200 Q192 180 225 192" stroke="url(#stemSnakeGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M225 192 Q245 175 250 192 Q235 209 225 192 Z" fill="url(#leafTop)" filter="url(#softGlow)" />
            <path d="M225 192 Q238 185 248 192" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
            <path d="M202 191 Q215 175 220 185 Q209 199 202 191 Z" fill="url(#leafTop)" />
            <path d="M178 196 Q190 180 195 189 Q184 202 178 196 Z" fill="url(#leafTop)" />
          </g>
        )}

        {/* Stage 5+: Upper Branch Leaves (Branching at Curve 2: Node 140) */}
        {show(5) && (
          <>
            <g className="plant-leaf-l" style={{ transformOrigin: '130px 140px' }}>
              <path d="M130 140 Q90 115 55 125" stroke="url(#stemSnakeGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M55 125 Q32 107 30 125 Q44 143 55 125 Z" fill="url(#leafTop)" filter="url(#softGlow)" />
              <path d="M55 125 Q42 118 32 125" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
              <path d="M80 126 Q66 110 62 120 Q73 133 80 126 Z" fill="url(#leafTop)" />
            </g>

            <g className="plant-leaf-r" style={{ transformOrigin: '150px 115px' }}>
              <path d="M150 115 Q190 90 225 102" stroke="url(#stemSnakeGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M225 102 Q248 84 250 102 Q236 120 225 102 Z" fill="url(#leafTop)" filter="url(#softGlow)" />
              <path d="M225 102 Q238 95 248 102" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
              <path d="M200 102 Q214 86 218 96 Q207 109 200 102 Z" fill="url(#leafTop)" />
            </g>
          </>
        )}

        {/* Stage 6: Blooming Yellow Tomato Flower (At Node 80) */}
        {show(6) && !show(7) && (
          <g className="plant-flower" style={{ transformOrigin: '145px 68px' }}>
            <path d="M145 75 Q150 62 145 52" stroke="#30683b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {/* Star Sepals */}
            {[0, 72, 144, 216, 288].map(angle => (
              <path
                key={angle}
                d={`M145 52 L${145 + 10 * Math.cos((angle * Math.PI) / 180)} ${
                  52 + 10 * Math.sin((angle * Math.PI) / 180)
                }`}
                stroke="#265438"
                strokeWidth="2"
              />
            ))}

            {/* 5 Petals Blooming */}
            {[0, 72, 144, 216, 288].map(angle => (
              <path
                key={`p${angle}`}
                d={`M145 52 Q${145 + 20 * Math.cos(((angle - 18) * Math.PI) / 180)} ${
                  52 + 20 * Math.sin(((angle - 18) * Math.PI) / 180)
                } ${145 + 24 * Math.cos((angle * Math.PI) / 180)} ${
                  52 + 24 * Math.sin((angle * Math.PI) / 180)
                }`}
                fill="url(#flowerPetal)"
                stroke="#c48a08"
                strokeWidth="0.8"
              />
            ))}
            <circle cx="145" cy="52" r="5.5" fill="url(#flowerCenter)" />
            <circle cx="145" cy="52" r="2.2" fill="#fff480" />
          </g>
        )}

        {/* Stage 7 & 8: Ultra-Realistic Tomato Fruit Development & Biological Ripening */}
        {show(7) && (
          <g className="plant-fruit" style={{ transformOrigin: '145px 70px' }} filter="url(#fruitShadow)">
            {/* Stem pedicel attachment */}
            <path d="M145 80 L145 56" stroke="#265438" strokeWidth="3" fill="none" strokeLinecap="round" />

            {/* Star Calyx Sepals */}
            {[-45, -18, 12, 42, 70].map((a, i) => (
              <path
                key={i}
                d={`M145 56 Q${145 + 17 * Math.cos((a * Math.PI) / 180)} ${
                  56 + 11 * Math.sin((a * Math.PI) / 180)
                } ${145 + 24 * Math.cos(((a + 10) * Math.PI) / 180)} ${
                  56 + 22 * Math.sin(((a + 10) * Math.PI) / 180)
                }`}
                stroke="#30683b"
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
              />
            ))}

            {/* Realistic Tomato Sphere with Smooth Ripening Shift */}
            <circle
              cx="145"
              cy="80"
              r={show(8) ? 27 : 23}
              fill={show(8) ? "url(#ripeTomato)" : "url(#greenTomato)"}
              style={{
                transition: 'r 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), fill 1.4s ease-in-out',
                filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.4))',
              }}
            />

            {/* 3D Glossy Highlights */}
            <ellipse cx="134" cy="67" rx="7.5" ry="4" transform="rotate(-25 134 67)" fill="rgba(255,255,255,0.48)" />
            <circle cx="129" cy="63" r="2.4" fill="rgba(255,255,255,0.85)" />

            {/* Dew Drop with Glint */}
            {show(8) && (
              <g style={{ animation: 'fadeIn 1s ease 0.5s forwards' }}>
                <ellipse cx="158" cy="86" rx="3.2" ry="2.2" fill="rgba(255,255,255,0.65)" />
                <circle cx="157.2" cy="85.5" r="0.9" fill="#fff" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
