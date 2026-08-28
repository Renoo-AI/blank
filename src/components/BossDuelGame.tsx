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

  useEffect(() => {
    if (!isPlaying || gameOver || victory) return;

    const interval = setInterval(() => {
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

  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Editorial Structural Arena */}
      <div className="relative w-full h-[320px] bg-[#12151A] border border-[#C8C0B2]/30 flex flex-col justify-between p-6">
        {/* Health HUD */}
        <div className="grid grid-cols-2 gap-6 w-full z-10">
          <div className="flex flex-col gap-1.5 p-3 bg-[#162B4D]/60 border border-[#C8C0B2]/30">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#EDE8DF] flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> اللاعب</span>
              <span className="font-bold text-[#EDE8DF]">{playerHp}%</span>
            </div>
            <div className="w-full bg-[#12151A] h-2 border border-[#C8C0B2]/20">
              <div
                className="h-full bg-[#EDE8DF] transition-all duration-300"
                style={{ width: `${playerHp}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 p-3 bg-[#162B4D]/60 border border-[#C8C0B2]/30">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#C8C0B2] flex items-center gap-1"><Skull className="w-3.5 h-3.5" /> الساحر الشرير</span>
              <span className="font-bold text-[#C8C0B2]">{bossHp}%</span>
            </div>
            <div className="w-full bg-[#12151A] h-2 border border-[#C8C0B2]/20">
              <div
                className="h-full bg-[#C8C0B2] transition-all duration-300"
                style={{ width: `${bossHp}%` }}
              />
            </div>
          </div>
        </div>

        {/* Battle Characters */}
        <div className="relative flex justify-between items-center px-12 z-10 my-auto">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-[#162B4D] border border-[#EDE8DF] flex items-center justify-center text-[#EDE8DF]">
              <Zap className="w-8 h-8" />
            </div>
            <span className="text-xs font-mono font-bold text-[#EDE8DF] mt-2">البطل</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-[#C8C0B2] font-mono flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" /> التعويذة المطلوبة:
            </span>
            <div className="px-6 py-2.5 bg-[#162B4D] border border-[#EDE8DF] text-xl font-mono font-bold tracking-wider">
              <span className="text-[#EDE8DF] underline">{currentSpell.slice(0, charIndex)}</span>
              <span className="text-[#C8C0B2]">{currentSpell.slice(charIndex)}</span>
            </div>
          </div>

          <div className={`flex flex-col items-center transition-transform ${bossAttacking ? 'scale-110' : ''}`}>
            <div className="w-14 h-14 bg-[#12151A] border border-[#C8C0B2]/40 flex items-center justify-center text-[#C8C0B2]">
              <Skull className="w-8 h-8" />
            </div>
            <span className="text-xs font-mono font-bold text-[#C8C0B2] mt-2">الساحر</span>
          </div>
        </div>

        {/* Overlay */}
        {(!isPlaying || gameOver || victory) && (
          <div className="absolute inset-0 z-30 bg-[#12151A]/95 flex flex-col items-center justify-center p-6 text-center border border-[#C8C0B2]/30">
            {victory ? (
              <>
                <h3 className="text-2xl font-mono font-bold text-[#EDE8DF] mb-2 uppercase tracking-wide">انتصار ساحق</h3>
                <p className="text-xs text-[#C8C0B2] font-mono mb-6">لقد هزمت الساحر الشرير باستخدام مهارات الكتابة السريعة على AZERTY!</p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <RotateCcw className="w-4 h-4" /> معركة جديدة
                </button>
              </>
            ) : gameOver ? (
              <>
                <h3 className="text-2xl font-mono font-bold text-[#EDE8DF] mb-2 uppercase tracking-wide">هزيمة في المعركة</h3>
                <p className="text-xs text-[#C8C0B2] font-mono mb-6">تدرّب أكثر لرفع سرعة الأصابع على لوحة AZERTY!</p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <RotateCcw className="w-4 h-4" /> حاول مرة أخرى
                </button>
              </>
            ) : (
              <>
                <Swords className="w-10 h-10 text-[#EDE8DF] mb-2" />
                <h3 className="text-xl font-mono font-bold text-[#EDE8DF] mb-2 uppercase tracking-wide">معركة الساحر — AZERTY</h3>
                <p className="text-xs text-[#C8C0B2] max-w-md mb-6 leading-relaxed">
                  اكتب التعاويذ بسرعة فائقة لإلحاق الضرر بالساحر قبل أن يشن هجماته.
                </p>
                <button
                  onClick={startDuel}
                  className="flex items-center gap-2 px-8 py-3 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <Play className="w-4 h-4 fill-current" /> خوض المعركة
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <AZERTYKeyboard activeChar={isPlaying ? activeChar : undefined} pressedKey={pressedKey} />

      {isPlaying && activeChar && (
        <div className="w-full bg-[#162B4D]/30 border border-[#C8C0B2]/20 p-2.5 text-center text-xs text-[#E2DCD0] font-mono">
          💡 {getArabicFingerInstruction(activeChar)}
        </div>
      )}
    </div>
  );
};
