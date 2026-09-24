import { useState, useEffect, useMemo } from 'react';
import type { User } from '../data/types';

interface Props {
  onLogin: (user: User) => void;
}

interface StoredUser {
  name: string;
  passwordHash: string;
}

function hashPassword(password: string): string {
  // Simple deterministic hash for demo — not for production use
  let h = 0;
  for (let i = 0; i < password.length; i++) {
    h = ((h << 5) - h + password.charCodeAt(i)) | 0;
  }
  return h.toString(36);
}

function getUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem('sfa_users') || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem('sfa_users', JSON.stringify(users));
}

type Mode = 'login' | 'signup';

export default function LoginScreen({ onLogin }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cardLeaving, setCardLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const particles = useMemo(() =>
    Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: 30 + Math.random() * 60,
      size: 1 + Math.random() * 2.5,
      delay: Math.random() * 12,
      duration: 7 + Math.random() * 6,
      drift: (Math.random() - 0.5) * 60,
    })),
  []);

  const pollenDots = useMemo(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: 20 + Math.random() * 70,
      size: 2 + Math.random() * 3,
      delay: Math.random() * 10,
      duration: 10 + Math.random() * 8,
      drift: (Math.random() - 0.5) * 80,
    })),
  []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const users = getUsers();
      const hash = hashPassword(password);

      if (mode === 'signup') {
        if (password !== confirm) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        const existing = users.find(u => u.name.toLowerCase() === name.trim().toLowerCase());
        if (existing) {
          setError('A farmer with that name already exists. Try logging in.');
          setLoading(false);
          return;
        }
        users.push({ name: name.trim(), passwordHash: hash });
        saveUsers(users);
        setCardLeaving(true);
        setTimeout(() => onLogin({ name: name.trim() }), 600);
      } else {
        const user = users.find(u => u.name.toLowerCase() === name.trim().toLowerCase());
        if (!user) {
          setError("We don't recognize that name. Are you new here?");
          setLoading(false);
          return;
        }
        if (user.passwordHash !== hash) {
          setError('Incorrect password. Please try again.');
          setLoading(false);
          return;
        }
        setCardLeaving(true);
        setTimeout(() => onLogin({ name: user.name }), 600);
      }
    }, 700);
  }

  return (
    <div className="relative min-h-full overflow-hidden flex items-center justify-center"
      style={{ background: 'linear-gradient(160deg, #040c06 0%, #081610 45%, #0e2018 75%, #152816 100%)' }}>

      {/* Atmospheric particles */}
      {particles.map(p => (
        <div key={p.id} className="particle"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            backgroundColor: `rgba(106, 184, 136, ${0.3 + Math.random() * 0.4})`,
            '--duration': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--drift': `${p.drift}px`,
          } as React.CSSProperties}
        />
      ))}

      {/* Pollen / dust */}
      {pollenDots.map(p => (
        <div key={`p${p.id}`} className="pollen"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            backgroundColor: `rgba(200, 168, 64, ${0.15 + Math.random() * 0.25})`,
            '--duration': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--drift': `${p.drift}px`,
          } as React.CSSProperties}
        />
      ))}

      {/* Radial glow — bottom center */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center bottom, rgba(48,104,68,0.18) 0%, transparent 70%)' }} />

      {/* Content */}
      <div
        className={`relative z-10 w-full max-w-[420px] px-6 transition-all duration-700 ${
          cardLeaving
            ? 'opacity-0 scale-95 translate-y-4'
            : mounted
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-6 scale-95'
        }`}
      >

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #306844 0%, #4a9060 100%)' }}>
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M11 2C11 2 4 6 4 12a7 7 0 0 0 14 0c0-6-7-10-7-10z" fill="rgba(255,255,255,0.9)"/>
                <path d="M11 8v8M8 13c1-1 2-1.5 3-1.5M14 13c-1-1-2-1.5-3-1.5" stroke="rgba(48,104,68,0.8)" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div className="font-display text-lg leading-tight" style={{ color: '#e8f4ec' }}>
                Smart Farming
              </div>
              <div className="font-display text-lg leading-tight italic" style={{ color: 'rgba(174, 220, 195, 0.8)' }}>
                Assistant
              </div>
            </div>
          </div>
          <p className="text-sm tracking-widest uppercase"
            style={{ color: 'rgba(160, 200, 175, 0.55)', letterSpacing: '0.14em', fontFamily: 'var(--font-mono)' }}>
            Intelligence for every stage of growth
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl px-8 py-8"
          style={{
            background: 'rgba(18, 42, 26, 0.72)',
            border: '1px solid rgba(74, 144, 96, 0.18)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 24px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(144, 220, 168, 0.08)',
          }}>

          <h2 className="font-display text-2xl mb-1" style={{ color: '#e4f0e8' }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-sm mb-6" style={{ color: 'rgba(160, 200, 175, 0.6)' }}>
            {mode === 'login' ? 'Sign in to your farm dashboard' : 'Start monitoring your farm today'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5 tracking-wide"
                style={{ color: 'rgba(160, 200, 175, 0.7)' }}>
                Farmer Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your name"
                autoFocus
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  background: 'rgba(8, 22, 14, 0.6)',
                  border: '1px solid rgba(74, 144, 96, 0.25)',
                  color: '#e4f0e8',
                  caretColor: '#6eb888',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = 'rgba(110, 184, 136, 0.5)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74,144,96,0.12)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(74, 144, 96, 0.25)'; e.currentTarget.style.boxShadow = 'none'; }}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5 tracking-wide"
                style={{ color: 'rgba(160, 200, 175, 0.7)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-4 pr-11 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(8, 22, 14, 0.6)',
                    border: '1px solid rgba(74, 144, 96, 0.25)',
                    color: '#e4f0e8',
                    caretColor: '#6eb888',
                  }}
                  onFocus={e => { e.currentTarget.style.borderColor = 'rgba(110, 184, 136, 0.5)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74,144,96,0.12)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = 'rgba(74, 144, 96, 0.25)'; e.currentTarget.style.boxShadow = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-xs transition-opacity duration-150"
                  style={{ color: 'rgba(110, 184, 136, 0.6)' }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium mb-1.5 tracking-wide"
                  style={{ color: 'rgba(160, 200, 175, 0.7)' }}>
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full pl-4 pr-11 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                    style={{
                      background: 'rgba(8, 22, 14, 0.6)',
                      border: '1px solid rgba(74, 144, 96, 0.25)',
                      color: '#e4f0e8',
                      caretColor: '#6eb888',
                    }}
                    onFocus={e => { e.currentTarget.style.borderColor = 'rgba(110, 184, 136, 0.5)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74,144,96,0.12)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'rgba(74, 144, 96, 0.25)'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-xs transition-opacity duration-150"
                    style={{ color: 'rgba(110, 184, 136, 0.6)' }}
                    title={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs px-3 py-2.5 rounded-lg"
                style={{ background: 'rgba(192, 68, 40, 0.15)', color: '#e8907a', border: '1px solid rgba(192,68,40,0.2)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 relative overflow-hidden mt-2"
              style={{
                background: loading
                  ? 'rgba(48, 104, 68, 0.5)'
                  : 'linear-gradient(135deg, #265438 0%, #306844 50%, #3a7a52 100%)',
                color: loading ? 'rgba(212, 236, 220, 0.5)' : '#d4ecdc',
                border: '1px solid rgba(74, 144, 96, 0.3)',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(48, 104, 68, 0.3)',
                transform: loading ? 'scale(0.98)' : 'scale(1)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/>
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                  {mode === 'login' ? 'Entering your farm…' : 'Creating account…'}
                </span>
              ) : (
                mode === 'login' ? 'Enter Your Farm' : 'Create Account'
              )}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              className="text-xs transition-colors duration-150"
              style={{ color: 'rgba(110, 184, 136, 0.6)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(110, 184, 136, 0.9)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(110, 184, 136, 0.6)')}
            >
              {mode === 'login' ? 'New farmer? Create account →' : '← Back to login'}
            </button>
          </div>
        </div>

        {/* Demo hint */}
        <p className="text-center text-xs mt-5" style={{ color: 'rgba(110, 184, 136, 0.3)' }}>
          Demo: enter any name and a 4+ character password
        </p>
      </div>
    </div>
  );
}
