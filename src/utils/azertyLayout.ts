export type Finger =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyInfo {
  code: string;           // Physical key code e.g. 'KeyQ' for 'A' in AZERTY
  primaryChar: string;     // Normal char e.g. 'a'
  shiftChar?: string;      // Shift char e.g. 'A' or '1'
  display: string;         // Display label on visual keyboard
  finger: Finger;
  width?: number;          // Flex width multiplier (default 1)
}

export const FINGER_COLORS: Record<Finger, { bg: string; text: string; border: string; nameAr: string; nameFr: string; nameEn: string }> = {
  'left-pinky': {
    bg: 'bg-rose-950/60',
    text: 'text-rose-400',
    border: 'border-rose-500/50',
    nameAr: 'الخنصر الأيسر',
    nameFr: 'Auriculaire gauche',
    nameEn: 'Left Pinky',
  },
  'left-ring': {
    bg: 'bg-amber-950/60',
    text: 'text-amber-400',
    border: 'border-amber-500/50',
    nameAr: 'البنصر الأيسر',
    nameFr: 'Annulaire gauche',
    nameEn: 'Left Ring',
  },
  'left-middle': {
    bg: 'bg-emerald-950/60',
    text: 'text-emerald-400',
    border: 'border-emerald-500/50',
    nameAr: 'الوسطى اليسرى',
    nameFr: 'Majeur gauche',
    nameEn: 'Left Middle',
  },
  'left-index': {
    bg: 'bg-cyan-950/60',
    text: 'text-cyan-400',
    border: 'border-cyan-500/50',
    nameAr: 'السبابة اليسرى',
    nameFr: 'Index gauche',
    nameEn: 'Left Index',
  },
  'thumb': {
    bg: 'bg-purple-950/60',
    text: 'text-purple-400',
    border: 'border-purple-500/50',
    nameAr: 'الإبهام',
    nameFr: 'Pouce',
    nameEn: 'Thumb',
  },
  'right-index': {
    bg: 'bg-blue-950/60',
    text: 'text-blue-400',
    border: 'border-blue-500/50',
    nameAr: 'السبابة اليمنى',
    nameFr: 'Index droit',
    nameEn: 'Right Index',
  },
  'right-middle': {
    bg: 'bg-teal-950/60',
    text: 'text-teal-400',
    border: 'border-teal-500/50',
    nameAr: 'الوسطى اليمنى',
    nameFr: 'Majeur droit',
    nameEn: 'Right Middle',
  },
  'right-ring': {
    bg: 'bg-orange-950/60',
    text: 'text-orange-400',
    border: 'border-orange-500/50',
    nameAr: 'البنصر الأيمن',
    nameFr: 'Annulaire droit',
    nameEn: 'Right Ring',
  },
  'right-pinky': {
    bg: 'bg-fuchsia-950/60',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500/50',
    nameAr: 'الخنصر الأيمن',
    nameFr: 'Auriculaire droit',
    nameEn: 'Right Pinky',
  },
};

