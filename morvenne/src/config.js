// Réglages, difficultés et touches par défaut

// Codes physiques (KeyW = touche Z sur un clavier AZERTY) : ZQSD et WASD
// fonctionnent donc tous deux sans réglage. Les touches restent modifiables.
export const DEFAULT_BINDS = {
  forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD',
  sprint: 'ShiftLeft', crouch: 'ControlLeft', interact: 'KeyE',
  lantern: 'KeyF', journal: 'Tab', breath: 'Space',
};
export const BIND_LABELS = {
  forward: 'Avancer', back: 'Reculer', left: 'Gauche', right: 'Droite',
  sprint: 'Courir', crouch: "S'accroupir", interact: 'Interagir',
  lantern: 'Lanterne', journal: 'Journal', breath: 'Retenir son souffle',
};

export const DIFFICULTY = {
  facile: {
    label: 'Facile', ghostPatrol: 1.0, ghostChase: 2.0, perNote: 0.12,
    oilDrain: 1 / 600, oilFlask: 0.5, oilStart: 1.0, catchPenalty: 0.1,
    breath: 9, sight: 0.8, hearing: 0.8,
  },
  normal: {
    label: 'Normal', ghostPatrol: 1.25, ghostChase: 2.45, perNote: 0.18,
    oilDrain: 1 / 430, oilFlask: 0.38, oilStart: 0.85, catchPenalty: 0.15,
    breath: 6.5, sight: 1, hearing: 1,
  },
  cauchemar: {
    label: 'Cauchemar', ghostPatrol: 1.6, ghostChase: 3.0, perNote: 0.22,
    oilDrain: 1 / 300, oilFlask: 0.25, oilStart: 0.6, catchPenalty: 0.25,
    breath: 4.5, sight: 1.25, hearing: 1.3,
  },
};

export const PLAYER = {
  radius: 0.32, eye: 1.62, crouchEye: 0.95,
  walk: 2.4, sprint: 4.3, crouch: 1.25,
  stamina: 6, // secondes de course
};

export const DEFAULT_SETTINGS = {
  difficulty: 'normal',
  brightness: 1.0,
  sensitivity: 1.0,
  volume: 0.8,
  reduceFx: false,
  subtitles: true,
  invertY: false,
  binds: { ...DEFAULT_BINDS },
};

const SKEY = 'morvenne_settings_v1';
export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SKEY) || '{}');
    return { ...DEFAULT_SETTINGS, ...s, binds: { ...DEFAULT_BINDS, ...(s.binds || {}) } };
  } catch { return { ...DEFAULT_SETTINGS, binds: { ...DEFAULT_BINDS } }; }
}
export function saveSettings(s) {
  try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch { /* stockage indisponible */ }
}

// Nom lisible d'un code de touche
export function keyName(code) {
  if (!code) return '—';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map = { ShiftLeft: 'Maj', ShiftRight: 'Maj D', ControlLeft: 'Ctrl', ControlRight: 'Ctrl D', Space: 'Espace', Tab: 'Tab', AltLeft: 'Alt', Enter: 'Entrée', Backquote: '²' };
  return map[code] || code;
}
