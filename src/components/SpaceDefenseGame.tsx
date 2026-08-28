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
  x: number;
  y: number;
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

  const activeWord = words.find((w) => w.id === activeWordId) || words[0];
  const activeChar = activeWord ? activeWord.word[activeWord.typed.length] : undefined;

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

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    let lastSpawnTime = Date.now();

    const updateGame = () => {
      const now = Date.now();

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

        let targetIndex = prevWords.findIndex((w) => w.id === activeWordId);
        if (targetIndex === -1) {
          targetIndex = prevWords.findIndex((w) => w.word[0].toLowerCase() === pressedChar.toLowerCase());
        }

        if (targetIndex !== -1) {
          const target = prevWords[targetIndex];
          const expectedChar = target.word[target.typed.length];

          if (expectedChar.toLowerCase() === pressedChar.toLowerCase()) {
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
              audioCoach.playExplosionSound();
              setScore((s) => s + target.word.length * 10);
              setActiveWordId(null);
              confetti({ particleCount: 20, spread: 60, origin: { y: 0.4 } });
              return prevWords.filter((_, idx) => idx !== targetIndex);
            } else {
              setActiveWordId(target.id);
              const copy = [...prevWords];
              copy[targetIndex] = { ...target, typed: nextTyped };
              return copy;
            }
          }
        }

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

  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Editorial Structural Arena */}
      <div className="relative w-full h-[360px] bg-[#12151A] border border-[#C8C0B2]/30 flex flex-col justify-between p-4">
        {/* Editorial Top HUD */}
        <div className="relative z-10 flex justify-between items-center bg-[#162B4D] border border-[#C8C0B2]/30 px-4 py-2">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-4 h-4 text-[#EDE8DF]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#C8C0B2]">درع الدفاع:</span>
            <div className="w-32 bg-[#12151A] h-2.5 border border-[#C8C0B2]/30">
              <div
                className="h-full bg-[#EDE8DF] transition-all duration-300"
                style={{ width: `${health}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-[#EDE8DF]">{health}%</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-[#C8C0B2]">النقاط: <strong className="text-[#EDE8DF] text-sm">{score}</strong></span>
          </div>
        </div>

        {/* Falling Words Layer */}
        <div className="relative flex-1 w-full">
          {words.map((w) => {
            const isTarget = w.id === activeWordId || words[0]?.id === w.id;
            return (
              <div
                key={w.id}
                style={{ left: `${w.x}%`, top: `${w.y}%` }}
                className={`absolute transform -translate-x-1/2 flex flex-col items-center transition-all duration-75 ${
                  isTarget ? 'z-20' : 'z-10'
                }`}
              >
                <div
                  className={`px-3 py-1 border text-sm font-mono font-bold tracking-wider ${
                    isTarget
                      ? 'bg-[#EDE8DF] text-[#162B4D] border-[#EDE8DF]'
                      : 'bg-[#162B4D] border-[#C8C0B2]/40 text-[#EDE8DF]'
                  }`}
                >
                  <span className={isTarget ? 'underline font-extrabold' : 'text-[#C8C0B2]'}>{w.typed}</span>
                  <span>{w.word.slice(w.typed.length)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Editorial Structural Base Line */}
        <div className="relative z-10 w-full h-1 bg-[#EDE8DF]" />

        {/* Overlay */}
        {(!isPlaying || gameOver) && (
          <div className="absolute inset-0 z-30 bg-[#12151A]/95 flex flex-col items-center justify-center p-6 text-center border border-[#C8C0B2]/30">
            {gameOver ? (
              <>
                <h2 className="text-2xl font-mono font-bold text-[#EDE8DF] mb-2 uppercase tracking-wide">
                  انتهت اللعبة
                </h2>
                <p className="text-[#C8C0B2] text-xs font-mono mb-6">
                  مجموع النقاط: <span className="text-[#EDE8DF] font-bold">{score}</span>
                </p>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <RotateCcw className="w-4 h-4" /> إعادة المحاولة
                </button>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-[#162B4D] border border-[#C8C0B2]/40 text-[#EDE8DF] flex items-center justify-center mb-3">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-mono font-bold text-[#EDE8DF] mb-2 uppercase tracking-wide">الدفاع الفضائي — AZERTY</h2>
                <p className="text-[#C8C0B2] text-xs max-w-md mb-6 leading-relaxed">
                  اكتب الكلمات باللغة {lang === 'fr' ? 'الفرنسية' : 'الإنجليزية'} فور هبوطها. ركّز على موضع الأصابع واستمع لإرشادات المدرب الصوتي العربي.
                </p>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-8 py-3 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <Play className="w-4 h-4 fill-current" /> ابدأ اللعب
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <AZERTYKeyboard activeChar={activeChar} pressedKey={pressedKey} />

      {activeChar && (
        <div className="w-full bg-[#162B4D]/30 border border-[#C8C0B2]/20 p-2.5 text-center text-xs text-[#E2DCD0] font-mono">
          💡 {getArabicFingerInstruction(activeChar)}
        </div>
      )}
    </div>
  );
};
