import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Swords, Zap, Skull, Shield } from 'lucide-react';
import { AZERTYKeyboard } from './AZERTYKeyboard';
import { audioCoach } from '../utils/audioCoach';
import { getArabicFingerInstruction, getCharKeyInfo } from '../utils/azertyLayout';
import confetti from 'canvas-confetti';

const BOSS_SPELLS_EN = [
  'thunderbolt', 'fireball', 'lightning', 'arcane', 'teleport',
  'frostbite', 'supernova', 'shadowbolt', 'blizzard', 'sanctuary'
];

const BOSS_SPELLS_FR = [
  'etincelle', 'lumiere', 'tonnerre', 'bouclier', 'tempete',
  'sortilege', 'pouvoir', 'explosion', 'enchantement', 'illusion'
];

interface BossDuelGameProps {
  lang: 'en' | 'fr';
  onUpdateStats: (wpm: number, acc: number, streak: number, score: number) => void;
}

export const BossDuelGame: React.FC<BossDuelGameProps> = ({ lang, onUpdateStats }) => {
  const spells = lang === 'fr' ? BOSS_SPELLS_FR : BOSS_SPELLS_EN;

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [bossHp, setBossHp] = useState<number>(100);
  const [spellIndex, setSpellIndex] = useState<number>(0);
  const [charIndex, setCharIndex] = useState<number>(0);
  const [pressedKey, setPressedKey] = useState<string | undefined>(undefined);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [totalKeys, setTotalKeys] = useState<number>(0);
  const [correctKeys, setCorrectKeys] = useState<number>(0);
  const [bossAttacking, setBossAttacking] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [victory, setVictory] = useState<boolean>(false);

  const startTimeRef = useRef<number>(0);
  const currentSpell = spells[spellIndex % spells.length];
  const activeChar = currentSpell[charIndex];

  const startDuel = () => {
    setIsPlaying(true);
    setGameOver(false);
    setVictory(false);
    setPlayerHp(100);
    setBossHp(100);
    setSpellIndex(0);
    setCharIndex(0);
    setScore(0);
    setStreak(0);
    setTotalKeys(0);
    setCorrectKeys(0);
    startTimeRef.current = Date.now();
    audioCoach.speakArabic('بدأت معركة الساحر! اكتب التعاويذ بسرعة قبل أن يهاجمك الساحر الشريرة!');
  };

  // Boss Attack Timer Loop
  useEffect(() => {
    if (!isPlaying || gameOver || victory) return;

    const interval = setInterval(() => {
      // Boss launches an attack every 4 seconds
      setBossAttacking(true);
      audioCoach.playExplosionSound();
      setPlayerHp((hp) => {
        const newHp = Math.max(0, hp - 12);
        if (newHp <= 0) {
          setGameOver(true);
          setIsPlaying(false);
          audioCoach.coachGameOver();
        }
        return newHp;
      });
      setTimeout(() => setBossAttacking(false), 500);
    }, 4200);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, victory]);

  // Handle Typing Input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver || victory) return;
      if (e.key === 'Tab' || e.key === 'Alt' || e.key === 'Control') return;

      setPressedKey(e.code);
      setTimeout(() => setPressedKey(undefined), 150);

      const pressedChar = e.key;
      const expectedChar = currentSpell[charIndex];

      setTotalKeys((tk) => tk + 1);

      if (pressedChar.toLowerCase() === expectedChar.toLowerCase()) {
        // Correct Char
        audioCoach.playSpellCastSound();
        setCorrectKeys((ck) => ck + 1);
        setScore((s) => s + 15);
        setStreak((s) => {
          const nextS = s + 1;
          if (nextS % 10 === 0) {
            audioCoach.coachCorrectStreak();
          }
          return nextS;
        });

        if (charIndex + 1 >= currentSpell.length) {
          // Spell completed! Attack Boss
          audioCoach.playLaserSound();
          setBossHp((bhp) => {
            const nextBhp = Math.max(0, bhp - 20);
            if (nextBhp <= 0) {
              setVictory(true);
              setIsPlaying(false);
              audioCoach.coachLevelWin();
              confetti({ particleCount: 80, spread: 80, origin: { y: 0.4 } });
            }
            return nextBhp;
          });
          setCharIndex(0);
          setSpellIndex((si) => si + 1);
        } else {
          setCharIndex((ci) => ci + 1);
        }
      } else {
        // Mistake
        audioCoach.playKeyPressSound(false);
        setStreak(0);
        const info = getCharKeyInfo(expectedChar);
        if (info) {
          audioCoach.coachMistake(expectedChar, info.finger);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver, victory, currentSpell, charIndex]);

  // Stats Callback
  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Battle Visual Arena */}
      <div className="relative w-full h-[320px] bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between p-6">
        {/* Health Bars HUD */}
        <div className="grid grid-cols-2 gap-6 w-full z-10">
          {/* Player HP */}
          <div className="flex flex-col gap-1.5 p-3 bg-slate-900/80 border border-slate-800 rounded-xl backdrop-blur">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-emerald-400 flex items-center gap-1"><Shield className="w-4 h-4" /> اللاعب</span>
              <span className="font-mono text-white">{playerHp}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${playerHp}%` }}
              />
            </div>
          </div>

          {/* Boss HP */}
          <div className="flex flex-col gap-1.5 p-3 bg-slate-900/80 border border-slate-800 rounded-xl backdrop-blur">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-rose-400 flex items-center gap-1"><Skull className="w-4 h-4" /> الساحر الشرير</span>
              <span className="font-mono text-white">{bossHp}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden border border-slate-700">
              <div
                className="h-full bg-rose-500 transition-all duration-300"
                style={{ width: `${bossHp}%` }}
              />
            </div>
          </div>
        </div>

        {/* Characters Battle Ground */}
        <div className="relative flex justify-between items-center px-12 z-10 my-auto">
          {/* Player Wizard */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 border border-indigo-400 flex items-center justify-center text-indigo-300 shadow-lg glow-indigo">
              <Zap className="w-10 h-10 animate-pulse" />
            </div>
            <span className="text-xs font-bold text-slate-300 mt-2">البطل</span>
          </div>

          {/* Spell Typing Display */}
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-indigo-400 font-semibold flex items-center gap-1">
              <Swords className="w-4 h-4" /> اكتب التعويذة لإطلاق السحر:
            </span>
            <div className="px-6 py-3 bg-slate-900/90 border-2 border-indigo-500/50 rounded-2xl text-2xl font-mono font-bold shadow-2xl tracking-wider">
              <span className="text-emerald-400 underline">{currentSpell.slice(0, charIndex)}</span>
              <span className="text-white">{currentSpell.slice(charIndex)}</span>
            </div>
          </div>

          {/* Boss Enemy */}
          <div className={`flex flex-col items-center transition-transform ${bossAttacking ? 'scale-125 text-rose-500' : ''}`}>
            <div className="w-16 h-16 rounded-2xl bg-rose-950/40 border border-rose-500/40 flex items-center justify-center text-rose-400 shadow-lg glow-rose">
              <Skull className="w-10 h-10" />
            </div>
            <span className="text-xs font-bold text-rose-300 mt-2">الساحر</span>
          </div>
        </div>

        {/* Start / End Overlay */}
        {(!isPlaying || gameOver || victory) && (
          <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            {victory ? (
              <>
                <h3 className="text-3xl font-bold text-emerald-400 mb-2">انتصار ساحق! ⚔️</h3>
                <p className="text-xs text-slate-300 mb-4">لقد هزمت الساحر الشرير باستخدام مهارات الكتابة السريعة على AZERTY!</p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition"
                >
                  <RotateCcw className="w-4 h-4" /> معركة جديدة
                </button>
              </>
            ) : gameOver ? (
              <>
                <h3 className="text-3xl font-bold text-rose-400 mb-2">هزيمة في المعركة!</h3>
                <p className="text-xs text-slate-300 mb-4">تمكن الساحر من استهدافك. تدرّب أكثر لرفع سرعة الأصابع!</p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-lg transition"
                >
                  <RotateCcw className="w-4 h-4" /> حاول مرة أخرى
                </button>
              </>
            ) : (
              <>
                <Swords className="w-12 h-12 text-indigo-400 mb-2" />
                <h3 className="text-2xl font-bold text-white mb-2">معركة الساحر أزيرتي</h3>
                <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
                  اكتب الكلمات والتعاويذ بسرعة فائقة لإلحاق الضرر بالساحر قبل أن ينفذ هجماته!
                </p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base rounded-xl shadow-xl transition transform hover:scale-105"
                >
                  <Play className="w-5 h-5 fill-current" /> خوض المعركة الآن
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Dynamic Visual Keyboard */}
      <AZERTYKeyboard activeChar={isPlaying ? activeChar : undefined} pressedKey={pressedKey} />

      {/* Arabic Coach Voice Guidance Box */}
      {isPlaying && activeChar && (
        <div className="w-full bg-slate-900/60 border border-slate-800 p-3 rounded-xl text-center text-xs text-indigo-300 font-medium">
          💡 {getArabicFingerInstruction(activeChar)}
        </div>
      )}
    </div>
  );
};
