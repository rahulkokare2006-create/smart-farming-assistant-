import { useEffect, useState, useRef } from 'react';
import PlantGrowth from '../components/PlantGrowth';

interface Props {
  farmerName: string;
  onComplete: () => void;
}

type Phase = 'quote1' | 'quote2' | 'plant' | 'final';

const QUOTE1_WORDS = ['Every', 'healthy', 'harvest', 'begins', 'with', 'one', 'small', 'seed.'];
const TAGLINE_WORDS = ['Sense.', 'Predict.', 'Protect.', 'Grow.'];
const FINAL_WORDS = ['Technology', 'that', 'grows', 'with', 'your', 'farm.'];

export default function IntroScreen({ onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('quote1');
  const [visibleWords, setVisibleWords] = useState<number>(0);
  const [taglineVisible, setTaglineVisible] = useState(false);
  const [finalWordsVisible, setFinalWordsVisible] = useState<number>(0);
  const [bgBrightness, setBgBrightness] = useState(0);
  const [transitionOut, setTransitionOut] = useState(false);
  const skipRef = useRef(false);

  function doComplete() {
    if (skipRef.current) return;
    skipRef.current = true;
    setTransitionOut(true);
    setTimeout(onComplete, 600);
  }

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    // 1. Stagger quote 1 words
    QUOTE1_WORDS.forEach((_, i) => {
      timers.push(setTimeout(() => setVisibleWords(i + 1), 250 + i * 110));
    });

    // Brighten background gradually from dark night to dawn
    timers.push(setTimeout(() => setBgBrightness(1), 400));

    // 2. Tagline appears: Sense. Predict. Protect. Grow.
    timers.push(setTimeout(() => {
      setPhase('quote2');
      setTaglineVisible(true);
    }, 2000));

    // 3. Plant growth sequence starts
    timers.push(setTimeout(() => {
      setPhase('plant');
      setBgBrightness(2);
    }, 3200));

    // 4. Plant reaches full ripe red tomato fruit -> Final seamless words stagger
    const plantDuration = 8 * 950 + 200; // ~7.8s
    timers.push(setTimeout(() => {
      setPhase('final');
      setBgBrightness(3);
      // Stagger final words over glowing red tomato
      FINAL_WORDS.forEach((_, i) => {
        timers.push(setTimeout(() => setFinalWordsVisible(i + 1), i * 160));
      });
    }, 3200 + plantDuration));

    // 5. Transition to camera leaf zoom
    timers.push(setTimeout(() => doComplete(), 3200 + plantDuration + 2400));

    return () => timers.forEach(clearTimeout);
  }, []);

  const bgStyle: React.CSSProperties = {
    background: bgBrightness === 0
      ? 'linear-gradient(180deg, #030a05 0%, #07160d 100%)'
      : bgBrightness === 1
      ? 'linear-gradient(180deg, #051007 0%, #0c2014 60%, #122c1b 100%)'
      : bgBrightness === 2
      ? 'linear-gradient(180deg, #061408 0%, #102818 50%, #183420 100%)'
      : 'linear-gradient(180deg, #07160a 0%, #122d1b 45%, #1d3a24 100%)',
    transition: 'background 2s ease',
  };

  const warmGlowOpacity = bgBrightness >= 2 ? 0.28 : bgBrightness === 1 ? 0.12 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        ...bgStyle,
        opacity: transitionOut ? 0 : 1,
        transition: transitionOut ? 'opacity 0.6s ease' : 'background 2s ease',
      }}
    >
      {/* Warm ground & sunrise atmospheric glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          width: '800px',
          height: '400px',
          background: 'radial-gradient(ellipse at center bottom, rgba(212, 148, 48, 1) 0%, rgba(74, 144, 96, 0.4) 45%, transparent 75%)',
          opacity: warmGlowOpacity,
          transition: 'opacity 2s ease',
        }}
      />

      {/* Skip button */}
      <button
        onClick={doComplete}
        className="absolute top-6 right-8 text-xs tracking-widest z-50 transition-opacity duration-300"
        style={{
          color: 'rgba(110, 184, 136, 0.55)',
          fontFamily: 'var(--font-mono)',
          letterSpacing: '0.12em',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = '#6eb888')}
        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(110, 184, 136, 0.55)')}
      >
        Skip intro →
      </button>

      {/* Phase 1 & 2: Quotes */}
      {(phase === 'quote1' || phase === 'quote2') && (
        <div className="text-center px-8 max-w-2xl">
          <h1
            className="font-display leading-tight mb-8"
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
              color: 'rgba(238, 250, 242, 0.98)',
            }}
          >
            {QUOTE1_WORDS.map((word, i) => (
              <span
                key={i}
                className="inline-block mr-[0.24em]"
                style={{
                  opacity: visibleWords > i ? 1 : 0,
                  transform: visibleWords > i ? 'translateY(0)' : 'translateY(16px)',
                  transition: 'opacity 0.5s ease-out, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {word}
              </span>
            ))}
          </h1>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            {TAGLINE_WORDS.map((word, i) => (
              <span
                key={i}
                className="font-mono text-base tracking-[0.22em] font-semibold"
                style={{
                  color: '#6eb888',
                  opacity: taglineVisible ? 1 : 0,
                  transform: taglineVisible ? 'translateY(0)' : 'translateY(12px)',
                  transition: `opacity 0.5s ${i * 120}ms ease-out, transform 0.5s ${i * 120}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                  marginRight: i < TAGLINE_WORDS.length - 1 ? '0.6em' : 0,
                }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Phase 3 & 4: Continuous Living Plant Growth & Ripe Tomato Climax */}
      {(phase === 'plant' || phase === 'final') && (
        <div className="relative flex flex-col items-center justify-center w-full max-w-xl">

          {/* Climax Headline floating over living plant when ripe tomato arrives */}
          {phase === 'final' && (
            <div className="absolute -top-16 z-30 text-center px-4">
              <h2
                className="font-display leading-tight"
                style={{
                  fontSize: 'clamp(2rem, 4.5vw, 3rem)',
                  background: 'linear-gradient(135deg, #ffffff 0%, #d4ecdf 60%, #90c8a4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.6))',
                }}
              >
                {FINAL_WORDS.map((word, i) => (
                  <span
                    key={i}
                    className="inline-block mr-[0.25em]"
                    style={{
                      opacity: finalWordsVisible > i ? 1 : 0,
                      transform: finalWordsVisible > i ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.92)',
                      transition: `opacity 0.45s ${i * 140}ms ease-out, transform 0.45s ${i * 140}ms cubic-bezier(0.16, 1, 0.3, 1)`,
                    }}
                  >
                    {word}
                  </span>
                ))}
              </h2>
              <p
                className="mt-3 text-xs font-mono tracking-[0.25em] uppercase font-semibold flex items-center justify-center gap-2"
                style={{
                  color: '#6eb888',
                  opacity: finalWordsVisible >= FINAL_WORDS.length ? 1 : 0,
                  transition: 'opacity 0.6s ease 0.4s',
                }}
              >
                <span className="live-dot" style={{ backgroundColor: '#6eb888', width: 6, height: 6 }} />
                Connecting to Field Intelligence Hub…
              </p>
            </div>
          )}

          {/* Living Plant Artwork */}
          <div
            className="transition-transform duration-1000 ease-out"
            style={{
              transform: phase === 'final' ? 'scale(1.05) translateY(20px)' : 'scale(1)',
            }}
          >
            <PlantGrowth autoStart={true} />
          </div>

          {/* Red Fruit Climax Glow Aura */}
          {phase === 'final' && (
            <div
              className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full pointer-events-none anim-fade-in"
              style={{
                background: 'radial-gradient(circle, rgba(232, 56, 32, 0.28) 0%, rgba(110, 184, 136, 0.15) 50%, transparent 75%)',
                animation: 'pulse 2.5s ease-in-out infinite',
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
