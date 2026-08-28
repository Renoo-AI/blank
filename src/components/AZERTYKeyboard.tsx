import React from 'react';
import { AZERTY_ROWS, FINGER_COLORS, type Finger, getCharKeyInfo } from '../utils/azertyLayout';

interface AZERTYKeyboardProps {
  activeChar?: string;            // Next target character to press
  pressedKey?: string;             // Currently active physical key code
  showFingerGuide?: boolean;       // Whether to show color legends
  className?: string;
}

export const AZERTYKeyboard: React.FC<AZERTYKeyboardProps> = ({
  activeChar,
  pressedKey,
  showFingerGuide = true,
  className = '',
}) => {
  const activeKeyInfo = activeChar ? getCharKeyInfo(activeChar) : undefined;

  return (
    <div className={`flex flex-col gap-2 p-4 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur select-none ${className}`}>
      {/* Target Character & Finger Cue Banner */}
      {activeChar && activeKeyInfo && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-indigo-950/40 border border-indigo-500/30 rounded-xl mb-1">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-indigo-350">الحرف المطلوب:</span>
            <span className="px-3 py-1 bg-indigo-600 text-white font-mono text-xl font-bold rounded-lg shadow-md animate-pulse">
              {activeChar === ' ' ? 'Space (مسافة)' : activeChar}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">الإصبع المطلوب:</span>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-bold border ${FINGER_COLORS[activeKeyInfo.finger].bg} ${FINGER_COLORS[activeKeyInfo.finger].text} ${FINGER_COLORS[activeKeyInfo.finger].border}`}
            >
              ✋ {FINGER_COLORS[activeKeyInfo.finger].nameAr} ({FINGER_COLORS[activeKeyInfo.finger].nameFr})
            </span>
          </div>
        </div>
      )}

      {/* Keyboard Matrix */}
      <div className="flex flex-col gap-1.5 overflow-x-auto p-1">
        {AZERTY_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1.5 min-w-[720px]">
            {row.map((key) => {
              const isTargetKey = activeKeyInfo && activeKeyInfo.code === key.code;
              const isCurrentlyPressed = pressedKey && pressedKey.toLowerCase() === key.code.toLowerCase();
              const fingerColor = FINGER_COLORS[key.finger as Finger];

              let keyStyle = `${fingerColor.bg} ${fingerColor.text} ${fingerColor.border} border`;

              if (isCurrentlyPressed) {
                keyStyle = 'bg-emerald-500 text-slate-950 border-emerald-300 scale-95 shadow-inner glow-emerald';
              } else if (isTargetKey) {
                keyStyle = `${fingerColor.bg} ${fingerColor.text} border-indigo-400 ring-2 ring-indigo-400/80 animate-bounce key-glow`;
              }

              return (
                <div
                  key={key.code}
                  style={{ flex: key.width ? key.width : 1 }}
                  className={`relative flex flex-col items-center justify-center h-12 md:h-13 rounded-lg font-mono font-semibold transition-all duration-150 ${keyStyle}`}
                >
                  {/* Key Label */}
                  <span className="whitespace-pre-line text-center text-xs md:text-sm leading-tight">
                    {key.display}
                  </span>

                  {/* Finger Dot Guide */}
                  {isTargetKey && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Optional Finger Legend Bar */}
      {showFingerGuide && (
        <div className="mt-2 pt-3 border-t border-slate-800 flex flex-wrap justify-center gap-2 text-[11px] text-slate-400">
          {(Object.keys(FINGER_COLORS) as Finger[]).map((f) => (
            <div key={f} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/60 border border-slate-700/50">
              <span className={`w-2.5 h-2.5 rounded-full ${FINGER_COLORS[f].bg.replace('/60', '')} border ${FINGER_COLORS[f].border}`} />
              <span>{FINGER_COLORS[f].nameAr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
