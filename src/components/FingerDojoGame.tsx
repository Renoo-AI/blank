import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { AZERTYKeyboard } from './AZERTYKeyboard';
import { audioCoach } from '../utils/audioCoach';
import { getArabicFingerInstruction, getCharKeyInfo } from '../utils/azertyLayout';
import confetti from 'canvas-confetti';

interface Drill {
  id: string;
  titleAr: string;
  titleFr: string;
  descriptionAr: string;
  targetText: string;
}

const DRILLS_EN: Drill[] = [
  {
    id: 'home-row',
    titleAr: 'تمرين الصف الأوسط (Home Row)',
    titleFr: 'Ligne de base (Home Row)',
    descriptionAr: 'ضع أصابعك على QSDF لليد اليسرى و JKLM لليد اليمنى.',
    targetText: 'qsdf jklm qsdf jklm fjdk slam qsd jkl',
  },
  {
    id: 'top-row',
    titleAr: 'تمرين الصف العلوي (Top Row)',
    titleFr: 'Ligne supérieure',
    descriptionAr: 'تدرّب على صعود الأصابع للصف العلوي (AZERTY UIOP).',
    targetText: 'azert yuiop qzse edrf tgyh ujik olpm',
  },
  {
    id: 'bottom-row',
    titleAr: 'تمرين الصف السفلي (Bottom Row)',
    titleFr: 'Ligne inférieure',
    descriptionAr: 'تدرّب على نزول الأصابع للصف السفلي (WXCV BN).',
    targetText: 'wxcv bn wxcv bn qsdf wxcv jklm bn',
  },
  {
    id: 'full-words',
    titleAr: 'تحدي الكلمات الكاملة',
    titleFr: 'Mots complets',
    descriptionAr: 'اكتب كلمات كاملة بانسيابية وبدون النظر للوحة المفاتيح.',
    targetText: 'quick brown fox jumps over the lazy dog',
  },
];

const DRILLS_FR: Drill[] = [
  {
    id: 'home-row-fr',
    titleAr: 'الأنماط الفرنسية للصف الأوسط',
    titleFr: 'Motifs français ligne de base',
    descriptionAr: 'تمرين مكثف على حروف QSDF JKLM باللغة الفرنسية.',
    targetText: 'qsdf jklm la salle des sacs la malle',
  },
  {
    id: 'accents-fr',
    titleAr: 'تمرين الحركات والنبرات الفرنسية (é è à ç)',
    titleFr: 'Exercice des accents français (é è à ç)',
    descriptionAr: 'تدرّب على مكان الحركات é è à ç في الصف الرقمي لأزيرتي.',
    targetText: 'été élève café la leçon à la plage',
  },
  {
    id: 'fr-sentences',
    titleAr: 'جمل فرنسية متكاملة',
    titleFr: 'Phrases complètes en français',
    descriptionAr: 'تمرين شامل لرفع سرعة ودقة الكتابة بالفرنسية.',
    targetText: 'le petit chat dort sur le clavier azerty rapide',
  },
];

interface FingerDojoGameProps {
  lang: 'en' | 'fr';
  onUpdateStats: (wpm: number, acc: number, streak: number, score: number) => void;
}

