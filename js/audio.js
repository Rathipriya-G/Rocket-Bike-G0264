export class AudioEffects {
  constructor() {
    this.enabled = false;
    this.available = Boolean(this.getAudioContextConstructor());
    this.context = null;
    this.masterGain = null;
    this.onUnavailable = null;
  }

  getAudioContextConstructor() {
    if (typeof window === "undefined") return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }

  setEnabled(enabled) {
    if (!enabled) {
      this.enabled = false;
      this.setMasterGain(0);
      return false;
    }

    const AudioContext = this.getAudioContextConstructor();
    if (!AudioContext) {
      this.enabled = false;
      this.available = false;
      return false;
    }

    try {
      if (!this.context || this.context.state === "closed") {
        this.context = new AudioContext();
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = 0;
        this.masterGain.connect(this.context.destination);
      }

      if (this.context.state === "suspended") {
        const resumeRequest = this.context.resume();
        if (resumeRequest && typeof resumeRequest.catch === "function") {
          resumeRequest.catch((error) => this.handleUnavailable(error));
        }
      }

      this.available = true;
      this.enabled = true;
      this.setMasterGain(1);
      return true;
    } catch (error) {
      this.handleUnavailable(error);
      return false;
    }
  }

  setMasterGain(value) {
    if (!this.context || !this.masterGain || this.context.state === "closed") return;
    const now = this.context.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(value, now, 0.015);
  }

  handleUnavailable(error) {
    this.enabled = false;
    this.available = false;
    console.warn("Web Audio unavailable; sound effects have been disabled.", error);
    this.onUnavailable?.();
  }

  tone(frequency, duration, type = "sine", volume = 0.035, delay = 0, endFrequency = frequency) {
    if (!this.enabled || !this.context || !this.masterGain || this.context.state !== "running") return;

    try {
      const startTime = this.context.currentTime + delay;
      const endTime = startTime + duration;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startTime);
      if (endFrequency !== frequency) {
        oscillator.frequency.exponentialRampToValueAtTime(endFrequency, endTime);
      }
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);
      oscillator.connect(gain);
      gain.connect(this.masterGain);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(startTime);
      oscillator.stop(endTime);
    } catch (error) {
      this.handleUnavailable(error);
    }
  }

  jump() {
    this.tone(470, 0.12, "triangle");
  }

  boost() {
    this.tone(150, 0.22, "sawtooth", 0.035, 0, 290);
    this.tone(480, 0.08, "triangle", 0.018, 0.03, 680);
  }

  overheat() {
    this.tone(520, 0.12, "square", 0.022, 0, 350);
    this.tone(340, 0.24, "triangle", 0.028, 0.13, 190);
  }

  crash() {
    this.tone(170, 0.3, "sawtooth", 0.045, 0, 55);
    this.tone(90, 0.18, "triangle", 0.035, 0.02, 48);
  }

  levelComplete() {
    this.tone(523, 0.18, "triangle", 0.028, 0, 659);
    this.tone(659, 0.18, "triangle", 0.026, 0.1, 784);
    this.tone(784, 0.28, "sine", 0.03, 0.2, 1047);
  }

  start() {
    this.tone(620, 0.1, "triangle");
  }
}
