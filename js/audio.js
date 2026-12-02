export class AudioEffects {
  constructor() {
    this.enabled = false;
    this.context = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled && !this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context?.state === "suspended") this.context.resume();
  }

  tone(frequency, duration, type = "sine", volume = 0.035) {
    if (!this.enabled || !this.context) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    gain.gain.setValueAtTime(volume, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }

  jump() {
    this.tone(470, 0.12, "triangle");
  }

  boost() {
    this.tone(190, 0.18, "sawtooth", 0.045);
  }

  crash() {
    this.tone(110, 0.3, "sawtooth", 0.05);
  }

  start() {
    this.tone(620, 0.1, "triangle");
  }
}