export const AZERTY_ROWS: KeyInfo[][] = [
  // Number row
  [
    { code: 'Backquote', primaryChar: '²', shiftChar: '²', display: '²', finger: 'left-pinky' },
    { code: 'Digit1', primaryChar: '&', shiftChar: '1', display: '1\n&', finger: 'left-pinky' },
    { code: 'Digit2', primaryChar: 'é', shiftChar: '2', display: '2\né', finger: 'left-ring' },
    { code: 'Digit3', primaryChar: '"', shiftChar: '3', display: '3\n"', finger: 'left-middle' },
    { code: 'Digit4', primaryChar: "'", shiftChar: '4', display: "4\n'", finger: 'left-index' },
    { code: 'Digit5', primaryChar: '(', shiftChar: '5', display: '5\n(', finger: 'left-index' },
    { code: 'Digit6', primaryChar: '-', shiftChar: '6', display: '6\n-', finger: 'right-index' },
    { code: 'Digit7', primaryChar: 'è', shiftChar: '7', display: '7\nè', finger: 'right-index' },
    { code: 'Digit8', primaryChar: '_', shiftChar: '8', display: '8\n_', finger: 'right-middle' },
    { code: 'Digit9', primaryChar: 'ç', shiftChar: '9', display: '9\nç', finger: 'right-ring' },
    { code: 'Digit0', primaryChar: 'à', shiftChar: '0', display: '0\nà', finger: 'right-pinky' },
    { code: 'Minus', primaryChar: ')', shiftChar: '°', display: '°\n)', finger: 'right-pinky' },
    { code: 'Equal', primaryChar: '=', shiftChar: '+', display: '+\n=', finger: 'right-pinky' },
    { code: 'Backspace', primaryChar: 'Backspace', display: '⌫ Back', finger: 'right-pinky', width: 1.5 },
  ],
  // Top letter row (AZERTY UIOP)
  [
    { code: 'Tab', primaryChar: 'Tab', display: '⇥ Tab', finger: 'left-pinky', width: 1.4 },
    { code: 'KeyQ', primaryChar: 'a', shiftChar: 'A', display: 'A', finger: 'left-pinky' },
    { code: 'KeyW', primaryChar: 'z', shiftChar: 'Z', display: 'Z', finger: 'left-ring' },
    { code: 'KeyE', primaryChar: 'e', shiftChar: 'E', display: 'E', finger: 'left-middle' },
    { code: 'KeyR', primaryChar: 'r', shiftChar: 'R', display: 'R', finger: 'left-index' },
    { code: 'KeyT', primaryChar: 't', shiftChar: 'T', display: 'T', finger: 'left-index' },
    { code: 'KeyY', primaryChar: 'y', shiftChar: 'Y', display: 'Y', finger: 'right-index' },
    { code: 'KeyU', primaryChar: 'u', shiftChar: 'U', display: 'U', finger: 'right-index' },
    { code: 'KeyI', primaryChar: 'i', shiftChar: 'I', display: 'I', finger: 'right-middle' },
    { code: 'KeyO', primaryChar: 'o', shiftChar: 'O', display: 'O', finger: 'right-ring' },
    { code: 'KeyP', primaryChar: 'p', shiftChar: 'P', display: 'P', finger: 'right-pinky' },
    { code: 'BracketLeft', primaryChar: '^', shiftChar: '¨', display: '¨\n^', finger: 'right-pinky' },
    { code: 'BracketRight', primaryChar: '$', shiftChar: '£', display: '£\n$', finger: 'right-pinky' },
  ],
  // Home row (QSDF GHJK LM)
  [
    { code: 'CapsLock', primaryChar: 'CapsLock', display: '⇪ Lock', finger: 'left-pinky', width: 1.75 },
    { code: 'KeyA', primaryChar: 'q', shiftChar: 'Q', display: 'Q', finger: 'left-pinky' },
    { code: 'KeyS', primaryChar: 's', shiftChar: 'S', display: 'S', finger: 'left-ring' },
    { code: 'KeyD', primaryChar: 'd', shiftChar: 'D', display: 'D', finger: 'left-middle' },
    { code: 'KeyF', primaryChar: 'f', shiftChar: 'F', display: 'F', finger: 'left-index' },
    { code: 'KeyG', primaryChar: 'g', shiftChar: 'G', display: 'G', finger: 'left-index' },
    { code: 'KeyH', primaryChar: 'h', shiftChar: 'H', display: 'H', finger: 'right-index' },
    { code: 'KeyJ', primaryChar: 'j', shiftChar: 'J', display: 'J', finger: 'right-index' },
    { code: 'KeyK', primaryChar: 'k', shiftChar: 'K', display: 'K', finger: 'right-middle' },
    { code: 'KeyL', primaryChar: 'l', shiftChar: 'L', display: 'L', finger: 'right-ring' },
    { code: 'Semicolon', primaryChar: 'm', shiftChar: 'M', display: 'M', finger: 'right-pinky' },
    { code: 'Quote', primaryChar: 'ù', shiftChar: '%', display: '%\nù', finger: 'right-pinky' },
    { code: 'Enter', primaryChar: 'Enter', display: '↵ Enter', finger: 'right-pinky', width: 2.1 },
  ],
  // Bottom letter row (WXCV BN)
  [
    { code: 'ShiftLeft', primaryChar: 'Shift', display: '⇧ Shift', finger: 'left-pinky', width: 2.25 },
    { code: 'KeyZ', primaryChar: 'w', shiftChar: 'W', display: 'W', finger: 'left-pinky' },
    { code: 'KeyX', primaryChar: 'x', shiftChar: 'X', display: 'X', finger: 'left-ring' },
    { code: 'KeyC', primaryChar: 'c', shiftChar: 'C', display: 'C', finger: 'left-middle' },
    { code: 'KeyV', primaryChar: 'v', shiftChar: 'V', display: 'V', finger: 'left-index' },
    { code: 'KeyB', primaryChar: 'b', shiftChar: 'B', display: 'B', finger: 'left-index' },
    { code: 'KeyN', primaryChar: 'n', shiftChar: 'N', display: 'N', finger: 'right-index' },
    { code: 'Comma', primaryChar: ',', shiftChar: '?', display: '?\n,', finger: 'right-index' },
    { code: 'Period', primaryChar: ';', shiftChar: '.', display: '.\n;', finger: 'right-middle' },
    { code: 'Slash', primaryChar: ':', shiftChar: '/', display: '/\n:', finger: 'right-ring' },
    { code: 'IntlBackslash', primaryChar: '!', shiftChar: '§', display: '§\n!', finger: 'right-pinky' },
    { code: 'ShiftRight', primaryChar: 'Shift', display: '⇧ Shift', finger: 'right-pinky', width: 2.25 },
  ],
  // Bottom bar
  [
    { code: 'Space', primaryChar: ' ', shiftChar: ' ', display: 'Space (إبهام)', finger: 'thumb', width: 6.5 },
  ]
];

// Helper to look up key info for a given character
export function getCharKeyInfo(char: string): KeyInfo | undefined {
  const c = char;
  for (const row of AZERTY_ROWS) {
    for (const key of row) {
      if (
        key.primaryChar.toLowerCase() === c.toLowerCase() ||
        key.shiftChar === c ||
        key.display.toLowerCase().includes(c.toLowerCase())
      ) {
        return key;
      }
    }
  }
  return undefined;
}

// Arabic guidance phrase generator for a given target character
export function getArabicFingerInstruction(char: string): string {
  if (char === ' ') return 'اضغط على زر المسافة بالإبهام';
  const info = getCharKeyInfo(char);
  if (!info) return `اكتب الحرف ${char}`;

  const finger = FINGER_COLORS[info.finger];
  const upperChar = char.toUpperCase();
  return `الحرف ${upperChar}: استخدم ${finger.nameAr}`;
}
