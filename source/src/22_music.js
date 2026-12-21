/* Música de fundo suave, gerada no próprio dispositivo (sem ficheiros, funciona offline).
   Caixinha de música + acordes suaves, em ciclo de 8 compassos. */
'use strict';
(function () {
  const BPM = 80, BEAT = 60 / BPM;
  // F – Dm – Bb – C (I–vi–IV–V), dois ciclos com melodia diferente
  const CHORDS = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]];
  // melodia (notas MIDI, duração em tempos); 0 = pausa
  const MEL = [
    [[72, 1], [69, 1], [72, 1], [74, 1]], [[72, 2], [69, 2]], [[70, 1], [69, 1], [67, 1], [65, 1]], [[67, 3], [0, 1]],
    [[69, 1], [72, 1], [77, 1], [76, 1]], [[74, 2], [72, 2]], [[70, 1], [74, 1], [72, 1], [70, 1]], [[72, 3], [0, 1]],
  ];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ctx = null, master = null, timer = null, nextBar = 0, bar = 0, playing = false;

  function note(t, m, dur, type, vol, attack = 0.02) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function scheduleBar(t, i) {
    const ch = CHORDS[i % 8];
    ch.forEach(m => note(t, m, BEAT * 4, 'triangle', 0.035, 0.4)); // acorde suave
    note(t, ch[0] - 12, BEAT * 2, 'sine', 0.06, 0.05); note(t + BEAT * 2, ch[0] - 12, BEAT * 2, 'sine', 0.05, 0.05); // baixo
    let tt = t;
    for (const [m, d] of MEL[i % 8]) { if (m) { note(tt, m, BEAT * d + 0.6, 'sine', 0.07, 0.01); note(tt, m + 12, 0.5, 'sine', 0.015, 0.005); } tt += BEAT * d; } // caixinha
  }
  function pump() {
    while (nextBar < ctx.currentTime + 1.2) { scheduleBar(nextBar, bar++); nextBar += BEAT * 4; }
  }
  const M = {
    vol: 0.35,
    get playing() { return playing; },
    start() {
      if (playing || M.vol <= 0) return;
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        master = ctx.createGain(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
        master.connect(lp); lp.connect(ctx.destination);
        master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(0.5 * M.vol, ctx.currentTime + 2.5);
        nextBar = ctx.currentTime + 0.1; bar = 0; playing = true;
        pump(); timer = setInterval(pump, 300);
      } catch (e) { playing = false; }
    },
    stop(fade = 0.8) {
      if (!playing) return; playing = false; clearInterval(timer);
      const g = master; const t = ctx.currentTime;
      try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); } catch (e) { }
      setTimeout(() => { try { g.disconnect(); } catch (e) { } }, fade * 1000 + 3000);
    },
    // baixa a música enquanto a voz fala, para não se sobreporem
    duck(on) { if (!playing || !master) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime((on ? 0.12 : 0.5) * M.vol, t + 0.3); },
  };
  G.Music = M;
})();
