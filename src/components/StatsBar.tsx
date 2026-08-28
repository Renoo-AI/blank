import React from 'react';
import { Zap, Target, Trophy, Flame } from 'lucide-react';

interface StatsBarProps {
  wpm: number;
  accuracy: number;
  streak: number;
  score: number;
  highScore: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  wpm,
  accuracy,
  streak,
  score,
  highScore,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-4xl mx-auto my-3 px-2">
      {/* WPM Stat */}
      <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-400">السرعة (WPM)</div>
          <div className="text-xl font-mono font-bold text-white">{wpm}</div>
        </div>
      </div>

      {/* Accuracy Stat */}
      <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
          <Target className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-400">الدقة</div>
          <div className="text-xl font-mono font-bold text-white">{accuracy}%</div>
        </div>
      </div>

      {/* Current Streak */}
      <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg">
          <Flame className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="text-xs text-slate-400">التتابع المستمر</div>
          <div className="text-xl font-mono font-bold text-amber-400">{streak} 🔥</div>
        </div>
      </div>

      {/* Score & High Score */}
      <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg">
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-slate-400">النقاط (أعلى قياس)</div>
          <div className="text-xl font-mono font-bold text-purple-300">
            {score} <span className="text-xs text-slate-500 font-normal">({highScore})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
