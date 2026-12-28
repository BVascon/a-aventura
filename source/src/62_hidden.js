/* Encontrar objetos numa imagem cheia de coisas (estilo "hidden objects"):
   cenário ilustrado, dezenas de objetos sobrepostos, lista de objetos a encontrar em baixo, lupa (zoom). */
'use strict';
(function () {
  const U = G.U, PT = G.PT, Cat = G.Cat;

  const SCENES = {
    quarto: {
      nome: 'o quarto', bg: ['#f3d9b1', '#b07a4f'],
      pool: ['🧸', '🪀', '⚽', '🏀', '🎈', '📚', '📕', '✏️', '🖍️', '🎨', '🧩', '🎲', '🪁', '🎮', '🧦', '👕', '👟', '🧢', '🎒', '⏰', '💡', '🖼️', '🪴', '🧺', '🎁', '🔦', '🪥', '🔑', '📷', '🎧', '🎸', '🥁', '🎺', '🚗', '🚂', '✈️', '🦖', '🦕', '🤖', '👑', '🕶️', '⌚', '🌙', '⭐', '🪃', '🛼', '🧃', '🍪'],
      draw(w, h, r) {
        let s = `<rect width="${w}" height="${h * 0.62}" fill="#cfe3f0"/><rect y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="#c08a5b"/>`;
        for (let i = 0; i < 70; i++) s += `<circle cx="${r() * w}" cy="${r() * h * 0.6}" r="${3 + r() * 5}" fill="${U.pick(r, ['#a9cbe0', '#e8f1f7', '#b7d4e6'])}"/>`;
        for (let x = 0; x < w; x += 46) s += `<line x1="${x}" y1="${h * 0.62}" x2="${x - 60}" y2="${h}" stroke="#a87446" stroke-width="3"/>`;
        s += `<rect x="${w * 0.06}" y="${h * 0.08}" width="${w * 0.22}" height="${h * 0.22}" rx="10" fill="#8fd3ff" stroke="#fff" stroke-width="10"/>`;
        s += `<rect x="${w * 0.55}" y="${h * 0.16}" width="${w * 0.4}" height="12" fill="#8a5a33"/><rect x="${w * 0.55}" y="${h * 0.36}" width="${w * 0.4}" height="12" fill="#8a5a33"/>`;
        s += `<rect x="${w * 0.08}" y="${h * 0.5}" width="${w * 0.42}" height="${h * 0.22}" rx="18" fill="#e57373"/><rect x="${w * 0.08}" y="${h * 0.46}" width="${w * 0.12}" height="${h * 0.1}" rx="10" fill="#fff"/>`;
        s += `<ellipse cx="${w * 0.6}" cy="${h * 0.84}" rx="${w * 0.28}" ry="${h * 0.1}" fill="#7e57c2" opacity=".75"/>`;
        return s;
      },
    },
    cozinha: {
      nome: 'a cozinha', bg: ['#fff3e0', '#d7ccc8'],
      pool: ['🍎', '🍌', '🍇', '🍓', '🍒', '🍐', '🍊', '🍋', '🥕', '🌽', '🥦', '🍅', '🥚', '🧀', '🍞', '🥐', '🥛', '🍯', '🥄', '🍴', '🍳', '🥣', '🍲', '🫖', '☕', '🧁', '🍪', '🍩', '🎂', '🍕', '🥪', '🍔', '🧂', '🥫', '🍉', '🥝', '🍑', '🧈', '🥞', '🫐', '🥨', '🍿'],
      draw(w, h, r) {
        let s = `<rect width="${w}" height="${h}" fill="#fff8e1"/>`;
        for (let x = 0; x < w; x += 40) for (let y = 0; y < h * 0.55; y += 40) s += `<rect x="${x + 2}" y="${y + 2}" width="36" height="36" fill="${(x + y) % 80 ? '#e0f2f1' : '#ffffff'}" stroke="#b2dfdb"/>`;
        s += `<rect y="${h * 0.55}" width="${w}" height="${h * 0.08}" fill="#8d6e63"/><rect y="${h * 0.63}" width="${w}" height="${h * 0.37}" fill="#a1887f"/>`;
        for (let x = 10; x < w; x += w / 5) s += `<rect x="${x}" y="${h * 0.67}" width="${w / 5 - 20}" height="${h * 0.28}" rx="8" fill="#bcaaa4" stroke="#6d4c41" stroke-width="3"/><circle cx="${x + w / 10 - 10}" cy="${h * 0.72}" r="6" fill="#5d4037"/>`;
        s += `<rect x="${w * 0.6}" y="${h * 0.06}" width="${w * 0.32}" height="${h * 0.2}" rx="10" fill="#fff" stroke="#90a4ae" stroke-width="8"/>`;
        return s;
      },
    },
    jardim: {
      nome: 'o jardim', bg: ['#c8e6c9', '#558b2f'],
      pool: ['🌸', '🌼', '🌻', '🌷', '🌹', '🍄', '🍀', '🍂', '🍁', '🪨', '🐞', '🐝', '🦋', '🐛', '🐌', '🐜', '🐸', '🐦', '🐿️', '🦔', '🐇', '🐢', '🪺', '🥚', '🍎', '🍐', '🌰', '🪵', '💧', '🪣', '🧤', '🪁', '🎈', '⚽', '🦗', '🕷️', '🐓', '🦆', '🥕', '🎃'],
      draw(w, h, r) {
        let s = `<rect width="${w}" height="${h * 0.3}" fill="#bbdefb"/><rect y="${h * 0.3}" width="${w}" height="${h * 0.7}" fill="#7cb342"/>`;
        s += `<ellipse cx="${w * 0.2}" cy="${h * 0.32}" rx="${w * 0.35}" ry="${h * 0.12}" fill="#9ccc65"/><ellipse cx="${w * 0.8}" cy="${h * 0.33}" rx="${w * 0.4}" ry="${h * 0.12}" fill="#8bc34a"/>`;
        for (let i = 0; i < 260; i++) { const x = r() * w, y = h * 0.3 + r() * h * 0.7; s += `<path d="M${x} ${y} l${-3 + r() * 6} ${-10 - r() * 14}" stroke="${U.pick(r, ['#558b2f', '#689f38', '#33691e'])}" stroke-width="3" stroke-linecap="round"/>`; }
        s += `<path d="M${w * 0.45} ${h * 0.3} C${w * 0.5} ${h * 0.6} ${w * 0.3} ${h * 0.8} ${w * 0.4} ${h}" stroke="#d7b98e" stroke-width="${w * 0.08}" fill="none" opacity=".85"/>`;
        return s;
      },
    },
    mar: {
      nome: 'o fundo do mar', bg: ['#4fc3f7', '#01579b'],
      pool: ['🐟', '🐠', '🐡', '🦈', '🐙', '🦑', '🦀', '🦞', '🦐', '🐚', '🐳', '🐬', '🦭', '🐢', '🪸', '⚓', '🪼', '🐋', '💎', '🪙', '🗝️', '🧭', '🫧', '⛵', '🛟', '🏺', '🔱', '🐊', '🦦', '🪨'],
      draw(w, h, r) {
        let s = `<defs><linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc3f7"/><stop offset="1" stop-color="#0d47a1"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#seaG)"/>`;
        for (let i = 0; i < 60; i++) s += `<circle cx="${r() * w}" cy="${r() * h * 0.8}" r="${2 + r() * 6}" fill="none" stroke="#e1f5fe" stroke-width="2" opacity=".6"/>`;
        s += `<path d="M0 ${h * 0.82} Q${w * 0.25} ${h * 0.74} ${w * 0.5} ${h * 0.82} T${w} ${h * 0.8} V${h} H0z" fill="#ffe082"/>`;
        for (let i = 0; i < 18; i++) { const x = r() * w; s += `<path d="M${x} ${h} q${-20 + r() * 40} ${-h * 0.15} ${-10 + r() * 20} ${-h * (0.2 + r() * 0.25)}" stroke="#2e7d32" stroke-width="${6 + r() * 6}" fill="none" stroke-linecap="round"/>`; }
        return s;
      },
    },
    nave: {
      nome: 'a nave espacial', bg: ['#e0a96d', '#5d4037'],
      pool: ['🚀', '🛸', '🪐', '🌍', '🌙', '⭐', '☄️', '🛰️', '🔭', '👽', '🤖', '🔧', '🔩', '⚙️', '🔋', '💡', '📡', '🧪', '🎛️', '🕹️', '💻', '⌚', '🔦', '🧲', '🔌', '📟', '🎧', '🧯', '🪛', '🔑', '🧰', '📦', '🥫', '🧤', '🪖', '🐱', '🍪', '🧃'],
      draw(w, h, r) {
        let s = `<rect width="${w}" height="${h}" fill="#e6b980"/>`;
        s += `<path d="M${w * 0.1} ${h} L${w * 0.2} ${h * 0.12} Q${w * 0.5} ${-h * 0.04} ${w * 0.8} ${h * 0.12} L${w * 0.9} ${h}z" fill="#c98f52"/>`;
        s += `<ellipse cx="${w * 0.5}" cy="${h * 0.2}" rx="${w * 0.16}" ry="${h * 0.12}" fill="#0b1d3a" stroke="#9e9e9e" stroke-width="10"/>`;
        for (let i = 0; i < 40; i++) s += `<circle cx="${w * 0.36 + r() * w * 0.28}" cy="${h * 0.1 + r() * h * 0.2}" r="${1 + r() * 2}" fill="#fff"/>`;
        for (let i = 0; i < 14; i++) { const x = r() * w, y = h * 0.25 + r() * h * 0.6; s += `<rect x="${x}" y="${y}" width="${40 + r() * 70}" height="${26 + r() * 40}" rx="6" fill="${U.pick(r, ['#8d6e63', '#a1887f', '#78909c', '#b0bec5'])}" stroke="#4e342e" stroke-width="3"/>`; for (let k = 0; k < 4; k++) s += `<circle cx="${x + 10 + k * 10}" cy="${y + 10}" r="3" fill="${U.pick(r, ['#ff5252', '#69f0ae', '#ffd740', '#40c4ff'])}"/>`; }
        s += `<ellipse cx="${w * 0.5}" cy="${h * 0.78}" rx="${w * 0.3}" ry="${h * 0.1}" fill="#f6c86b" stroke="#8d6e63" stroke-width="6"/>`;
        return s;
      },
    },
  };
  G.HIDDEN_SCENES = SCENES;
  const NAMES = { '🧸': 'urso de peluche', '⚽': 'bola', '🎈': 'balão', '📚': 'livros', '✏️': 'lápis', '🧩': 'peça de puzzle', '🎲': 'dado', '🧦': 'meia', '👟': 'sapatilha', '🎒': 'mochila', '⏰': 'despertador', '🔑': 'chave', '🎸': 'guitarra', '🚗': 'carro', '🦖': 'dinossauro', '🤖': 'robô', '👑': 'coroa', '⭐': 'estrela', '🍎': 'maçã', '🍌': 'banana', '🥕': 'cenoura', '🥚': 'ovo', '🧀': 'queijo', '🍪': 'bolacha', '🎂': 'bolo', '🍕': 'piza', '🌻': 'girassol', '🍄': 'cogumelo', '🐞': 'joaninha', '🐝': 'abelha', '🦋': 'borboleta', '🐌': 'caracol', '🐸': 'sapo', '🐟': 'peixe', '🐙': 'polvo', '🦀': 'caranguejo', '🐚': 'concha', '🐢': 'tartaruga', '⚓': 'âncora', '🚀': 'foguetão', '🛸': 'disco voador', '🪐': 'planeta', '🔧': 'chave inglesa', '💡': 'lâmpada', '🐱': 'gato' };

  const CFG = [null, { k: 4, d: 36, s: [0.06, 0.085], rot: 15, top: true }, { k: 6, d: 75, s: [0.045, 0.07], rot: 30, top: true }, { k: 8, d: 120, s: [0.035, 0.06], rot: 45, top: false }, { k: 10, d: 170, s: [0.03, 0.052], rot: 60, top: false }];
  function gen(r, t, sceneKey) {
    const c = CFG[t]; const key = sceneKey || U.pick(r, Object.keys(SCENES)); const S = SCENES[key];
    const targets = U.sample(r, S.pool, c.k);
    const others = S.pool.filter(e => !targets.includes(e));
    // objetos parecidos com os alvos nos escalões altos (mais difícil)
    const similar = t >= 3 ? targets.map(e => (G.SUBTLE.find(p => p.includes(e)) || []).find(x => x !== e)).filter(Boolean) : [];
    const items = [];
    const clusters = U.range(1, 4 + t).map(() => [0.08 + r() * 0.84, 0.1 + r() * 0.8]);
    const pos = () => { if (r() < 0.6) { const [cx, cy] = U.pick(r, clusters); return [U.clamp(cx + (r() - 0.5) * 0.3, 0.04, 0.96), U.clamp(cy + (r() - 0.5) * 0.3, 0.05, 0.95)]; } return [0.04 + r() * 0.92, 0.05 + r() * 0.9]; };
    for (let i = 0; i < c.d; i++) { const [x, y] = pos(); items.push({ e: i < similar.length * 2 ? similar[i % similar.length] : U.pick(r, others), x, y, s: c.s[0] + r() * (c.s[1] - c.s[0]), rot: Math.round((r() - 0.5) * 2 * c.rot), t: false }); }
    targets.forEach((e, i) => { const [x, y] = [0.06 + r() * 0.88, 0.08 + r() * 0.84]; items.push({ e, x, y, s: c.s[0] + r() * (c.s[1] - c.s[0]) * 0.8, rot: Math.round((r() - 0.5) * 2 * c.rot), t: true, id: 't' + i }); });
    let order = U.shuffle(r, items);
    if (c.top) order = order.filter(o => !o.t).concat(order.filter(o => o.t));
    else { // alvos podem ficar atrás, mas nunca tapados por um objeto maior mesmo por cima
      order.forEach((o, i) => { if (!o.t) return; for (let j = i + 1; j < order.length; j++) { const q = order[j]; if (!q.t && Math.hypot(q.x - o.x, (q.y - o.y) * 0.7) < (q.s + o.s) * 0.35) { q.x = U.clamp(q.x + (q.x >= o.x ? 1 : -1) * (q.s + o.s) * 0.6, 0.03, 0.97); } } });
    }
    return { module: 'hidden', scene: key, seed: Math.floor(r() * 1e9), targets: targets.map((e, i) => ({ id: 't' + i, e, name: NAMES[e] || '' })), say: [PT('Olha bem para ' + S.nome + '! Encontra os objetos que estão em baixo e toca neles. Podes usar a lupa para ver melhor.')], text: 'Encontra os objetos', objs: order };
  }
  function fix(task, t) { task.items = ['vis.esc:' + t]; return task; }

  const sub = Cat.subs['vis.escondidos'];
  Object.assign(sub, {
    name: 'Encontrar objetos', maxTier: 4, tasks: 1,
    gen(r, t) { return fix(gen(r, t), t); },
    intro: () => ({ title: 'Encontra os objetos', say: [PT('Esta imagem está cheia de coisas! Em baixo estão os objetos que tens de encontrar. Quando vires um, toca nele. Usa a lupa para ver melhor.')], cards: [{ html: '<span class="emo big">🔍</span>', say: [PT('lupa')] }] }),
    family: 'Livros de "Onde está?" e procurar objetos num quarto desarrumado.',
  });

  // ---------- Módulo ----------
  G.Mod.hidden = function (task, root, api) {
    const S = SCENES[task.scene]; let zoom = 1;
    root.innerHTML = `<div class="hob"><div class="hob-view"><div class="hob-scene"><svg class="hob-bg" preserveAspectRatio="none"></svg>${task.objs.map((o, i) => `<span class="hob-it${o.t ? ' tg' : ''}" data-i="${i}" style="left:${o.x * 100}%;top:${o.y * 100}%;--s:${o.s};transform:translate(-50%,-50%) rotate(${o.rot}deg)">${o.e}</span>`).join('')}<div class="hob-ring"></div></div></div>
      <div class="hob-bar"><button class="btn icon hob-zoom" data-z="in" aria-label="Aproximar">🔍</button><button class="btn icon hob-zoom" data-z="out" aria-label="Afastar">↩️</button><span class="hob-count"><b>0</b>/${task.targets.length}</span></div>
      <div class="hob-tray">${task.targets.map(t => `<button class="hob-card" data-t="${t.id}">${t.e}</button>`).join('')}</div></div>`;
    const view = U.$('.hob-view', root), scene = U.$('.hob-scene', root), bg = U.$('.hob-bg', root), ring = U.$('.hob-ring', root);
    let drawn = false;
    function layout() {
      // a imagem inteira cabe no ecrã com zoom 1; a lupa aproxima e deixa arrastar
      const maxH = Math.max(240, window.innerHeight - 330);
      const W0 = Math.min(root.clientWidth || window.innerWidth, maxH / 0.68), H0 = Math.round(W0 * 0.68);
      view.style.width = W0 + 10 + 'px'; view.style.height = H0 + 10 + 'px';
      const W = W0 * zoom, H = H0 * zoom;
      scene.style.width = W + 'px'; scene.style.height = H + 'px'; scene.style.setProperty('--W', W + 'px');
      if (!drawn) { bg.setAttribute('viewBox', `0 0 1000 680`); bg.innerHTML = S.draw(1000, 680, U.rng(task.seed)); drawn = true; }
    }
    layout();
    let found = 0; const cnt = U.$('.hob-count b', root);
    U.$$('.hob-card', root).forEach(c => c.addEventListener('click', () => { const t = task.targets.find(x => x.id === c.dataset.t); if (t.name) api.say([PT(t.name)]); }));
    // toque: procura o alvo ainda não encontrado mais próximo do dedo (tolerante a sobreposições)
    let downAt = null;
    scene.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    scene.addEventListener('pointerup', e => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 12) { downAt = null; return; } // foi arrastar
      downAt = null;
      const R = scene.getBoundingClientRect(); const px = (e.clientX - R.left) / R.width, py = (e.clientY - R.top) / R.height;
      let best = null, bd = 1e9;
      task.objs.forEach((o, i) => { if (!o.t || o.got) return; const d = Math.hypot((o.x - px) * R.width, (o.y - py) * R.height); const lim = o.s * R.width * 0.75; if (d < lim && d < bd) { bd = d; best = i; } });
      if (best !== null) {
        const o = task.objs[best]; o.got = true; const el = U.$(`.hob-it[data-i="${best}"]`, scene); el.classList.add('got');
        const card = U.$(`.hob-card[data-t="${o.id}"]`, root); card.classList.add('done'); found++; cnt.textContent = found;
        G.Audio.sfx('ok'); const t = task.targets.find(x => x.id === o.id); if (t && t.name) api.say([PT(t.name)]);
        if (found === task.targets.length) setTimeout(() => api.ok(), 500); else api.step();
      } else { const mark = document.createElement('span'); mark.className = 'hob-miss'; mark.style.left = px * 100 + '%'; mark.style.top = py * 100 + '%'; scene.appendChild(mark); setTimeout(() => mark.remove(), 600); api.bad(); }
    });
    U.$$('.hob-zoom', root).forEach(b => b.addEventListener('click', () => {
      const cx = (view.scrollLeft + view.clientWidth / 2) / scene.clientWidth, cy = (view.scrollTop + view.clientHeight / 2) / scene.clientHeight;
      zoom = b.dataset.z === 'in' ? Math.min(zoom * 1.6, 3.2) : Math.max(zoom / 1.6, 1);
      layout(); view.scrollLeft = cx * scene.clientWidth - view.clientWidth / 2; view.scrollTop = cy * scene.clientHeight - view.clientHeight / 2;
    }));
    window.addEventListener('resize', layout);
    return {
      hint(level) {
        const o = task.objs.find(x => x.t && !x.got); if (!o) return;
        // mostra a zona onde está (círculo largo); na 2.ª pista, círculo pequeno
        const rr = level === 1 ? 0.18 : 0.06;
        ring.style.left = o.x * 100 + '%'; ring.style.top = o.y * 100 + '%'; ring.style.width = ring.style.height = rr * 2 * 100 + '%';
        ring.classList.remove('show'); void ring.offsetWidth; ring.classList.add('show');
        const card = U.$(`.hob-card[data-t="${o.id}"]`, root); card.classList.add('pulse'); setTimeout(() => card.classList.remove('pulse'), 2500);
        if (zoom > 1) { view.scrollLeft = o.x * scene.clientWidth - view.clientWidth / 2; view.scrollTop = o.y * scene.clientHeight - view.clientHeight / 2; }
      },
      destroy() { window.removeEventListener('resize', layout); },
    };
  };
})();
