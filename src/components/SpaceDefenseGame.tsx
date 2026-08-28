import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { AZERTYKeyboard } from './AZERTYKeyboard';
import { audioCoach } from '../utils/audioCoach';
import { getArabicFingerInstruction, getCharKeyInfo } from '../utils/azertyLayout';
import confetti from 'canvas-confetti';

interface WordItem {
  id: string;
  word: string;
  typed: string;
  x: number; // percentage width 10-80%
  y: number; // percentage height 0-85%
  speed: number;
}

const ENGLISH_WORDS = [
  'azerty', 'space', 'laser', 'shield', 'speed', 'target', 'system', 'matrix',
  'finger', 'touch', 'master', 'defender', 'rocket', 'arcade', 'galaxy',
  'cyber', 'energy', 'future', 'button', 'keyboard', 'typing', 'power'
];

const FRENCH_WORDS = [
  'clavier', 'vitesse', 'touche', 'azerty', 'espace', 'laser', 'bouclier',
  'doigt', 'maitre', 'monde', 'etoile', 'etoiles', 'futur', 'jouer', 'niveau',
  'agile', 'presse', 'moteur', 'ecran', 'rapide', 'pratic', 'gagner'
];

interface SpaceDefenseGameProps {
  lang: 'en' | 'fr';
  onUpdateStats: (wpm: number, acc: number, streak: number, score: number) => void;
}

