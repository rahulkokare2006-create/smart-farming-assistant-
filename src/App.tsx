import { useState, useEffect } from 'react';
import type { User, Screen } from './data/types';
import LoginScreen from './screens/LoginScreen';
import IntroScreen from './screens/IntroScreen';
import LeafToDataTransition from './components/LeafToDataTransition';
import DashboardScreen from './screens/DashboardScreen';
import { PiProvider } from './context/PiContext';

interface Session {
  name: string;
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem('sfa_session');
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function saveSession(user: User) {
  localStorage.setItem('sfa_session', JSON.stringify({ name: user.name }));
}

function clearSession() {
  localStorage.removeItem('sfa_session');
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [user, setUser] = useState<User | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  // Restore session
  useEffect(() => {
    const session = loadSession();
    if (session?.name) {
      setUser({ name: session.name });
      setScreen('dashboard');
    }
  }, []);

  function handleLogin(u: User) {
    setUser(u);
    saveSession(u);
    setTransitioning(true);
    setTimeout(() => {
      setScreen('intro');
      setTransitioning(false);
    }, 300);
  }

  function handleIntroDone() {
    setTransitioning(true);
    setTimeout(() => {
      setScreen('transition');
      setTransitioning(false);
    }, 300);
  }

  function handleTransitionDone() {
    setTransitioning(true);
    setTimeout(() => {
      setScreen('dashboard');
      setTransitioning(false);
    }, 300);
  }

  function handleReplayIntro() {
    setTransitioning(true);
    setTimeout(() => {
      setScreen('intro');
      setTransitioning(false);
    }, 300);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
    setTransitioning(true);
    setTimeout(() => {
      setScreen('login');
      setTransitioning(false);
    }, 300);
  }

  return (
    <PiProvider>
      <div
        className="size-full"
        style={{
          opacity: transitioning ? 0 : 1,
          transition: 'opacity 0.3s ease',
        }}
      >
        {screen === 'login' && (
          <LoginScreen onLogin={handleLogin} />
        )}

        {screen === 'intro' && user && (
          <IntroScreen farmerName={user.name} onComplete={handleIntroDone} />
        )}

        {screen === 'transition' && (
          <LeafToDataTransition onComplete={handleTransitionDone} />
        )}

        {screen === 'dashboard' && user && (
          <DashboardScreen user={user} onLogout={handleLogout} onReplayIntro={handleReplayIntro} />
        )}
      </div>
    </PiProvider>
  );
}
