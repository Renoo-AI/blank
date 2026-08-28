import { useState, useEffect, useCallback } from 'react';
import { Header, type GameMode, type Language } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { SpaceDefenseGame } from './components/SpaceDefenseGame';
import { FingerDojoGame } from './components/FingerDojoGame';
import { BossDuelGame } from './components/BossDuelGame';
import { audioCoach } from './utils/audioCoach';

export function App() {
  const [mode, setMode] = useState<GameMode>('space');
  const [lang, setLang] = useState<Language>('en');
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [soundFxEnabled, setSoundFxEnabled] = useState<boolean>(true);

  // Stats State
  const [wpm, setWpm] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(100);
  const [streak, setStreak] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('azerty_touch_high_score');
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  // Welcome Coach Voice Line on load
  useEffect(() => {
    audioCoach.coachWelcome();
  }, []);

  const handleUpdateStats = useCallback((newWpm: number, newAcc: number, newStreak: number, newScore: number) => {
    setWpm(newWpm);
    setAccuracy(newAcc);
    setStreak(newStreak);
    setScore(newScore);

    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('azerty_touch_high_score', newScore.toString());
    }
  }, [highScore]);

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    audioCoach.setEnabled(next);
  };

  const toggleSoundFx = () => {
    const next = !soundFxEnabled;
    setSoundFxEnabled(next);
    audioCoach.setMuteFx(!next);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center pb-12 select-none" dir="rtl">
      {/* Navbar Header */}
      <Header
        currentMode={mode}
        onSelectMode={(m) => setMode(m)}
        lang={lang}
        onSelectLang={(l) => setLang(l)}
        voiceEnabled={voiceEnabled}
        onToggleVoice={toggleVoice}
        soundFxEnabled={soundFxEnabled}
        onToggleSoundFx={toggleSoundFx}
      />

      {/* Main Dashboard Stats Bar */}
      <StatsBar
        wpm={wpm}
        accuracy={accuracy}
        streak={streak}
        score={score}
        highScore={highScore}
      />

      {/* Active Game Mode Render */}
      <main className="w-full max-w-6xl px-4 mt-2 flex-1">
        {mode === 'space' && (
          <SpaceDefenseGame lang={lang} onUpdateStats={handleUpdateStats} />
        )}
        {mode === 'dojo' && (
          <FingerDojoGame lang={lang} onUpdateStats={handleUpdateStats} />
        )}
        {mode === 'boss' && (
          <BossDuelGame lang={lang} onUpdateStats={handleUpdateStats} />
        )}
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-xs text-slate-500 text-center">
        AZERTY Touch Typing Arcade • 100% Free & No Registration • Arabic Audio Coach
      </footer>
    </div>
  );
}

export default App;
