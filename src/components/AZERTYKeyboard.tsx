import React from 'react';
import { AZERTY_ROWS, FINGER_COLORS, type Finger, getCharKeyInfo } from '../utils/azertyLayout';

interface AZERTYKeyboardProps {
  activeChar?: string;
  pressedKey?: string;
  showFingerGuide?: boolean;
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
    <div className={`flex flex-col gap-2 p-4 bg-[#162B4D]/30 border border-[#C8C0B2]/20 rounded-none shadow-sm select-none ${className}`}>
      {/* Target Character & Finger Cue Banner */}
      {activeChar && activeKeyInfo && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#162B4D]/60 border border-[#C8C0B2]/30 text-[#EDE8DF] mb-1">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-[#C8C0B2]">الحرف المطلوب:</span>
            <span className="px-3 py-0.5 bg-[#EDE8DF] text-[#162B4D] font-mono text-xl font-bold shadow-sm">
              {activeChar === ' ' ? 'Space (مسافة)' : activeChar}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#E2DCD0]">الإصبع:</span>
            <span
              className={`px-3 py-1 text-xs font-mono font-bold border ${FINGER_COLORS[activeKeyInfo.finger].bg} ${FINGER_COLORS[activeKeyInfo.finger].text} ${FINGER_COLORS[activeKeyInfo.finger].border}`}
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

              let keyStyle = `${fingerColor.bg} ${fingerColor.text} ${fingerColor.border} border border-opacity-40`;

              if (isCurrentlyPressed) {
                keyStyle = 'bg-[#EDE8DF] text-[#12151A] border-[#EDE8DF] scale-95 transition-transform';
              } else if (isTargetKey) {
                keyStyle = `${fingerColor.bg} ${fingerColor.text} border-[#EDE8DF] ring-2 ring-[#EDE8DF]`;
              }

              return (
                <div
                  key={key.code}
                  style={{ flex: key.width ? key.width : 1 }}
                  className={`relative flex flex-col items-center justify-center h-12 md:h-13 font-mono font-semibold transition-colors duration-100 ${keyStyle}`}
                >
                  <span className="whitespace-pre-line text-center text-xs md:text-sm leading-tight">
                    {key.display}
                  </span>

                  {isTargetKey && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-[#EDE8DF]" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Finger Legend Bar */}
      {showFingerGuide && (
        <div className="mt-2 pt-3 border-t border-[#C8C0B2]/15 flex flex-wrap justify-center gap-3 text-[11px] text-[#C8C0B2]">
          {(Object.keys(FINGER_COLORS) as Finger[]).map((f) => (
            <div key={f} className="flex items-center gap-1.5 px-2 py-0.5 bg-[#162B4D]/40 border border-[#C8C0B2]/20">
              <span className={`w-2 h-2 ${FINGER_COLORS[f].bg} border ${FINGER_COLORS[f].border}`} />
              <span className="font-mono">{FINGER_COLORS[f].nameAr}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
