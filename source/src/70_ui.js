/* Interface infantil: arranque, mapa, níveis, recompensas, sessões */
'use strict';
(function () {
  const U = G.U, A = G.Audio, E = () => G.Engine, C = () => G.Cat, PT = G.PT;
  const $ = U.$, $$ = U.$$;

  G.THEMES = {
    dinos: { name: 'Parque dos dinossauros', icon: '🦕', bg: 'linear-gradient(180deg,#c8f08f 0%,#8bc34a 55%,#689f38 100%)', path: '#e8cf9f', decor: ['🌴', '🌋', '🌿', '🪨', '🦴', '🌴'], rewards: ['🦕', '🦖', '🥚', '🌋', '🌴', '🦴', '🐢', '🦎', '🐊', '🌺', '🏕️', '🦋', '🪺', '🍄'], special: '🌋' },
    cidade: { name: 'Cidade personalizada', icon: '🏙️', bg: 'linear-gradient(180deg,#bbdefb 0%,#e3f2fd 40%,#cfd8dc 100%)', path: '#90a4ae', decor: ['🌳', '🚦', '🏠', '🌳'], rewards: ['🏠', '🏫', '🏥', '🚒', '🚓', '🚌', '🌳', '🏪', '⛲', '🎡', '🚦', '🏗️'], special: '🎡' },
    espaco: { name: 'Planeta espacial', icon: '🚀', bg: 'linear-gradient(180deg,#1a237e 0%,#311b92 60%,#4a148c 100%)', path: '#9575cd', decor: ['⭐', '🌟', '✨', '🪐'], rewards: ['🚀', '🛸', '🪐', '🌙', '⭐', '🧑‍🚀', '🛰️', '☄️', '🌍', '👽', '🔭', '🌟'], special: '🛸' },
    reino: { name: 'Reino mágico', icon: '🏰', bg: 'linear-gradient(180deg,#f8bbd0 0%,#e1bee7 50%,#b39ddb 100%)', path: '#fff59d', decor: ['🌸', '🍄', '🌈', '✨'], rewards: ['🏰', '🦄', '🐉', '👑', '🧚', '🌈', '🍄', '🪄', '💎', '🌸', '🦋', '🧙'], special: '🏰' },
    piratas: { name: 'Ilha dos piratas', icon: '🏴‍☠️', bg: 'linear-gradient(180deg,#4fc3f7 0%,#81d4fa 45%,#ffe082 100%)', path: '#ffcc80', decor: ['🌴', '🐚', '🦀', '🌊'], rewards: ['⛵', '🦜', '🐙', '🏝️', '🪙', '🗺️', '🐠', '🦀', '⚓', '🐚', '🐳', '🏴‍☠️'], special: '🏝️' },
    animais: { name: 'Mundo dos animais', icon: '🦁', bg: 'linear-gradient(180deg,#fff59d 0%,#dce775 50%,#9ccc65 100%)', path: '#d7ccc8', decor: ['🌳', '🌾', '🌻', '🪨'], rewards: ['🦁', '🐘', '🦒', '🐒', '🦓', '🐼', '🐨', '🦘', '🐧', '🦩', '🐢', '🦔'], special: '🦁' },
    corridas: { name: 'Circuito de corridas', icon: '🏎️', bg: 'linear-gradient(180deg,#b2ebf2 0%,#a5d6a7 50%,#81c784 100%)', path: '#616161', decor: ['🏁', '🚦', '🌳', '🛞'], rewards: ['🏎️', '🚗', '🚙', '🏁', '🏆', '🚦', '🛞', '🏍️', '🚚', '🛻', '🚓', '🏟️'], special: '🏁' },
  };
  const PRAISE = ['Muito bem!', 'Boa!', 'Fantástico!', 'Isso mesmo!', 'Excelente!', 'Que bom trabalho!'];
  const AVATARS = ['🦖', '🦕', '🧒', '👦', '👧', '🐲', '🐯', '🐻', '🦊', '🐸', '🤖', '🦸'];

  const App = {
    app: null, p: null, mod: null, playing: false, finishing: false,
    root() { return document.getElementById('app'); },
    async save() { if (App.p) await G.Store.saveProfile(App.p); },
    applyAudio() {
      const s = App.p ? App.p.settings : {};
      Object.assign(A.opts, { variant: s.englishVariant || 'en-GB', voiceVol: s.voiceVol ?? 1, sfxVol: s.sfxVol ?? 0.5, rate: s.rate || 0.9 });
    },
    theme() { return G.THEMES[(App.p && App.p.theme) || 'dinos'] || G.THEMES.dinos; },
    toast(msg, ms = 2500) {
      const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
      setTimeout(() => t.classList.add('show'), 10); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
    },
    modal(html, opts = {}) {
      const m = document.createElement('div'); m.className = 'modal-bg'; m.innerHTML = `<div class="modal ${opts.cls || ''}">${html}</div>`;
      document.body.appendChild(m); const close = () => m.remove(); m.close = close;
      if (opts.dismiss) m.addEventListener('click', e => { if (e.target === m) close(); });
      return m;
    },
    confirm(msg, okLabel = 'Confirmar') {
      return new Promise(res => {
        const m = App.modal(`<p>${msg}</p><div class="row end"><button class="btn ghost" data-a="no">Cancelar</button><button class="btn danger" data-a="yes">${okLabel}</button></div>`);
        $('[data-a=no]', m).onclick = () => { m.close(); res(false); };
        $('[data-a=yes]', m).onclick = () => { m.close(); res(true); };
      });
    },
    // Teclado de PIN dos pais
    pin(title, check) {
      return new Promise(res => {
        let v = '';
        const m = App.modal(`<h3>${title}</h3><div class="pindots"><i></i><i></i><i></i><i></i></div><div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✕', 0, '⌫'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><p class="muted small pinmsg"></p>`, { cls: 'pinbox' });
        const dots = $$('.pindots i', m);
        const upd = () => dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
        $$('.pinpad button', m).forEach(b => b.onclick = async () => {
          const k = b.dataset.k;
          if (k === '✕') { m.close(); res(null); return; }
          if (k === '⌫') { v = v.slice(0, -1); upd(); return; }
          if (v.length < 4) v += k; upd();
          if (v.length === 4) {
            if (!check || await check(v)) { m.close(); res(v); }
            else { $('.pinmsg', m).textContent = 'PIN incorreto.'; v = ''; setTimeout(upd, 200); m.querySelector('.pindots').classList.add('shake'); setTimeout(() => m.querySelector('.pindots').classList.remove('shake'), 500); }
          }
        });
      });
    },
    async checkPin(v) { return (await U.hash(v)) === App.app.pinHash; },
    async parentGate() { const ok = await App.pin('Área dos pais', App.checkPin); return !!ok; },

    // ---------- Arranque ----------
    async boot() {
      await G.Store.init();
      App.app = await G.Store.getApp();
      A.onSubtitle = t => { const s = $('.subtitle'); if (s) { s.textContent = t; s.classList.add('show'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('show'), 4000); } };
      if (!App.app.pinHash) return App.setup();
      const profiles = await G.Store.listProfiles();
      if (!profiles.length) return App.setup(1);
      const id = profiles.some(x => x.id === App.app.activeProfile) ? App.app.activeProfile : profiles[0].id;
      if (profiles.length > 1) return App.pickProfile(profiles);
      await App.openProfile(id);
    },
    async openProfile(id) {
      App.p = await G.Store.loadProfile(id);
      App.app.activeProfile = id; await G.Store.saveApp(App.app);
      if (App.p._migrationFailed) App.toast('A atualização dos dados falhou e foi reposta a cópia de segurança.', 5000);
      App.applyAudio();
      E().assignNext(App.p); await App.save();
      App.route();
    },
    route() {
      const m = location.hash.match(/^#\/nivel\/(\d+)/);
      if (m) {
        const n = +m[1]; history.replaceState(null, '', '#/');
        if (!E().canOpen(App.p, n)) { App.toast('Esse nível ainda está bloqueado 🔒'); return App.map(); }
        return App.openLevel(n);
      }
      App.menu();
    },
    // ---------- Menu inicial ----------
    menu() {
      App.stopPlay();
      const p = App.p, th = App.theme();
      const musicOn = p.settings.musicOn !== false;
      const flies = U.range(1, 14).map(i => `<i style="left:${(i * 37) % 100}%;top:${20 + (i * 53) % 70}%;animation-delay:${(i * 0.7) % 5}s;animation-duration:${6 + (i % 5)}s"></i>`).join('');
      App.root().innerHTML = `<div class="screen menu" style="${G.sceneCSS(p.theme)}">
        <div class="menu-bg" id="mbg"></div><div class="flies">${flies}</div>
        <button class="hud-btn music ${musicOn ? '' : 'off'}" id="mus" aria-label="Música">${G.icon(musicOn ? 'music' : 'mute')}</button>
        <div class="menu-center">
          <div class="menu-avatar">${p.avatar}</div>
          <h1 class="logo"><small>A Aventura do</small><span>${U.esc(p.name)}</span></h1>
          <div class="menu-world">${th.name}</div>
          <button class="btn play big menu-play" id="mplay">${G.icon('play')}Jogar</button>
          <button class="btn ghost menu-parents" id="mpar">${G.icon('lockpad')}Área dos pais</button>
        </div><div class="subtitle"></div></div>`;
      const bg = $('#mbg'); const drawBg = () => { bg.innerHTML = G.drawScene(p.theme, bg.clientWidth, bg.clientHeight, p.seed + 3); };
      drawBg();
      App._menuResize && window.removeEventListener('resize', App._menuResize);
      App._menuResize = () => { if ($('#mbg')) drawBg(); }; window.addEventListener('resize', App._menuResize);
      G.Music.vol = musicOn ? (p.settings.musicVol ?? 0.35) : 0;
      // os navegadores só deixam tocar som depois de um toque: a música começa no primeiro toque
      const startMusic = () => { if ($('.menu') && p.settings.musicOn !== false) G.Music.start(); };
      startMusic();
      App.root().addEventListener('pointerdown', startMusic, { once: true });
      $('#mus').onclick = async e => {
        e.stopPropagation(); p.settings.musicOn = !(p.settings.musicOn !== false);
        if (p.settings.musicOn) { G.Music.vol = p.settings.musicVol ?? 0.35; G.Music.start(); } else G.Music.stop(0.3);
        e.currentTarget.innerHTML = G.icon(p.settings.musicOn ? 'music' : 'mute'); e.currentTarget.classList.toggle('off', !p.settings.musicOn);
        await App.save();
      };
      $('#mplay').onclick = () => { G.Music.stop(); App.map(); };
      $('#mpar').onclick = async () => { if (await App.parentGate()) { G.Music.stop(); G.Parents.open(); } };
      if (!App._greeted) { App._greeted = true; setTimeout(() => { if ($('.menu')) A.say([PT('Olá, ' + p.name + '! Vamos à aventura?')]); }, 700); }
      if (!window.speechSynthesis) {
        const n = document.createElement('div'); n.className = 'novoice';
        n.innerHTML = 'Esta janela não tem voz (acontece dentro de algumas apps). Para ouvir o jogo, abre no <b>Chrome</b>: <b>bvascon.github.io/a-aventura</b>';
        $('.menu').appendChild(n);
      }
    },
    pickProfile(profiles) {
      App.stopPlay();
      App.root().innerHTML = `<div class="screen center-col who"><h1>Quem vai jogar?</h1><div class="profiles">${profiles.map(p => `<button class="prof" data-id="${p.id}"><span class="emo huge">${p.avatar}</span><b>${U.esc(p.name)}</b></button>`).join('')}</div></div>`;
      $$('.prof').forEach(b => b.onclick = () => App.openProfile(b.dataset.id));
      A.say([PT('Quem vai jogar?')]);
    },

    // ---------- Configuração inicial (pais) ----------
    setup(step = 0) {
      const r = App.root();
      if (step === 0) {
        r.innerHTML = `<div class="screen setup"><div class="card"><h1>🦕 Bem-vindos à Aventura!</h1>
          <p>Configuração para os pais. Primeiro, escolham um PIN de 4 algarismos para proteger a área dos pais.</p>
          <button class="btn go big" id="mkpin">Criar PIN</button></div></div>`;
        $('#mkpin').onclick = async () => {
          const a = await App.pin('Novo PIN'); if (!a) return;
          const b = await App.pin('Repetir PIN'); if (!b) return;
          if (a !== b) { App.toast('Os PIN não coincidem.'); return; }
          App.app.pinHash = await U.hash(a); await G.Store.saveApp(App.app); App.setup(1);
        };
        return;
      }
      if (step === 1) {
        r.innerHTML = `<div class="screen setup"><div class="card"><h2>Perfil da criança</h2>
          <label>Nome <input id="nm" value="Afonso" maxlength="20"></label>
          <label>Idade (define só os exercícios iniciais) <select id="age">${U.range(3, 10).map(a => `<option ${a === 5 ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
          <p>Avatar</p><div class="avatars">${AVATARS.map((a, i) => `<button class="av ${i === 0 ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
          <p>Mundo (podem mudar depois)</p><div class="themes">${Object.entries(G.THEMES).map(([k, t], i) => `<button class="th ${i === 0 ? 'on' : ''}" data-t="${k}"><span>${t.icon}</span>${t.name}</button>`).join('')}</div>
          <button class="btn go big" id="next">Continuar</button></div></div>`;
        let av = AVATARS[0], th = 'dinos';
        $$('.av').forEach(b => b.onclick = () => { $$('.av').forEach(x => x.classList.remove('on')); b.classList.add('on'); av = b.dataset.a; });
        $$('.th').forEach(b => b.onclick = () => { $$('.th').forEach(x => x.classList.remove('on')); b.classList.add('on'); th = b.dataset.t; });
        $('#next').onclick = async () => {
          const p = G.Profile.create({ name: $('#nm').value.trim() || 'Afonso', age: +$('#age').value, avatar: av, theme: th });
          await G.Store.saveProfile(p); App.app.activeProfile = p.id; await G.Store.saveApp(App.app);
          App.p = p; App.applyAudio(); App.setup(2);
        };
        return;
      }
      r.innerHTML = `<div class="screen setup"><div class="card"><h2>Vozes</h2>${G.Parents.voiceStatusHTML()}
        <div class="row"><button class="btn ghost" id="tpt">▶ Testar pt-PT</button><button class="btn ghost" id="ten">▶ Testar inglês</button></div>
        <button class="btn go big" id="go">Começar a aventura!</button></div></div>`;
      setTimeout(() => { const s = $('.voicestatus'); if (s) s.outerHTML = G.Parents.voiceStatusHTML(); }, 800);
      $('#tpt').onclick = () => A.say([PT('Olá! Vamos aprender a brincar.')]);
      $('#ten').onclick = () => A.say([G.EN('Hello! Find the red balloon.')]);
      $('#go').onclick = () => App.openProfile(App.p.id);
    },

    // ---------- Mapa ----------
    map() {
      App.stopPlay();
      const p = App.p, th = App.theme(), cur = E().currentLevel(p) || E().assignNext(p);
      if (G.Session.blocked()) return App.rest();
      const interval = p.settings.minigameInterval;
      const games = E().activeGames(p).length > 0;
      const nodes = p.levels.map(l => ({ n: l.n, lvl: l, state: l.done ? 'done' : 'cur' }));
      const learnSince = E().learnSinceSpecial(p);
      let nextSpecial = null;
      if (games) nextSpecial = cur.kind === 'special' ? cur.n : cur.n + Math.max(0, interval - learnSince) + 1;
      const lastN = Math.max(cur.n + 3, (nextSpecial || 0) + 2);
      for (let n = cur.n + 1; n <= lastN; n++) nodes.push({ n, state: 'lock', special: n === nextSpecial });
      const toGo = nextSpecial ? nextSpecial - cur.n : null;
      App.root().innerHTML = `<div class="screen mapscreen" style="${G.sceneCSS(p.theme)}">
        <header class="hud"><span class="hud-pill who"><span class="avatar">${p.avatar}</span>${U.esc(p.name)}</span>
          <span class="hud-pill gold">${G.icon('star')}<b>${p.rewards.stars}</b></span>
          ${toGo ? `<span class="hud-pill quest">${G.icon(nextSpecial && nodes.find(x => x.n === nextSpecial && x.lvl) ? nodes.find(x => x.n === nextSpecial).lvl.game : 'eggs')}Desafio especial em <b>${toGo}</b></span>` : ''}
          ${p.rewards.pending ? `<button class="hud-btn gift" id="gift">${G.icon('gift')}<b>${p.rewards.pending}</b></button>` : ''}
          <button class="hud-btn gear" id="mhome" aria-label="Menu inicial">${G.icon('home')}</button></header>
        <div class="map" id="mapsc"><div class="track" id="track"></div></div>
        <button class="btn play big" id="playcur">${G.icon('play')}${cur.kind === 'special' ? 'Desafio especial' : 'Jogar'}</button>
        <div class="subtitle"></div></div>`;
      const track = $('#track'); const sc = $('#mapsc');
      const draw = () => {
        const FW = sc.clientWidth, W = Math.min(FW, 760), off = (FW - W) / 2, H = 150, top = 110;
        const height = top + nodes.length * H + 170;
        const xy = i => [off + W / 2 + (W * 0.28) * Math.sin(i * 0.9), top + i * H];
        const pts = nodes.map((_, i) => xy(i));
        const won = (p.rewards.decor[p.theme] || []);
        const decoWon = won.map((d, i) => { const k = Math.min(Math.floor(i * 1.4) + 1, nodes.length - 1); const [x, y] = xy(k); const side = x > off + W / 2 ? -1 : 1; return `<span class="deco" style="left:${U.clamp(x + side * W * 0.24, off + 30, off + W - 30)}px;top:${y + 40}px">${d}</span>`; }).join('');
        const nodeHTML = nodes.map((nd, i) => {
          const [x, y] = pts[i]; const l = nd.lvl; const isSpecial = (l && l.kind === 'special') || nd.special;
          let ic = 'lock', label = '';
          if (l) ic = l.kind === 'special' ? l.game : (l.comp || 'star');
          else if (nd.special) { ic = 'eggs'; label = `<em>faltam ${toGo}</em>`; }
          const comp = l && l.comp && C().comps[l.comp];
          const avatar = nd.state === 'cur' ? `<span class="me">${p.avatar}</span>` : '';
          return `<button class="node ${nd.state} ${isSpecial ? 'special' : ''}" data-n="${nd.n}" style="left:${x}px;top:${y}px;${comp ? '--cc:' + comp.color : ''}"><span class="ring"></span>${G.icon(ic)}<span class="nn">${nd.n}</span>${nd.state === 'done' ? `<span class="tick">${G.icon('star')}</span>` : ''}${avatar}${label}</button>`;
        }).join('');
        track.style.width = FW + 'px'; track.style.height = height + 'px';
        track.innerHTML = G.drawScene(p.theme, FW, height, p.seed) + G.drawTrail(p.theme, pts, FW, height) + decoWon + nodeHTML;
        $$('.node', track).forEach(b => b.onclick = () => {
          const n = +b.dataset.n;
          if (b.classList.contains('lock')) { G.Audio.sfx('bad'); A.say([PT(b.classList.contains('special') ? 'Este é um desafio especial! Faltam ' + G.NUM_PT[toGo] + ' níveis.' : 'Este nível ainda está fechado.')]); return; }
          App.openLevel(n);
        });
        const curEl = $('.node.cur', track); if (curEl) sc.scrollTop = Math.max(0, curEl.offsetTop - sc.clientHeight / 2);
      };
      draw();
      App._mapResize && window.removeEventListener('resize', App._mapResize);
      let rt; App._mapResize = () => { clearTimeout(rt); rt = setTimeout(() => { if ($('#track')) draw(); }, 200); };
      window.addEventListener('resize', App._mapResize);
      $('#playcur').onclick = () => App.openLevel(cur.n);
      if ($('#gift')) $('#gift').onclick = () => App.chooseReward();
      $('#mhome').onclick = () => App.menu();
    },

    chooseReward() {
      const p = App.p, th = App.theme();
      const owned = p.rewards.decor[p.theme] || [];
      const r = U.rng(p.seed + p.rewards.stars * 13 + owned.length);
      const pool = th.rewards.filter(x => !owned.includes(x)); const opts = U.sample(r, pool.length >= 3 ? pool : th.rewards, 3);
      const m = App.modal(`<h2>Escolhe um tesouro para o teu mundo!</h2><div class="opts n3">${opts.map(o => `<button class="opt" data-e="${o}"><span class="emo big">${o}</span></button>`).join('')}</div>`, { cls: 'reward' });
      A.say([PT('Escolhe um prémio para o teu mundo!')]);
      $$('.opt', m).forEach(b => b.onclick = async () => {
        (p.rewards.decor[p.theme] = p.rewards.decor[p.theme] || []).push(b.dataset.e);
        p.rewards.pending = Math.max(0, p.rewards.pending - 1); await App.save();
        G.Audio.sfx('win'); m.close(); App.map();
      });
    },

    // ---------- Jogar ----------
    async openLevel(n, mode) {
      const p = App.p;
      if (G.Session.blocked()) return App.rest();
      if (!E().canOpen(p, n)) { App.toast('Esse nível ainda está bloqueado 🔒'); return App.map(); }
      const cur = E().currentLevel(p);
      if (p.current && p.current.mode === 'adventure' && p.current.n === n) { /* retomar */ }
      else if (cur && cur.n === n) E().buildLevel(p, cur, 'adventure');
      else E().buildReplay(p, n);
      await App.save();
      App.play();
    },
    async startTraining(sid) { E().buildTraining(App.p, sid); await App.save(); App.play(); },
    stopPlay() { if (G.Music && !document.querySelector('.menu')) G.Music.stop(0.4); if (App.mod) { try { App.mod.destroy(); } catch (e) { } App.mod = null; } A.stop(); App.playing = false; },
    async play() {
      App.stopPlay();
      const p = App.p, cur = p.current; if (!cur) return App.map();
      App.playing = true;
      if (cur.kind === 'assess' && cur.idx === 0 && !cur._introDone) {
        const comp = C().comps[cur.comp];
        return App.introScreen({ title: 'Vamos ver o que já sabes!', say: [PT('Vamos ver o que já sabes de ' + comp.name.toLowerCase() + '. Não faz mal errar. Faz o que conseguires!')], cards: [{ html: `<span class="emo huge">${comp.icon}</span>` }] }, () => { cur._introDone = true; App.nextTask(); });
      }
      if (cur.kind === 'learn' && cur.idx === 0 && !cur._introDone) {
        const key = cur.sub + ':' + cur.tier; const sub = C().subs[cur.sub];
        if (!p.introSeen[key] && sub && sub.intro) {
          const intro = sub.intro(cur.tier, E().ctxFor(p));
          return App.introScreen(intro, async () => { p.introSeen[key] = Date.now(); cur._introDone = true; await App.save(); App.nextTask(); });
        }
      }
      App.nextTask();
    },
    introScreen(intro, onGo) {
      App.root().innerHTML = `<div class="screen intro" style="${G.sceneCSS(App.p.theme)}"><header class="bar"><button class="btn icon" id="home" aria-label="Mapa">${G.icon('map')}</button><span class="ttl">${U.esc(intro.title)}</span><button class="btn icon" id="rep" aria-label="Ouvir">${G.icon('sound')}</button></header>
        <div class="introcards">${(intro.cards || []).map((c, i) => `<button class="icard" data-i="${i}">${c.html}${c.say ? '<span class="spk">🔊</span>' : ''}</button>`).join('')}</div>
        <button class="btn go big" id="go">Vamos jogar!${G.icon('play')}</button><div class="subtitle"></div></div>`;
      $$('.icard').forEach(b => b.onclick = () => { const c = intro.cards[+b.dataset.i]; if (c.say) A.say(c.say); b.classList.add('seen'); });
      $('#rep').onclick = () => A.say(intro.say);
      $('#home').onclick = () => App.map();
      $('#go').onclick = () => { A.stop(); onGo(); };
      setTimeout(() => A.say(intro.say), 250);
    },
    async nextTask() {
      const p = App.p, cur = p.current;
      if (!cur) return App.map();
      let task;
      if (cur.kind === 'assess') {
        task = cur.tasks[cur.idx];
        if (!task) task = E().nextAssessTask(p);
        if (!task) return App.finishLevel();
        await App.save();
      } else {
        task = cur.tasks[cur.idx];
        if (!task) return App.finishLevel();
      }
      if (G.Session.mustStop()) return App.rest();
      App.renderTask(task);
    },
    renderTask(task) {
      const p = App.p, cur = p.current;
      const total = cur.kind === 'assess' ? Math.max(cur.tasks.length, cur.assess.subs.length * 2) : cur.tasks.length;
      const comp = cur.comp ? C().comps[cur.comp] : null;
      const modeTag = cur.mode === 'training' ? '<span class="tag">Treino</span>' : cur.mode === 'replay' ? '<span class="tag">Repetir</span>' : '';
      App.root().innerHTML = `<div class="screen play" style="--accent:${comp ? comp.color : '#ff7043'};${G.sceneCSS(p.theme)}">
        <header class="bar"><button class="btn icon" id="home" aria-label="Mapa">${G.icon('map')}</button>
          <span class="prog">${U.range(1, total).map(i => `<i class="${i <= cur.idx ? 'on' : ''} ${i === cur.idx + 1 ? 'now' : ''}"></i>`).join('')}</span>${modeTag}
          ${task.module !== 'game' && cur.kind !== 'assess' ? `<button class="btn icon" id="help" aria-label="Pista">${G.icon('bulb')}</button>` : ''}
          ${cur.kind === 'learn' ? `<button class="btn icon" id="learn" aria-label="Aprender">${G.icon('help')}</button>` : ''}
          <button class="btn icon" id="rep" aria-label="Ouvir">${G.icon('sound')}</button></header>
        <div class="instr">${p.settings.readingMode || task.module === 'game' ? '' : ''}<span>${U.esc(task.text || '')}</span></div>
        <div class="area" id="area"></div><div class="subtitle"></div><div class="fb" id="fb"></div></div>`;
      const st = { errors: 0, hints: 0, demo: false, first: true };
      const area = $('#area');
      const sayInstr = () => A.say(task.module === 'game' ? [PT(C().minigames[task.game].name + '!')] : task.say);
      let done = false;
      const api = {
        say: segs => A.say(segs),
        step: () => G.Audio.sfx('tap'),
        ok: async () => {
          if (done) return; done = true;
          G.Audio.sfx('ok');
          const msg = cur.kind === 'assess' ? 'Boa!' : U.pick(Math.random, PRAISE);
          App.feedback(G.icon('star'), msg);
          await A.say([PT(msg)]);
          await App.taskDone(task, st);
        },
        bad: async (msg) => {
          if (done) return;
          st.errors++; st.first = false; G.Audio.sfx('bad');
          if (cur.kind === 'assess') { done = true; App.feedback('🙂', 'Boa tentativa!'); if (App.mod.reveal) App.mod.reveal(); await A.say([PT('Boa tentativa! Vamos ao próximo.')]); await U.sleep(600); return App.taskDone(task, st); }
          if (st.errors === 2) { st.hints++; App.feedback(G.icon('bulb'), 'Uma pista!'); await A.say([PT(msg || 'Vou dar-te uma pista.')]); await App.mod.hint(1); return; }
          if (st.errors >= 3 && !st.demo) { st.demo = true; App.feedback('👀', 'Vamos ver juntos'); await A.say([PT('Vamos ver juntos.')]); await App.mod.hint(2); return; }
          App.feedback('🙂', msg || 'Tenta outra vez'); A.say([PT(msg || 'Tenta outra vez.')]);
        },
      };
      App.mod = G.Mod[task.module](task, area, api);
      $('#home').onclick = async () => { await App.save(); App.map(); };
      $('#rep').onclick = sayInstr;
      if ($('#help')) $('#help').onclick = async () => { st.hints++; st.first = false; await App.mod.hint(st.hints >= 2 ? 2 : 1); if (st.hints >= 2) st.demo = true; };
      if ($('#learn')) $('#learn').onclick = () => { const sub = C().subs[cur.sub]; if (sub && sub.intro) App.introScreen(sub.intro(cur.tier, E().ctxFor(p)), () => App.renderTask(task)); };
      setTimeout(sayInstr, 200);
    },
    feedback(icon, msg) {
      const f = $('#fb'); if (!f) return;
      f.innerHTML = `<span class="emo">${icon}</span><b>${U.esc(msg)}</b>`; f.classList.remove('show'); void f.offsetWidth; f.classList.add('show');
    },
    async taskDone(task, st) {
      const p = App.p, cur = p.current;
      if (cur.kind !== 'special') E().recordTask(p, task, st, cur.mode);
      cur.stats.push(st);
      if (cur.kind === 'assess') E().assessAnswer(p, st.first);
      cur.idx++;
      G.Session.touch();
      await App.save();
      await U.sleep(450);
      if (!App.playing) return;
      App.nextTask();
    },
    async finishLevel() {
      const p = App.p; const cur = p.current; const kind = cur.kind; const mode = cur.mode;
      const out = E().completeLevel(p);
      await App.save();
      App.stopPlay();
      G.Audio.sfx('win');
      const msg = mode === 'training' ? 'Treino concluído!' : kind === 'special' ? 'Jogo especial concluído!' : kind === 'assess' ? 'Já sabemos por onde começar!' : 'Nível concluído!';
      App.root().innerHTML = `<div class="screen done center-col" style="${G.sceneCSS(p.theme)}"><div class="burst">${G.icon('star')}</div><h1>${msg}</h1>
        ${mode === 'adventure' ? `<p class="hud-pill gold big">${G.icon('star')}<b>${p.rewards.stars}</b></p>` : ''}
        <div class="row center">${out.reward ? `<button class="btn gift big" id="gift">${G.icon('gift')}Prémio!</button>` : ''}
        ${mode === 'training' ? '<button class="btn go big" id="parents">Voltar aos pais</button>' : `<button class="btn ghost big" id="map">${G.icon('map')}Mapa</button>${G.Session.mustStop() ? '' : `<button class="btn go big" id="next">Continuar${G.icon('play')}</button>`}`}</div><div class="subtitle"></div></div>`;
      A.say([PT(msg + (out.reward ? ' Ganhaste um prémio!' : ''))]);
      if ($('#gift')) $('#gift').onclick = () => App.chooseReward();
      if ($('#map')) $('#map').onclick = () => App.map();
      if ($('#next')) $('#next').onclick = () => { const c = E().currentLevel(p); App.openLevel(c.n); };
      if ($('#parents')) $('#parents').onclick = () => G.Parents.open(true);
      if (G.Session.mustStop()) setTimeout(() => App.rest(), 2500);
    },
    rest() {
      App.stopPlay();
      App.root().innerHTML = `<div class="screen rest center-col" style="${G.sceneCSS(App.p.theme)}"><div class="burst moon">🌙</div><h1>Hora de descansar!</h1>
        <p>O teu progresso está guardado. Até à próxima aventura!</p>
        <button class="btn ghost" id="ext">Pais: prolongar</button><button class="hud-btn gear" id="gear">${G.icon('gear')}</button></div>`;
      A.say([PT('Hora de descansar! O teu progresso está guardado. Até à próxima aventura!')]);
      $('#ext').onclick = async () => { if (await App.parentGate()) { G.Session.extend(10); await App.save(); App.map(); } };
      G.Parents.bindGear($('#gear'));
    },
  };

  // ---------- Sessão: pausa sugerida e limite de tempo (A.8) ----------
  const BREAK_MS = 60 * 60 * 1000; // após 1 hora sem jogar começa uma nova sessão
  const Session = {
    timer: null,
    start() {
      if (Session.timer) clearInterval(Session.timer);
      Session.timer = setInterval(Session.tick, 1000);
    },
    s() { return App.p && App.p.session; },
    touch() { const s = Session.s(); if (s) s.lastTs = Date.now(); },
    tick() {
      const p = App.p; if (!p || document.hidden || G.Parents.isOpen) return;
      const s = p.session; const now = Date.now();
      if (!s.lastTs || now - s.lastTs > BREAK_MS) { Object.assign(s, { start: now, activeMs: 0, extraMs: 0, pauseShown: false, ended: false }); }
      if (now - s.lastTs < 5000) s.activeMs += Math.min(1000, now - s.lastTs);
      s.lastTs = now;
      if (s.activeMs % 15000 < 1000) App.save();
      const st = p.settings;
      if (st.pauseOn && !s.pauseShown && s.activeMs > st.pauseMin * 60000 && App.playing) {
        s.pauseShown = true;
        const m = App.modal(`<h2>Queres fazer uma pausa? 🧃</h2><p>Já jogaste bastante. O progresso fica guardado.</p><div class="row center"><button class="btn ghost big" data-a="pause">Pausa</button><button class="btn go big" data-a="go">Continuar</button></div>`);
        A.say([PT('Queres fazer uma pausa? O teu progresso fica guardado.')]);
        $('[data-a=go]', m).onclick = () => m.close();
        $('[data-a=pause]', m).onclick = async () => { m.close(); await App.save(); App.map(); };
      }
      if (st.limitOn && s.activeMs > (st.limitMin - 1) * 60000 + s.extraMs && !s.warned) { s.warned = true; if (App.playing) A.say([PT('Falta pouco para descansar. Vamos acabar este desafio.')], { queue: true }); }
      if (st.limitOn && Session.limitReached() && App.playing && !App.finishing) {
        App.finishing = true;
        setTimeout(() => { App.finishing = false; if (App.playing && Session.limitReached()) { s.ended = true; App.save(); App.rest(); } }, st.graceMin * 60000);
      }
    },
    limitReached() { const p = App.p; if (!p || !p.settings.limitOn) return false; const s = p.session; return s.activeMs >= p.settings.limitMin * 60000 + s.extraMs && (Date.now() - s.lastTs) < BREAK_MS; },
    mustStop() { return Session.limitReached(); }, // não iniciar outro nível/tarefa após o limite
    blocked() { return Session.limitReached(); },
    extend(min) { const s = Session.s(); s.extraMs += min * 60000; s.ended = false; s.warned = false; },
  };
  G.Session = Session;
  G.App = App;
  G.AVATARS = AVATARS;
})();
