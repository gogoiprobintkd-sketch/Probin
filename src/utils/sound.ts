/**
 * Optional ambient wind sound synthesizer (Web Audio API).
 * OFF by default — never autoplays. Only starts on explicit user click.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private enabled = false;

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Create 2-second looping brown-ish wind noise buffer
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'bandpass';
      this.filterNode.frequency.value = 260;
      this.filterNode.Q.value = 0.8;

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0;

      source.connect(this.filterNode);
      this.filterNode.connect(this.gainNode);
      this.gainNode.connect(this.ctx.destination);
      source.start();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(0.08, this.ctx.currentTime, 0.35);
    }
  }

  private stop() {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
  }

  public setWindIntensity(velocity: number) {
    if (!this.enabled || !this.ctx || !this.filterNode || !this.gainNode) return;
    const clamped = Math.min(1, Math.abs(velocity) / 45);
    this.filterNode.frequency.setTargetAtTime(240 + clamped * 420, this.ctx.currentTime, 0.15);
    this.gainNode.gain.setTargetAtTime(0.06 + clamped * 0.09, this.ctx.currentTime, 0.15);
  }
}

export const soundEngine = new AmbientSoundEngine();
