// A music box winding down. The next note always uses the current scroll position.
function musicBox() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const audio = new Audio();
  const volume = audio.createGain();
  volume.gain.value = 0.35;
  volume.connect(audio.destination);
  const echo = audio.createDelay();
  echo.delayTime.value = 0.36;
  const feedback = audio.createGain();
  feedback.gain.value = 0.22;
  echo.connect(feedback).connect(echo);
  feedback.connect(volume);

  function voice(type, hz, level, time, duration, bend = 1) {
    const wave = audio.createOscillator();
    const gain = audio.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(hz, time);
    wave.frequency.exponentialRampToValueAtTime(hz * bend, time + duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    wave.connect(gain).connect(volume);
    gain.connect(echo);
    wave.start(time);
    wave.stop(time + duration);
  }

  const melody = [4,7,12,14,16,0,12,null, 2,7,11,12,14,null,7,null,
    0,4,9,11,12,4,7,4, -3,0,5,9,7,null,2,null];
  const bass = [-12,-17,-15,-19];
  const pitch = note => 261.63 * 2 ** (note / 12);
  let step = 0, next = 0, pulse = 0, depth = 0;
  function tick() {
    if (audio.state !== 'running') return;
    const now = audio.currentTime;
    const dread = Math.max(0, (depth - 0.24) / 0.76);
    if (next < now + 0.08) {
      next = Math.max(now, next);
      const note = melody[step];
      if (note !== null) {
        const hz = pitch(note - 13 * dread + dread * Math.sin(step * 7) * 2);
        voice('sine', hz, 0.21, next, 2.4, 1 - dread * 0.35);
        voice('sine', hz * (2.005 + dread * 0.12), 0.065, next, 1.3);
        voice('sine', hz * 4.02, 0.025, next, 0.32);
      }
      if (step % 4 === 0) voice('triangle', pitch(bass[step >> 3] - dread * 8), 0.13, next, 2.7);
      step = (step + 1) % melody.length;
      next += 0.34 + dread * 0.42;
    }
    if (dread > 0.1 && pulse < now + 0.05) {
      pulse = Math.max(pulse, now);
      voice('sine', 100, dread * 0.52, pulse, 0.37, 0.35);
      voice('sine', 83, dread * 0.36, pulse + 0.16, 0.28, 0.5);
      voice('triangle', 48, dread * 0.17, pulse, 1.9, 0.87);
      voice('triangle', 51, dread * 0.13, pulse, 1.65);
      pulse += 1.38 - dread * 0.84;
    }
  }
  let timer;
  return {
    setDepth(value) { depth = value; },
    async play(enabled) {
      clearInterval(timer);
      if (!enabled) return audio.suspend();
      await audio.resume();
      tick();
      timer = setInterval(tick, 50);
    }
  };
}
