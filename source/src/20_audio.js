/* Áudio: voz pt-PT (nunca pt-BR), inglês en-GB/en-US, gravações e efeitos suaves */
'use strict';
(function () {
  const synth = window.speechSynthesis;
  let voices = [];
  let token = 0;
  let actx = null;
  let currentAudio = null;

  function norm(l) { return String(l || '').replace('_', '-').toLowerCase(); }
  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) { loadVoices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices); else synth.onvoiceschanged = loadVoices; }
  let lastCancel = 0, unlocked = false;
  // Telemóveis e tablets: a voz e o som só ficam disponíveis depois de um primeiro toque no ecrã.
  function unlock() {
    if (unlocked) return; unlocked = true;
    try { if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'pt-PT'; synth.speak(u); loadVoices(); } } catch (e) { }
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { }
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true }));
  // Espera pela lista de vozes (no Android chega com atraso)
  function voicesReady(ms = 1200) {
    return new Promise(res => { if (!synth || voices.length) return res(); const t0 = Date.now(); const iv = setInterval(() => { loadVoices(); if (voices.length || Date.now() - t0 > ms) { clearInterval(iv); res(); } }, 100); });
  }

  const A = {
    opts: { variant: 'en-GB', allowOtherEnglish: true, voiceVol: 1, sfxVol: 0.5, rate: 0.9 },
    onSubtitle: null, // callback(texto) para legendas
    voices() { return voices; },
    ptVoice() {
      // Prefere pt-PT. Nunca escolhe uma voz pt-BR.
      let v = voices.filter(v => norm(v.lang) === 'pt-pt' || norm(v.lang) === 'por-prt' || /portugal|portugu[eê]s \(portugal\)/i.test(v.name));
      return v.find(x => x.localService) || v[0] || null;
    },
    enVoice() {
      const want = norm(A.opts.variant);
      let v = voices.filter(x => norm(x.lang) === want);
      if (!v.length && A.opts.allowOtherEnglish) v = voices.filter(x => norm(x.lang).startsWith('en-'));
      return v.find(x => x.localService) || v[0] || null;
    },
    status() {
      const pt = A.ptVoice(), en = A.enVoice();
      return {
        supported: !!synth, pt: pt ? pt.name + ' (' + pt.lang + ')' : null,
        en: en ? en.name + ' (' + en.lang + ')' : null,
        enExact: !!(en && norm(en.lang) === norm(A.opts.variant)),
        ptOffline: !!(pt && pt.localService), enOffline: !!(en && en.localService),
        hasBR: voices.some(v => norm(v.lang) === 'pt-br'), count: voices.length,
      };
    },
    stop() {
      token++;
      if (synth && (synth.speaking || synth.pending)) { synth.cancel(); lastCancel = Date.now(); }
      if (currentAudio) { try { currentAudio.pause(); } catch (e) { } currentAudio = null; }
    },
    // segs: [{t:'texto', l:'pt'|'en'} | {blob}]  → Promise resolvida no fim
    async say(segs, opts = {}) {
      if (!Array.isArray(segs)) segs = [segs];
      if (!opts.queue) A.stop();
      const my = token;
      if (G.Music) G.Music.duck(true);
      try { await A._sayInner(segs, my); } finally { if (my === token && G.Music) G.Music.duck(false); }
    },
    async _sayInner(segs, my) {
      for (const s of segs) {
        if (my !== token) return;
        if (!s) continue;
        if (s.blob) { await A.playBlob(s.blob, my); continue; }
        if (s.rec) { // gravação validada (ex.: fonema isolado); se não existir, usa a alternativa
          const blob = A.resolveRec ? await A.resolveRec(s.rec) : null;
          if (my !== token) return;
          if (blob) await A.playBlob(blob, my); else if (s.alt) for (const a of s.alt) { if (my !== token) return; await speakOne(a, my); }
          continue;
        }
        if (s.pause) { await G.U.sleep(s.pause); continue; }
        await speakOne(s, my);
      }
    },
    playBlob(blob, my) {
      return new Promise(res => {
        try {
          const url = URL.createObjectURL(blob);
          const a = new Audio(url);
          currentAudio = a;
          a.volume = A.opts.voiceVol;
          a.onended = a.onerror = () => { URL.revokeObjectURL(url); res(); };
          a.play().catch(() => res());
        } catch (e) { res(); }
      });
    },
    sfx(kind) {
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        const now = actx.currentTime;
        const notes = kind === 'ok' ? [660, 880] : kind === 'win' ? [523, 659, 784, 1046] : kind === 'tap' ? [520] : [330, 300];
        notes.forEach((f, i) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = 'sine'; o.frequency.value = f;
          const t0 = now + i * (kind === 'win' ? 0.12 : 0.09);
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(0.18 * A.opts.sfxVol, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + (kind === 'tap' ? 0.12 : 0.35));
          o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.4);
        });
      } catch (e) { /* sem áudio */ }
    },
  };

  async function speakOne(seg, my) {
    if (!synth) { if (A.onSubtitle) A.onSubtitle(seg.t); await G.U.sleep(400 + seg.t.length * 45); return; } // sem voz neste navegador: só legenda
    await voicesReady();
    // No Android, falar logo a seguir a cancelar perde a frase: espera um instante.
    const since = Date.now() - lastCancel; if (since < 180) await G.U.sleep(180 - since);
    if (my !== token) return;
    return new Promise(res => {
      const isEn = seg.l === 'en';
      const v = isEn ? A.enVoice() : A.ptVoice();
      if (A.onSubtitle && !isEn) A.onSubtitle(seg.t);
      const u = new SpeechSynthesisUtterance(seg.t);
      // Se o sistema não lista a voz (comum em Android), pede-a pela língua e o motor escolhe.
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = isEn ? A.opts.variant : 'pt-PT';
      u.rate = (seg.rate || (isEn ? 0.85 : A.opts.rate));
      u.pitch = 1.05;
      u.volume = A.opts.voiceVol;
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin;
      // segurança: alguns motores Android não disparam onend
      setTimeout(fin, 1500 + seg.t.length * 120);
      if (my !== token) { fin(); return; }
      try { synth.resume(); } catch (e) { }
      synth.speak(u);
    });
  }
  G.Audio = A;
})();
