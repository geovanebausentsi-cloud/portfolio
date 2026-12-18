export type SoundName = "move" | "confirm" | "back";

const STORAGE_KEY = "portfolio:som";
const CHANGE_EVENT = "portfolio:som-change";
const MASTER_VOLUME = 0.25;

type Tone = {
  type: OscillatorType;
  from: number; // frequência inicial (Hz)
  to: number; // frequência final (Hz)
  duration: number; // segundos
  delay?: number; // segundos
  volume?: number; // 0 a 1
};

// Kit "Cristal": senoides com brilho suave, no clima dos menus de PS2.
// Sons sintetizados: nenhum arquivo de áudio é baixado.
const SOUNDS: Record<SoundName, Tone[]> = {
  move: [
    { type: "sine", from: 1568, to: 1568, duration: 0.09, volume: 0.5 },
    { type: "sine", from: 2349, to: 2349, duration: 0.12, delay: 0.015, volume: 0.2 },
  ],
  confirm: [
    { type: "sine", from: 784, to: 784, duration: 0.12, volume: 0.6 },
    { type: "sine", from: 1175, to: 1175, duration: 0.14, delay: 0.06, volume: 0.6 },
    { type: "sine", from: 1568, to: 1568, duration: 0.3, delay: 0.12, volume: 0.6 },
  ],
  back: [
    { type: "sine", from: 988, to: 988, duration: 0.1, volume: 0.6 },
    { type: "sine", from: 659, to: 659, duration: 0.22, delay: 0.08, volume: 0.6 },
  ],
};

let context: AudioContext | null = null;
let master: GainNode | null = null;

function getContext() {
  if (typeof AudioContext === "undefined") return null;

  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(context.destination);
  }

  return context;
}

export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // Armazenamento bloqueado: vale só até fechar a página.
  }

  window.dispatchEvent(new Event(CHANGE_EVENT));

  // Chamado dentro de um clique/tecla, o navegador libera o áudio.
  if (enabled) void getContext()?.resume();
}

export function toggleSound() {
  const next = !isSoundEnabled();
  setSoundEnabled(next);
  if (next) playSound("confirm");
}

export function subscribeSound(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // outras abas
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function playSound(name: SoundName) {
  if (!isSoundEnabled()) return;

  const ctx = getContext();
  if (!ctx || !master) return;
  if (ctx.state === "suspended") void ctx.resume();

  const now = ctx.currentTime;

  for (const tone of SOUNDS[name]) {
    const start = now + (tone.delay ?? 0);
    const end = start + tone.duration;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.from, start);
    if (tone.to !== tone.from) {
      oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);
    }

    // Envelope curto: entra rápido e some suave, sem "estalo".
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(tone.volume ?? 1, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(end + 0.02);
  }
}