export const FingerDojoGame: React.FC<FingerDojoGameProps> = ({ lang, onUpdateStats }) => {
  const drills = lang === 'fr' ? DRILLS_FR : DRILLS_EN;

  const [selectedDrillIndex, setSelectedDrillIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [pressedKey, setPressedKey] = useState<string | undefined>(undefined);
  const [correctKeys, setCorrectKeys] = useState<number>(0);
  const [totalKeys, setTotalKeys] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const startTimeRef = useRef<number>(0);
  const currentDrill = drills[selectedDrillIndex] || drills[0];
  const activeChar = currentDrill.targetText[currentIndex];

  const startDrill = () => {
    setIsPlaying(true);
    setIsCompleted(false);
    setCurrentIndex(0);
    setCorrectKeys(0);
    setTotalKeys(0);
    setStreak(0);
    setScore(0);
    startTimeRef.current = Date.now();
    audioCoach.speakArabic(`بدأ تمرين ${currentDrill.titleAr}. ركز على الأصابع المحددة.`);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isCompleted) return;
      if (e.key === 'Tab' || e.key === 'Alt' || e.key === 'Control') return;

      setPressedKey(e.code);
      setTimeout(() => setPressedKey(undefined), 150);

      const pressedChar = e.key;
      const expectedChar = currentDrill.targetText[currentIndex];

      setTotalKeys((tk) => tk + 1);

      if (pressedChar === expectedChar || (expectedChar === ' ' && e.code === 'Space')) {
        audioCoach.playKeyPressSound(true);
        setCorrectKeys((ck) => ck + 1);
        setScore((s) => s + 10);
        setStreak((s) => {
          const nextS = s + 1;
          if (nextS % 10 === 0) {
            audioCoach.coachCorrectStreak();
          }
          return nextS;
        });

        if (currentIndex + 1 >= currentDrill.targetText.length) {
          setIsCompleted(true);
          setIsPlaying(false);
          audioCoach.coachLevelWin();
          confetti({ particleCount: 50, spread: 70, origin: { y: 0.5 } });
        } else {
          setCurrentIndex((idx) => idx + 1);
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
  }, [isPlaying, isCompleted, currentIndex, currentDrill]);

  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Drill Selector Tabs */}
      <div className="flex flex-wrap justify-center gap-1 w-full max-w-3xl">
        {drills.map((d, index) => (
          <button
            key={d.id}
            onClick={() => {
              setSelectedDrillIndex(index);
              setIsPlaying(false);
              setIsCompleted(false);
            }}
            className={`px-4 py-2 text-xs font-mono border transition-colors ${
              selectedDrillIndex === index
                ? 'bg-[#162B4D] text-[#EDE8DF] border-[#EDE8DF] font-bold'
                : 'bg-[#12151A] text-[#C8C0B2] border-[#C8C0B2]/20 hover:text-[#EDE8DF]'
            }`}
          >
            {d.titleAr}
          </button>
        ))}
      </div>

      {/* Main Practice Arena */}
      <div className="relative w-full max-w-4xl min-h-[160px] bg-[#12151A] border border-[#C8C0B2]/30 p-6 flex flex-col justify-between">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#EDE8DF]" />
            <h3 className="text-sm font-mono font-bold text-[#EDE8DF]">{currentDrill.titleAr}</h3>
          </div>
          <span className="text-xs text-[#C8C0B2]">{currentDrill.descriptionAr}</span>
        </div>

        {/* Target Text */}
        <div className="flex flex-wrap items-center justify-center gap-1 font-mono text-xl md:text-2xl py-6 bg-[#162B4D]/30 border border-[#C8C0B2]/20 px-4 min-h-[80px]">
          {currentDrill.targetText.split('').map((char, index) => {
            let stateStyle = 'text-[#C8C0B2]/50';
            if (index < currentIndex) {
              stateStyle = 'text-[#EDE8DF] font-bold';
            } else if (index === currentIndex && isPlaying) {
              stateStyle = 'bg-[#EDE8DF] text-[#162B4D] px-1 font-bold';
            }

            return (
              <span key={index} className={`transition-colors ${stateStyle}`}>
                {char === ' ' ? '␣' : char}
              </span>
            );
          })}
        </div>

        {/* Overlay */}
        {(!isPlaying || isCompleted) && (
          <div className="absolute inset-0 z-20 bg-[#12151A]/95 flex flex-col items-center justify-center p-6 text-center border border-[#C8C0B2]/30">
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-10 h-10 text-[#EDE8DF] mb-2" />
                <h3 className="text-xl font-mono font-bold text-[#EDE8DF] mb-1 uppercase tracking-wide">أتقنت التمرين بنجاح</h3>
                <p className="text-xs text-[#C8C0B2] font-mono mb-6">
                  واصل التمرن لتزيد من سرعة أصابعك ودقتها على لوحة AZERTY.
                </p>
                <button
                  onClick={startDrill}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <RotateCcw className="w-4 h-4" /> إعادة التمرين
                </button>
              </>
            ) : (
              <>
                <Sparkles className="w-8 h-8 text-[#EDE8DF] mb-2" />
                <h3 className="text-lg font-mono font-bold text-[#EDE8DF] mb-1 uppercase tracking-wide">{currentDrill.titleAr}</h3>
                <p className="text-xs text-[#C8C0B2] max-w-md mb-6">{currentDrill.descriptionAr}</p>
                <button
                  onClick={startDrill}
                  className="flex items-center gap-2 px-8 py-3 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#E2DCD0] transition"
                >
                  <Play className="w-4 h-4 fill-current" /> ابدأ التمرين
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
