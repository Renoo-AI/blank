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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-0 w-full max-w-5xl mx-auto my-4 border-y border-[#C8C0B2]/20 divide-x divide-x-reverse divide-[#C8C0B2]/15 bg-[#162B4D]/20">
      {/* WPM Stat */}
      <div className="flex items-center gap-3 p-4">
        <div className="p-2 bg-[#162B4D] border border-[#C8C0B2]/30 text-[#EDE8DF]">
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[11px] font-mono tracking-wider uppercase text-[#C8C0B2]">السرعة (WPM)</div>
          <div className="text-xl font-mono font-bold text-[#EDE8DF]">{wpm}</div>
        </div>
      </div>

      {/* Accuracy Stat */}
      <div className="flex items-center gap-3 p-4">
        <div className="p-2 bg-[#162B4D] border border-[#C8C0B2]/30 text-[#EDE8DF]">
          <Target className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[11px] font-mono tracking-wider uppercase text-[#C8C0B2]">الدقة</div>
          <div className="text-xl font-mono font-bold text-[#EDE8DF]">{accuracy}%</div>
        </div>
      </div>

      {/* Current Streak */}
      <div className="flex items-center gap-3 p-4">
        <div className="p-2 bg-[#162B4D] border border-[#C8C0B2]/30 text-[#EDE8DF]">
          <Flame className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[11px] font-mono tracking-wider uppercase text-[#C8C0B2]">التتابع</div>
          <div className="text-xl font-mono font-bold text-[#EDE8DF]">{streak}</div>
        </div>
      </div>

      {/* Score & High Score */}
      <div className="flex items-center gap-3 p-4">
        <div className="p-2 bg-[#162B4D] border border-[#C8C0B2]/30 text-[#EDE8DF]">
          <Trophy className="w-4 h-4" />
        </div>
        <div>
          <div className="text-[11px] font-mono tracking-wider uppercase text-[#C8C0B2]">النقاط (أعلى قياس)</div>
          <div className="text-xl font-mono font-bold text-[#EDE8DF]">
            {score} <span className="text-xs text-[#C8C0B2] font-normal">({highScore})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
