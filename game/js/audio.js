// Sound from nothing: every effect is a short oscillator blip shaped in code,
// so the game ships no audio files. The context is created lazily on the first
// user gesture, and every call is safe when audio is unavailable or muted.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) context = new AC();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (ac === null) return;
    if (ac.state === 'suspended') ac.resume();
    const start = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    // A catch blip that climbs as the combo grows, so a streak sounds like one.
    catch(combo) { tone(520 + Math.min(combo, 24) * 22, 880 + Math.min(combo, 24) * 26, 0.09, 'sine', 0.16); },
    teal() { tone(760, 1320, 0.12, 'triangle', 0.18); },
    graze() { tone(1180, 1180, 0.045, 'square', 0.05); },
    danger() { tone(660, 990, 0.1, 'sawtooth', 0.07); tone(990, 1480, 0.12, 'sine', 0.14, 0.03); },
    shardHit() { tone(320, 52, 0.34, 'sawtooth', 0.22); tone(140, 40, 0.4, 'square', 0.12, 0.02); },
    floorMiss() { tone(210, 130, 0.1, 'triangle', 0.07); },
    waveUp() { tone(523, 523, 0.09, 'square', 0.09); tone(659, 659, 0.09, 'square', 0.09, 0.09); tone(784, 784, 0.14, 'square', 0.1, 0.18); },
    gameOver() { tone(392, 392, 0.16, 'triangle', 0.16); tone(330, 330, 0.16, 'triangle', 0.16, 0.17); tone(262, 196, 0.42, 'triangle', 0.18, 0.34); },
    start() { tone(440, 880, 0.12, 'sine', 0.12); },
  };
}
