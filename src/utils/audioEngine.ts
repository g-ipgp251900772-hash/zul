// Enjin Audio Web Audio API (kesan bunyi, muzik latar ceria) dan Web Speech API (suara ms-MY + karaoke)

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private bgmEnabled = false;
  private bgmVolume = 0.18;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  // Melodi pentatonik ceria (C5, D5, E5, G5, A5)
  private readonly melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
  }

  public toggleBgm(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (enabled) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
  }

  private startBgmLoop() {
    if (this.bgmTimer !== null || typeof window === 'undefined') return;
    const playNote = () => {
      if (!this.bgmEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || this.bgmVolume <= 0.01) return;

      const freq = this.melody[this.bgmStep % this.melody.length];
      this.bgmStep += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const peak = Math.max(0.002, this.bgmVolume * 0.16);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    };

    playNote();
    this.bgmTimer = window.setInterval(playNote, 620);
  }

  private stopBgmLoop() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  public playCorrect() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [659.25, 987.77]; // E5 -> B5 ("ting!")
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  public playWrong() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Bunyi lembut yang tidak menakutkan murid
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  }

  public playFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const fanfareNotes = [523.25, 659.25, 783.99, 1046.5];
    fanfareNotes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }
}

export const audioEngine = new AudioEngine();

export interface SpeechSessionHandle {
  stop: () => void;
}

/**
 * Membaca teks Bahasa Melayu (ms-MY) sambil menyerlahkan perkataan demi perkataan (karaoke).
 * Menggunakan pemasa sandaran jika pelayar tidak mengeluarkan acara onboundary.
 */
export function speakMalayWithHighlight(
  text: string,
  rate: number,
  onWordIndex: (idx: number) => void,
  onComplete: () => void
): SpeechSessionHandle {
  if (typeof window === 'undefined') {
    onComplete();
    return { stop: () => {} };
  }

  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    onComplete();
    return { stop: () => {} };
  }

  let cancelled = false;
  let fallbackInterval: number | null = null;
  let boundaryFired = false;

  const stopAll = () => {
    cancelled = true;
    if (fallbackInterval !== null) {
      clearInterval(fallbackInterval);
      fallbackInterval = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onWordIndex(-1);
  };

  // Hitung anggaran indeks perkataan mengikut aksara
  const wordStarts: number[] = [];
  let cursor = 0;
  for (const w of words) {
    const pos = text.indexOf(w, cursor);
    wordStarts.push(pos >= 0 ? pos : cursor);
    cursor = (pos >= 0 ? pos : cursor) + w.length;
  }

  let currentWord = 0;
  onWordIndex(0);

  const msPerWord = Math.round(370 / Math.max(0.6, rate));
  fallbackInterval = window.setInterval(() => {
    if (cancelled || boundaryFired) return;
    currentWord += 1;
    if (currentWord >= words.length) {
      if (fallbackInterval !== null) clearInterval(fallbackInterval);
      fallbackInterval = null;
      if (!('speechSynthesis' in window) || !window.speechSynthesis.speaking) {
        onWordIndex(-1);
        onComplete();
      }
      return;
    }
    onWordIndex(currentWord);
  }, msPerWord);

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ms-MY';
      utterance.rate = rate;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const malayVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ms')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (malayVoice) {
        utterance.voice = malayVoice;
      }

      utterance.onboundary = (event) => {
        if (cancelled) return;
        if (typeof event.charIndex === 'number') {
          boundaryFired = true;
          let matched = 0;
          for (let i = 0; i < wordStarts.length; i++) {
            if (event.charIndex >= wordStarts[i]) {
              matched = i;
            }
          }
          onWordIndex(matched);
        }
      };

      utterance.onend = () => {
        if (cancelled) return;
        if (fallbackInterval !== null) clearInterval(fallbackInterval);
        onWordIndex(-1);
        onComplete();
      };

      utterance.onerror = () => {
        if (cancelled) return;
        // Biarkan pemasa karaoke menghabiskan bacaan visual jika TTS disekat
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      // Pemasa sandaran akan terus menggerakkan penyerlahan karaoke
    }
  }

  return { stop: stopAll };
}
