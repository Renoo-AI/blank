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
        // Correct Keypress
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
          // Drill Completed!
          setIsCompleted(true);
          setIsPlaying(false);
          audioCoach.coachLevelWin();
          confetti({ particleCount: 50, spread: 70, origin: { y: 0.5 } });
        } else {
          setCurrentIndex((idx) => idx + 1);
        }
      } else {
        // Wrong Keypress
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

  // Update Stats
  useEffect(() => {
    const timeElapsedMinutes = (Date.now() - startTimeRef.current) / 60000 || 0.01;
    const wpm = Math.round(correctKeys / 5 / timeElapsedMinutes) || 0;
    const acc = totalKeys > 0 ? Math.round((correctKeys / totalKeys) * 100) : 100;

    onUpdateStats(wpm, acc, streak, score);
  }, [correctKeys, totalKeys, streak, score, onUpdateStats]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto px-2">
      {/* Drill Selector Tabs */}
      <div className="flex flex-wrap justify-center gap-2 w-full max-w-3xl">
        {drills.map((d, index) => (
          <button
            key={d.id}
            onClick={() => {
              setSelectedDrillIndex(index);
              setIsPlaying(false);
              setIsCompleted(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              selectedDrillIndex === index
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-md scale-105'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {d.titleAr}
          </button>
        ))}
      </div>

      {/* Main Practice Text Arena */}
      <div className="relative w-full max-w-4xl min-h-[160px] bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">{currentDrill.titleAr}</h3>
          </div>
          <span className="text-xs text-slate-400">{currentDrill.descriptionAr}</span>
        </div>

        {/* Target Text Characters */}
        <div className="flex flex-wrap items-center justify-center gap-1 font-mono text-xl md:text-2xl py-4 bg-slate-900/70 border border-slate-800/80 rounded-xl px-4 min-h-[80px]">
          {currentDrill.targetText.split('').map((char, index) => {
            let stateStyle = 'text-slate-500';
            if (index < currentIndex) {
              stateStyle = 'text-emerald-400 font-bold';
            } else if (index === currentIndex && isPlaying) {
              stateStyle = 'bg-indigo-600 text-white px-1.5 py-0.5 rounded shadow-lg animate-pulse ring-2 ring-indigo-400';
            }

            return (
              <span key={index} className={`transition-all ${stateStyle}`}>
                {char === ' ' ? '␣' : char}
              </span>
            );
          })}
        </div>

        {/* Play / Completion Overlay */}
        {(!isPlaying || isCompleted) && (
          <div className="absolute inset-0 z-20 bg-slate-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-6 text-center">
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-2 animate-bounce" />
                <h3 className="text-2xl font-bold text-white mb-1">أتقنت التمرين بنجاح!</h3>
                <p className="text-xs text-slate-300 mb-4">
                  واصل التمرن لتزيد من سرعة أصابعك ودقتها على لوحة AZERTY.
                </p>
                <button
                  onClick={startDrill}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg transition"
                >
                  <RotateCcw className="w-4 h-4" /> إعادة التمرين
                </button>
              </>
            ) : (
              <>
                <Sparkles className="w-10 h-10 text-indigo-400 mb-2" />
                <h3 className="text-xl font-bold text-white mb-1">{currentDrill.titleAr}</h3>
                <p className="text-xs text-slate-400 max-w-md mb-4">{currentDrill.descriptionAr}</p>
                <button
                  onClick={startDrill}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg transition transform hover:scale-105"
                >
                  <Play className="w-4 h-4 fill-current" /> ابدأ التمرين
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
