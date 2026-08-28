// Web Speech API + Web Audio Synthesizer for sound FX and Arabic Coaching

class AudioCoachSystem {
  private synth: SpeechSynthesis | null = null;
  private voice: SpeechSynthesisVoice | null = null;
  private isEnabled: boolean = true;
  private isMutedSoundFx: boolean = false;
  private audioCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.initVoice();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.initVoice();
      }
    }
  }

  private initVoice() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    // Prioritize Arabic voices (e.g., ar-SA, ar-EG, ar)
    const arVoice = voices.find((v) => v.lang.startsWith('ar')) || null;
    this.voice = arVoice;
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled && this.synth) {
      this.synth.cancel();
    }
  }

  public setMuteFx(muted: boolean) {
    this.isMutedSoundFx = muted;
  }

  public speakArabic(text: string, priority: 'high' | 'normal' = 'normal') {
    if (!this.isEnabled || !this.synth) return;

    if (priority === 'high') {
      this.synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.voice) {
      utterance.voice = this.voice;
    }
    utterance.lang = 'ar-SA';
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    this.synth.speak(utterance);
  }

  // Sound FX synthesizers using Web Audio API
  public playKeyPressSound(isCorrect: boolean = true) {
    if (this.isMutedSoundFx) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (isCorrect) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  }

  public playLaserSound() {
    if (this.isMutedSoundFx) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  public playExplosionSound() {
    if (this.isMutedSoundFx) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }

  public playSpellCastSound() {
    if (this.isMutedSoundFx) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.25);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Pre-configured Arabic Audio Phrases
  public coachWelcome() {
    this.speakArabic('مرحباً بك في تحدي الكتابة السريعة على لوحة أزيرتي! اختر اللعبة وابدأ التمرين الآن.');
  }

  public coachCorrectStreak() {
    const phrases = [
      'ممتاز! استمر هكذا!',
      'رائع! سرعة ودقة عالية!',
      'أحسنت جداً!',
      'عمل مذهل!',
      'بطل الطباعة!'
    ];
    const item = phrases[Math.floor(Math.random() * phrases.length)];
    this.speakArabic(item, 'high');
  }

  public coachMistake(char?: string, fingerNameAr?: string) {
    if (char && fingerNameAr) {
      this.speakArabic(`انتبه! للحرف ${char.toUpperCase()} استخدم ${fingerNameAr}`, 'high');
    } else {
      const phrases = [
        'انتبه، حاول التركيز بدون النظر للوحة!',
        'لا بأس، حاول مرة أخرى بنفس الإصبع المناسب!',
        'ركز على وضعية الأصابع الصحيحة.'
      ];
      const item = phrases[Math.floor(Math.random() * phrases.length)];
      this.speakArabic(item, 'high');
    }
  }

  public coachLevelWin() {
    this.speakArabic('مبروك! لقد أتقنت هذا المستوى بنجاح باهر!', 'high');
  }

  public coachGameOver() {
    this.speakArabic('انتهت اللعبة! حاول مرة أخرى وستتحسن سرعتك أكثر.', 'high');
  }
}

export const audioCoach = new AudioCoachSystem();
