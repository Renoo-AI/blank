import React from 'react';
import { Volume2, VolumeX, Mic, MicOff, Gamepad2, Shield, Flame, Globe } from 'lucide-react';

export type GameMode = 'space' | 'dojo' | 'boss';
export type Language = 'en' | 'fr';

interface HeaderProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  lang: Language;
  onSelectLang: (lang: Language) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  soundFxEnabled: boolean;
  onToggleSoundFx: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  lang,
  onSelectLang,
  voiceEnabled,
  onToggleVoice,
  soundFxEnabled,
  onToggleSoundFx,
}) => {
  return (
    <header className="w-full bg-[#162B4D] border-b border-[#C8C0B2]/30 sticky top-0 z-50 text-[#EDE8DF]">
      <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Title / Logo - Structural Editorial */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#EDE8DF] text-[#162B4D] font-mono font-bold flex items-center justify-center text-sm tracking-wider">
            AZ
          </div>
          <div>
            <h1 className="text-base font-bold text-[#EDE8DF] tracking-wide flex items-center gap-2 m-0 uppercase font-mono">
              أزيرتي تاتش <span className="text-[10px] px-2 py-0.5 border border-[#C8C0B2]/40 text-[#C8C0B2]">AZERTY TOUCH</span>
            </h1>
            <p className="text-xs text-[#C8C0B2]">كتابة دون النظر — مدرب صوتي عربي</p>
          </div>
        </div>

        {/* Game Mode Selector Tabs */}
        <div className="flex items-center border border-[#C8C0B2]/30 p-0.5 bg-[#12151A]">
          <button
            onClick={() => onSelectMode('space')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono tracking-wider transition-colors ${
              currentMode === 'space'
                ? 'bg-[#162B4D] text-[#EDE8DF] font-bold border-b-2 border-[#EDE8DF]'
                : 'text-[#C8C0B2] hover:text-[#EDE8DF]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>الدفاع الفضائي</span>
          </button>
          <button
            onClick={() => onSelectMode('dojo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono tracking-wider transition-colors ${
              currentMode === 'dojo'
                ? 'bg-[#162B4D] text-[#EDE8DF] font-bold border-b-2 border-[#EDE8DF]'
                : 'text-[#C8C0B2] hover:text-[#EDE8DF]'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>دوجو الأصابع</span>
          </button>
          <button
            onClick={() => onSelectMode('boss')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono tracking-wider transition-colors ${
              currentMode === 'boss'
                ? 'bg-[#162B4D] text-[#EDE8DF] font-bold border-b-2 border-[#EDE8DF]'
                : 'text-[#C8C0B2] hover:text-[#EDE8DF]'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>معركة الساحر</span>
          </button>
        </div>

        {/* Language & Sound Toggles */}
        <div className="flex items-center gap-3">
          {/* Target Language Switcher */}
          <div className="flex items-center border border-[#C8C0B2]/30 p-0.5 bg-[#12151A] text-xs font-mono">
            <Globe className="w-3.5 h-3.5 text-[#C8C0B2] ml-1.5 mr-0.5" />
            <button
              onClick={() => onSelectLang('en')}
              className={`px-2 py-0.5 transition ${
                lang === 'en' ? 'bg-[#EDE8DF] text-[#162B4D] font-bold' : 'text-[#C8C0B2]'
              }`}
            >
              ENG
            </button>
            <button
              onClick={() => onSelectLang('fr')}
              className={`px-2 py-0.5 transition ${
                lang === 'fr' ? 'bg-[#EDE8DF] text-[#162B4D] font-bold' : 'text-[#C8C0B2]'
              }`}
            >
              FRA
            </button>
          </div>

          {/* Arabic Voice Coach Toggle */}
          <button
            onClick={onToggleVoice}
            title="المدرب الصوتي العربي"
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono border transition ${
              voiceEnabled
                ? 'bg-[#162B4D] text-[#EDE8DF] border-[#EDE8DF]'
                : 'bg-[#12151A] text-[#C8C0B2] border-[#C8C0B2]/30'
            }`}
          >
            {voiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>صوت عربي</span>
          </button>

          {/* SFX Sound FX Toggle */}
          <button
            onClick={onToggleSoundFx}
            title="المؤثرات الصوتية"
            className={`p-1.5 border transition ${
              soundFxEnabled
                ? 'bg-[#162B4D] text-[#EDE8DF] border-[#EDE8DF]'
                : 'bg-[#12151A] text-[#C8C0B2] border-[#C8C0B2]/30'
            }`}
          >
            {soundFxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