export const SpaceDefenseGame: React.FC<SpaceDefenseGameProps> = ({ lang, onUpdateStats }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [health, setHealth] = useState<number>(100);
  const [words, setWords] = useState<WordItem[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [totalKeys, setTotalKeys] = useState<number>(0);
  const [correctKeys, setCorrectKeys] = useState<number>(0);
  const [pressedKey, setPressedKey] = useState<string | undefined>(undefined);
  const [activeWordId, setActiveWordId] = useState<string | null>(null);

  const startTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  const wordList = lang === 'fr' ? FRENCH_WORDS : ENGLISH_WORDS;

  // Active character target for the virtual keyboard
  const activeWord = words.find((w) => w.id === activeWordId) || words[0];
  const activeChar = activeWord ? activeWord.word[activeWord.typed.length] : undefined;

  // Spawn a new meteor word
  const spawnWord = useCallback(() => {
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    const newWordItem: WordItem = {
      id: Math.random().toString(36).substring(2, 9),
      word: randomWord,
      typed: '',
      x: Math.floor(Math.random() * 65) + 15,
      y: 5,
      speed: 0.08 + Math.random() * 0.07,
    };
    setWords((prev) => [...prev, newWordItem]);
  }, [wordList]);

  // Start game
  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setHealth(100);
    setStreak(0);
    setTotalKeys(0);
    setCorrectKeys(0);
    setWords([]);
    setActiveWordId(null);
    startTimeRef.current = Date.now();
    audioCoach.speakArabic('بدأت المعركة الفضائية! دمر النيازك بقرع الحروف المناسبة.');
    spawnWord();
  };

  // Main game loop (Meteor descending logic)
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    let lastSpawnTime = Date.now();

    const updateGame = () => {
      const now = Date.now();

      // Periodically spawn words
      if (now - lastSpawnTime > 2500) {
        spawnWord();
        lastSpawnTime = now;
      }

      setWords((prevWords) => {
        let healthLoss = 0;
        const updated = prevWords
          .map((w) => ({
            ...w,
            y: w.y + w.speed,
          }))
          .filter((w) => {
            if (w.y >= 85) {
              healthLoss += 15;
              audioCoach.playExplosionSound();
              return false;
            }
            return true;
          });

        if (healthLoss > 0) {
          setHealth((h) => {
            const newHealth = Math.max(0, h - healthLoss);
            if (newHealth <= 0) {
              setGameOver(true);
              setIsPlaying(false);
              audioCoach.coachGameOver();
            }
            return newHealth;
          });
          setStreak(0);
        }

        return updated;
      });

      animationFrameRef.current = requestAnimationFrame(updateGame);
    };

    animationFrameRef.current = requestAnimationFrame(updateGame);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, gameOver, spawnWord]);

  // Handle global physical keydown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver) return;
      if (e.key === 'Tab' || e.key === 'Alt' || e.key === 'Control') return;

      setPressedKey(e.code);
      setTimeout(() => setPressedKey(undefined), 150);

      const pressedChar = e.key;

      setTotalKeys((tk) => tk + 1);

      setWords((prevWords) => {
        if (prevWords.length === 0) return prevWords;

        // Pick target word (current active or matching first char)
        let targetIndex = prevWords.findIndex((w) => w.id === activeWordId);
        if (targetIndex === -1) {
          targetIndex = prevWords.findIndex((w) => w.word[0].toLowerCase() === pressedChar.toLowerCase());
        }

        if (targetIndex !== -1) {
          const target = prevWords[targetIndex];
          const expectedChar = target.word[target.typed.length];

          if (expectedChar.toLowerCase() === pressedChar.toLowerCase()) {
            // Correct keypress
            audioCoach.playLaserSound();
            setCorrectKeys((ck) => ck + 1);
            setStreak((s) => {
              const newS = s + 1;
              if (newS % 10 === 0) {
                audioCoach.coachCorrectStreak();
              }
              return newS;
            });

            const nextTyped = target.typed + expectedChar;
            if (nextTyped.length === target.word.length) {
              // Word destroyed!
              audioCoach.playExplosionSound();
              setScore((s) => s + target.word.length * 10);
              setActiveWordId(null);
              confetti({ particleCount: 20, spread: 60, origin: { y: 0.4 } });
              return prevWords.filter((_, idx) => idx !== targetIndex);
            } else {
              // Partial typing match
              setActiveWordId(target.id);
              const copy = [...prevWords];
              copy[targetIndex] = { ...target, typed: nextTyped };
              return copy;
            }
          }
        }

        // Mistake handled here
        audioCoach.playKeyPressSound(false);
        setStreak(0);
        if (activeChar) {
          const info = getCharKeyInfo(activeChar);
          if (info) {
            audioCoach.coachMistake(activeChar, info.finger);
          }
        }
        return prevWords;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver, activeWordId, activeChar]);

  // Update real-time stats back to parent
  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Game Stage Arena */}
      <div className="relative w-full h-[360px] bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between p-4">
        {/* Starfield background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

        {/* Top HUD */}
        <div className="relative z-10 flex justify-between items-center bg-slate-900/70 border border-slate-800 px-4 py-2 rounded-xl backdrop-blur">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-300">درع الدفاع:</span>
            <div className="w-32 bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-300 ${
                  health > 50 ? 'bg-emerald-500' : health > 25 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${health}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-white">{health}%</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-indigo-400">النقاط: <strong className="text-white text-base">{score}</strong></span>
          </div>
        </div>

        {/* Falling Meteorites Layer */}
        <div className="relative flex-1 w-full">
          {words.map((w) => {
            const isTarget = w.id === activeWordId || words[0]?.id === w.id;
            return (
              <div
                key={w.id}
                style={{ left: `${w.x}%`, top: `${w.y}%` }}
                className={`absolute transform -translate-x-1/2 flex flex-col items-center transition-all duration-75 ${
                  isTarget ? 'scale-110 z-20' : 'z-10'
                }`}
              >
                <div
                  className={`px-3 py-1.5 rounded-xl border text-base font-mono font-bold shadow-lg backdrop-blur ${
                    isTarget
                      ? 'bg-indigo-950/90 border-indigo-400 text-indigo-300 ring-2 ring-indigo-400 glow-indigo'
                      : 'bg-slate-900/80 border-slate-700 text-slate-200'
                  }`}
                >
                  <span className="text-emerald-400 underline">{w.typed}</span>
                  <span className="text-slate-100">{w.word.slice(w.typed.length)}</span>
                </div>
                <div className="w-1.5 h-4 bg-gradient-to-b from-indigo-500 to-transparent rounded-full opacity-60 animate-pulse mt-0.5" />
              </div>
            );
          })}
        </div>

        {/* Bottom Defense Base Line */}
        <div className="relative z-10 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-full shadow-lg shadow-indigo-500/50" />

        {/* Start / Game Over Overlay */}
        {(!isPlaying || gameOver) && (
          <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            {gameOver ? (
              <>
                <h2 className="text-3xl font-bold text-rose-400 mb-2 flex items-center gap-2">
                  <ShieldAlert className="w-8 h-8" /> انتهت اللعبة
                </h2>
                <p className="text-slate-300 text-sm mb-4">
                  تم اختراق قاعدة الدفاع الفضائي! مجموع النقاط: <span className="text-indigo-400 font-mono font-bold">{score}</span>
                </p>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-105"
                >
                  <RotateCcw className="w-5 h-5" />
                  إعادة المحاولة
                </button>
              </>
            ) : (
              <>
                <div className="w-14 h-14 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-2xl flex items-center justify-center mb-3 shadow-lg">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">لعبة الدفاع الفضائي أزيرتي</h2>
                <p className="text-slate-400 text-xs max-w-md mb-6 leading-relaxed">
                  سوف تهبط كلمات باللغة {lang === 'fr' ? 'الفرنسية' : 'الإنجليزية'}. اكتب الحروف بدقة وسرعة دون النظر إلى لوحة المفاتيح. استمع لنصائح المدرب الصوتي العربي!
                </p>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base rounded-xl shadow-xl transition-all transform hover:scale-105"
                >
                  <Play className="w-5 h-5 fill-current" />
                  ابدأ اللعب الآن
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Dynamic Visual AZERTY Keyboard Helper */}
      <AZERTYKeyboard activeChar={activeChar} pressedKey={pressedKey} />

      {/* Arabic Coach Voice Guidance Box */}
      {activeChar && (
        <div className="w-full bg-slate-900/60 border border-slate-800 p-3 rounded-xl text-center text-xs text-indigo-300 font-medium">
          💡 {getArabicFingerInstruction(activeChar)}
        </div>
      )}
    </div>
  );
};
