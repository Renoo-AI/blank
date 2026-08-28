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
    <header className="w-full bg-slate-900/80 border-b border-slate-800 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Title / Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-550/30">
            AZ
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 m-0">
              أزيرتي تاتش <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono">AZERTY Touch</span>
            </h1>
            <p className="text-xs text-slate-400">تدرّب على الكتابة دون النظر مع مدرب صوتي عربي</p>
          </div>
        </div>

        {/* Game Mode Selector Tabs */}
        <div className="flex items-center p-1 bg-slate-950/70 border border-slate-800 rounded-xl">
          <button
            onClick={() => onSelectMode('space')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'space'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>الدفاع الفضائي</span>
          </button>
          <button
            onClick={() => onSelectMode('dojo')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'dojo'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>دوجو الأصابع</span>
          </button>
          <button
            onClick={() => onSelectMode('boss')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentMode === 'boss'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>معركة الساحر</span>
          </button>
        </div>

        {/* Language & Sound Toggles */}
        <div className="flex items-center gap-2">
          {/* Target Language Switcher */}
          <div className="flex items-center bg-slate-950/70 border border-slate-800 rounded-lg p-0.5 text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
            <button
              onClick={() => onSelectLang('en')}
              className={`px-2 py-1 rounded font-mono transition ${
                lang === 'en' ? 'bg-indigo-500/30 text-indigo-300 font-bold' : 'text-slate-400'
              }`}
            >
              ENG
            </button>
            <button
              onClick={() => onSelectLang('fr')}
              className={`px-2 py-1 rounded font-mono transition ${
                lang === 'fr' ? 'bg-indigo-500/30 text-indigo-300 font-bold' : 'text-slate-400'
              }`}
            >
              FRA
            </button>
          </div>

          {/* Arabic Voice Coach Toggle */}
          <button
            onClick={onToggleVoice}
            title="المدرب الصوتي العربي"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border transition ${
              voiceEnabled
                ? 'bg-emerald-950/50 text-emerald-400 border-emerald-500/40'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {voiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>صوت عربي</span>
          </button>

          {/* SFX Sound FX Toggle */}
          <button
            onClick={onToggleSoundFx}
            title="المؤثرات الصوتية"
            className={`p-1.5 rounded-lg border text-xs transition ${
              soundFxEnabled
                ? 'bg-indigo-950/50 text-indigo-400 border-indigo-500/40'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {soundFxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
