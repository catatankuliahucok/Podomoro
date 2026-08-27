import { AlarmSoundType, AmbientSoundType } from '../types';

class SoundService {
  private audioCtx: AudioContext | null = null;
  private ambientSourceNodes: {
    noiseNode?: AudioNode;
    gainNode?: GainNode;
    filterNode?: BiquadFilterNode;
    timerInterval?: number;
  } = {};
  private isAmbientPlaying = false;
  private currentAmbientType: AmbientSoundType = 'none';

  private getContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Synthesize Alarm Chimes
  public playAlarm(type: AlarmSoundType, volume = 0.8) {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(Math.max(0.01, Math.min(1, volume)), now);
      masterGain.connect(ctx.destination);

      if (type === 'bell') {
        // Tibetan / Temple singing bell harmonic
        const freqs = [528, 1056, 1584, 2112];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          const decay = 2.5 / (idx + 1);
          gain.gain.setValueAtTime(0.3 / (idx + 1), now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + decay);
        });
      } else if (type === 'chime') {
        // 3-note melodic marimba (Do-Mi-Sol)
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, index) => {
          const startTime = now + index * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(0.001, startTime);
          gain.gain.linearRampToValueAtTime(0.35, startTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 1.3);
        });
      } else if (type === 'digital') {
        // Clean double beep
        const beeps = [0, 0.2, 0.4];
        beeps.forEach((delay) => {
          const startTime = now + delay;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'square';
          osc.frequency.setValueAtTime(880, startTime);

          gain.gain.setValueAtTime(0.15, startTime);
          gain.gain.setValueAtTime(0.15, startTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.1);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(startTime);
          osc.stop(startTime + 0.12);
        });
      } else if (type === 'gong') {
        // Deep warm gong
        const osc = ctx.createOscillator();
        const subOsc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 3);

        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(110, now);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

        osc.connect(gain);
        subOsc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        subOsc.start(now);
        osc.stop(now + 3.6);
        subOsc.stop(now + 3.6);
      } else if (type === 'zen') {
        // Soothing warm chord
        const freqs = [329.63, 493.88, 659.25]; // E major chord
        freqs.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.2, now + 0.2);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 3.0);
        });
      }
    } catch (e) {
      console.warn('Audio playback not permitted or failed:', e);
    }
  }

  // Create Pink/White Noise Buffer
  private createNoiseBuffer(ctx: AudioContext, seconds = 5): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Pink noise algorithm
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // Ambient Noise Generator
  public setAmbientSound(type: AmbientSoundType, volume = 0.5) {
    this.stopAmbientSound();
    this.currentAmbientType = type;

    if (type === 'none') {
      return;
    }

    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(Math.max(0.01, Math.min(1, volume * 0.4)), now + 0.8);
      gainNode.connect(ctx.destination);

      const noiseBuffer = this.createNoiseBuffer(ctx, 4);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const filterNode = ctx.createBiquadFilter();

      if (type === 'whitenoise') {
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(800, now);
        filterNode.Q.setValueAtTime(1, now);
      } else if (type === 'rain') {
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(1200, now);
        filterNode.Q.setValueAtTime(2, now);
      } else if (type === 'cafe') {
        filterNode.type = 'bandpass';
        filterNode.frequency.setValueAtTime(600, now);
        filterNode.Q.setValueAtTime(1.5, now);
      } else if (type === 'forest') {
        filterNode.type = 'bandpass';
        filterNode.frequency.setValueAtTime(1800, now);
        filterNode.Q.setValueAtTime(0.8, now);
      } else if (type === 'waves') {
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(400, now);
        // Modulate filter for wave swoosh effect
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.12, now); // Slow waves
        lfoGain.gain.setValueAtTime(300, now);
        lfo.connect(lfoGain);
        lfoGain.connect(filterNode.frequency);
        lfo.start(now);
      }

      noiseSource.connect(filterNode);
      filterNode.connect(gainNode);
      noiseSource.start(now);

      this.ambientSourceNodes = {
        noiseNode: noiseSource,
        gainNode,
        filterNode
      };
      this.isAmbientPlaying = true;
    } catch (e) {
      console.warn('Ambient audio error:', e);
    }
  }

  public updateAmbientVolume(volume: number) {
    if (this.ambientSourceNodes.gainNode && this.audioCtx) {
      const targetVol = Math.max(0.001, Math.min(1, volume * 0.4));
      this.ambientSourceNodes.gainNode.gain.linearRampToValueAtTime(targetVol, this.audioCtx.currentTime + 0.1);
    }
  }

  public stopAmbientSound() {
    if (this.ambientSourceNodes.noiseNode) {
      try {
        (this.ambientSourceNodes.noiseNode as AudioBufferSourceNode).stop();
        this.ambientSourceNodes.noiseNode.disconnect();
      } catch {
        // already stopped
      }
    }
    if (this.ambientSourceNodes.timerInterval) {
      clearInterval(this.ambientSourceNodes.timerInterval);
    }
    this.ambientSourceNodes = {};
    this.isAmbientPlaying = false;
  }

  public getIsPlaying(): boolean {
    return this.isAmbientPlaying;
  }

  public getCurrentType(): AmbientSoundType {
    return this.currentAmbientType;
  }
}

export const soundService = new SoundService();
