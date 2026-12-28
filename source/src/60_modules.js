/* Módulos de interação. Cada módulo: (task, root, api) → { hint(nivel), destroy() }
   api: ok() conclui a tarefa; bad(msg) regista erro; step() acerto parcial; say(segs); explain(task) */
'use strict';
(function () {
  const U = G.U, A = () => G.Audio;
  const Mod = {};
  const spk = '<span class="spk" aria-label="ouvir">🔊</span>';

  function bindSay(el, segs) {
    if (!segs) return;
    el.addEventListener('click', e => { e.stopPropagation(); A().say(segs); });
  }

  // ---------- Escolha simples ----------
  Mod.choice = function (task, root, api) {
    const k = task.options.length;
    root.innerHTML = `<div class="stage ${task.stageSay ? 'tappable' : ''}">${task.stage || ''}${task.stageSay ? '<span class="spk big">🔊</span>' : ''}</div>
      <div class="opts n${k} ${task.wide ? 'wide' : ''} ${task.grid ? 'grid' + task.grid : ''}">
      ${task.options.map(o => `<button class="opt" data-id="${o.id}">${o.html}${o.say ? spk : ''}</button>`).join('')}</div>`;
    const stage = U.$('.stage', root);
    if (task.stageSay) stage.addEventListener('click', () => A().say(task.stageSay));
    let locked = false;
    U.$$('.opt', root).forEach(b => {
      const o = task.options.find(x => x.id === b.dataset.id);
      const s = U.$('.spk', b); if (s) bindSay(s, o.say);
      b.addEventListener('click', () => {
        if (locked || b.classList.contains('off')) return;
        if (b.dataset.id === task.answer) { locked = true; b.classList.add('right'); api.ok(); }
        else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 600); api.bad(); }
      });
    });
    return {
      hint(level) {
        if (level === 1) {
          const wrong = U.$$('.opt', root).filter(b => b.dataset.id !== task.answer && !b.classList.contains('off'));
          wrong.slice(0, Math.max(1, Math.floor(wrong.length / 2))).forEach(b => b.classList.add('off'));
          return api.say(task.say);
        }
        return Mod.explain(task, root).then(() => { const c = U.$(`.opt[data-id="${task.answer}"]`, root); c && c.classList.add('pulse'); });
      },
      reveal() { const c = U.$(`.opt[data-id="${task.answer}"]`, root); c && c.classList.add('pulse'); },
      destroy() { },
    };
  };

  // Demonstração/explicação: contar em voz alta, sílabas, padrão…
  Mod.explain = async function (task, root) {
    const ex = task.explain || {};
    if (ex.count) {
      const its = U.$$('.stage .it:not(.x)', root);
      for (let i = 0; i < its.length; i++) {
        its[i].classList.add('lit');
        await A().say([G.PT(G.NUM_PT[i + 1] || String(i + 1))]);
        await U.sleep(120);
      }
      if (ex.after) await A().say(ex.after);
      setTimeout(() => its.forEach(x => x.classList.remove('lit')), 1500);
      return;
    }
    if (ex.syl) {
      const st = U.$('.stage', root);
      const row = document.createElement('div'); row.className = 'sylrow'; st.appendChild(row);
      for (const s of ex.syl) { const c = document.createElement('span'); c.textContent = s; row.appendChild(c); G.Audio.sfx('tap'); await A().say([G.PT(s)]); await U.sleep(200); }
      await A().say([G.PT(ex.syl.length === 1 ? 'Um bocadinho!' : G.NUM_PT[ex.syl.length] + ' bocadinhos!')]);
      return;
    }
    if (ex.highlightPattern) {
      const its = U.$$('.stage .pat .it, .stage .pat .q', root);
      its.forEach((x, i) => x.classList.add(Math.floor(i / ex.highlightPattern) % 2 ? 'band2' : 'band1'));
    }
    if (ex.say) await A().say(ex.say);
  };

  // ---------- Ligar pares ----------
  Mod.match = function (task, root, api) {
    const cell = o => `<button class="opt sm" data-id="${o.id}">${o.html}${o.say ? spk : ''}</button>`;
    root.innerHTML = `<div class="match ${task.lines ? 'lined' : ''}"><svg class="mlines"></svg><div class="col L">${task.left.map(cell).join('')}</div>
      <div class="col R">${task.right.map(cell).join('')}</div></div>`;
    const svg = U.$('.mlines', root), box = U.$('.match', root);
    const colors = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00897b'];
    const drawLine = (a, b, k) => {
      if (!task.lines) return;
      const B = box.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const x1 = ra.right - B.left, y1 = ra.top + ra.height / 2 - B.top, x2 = rb.left - B.left, y2 = rb.top + rb.height / 2 - B.top;
      svg.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`);
      svg.insertAdjacentHTML('beforeend', `<path d="M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" stroke="${colors[k % colors.length]}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="8" fill="${colors[k % colors.length]}"/><circle cx="${x2}" cy="${y2}" r="8" fill="${colors[k % colors.length]}"/>`);
    };
    let sel = null; let done = 0;
    const all = (side) => U.$$(`.col.${side} .opt`, root);
    ['L', 'R'].forEach(side => all(side).forEach(b => {
      const o = (side === 'L' ? task.left : task.right).find(x => x.id === b.dataset.id);
      if (o.say) bindSay(U.$('.spk', b), o.say);
      b.addEventListener('click', () => {
        if (b.classList.contains('right')) return;
        G.Audio.sfx('tap');
        if (!sel || sel.side === side) { if (sel) sel.el.classList.remove('sel'); sel = { side, el: b }; b.classList.add('sel'); return; }
        if (sel.el.dataset.id === b.dataset.id) {
          sel.el.classList.remove('sel'); sel.el.classList.add('right'); b.classList.add('right');
          const lft = side === 'L' ? b : sel.el, rgt = side === 'L' ? sel.el : b; drawLine(lft, rgt, done); sel = null; done++;
          if (done === task.left.length) api.ok(); else api.step();
        } else { b.classList.add('wrong'); const s = sel.el; setTimeout(() => { b.classList.remove('wrong'); s.classList.remove('sel'); }, 500); sel = null; api.bad(); }
      });
    }));
    const firstOpen = () => all('L').find(b => !b.classList.contains('right'));
    return {
      hint(level) {
        const l = firstOpen(); if (!l) return;
        const r = all('R').find(b => b.dataset.id === l.dataset.id);
        if (level === 1) { l.classList.add('pulse'); r.classList.add('pulse'); setTimeout(() => { l.classList.remove('pulse'); r.classList.remove('pulse'); }, 2500); return; }
        l.click(); r.click();
      },
      destroy() { },
    };
  };

  // ---------- Sudoku ----------
  Mod.sudoku = function (task, root, api) {
    const n = task.n; const grid = task.grid.map(r => r.slice());
    let selCell = null;
    const cellHTML = (r, c) => {
      const v = grid[r][c];
      const br = task.box ? ((Math.floor(r / task.box[0]) + Math.floor(c / task.box[1])) % 2 ? ' shade' : '') : '';
      return `<button class="cell${v === null ? ' empty' : ' given'}${br}" data-r="${r}" data-c="${c}">${v === null ? '' : task.symbols[v]}</button>`;
    };
    root.innerHTML = `<div class="sudoku n${n}" style="grid-template-columns:repeat(${n},1fr)">${U.range(0, n - 1).map(r => U.range(0, n - 1).map(c => cellHTML(r, c)).join('')).join('')}</div>
      <div class="palette">${task.symbols.map((s, i) => `<button class="opt pal" data-v="${i}">${s}</button>`).join('')}</div>`;
    const remaining = () => grid.flat().filter(v => v === null).length;
    function place(cell, v) {
      const r = +cell.dataset.r, c = +cell.dataset.c;
      if (task.sol[r][c] === v) {
        grid[r][c] = v; cell.textContent = task.symbols[v]; cell.classList.remove('empty', 'sel'); cell.classList.add('placed'); selCell = null;
        if (!remaining()) api.ok(); else api.step();
      } else {
        cell.classList.add('wrong'); setTimeout(() => cell.classList.remove('wrong'), 600);
        const conflict = grid[r].includes(v) ? 'Esse número já está nesta linha.' : grid.some(row => row[c] === v) ? 'Esse número já está nesta coluna.' : 'Ainda não é esse número. Olha para o quadrado.';
        api.bad(conflict);
      }
    }
    U.$$('.cell.empty', root).forEach(cell => cell.addEventListener('click', () => {
      if (!cell.classList.contains('empty')) return;
      U.$$('.cell.sel', root).forEach(x => x.classList.remove('sel'));
      selCell = cell; cell.classList.add('sel'); G.Audio.sfx('tap');
    }));
    U.$$('.pal', root).forEach(b => b.addEventListener('click', () => {
      if (!selCell) { selCell = U.$('.cell.empty', root); if (!selCell) return; }
      place(selCell, +b.dataset.v);
    }));
    function firstEmpty() { return U.$('.cell.empty', root); }
    return {
      hint(level) {
        const cell = firstEmpty(); if (!cell) return;
        const v = task.sol[+cell.dataset.r][+cell.dataset.c];
        if (level === 1) { U.$$('.cell.sel', root).forEach(x => x.classList.remove('sel')); selCell = cell; cell.classList.add('sel', 'pulse'); const p = U.$(`.pal[data-v="${v}"]`, root); p.classList.add('pulse'); setTimeout(() => { cell.classList.remove('pulse'); p.classList.remove('pulse'); }, 3000); return api.say([G.PT('Experimenta neste espaço. Que número falta nesta linha?')]); }
        selCell = cell; place(cell, v);
      },
      destroy() { },
    };
  };

  // ---------- Traçar letras ----------
  Mod.trace = function (task, root, api) {
    root.innerHTML = `<div class="trace"><canvas width="320" height="320"></canvas>
      <div class="row"><button class="btn ghost" data-a="clear">🧽 Apagar</button><button class="btn go" data-a="done">✅ Pronto</button></div></div>`;
    const cv = U.$('canvas', root), ctx = cv.getContext('2d');
    const W = 320; let strokes = [], cur = null, threshold = 0.6;
    const font = 'bold 230px "Andika", "Comic Sans MS", "Trebuchet MS", sans-serif';
    function drawBase(alpha) {
      ctx.clearRect(0, 0, W, W);
      ctx.fillStyle = '#fffdf5'; ctx.fillRect(0, 0, W, W);
      ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(120,144,156,${alpha})`; ctx.fillText(task.letter, W / 2, W / 2 + 10);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ff7043'; ctx.lineWidth = 24;
      for (const s of strokes) { ctx.beginPath(); s.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]); ctx.stroke(); }
    }
    let alpha = 0.28; drawBase(alpha);
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); drawBase(alpha); });
    cv.addEventListener('pointermove', e => { if (!cur) return; cur.push(pos(e)); drawBase(alpha); });
    const up = () => { cur = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function score() {
      const off = document.createElement('canvas'); off.width = off.height = W; const o = off.getContext('2d');
      o.font = font; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#000'; o.fillText(task.letter, W / 2, W / 2 + 10);
      const mask = o.getImageData(0, 0, W, W).data;
      o.clearRect(0, 0, W, W); o.lineWidth = 34; o.strokeStyle = '#000'; o.fillText(task.letter, W / 2, W / 2 + 10); o.strokeText(task.letter, W / 2, W / 2 + 10);
      const dil = o.getImageData(0, 0, W, W).data;
      o.clearRect(0, 0, W, W); o.lineCap = 'round'; o.lineJoin = 'round'; o.lineWidth = 24;
      for (const s of strokes) { o.beginPath(); s.forEach((pt, i) => i ? o.lineTo(pt[0], pt[1]) : o.moveTo(pt[0], pt[1])); o.stroke(); }
      const st = o.getImageData(0, 0, W, W).data;
      let m = 0, cov = 0, sAll = 0, outside = 0;
      for (let i = 3; i < mask.length; i += 4) {
        const inM = mask[i] > 100, inS = st[i] > 100;
        if (inM) { m++; if (inS) cov++; }
        if (inS) { sAll++; if (dil[i] < 100) outside++; }
      }
      return { coverage: m ? cov / m : 0, outside: sAll ? outside / sAll : 1 };
    }
    G._traceScore = score;
    U.$('[data-a=clear]', root).onclick = () => { strokes = []; drawBase(alpha); };
    U.$('[data-a=done]', root).onclick = () => {
      const s = score();
      if (s.coverage >= threshold && s.outside <= 0.4) { api.ok(); }
      else { api.bad(s.coverage < threshold ? 'Quase! Passa o dedo por toda a letra.' : 'Tenta ficar em cima da letra.'); strokes = []; drawBase(alpha); }
    };
    return {
      hint(level) { alpha = 0.6; if (level >= 2) threshold = 0.4; drawBase(alpha); return api.say([G.PT('A letra agora está mais escura. Vai devagarinho por cima dela.')]); },
      destroy() { },
    };
  };

  // ---------- Encontrar todos (objetos escondidos / caça aos ovos) ----------
  Mod.findall = function (task, root, api) {
    root.innerHTML = `<div class="findhead"><span class="emo big">${task.target}</span><span class="found">${'<i></i>'.repeat(task.count)}</span></div>
      <div class="scene-big">${task.scene.map(o => `<button class="hid" data-id="${o.id}" style="left:${o.x}%;top:${o.y}%;font-size:${o.s}px;transform:translate(-50%,-50%) rotate(${o.rot}deg)">${o.e}</button>`).join('')}</div>`;
    let found = 0; const marks = U.$$('.found i', root);
    U.$$('.hid', root).forEach(b => b.addEventListener('click', () => {
      const o = task.scene.find(x => x.id === b.dataset.id);
      if (b.classList.contains('got')) return;
      if (o.t) { b.classList.add('got'); marks[found++].classList.add('on'); G.Audio.sfx('tap'); if (found === task.count) api.ok(); else api.step(); }
      else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); api.bad(); }
    }));
    const next = () => U.$$('.hid', root).find(b => !b.classList.contains('got') && task.scene.find(x => x.id === b.dataset.id).t);
    return {
      hint(level) { const b = next(); if (!b) return; if (level === 1) { b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 2500); } else b.click(); },
      destroy() { },
    };
  };

  // ---------- Diferenças ----------
  Mod.diff = function (task, root, api) {
    const cells = arr => arr.map((e, i) => `<button class="dcell" data-i="${i}">${e || ''}</button>`).join('');
    root.innerHTML = `<div class="findhead"><span>Diferenças:</span><span class="found">${'<i></i>'.repeat(task.diffs.length)}</span></div>
      <div class="diff"><div class="panel L" style="grid-template-columns:repeat(${task.cols},1fr)">${cells(task.left)}</div><div class="panel R" style="grid-template-columns:repeat(${task.cols},1fr)">${cells(task.right)}</div></div>`;
    const marks = U.$$('.found i', root); let found = 0; const got = new Set();
    U.$$('.dcell', root).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i; if (got.has(i)) return;
      if (task.diffs.includes(i)) {
        got.add(i); U.$$(`.dcell[data-i="${i}"]`, root).forEach(x => x.classList.add('got')); marks[found++].classList.add('on'); G.Audio.sfx('tap');
        if (found === task.diffs.length) api.ok(); else api.step();
      } else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); api.bad(); }
    }));
    return {
      hint(level) { const i = task.diffs.find(d => !got.has(d)); if (i === undefined) return; const b = U.$(`.panel.R .dcell[data-i="${i}"]`, root); if (level === 1) { b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 2500); } else b.click(); },
      destroy() { },
    };
  };

  // ---------- Construir palavras ----------
  Mod.spell = function (task, root, api) {
    root.innerHTML = `<div class="stage tappable"><span class="emo huge">${task.e}</span><span class="spk big">🔊</span></div>
      <div class="spell"><div class="slots">${task.letters.map((L, i) => `<span class="slot ${task.given[i] ? 'given' : ''}" data-i="${i}">${task.given[i] ? L : ''}</span>`).join('')}</div>
      <div class="tiles">${task.tiles.map((L, i) => `<button class="opt tile" data-k="${i}" data-l="${L}">${L}</button>`).join('')}</div></div>`;
    U.$('.stage', root).onclick = () => api.say([G.PT(task.word)]);
    const nextSlot = () => U.$$('.slot', root).find(s => !s.textContent);
    U.$$('.tile', root).forEach(b => b.addEventListener('click', () => {
      const sl = nextSlot(); if (!sl || b.classList.contains('used')) return;
      const L = task.letters[+sl.dataset.i];
      if (b.dataset.l === L) { sl.textContent = L; sl.classList.add('fill'); b.classList.add('used', 'off'); G.Audio.sfx('tap'); api.say([G.PT(G.LETTER_NAMES[L] || L)]); if (!nextSlot()) api.ok(); else api.step(); }
      else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); api.bad(); }
    }));
    return {
      hint(level) {
        const sl = nextSlot(); if (!sl) return; const L = task.letters[+sl.dataset.i];
        const b = U.$$('.tile', root).find(x => x.dataset.l === L && !x.classList.contains('used'));
        if (level === 1) { b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 2500); return api.say([G.PT('A próxima letra é ' + G.LETTER_NAMES[L] + '.')]); }
        b.click();
      },
      destroy() { },
    };
  };

  // ---------- Ouvir e repetir (sem gravação nem avaliação) ----------
  Mod.repeat = function (task, root, api) {
    root.innerHTML = `<div class="stage tappable"><span class="emo huge">${task.e}</span><span class="spk big">🔊</span></div>
      <div class="row center"><button class="btn ghost" data-a="again">🔊 Ouvir outra vez</button><button class="btn go" data-a="ok">🗣️ Já repeti!</button></div>`;
    const play = () => api.say([G.PT(task.word)]);
    U.$('.stage', root).onclick = play; U.$('[data-a=again]', root).onclick = play;
    U.$('[data-a=ok]', root).onclick = () => api.ok();
    return { hint() { return play(); }, destroy() { } };
  };

  // ---------- Minijogos especiais ----------
  Mod.game = function (task, root, api) {
    const g = Mod.games[task.game] || Mod.games.memory;
    root.innerHTML = `<div class="gamewrap"></div><div class="row center"><button class="btn ghost finish" style="visibility:hidden">🏁 Terminar</button></div>`;
    const wrap = U.$('.gamewrap', root); const fin = U.$('.finish', root);
    let ended = false; const end = () => { if (ended) return; ended = true; inst.destroy(); api.ok(); };
    const inst = g(task, wrap, { end, step: () => G.Audio.sfx('tap'), say: api.say });
    const t = setTimeout(() => { fin.style.visibility = 'visible'; }, 15000);
    fin.onclick = end;
    return { hint(l) { inst.hint && inst.hint(l); }, destroy() { clearTimeout(t); inst.destroy(); }, noErrors: true };
  };
  Mod.games = {};
  Mod.games.memory = function (task, el, gapi) {
    const r = U.rng(task.seed); const pairs = [3, 4, 6][task.tier - 1] || 3;
    const faces = U.sample(r, ['🦕', '🦖', '🥚', '🌋', '🦴', '🌴', '🐢', '🦎', '🐊', '🌿'], pairs);
    const deck = U.shuffle(r, faces.concat(faces));
    el.innerHTML = `<div class="memory c${pairs > 4 ? 4 : 3}">${deck.map((f, i) => `<button class="card" data-i="${i}"><span class="back">🦕</span><span class="face">${f}</span></button>`).join('')}</div>`;
    let open = [], matched = 0, busy = false;
    U.$$('.card', el).forEach(c => c.addEventListener('click', () => {
      if (busy || c.classList.contains('up')) return;
      c.classList.add('up'); open.push(c); G.Audio.sfx('tap');
      if (open.length === 2) {
        busy = true;
        const [a, b] = open;
        if (deck[a.dataset.i] === deck[b.dataset.i]) { a.classList.add('done'); b.classList.add('done'); open = []; busy = false; matched++; if (matched === pairs) setTimeout(gapi.end, 700); }
        else setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); open = []; busy = false; }, 900);
      }
    }));
    return { destroy() { } };
  };
  Mod.games.eggs = function (task, el, gapi) {
    const r = U.rng(task.seed);
    const sc = G.hiddenScene(r, Math.min(3, task.tier), 'game.eggs', '🥚');
    const inst = Mod.findall(sc, el, { ok: () => setTimeout(gapi.end, 600), step: () => { }, bad: () => { }, say: gapi.say });
    return { hint: inst.hint, destroy() { } };
  };
  Mod.games.snake = function (task, el, gapi) {
    const COLS = 12, ROWS = 9; const goal = [4, 6, 8][task.tier - 1] || 5;
    el.innerHTML = `<div class="snake"><div class="score">🥚 <b>0</b> / ${goal}</div><canvas width="480" height="360"></canvas>
      <div class="pad"><button data-d="up">⬆️</button><button data-d="left">⬅️</button><button data-d="right">➡️</button><button data-d="down">⬇️</button></div></div>`;
    const cv = U.$('canvas', el), ctx = cv.getContext('2d'); const CS = 40;
    let snake = [[5, 4], [4, 4], [3, 4]], dir = [1, 0], next = [1, 0], egg = null, eaten = 0, alive = true;
    const r = U.rng(task.seed);
    function placeEgg() { do { egg = [U.int(r, 0, COLS - 1), U.int(r, 0, ROWS - 1)]; } while (snake.some(s => s[0] === egg[0] && s[1] === egg[1])); }
    placeEgg();
    const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const setDir = d => { const v = D[d]; if (v && !(v[0] === -dir[0] && v[1] === -dir[1])) next = v; };
    U.$$('.pad button', el).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); setDir(b.dataset.d); }));
    let sx = 0, sy = 0;
    cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    cv.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
    const key = e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (m) { e.preventDefault(); setDir(m); } };
    window.addEventListener('keydown', key);
    function draw() {
      ctx.fillStyle = '#c5e1a5'; ctx.fillRect(0, 0, 480, 360);
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if ((x + y) % 2) { ctx.fillStyle = '#b9d98f'; ctx.fillRect(x * CS, y * CS, CS, CS); }
      ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🥚', egg[0] * CS + 20, egg[1] * CS + 22);
      snake.forEach((s, i) => { ctx.fillStyle = i ? '#7cb342' : '#558b2f'; ctx.beginPath(); ctx.arc(s[0] * CS + 20, s[1] * CS + 20, i ? 15 : 18, 0, 7); ctx.fill(); });
      const h = snake[0]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(h[0] * CS + 14, h[1] * CS + 15, 4, 0, 7); ctx.arc(h[0] * CS + 26, h[1] * CS + 15, 4, 0, 7); ctx.fill();
    }
    function tick() {
      if (!alive) return;
      dir = next;
      const h = [(snake[0][0] + dir[0] + COLS) % COLS, (snake[0][1] + dir[1] + ROWS) % ROWS]; // atravessa paredes: sem "morrer"
      snake.unshift(h);
      if (h[0] === egg[0] && h[1] === egg[1]) { eaten++; U.$('.score b', el).textContent = eaten; gapi.step(); if (eaten >= goal) { alive = false; draw(); setTimeout(gapi.end, 500); return; } placeEgg(); }
      else snake.pop();
      draw();
    }
    draw();
    const iv = setInterval(tick, task.tier >= 3 ? 280 : 380);
    return { destroy() { alive = false; clearInterval(iv); window.removeEventListener('keydown', key); } };
  };

  // ---------- Escrever a conta (caixas + teclado de números) ----------
  Mod.formula = function (task, root, api) {
    const sign = task.op === '+' ? '+' : '−';
    root.innerHTML = `<div class="stage">${task.stage}</div>
      <div class="eq sym boxes"><span class="box on" data-i="0"></span><b>${sign}</b><span class="box" data-i="1"></span><b>=</b><span class="box" data-i="2"></span></div>
      <div class="keypad">${U.range(0, task.keypad).map(v => `<button class="opt key" data-v="${v}">${v}</button>`).join('')}</div>`;
    let i = 0; const boxes = U.$$('.box', root);
    U.$$('.key', root).forEach(k => k.addEventListener('click', () => {
      if (i > 2) return;
      const v = +k.dataset.v;
      if (v === task.vals[i]) {
        boxes[i].textContent = v; boxes[i].classList.remove('on'); boxes[i].classList.add('fill'); G.Audio.sfx('tap'); api.say([G.PT(G.NUM_PT[v] || String(v))]);
        i++; if (i > 2) api.ok(); else { boxes[i].classList.add('on'); api.step(); }
      } else {
        k.classList.add('wrong'); setTimeout(() => k.classList.remove('wrong'), 500);
        api.bad(i === 0 ? 'Conta os desenhos do primeiro grupo.' : i === 1 ? (task.op === '+' ? 'Quantos juntámos?' : 'Quantos foram riscados?') : 'Quantos há no fim?');
      }
    }));
    return {
      hint(level) {
        if (i > 2) return; const v = task.vals[i]; const k = U.$(`.key[data-v="${v}"]`, root);
        if (level === 1) { k.classList.add('pulse'); setTimeout(() => k.classList.remove('pulse'), 2500); return; }
        k.click();
      },
      destroy() { },
    };
  };

  // ---------- Pinta N ----------
  Mod.paint = function (task, root, api) {
    root.innerHTML = `<div class="stage"><span class="num big">${task.n}</span></div>
      <div class="paint">${U.range(1, task.total).map(i => `<button class="pt" data-i="${i}">${task.e}</button>`).join('')}</div>
      <div class="row center"><button class="btn go big" data-a="done">✅ Pronto</button></div>`;
    U.$$('.pt', root).forEach(b => b.addEventListener('click', () => { b.classList.toggle('on'); G.Audio.sfx('tap'); }));
    const count = () => U.$$('.pt.on', root).length;
    U.$('[data-a=done]', root).onclick = () => {
      const c = count();
      if (c === task.n) api.ok();
      else api.bad(c < task.n ? 'Pintaste ' + (G.NUM_PT[c] || c) + '. Ainda faltam!' : 'Pintaste ' + (G.NUM_PT[c] || c) + '. São demasiados!');
    };
    return {
      hint(level) {
        const c = count();
        if (level === 1) return api.say([G.PT('Conta os pintados: ' + U.range(1, c).map(k => G.NUM_PT[k]).join(', ') + (c ? '. ' : '') + 'Precisas de ' + G.NUM_PT[task.n] + '.')]);
        U.$$('.pt', root).forEach((b, k) => b.classList.toggle('on', k < task.n));
      },
      destroy() { },
    };
  };

  // ---------- Escolher vários (ex.: balões com as letras da palavra) ----------
  Mod.pick = function (task, root, api) {
    root.innerHTML = `<div class="stage ${task.stageSay ? 'tappable' : ''}">${task.stage || ''}</div>
      <div class="picks">${task.choices.map(o => `<button class="pk" data-id="${o.id}">${o.html}</button>`).join('')}</div>`;
    if (task.stageSay) U.$('.stage', root).onclick = () => api.say(task.stageSay);
    const need = task.choices.filter(o => o.ok).length; let got = 0;
    U.$$('.pk', root).forEach(b => b.addEventListener('click', () => {
      const o = task.choices.find(x => x.id === b.dataset.id); if (b.classList.contains('got')) return;
      if (o.say) api.say(o.say);
      if (o.ok) { b.classList.add('got'); got++; G.Audio.sfx('tap'); if (got === need) api.ok(); else api.step(); }
      else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); api.bad('Essa letra não está na palavra.'); }
    }));
    const nextOk = () => U.$$('.pk', root).find(b => !b.classList.contains('got') && task.choices.find(x => x.id === b.dataset.id).ok);
    return { hint(level) { const b = nextOk(); if (!b) return; if (level === 1) { b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 2500); } else b.click(); }, destroy() { } };
  };

  // ---------- Sopa de letras ----------
  Mod.wordsearch = function (task, root, api) {
    const n = task.n;
    root.innerHTML = `<div class="wslist">${task.words.map((w, i) => `<span class="wsw" data-w="${i}">${G.Cat.html.emo(w.e)}<b>${w.id.toUpperCase()}</b></span>`).join('')}</div>
      <div class="ws" style="grid-template-columns:repeat(${n},1fr)">${task.grid.map((row, r) => row.map((L, c) => `<button class="wc" data-r="${r}" data-c="${c}">${L}</button>`).join('')).join('')}</div>`;
    const cellEl = (r, c) => U.$(`.wc[data-r="${r}"][data-c="${c}"]`, root);
    const found = new Set(); let first = null;
    const colors = ['#ffd54f', '#81d4fa', '#a5d6a7', '#f48fb1'];
    function tryPair(a, b) {
      const i = task.words.findIndex((w, k) => !found.has(k) && ((w.cells[0][0] === a[0] && w.cells[0][1] === a[1] && w.cells[w.cells.length - 1][0] === b[0] && w.cells[w.cells.length - 1][1] === b[1]) || (w.cells[0][0] === b[0] && w.cells[0][1] === b[1] && w.cells[w.cells.length - 1][0] === a[0] && w.cells[w.cells.length - 1][1] === a[1])));
      if (i < 0) return false;
      found.add(i); const w = task.words[i];
      w.cells.forEach(([r, c]) => { const e = cellEl(r, c); e.classList.add('found'); e.style.background = colors[i % 4]; });
      U.$(`.wsw[data-w="${i}"]`, root).classList.add('done');
      api.say([G.PT(w.id)]);
      if (found.size === task.words.length) api.ok(); else api.step();
      return true;
    }
    let downCell = null;
    const pos = e => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.classList.contains('wc') ? [+t.dataset.r, +t.dataset.c] : null; };
    const grid = U.$('.ws', root);
    grid.addEventListener('pointerdown', e => { downCell = pos(e); if (downCell) { e.preventDefault(); cellEl(...downCell).classList.add('sel'); } });
    grid.addEventListener('pointerup', e => {
      const up = pos(e); if (!downCell || !up) { downCell = null; return; }
      if (up[0] !== downCell[0] || up[1] !== downCell[1]) { // arrastou da primeira à última
        U.$$('.wc.sel', root).forEach(x => x.classList.remove('sel'));
        if (!tryPair(downCell, up)) { api.bad('Essa não é uma palavra da lista. Tenta outra vez!'); }
        first = null; downCell = null; return;
      }
      // toque: primeira letra, depois última
      if (!first) { first = up; G.Audio.sfx('tap'); }
      else {
        const a = first; first = null; U.$$('.wc.sel', root).forEach(x => x.classList.remove('sel'));
        if (a[0] === up[0] && a[1] === up[1]) { downCell = null; return; }
        if (!tryPair(a, up)) api.bad('Essa não é uma palavra da lista. Tenta outra vez!');
      }
      downCell = null;
    });
    return {
      hint(level) {
        const i = task.words.findIndex((w, k) => !found.has(k)); if (i < 0) return; const w = task.words[i];
        const a = cellEl(...w.cells[0]), b = cellEl(...w.cells[w.cells.length - 1]);
        if (level === 1) { a.classList.add('pulse'); setTimeout(() => a.classList.remove('pulse'), 2500); return api.say([G.PT('A palavra ' + w.id + ' começa aqui.')]); }
        tryPair(w.cells[0], w.cells[w.cells.length - 1]);
      },
      destroy() { },
    };
  };

  // ---------- Labirinto (arrastar o dedo) ----------
  Mod.maze = function (task, root, api) {
    const n = task.n, S = 60, W = n * S;
    let lines = '';
    task.walls.forEach((w, i) => {
      const x = (i % n) * S, y = Math.floor(i / n) * S;
      if (w[0]) lines += `M${x} ${y}h${S}`; if (w[1]) lines += `M${x + S} ${y}v${S}`; if (w[2]) lines += `M${x} ${y + S}h${S}`; if (w[3]) lines += `M${x} ${y}v${S}`;
    });
    root.innerHTML = `<div class="maze"><svg viewBox="-6 -6 ${W + 12} ${W + 12}"><rect x="0" y="0" width="${W}" height="${W}" fill="#fff8ea"/><path class="trailp" d="" stroke="#ff9800" stroke-width="${S * 0.34}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
      <text x="${(n - 0.5) * S}" y="${(n - 0.5) * S + 4}" font-size="${S * 0.62}" text-anchor="middle" dominant-baseline="middle">${task.prize}</text>
      <path d="${lines}" stroke="#4e3418" stroke-width="5" stroke-linecap="round" fill="none"/>
      <text class="whoe" x="${S / 2}" y="${S / 2 + 4}" font-size="${S * 0.62}" text-anchor="middle" dominant-baseline="middle">${task.who}</text></svg></div>`;
    const svg = U.$('svg', root), trailp = U.$('.trailp', root), whoE = U.$('.whoe', root);
    const path = [task.start]; let done = false;
    const center = i => [(i % n) * S + S / 2, Math.floor(i / n) * S + S / 2];
    const redraw = () => { trailp.setAttribute('d', path.map((c, k) => (k ? 'L' : 'M') + center(c).join(' ')).join('')); const [x, y] = center(path[path.length - 1]); whoE.setAttribute('x', x); whoE.setAttribute('y', y + 4); };
    const open = (a, b) => { const ar = Math.floor(a / n), ac = a % n, br = Math.floor(b / n), bc = b % n; if (ar === br && bc === ac + 1) return !task.walls[a][1]; if (ar === br && bc === ac - 1) return !task.walls[a][3]; if (ac === bc && br === ar + 1) return !task.walls[a][2]; if (ac === bc && br === ar - 1) return !task.walls[a][0]; return false; };
    const cellAt = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); const c = Math.floor(p.x / S), r = Math.floor(p.y / S); return c >= 0 && c < n && r >= 0 && r < n ? r * n + c : -1; };
    let drawing = false, bumps = 0;
    function visit(c) {
      if (done || c < 0) return; const last = path[path.length - 1]; if (c === last) return;
      if (path.length > 1 && c === path[path.length - 2]) { path.pop(); redraw(); return; }
      if (open(last, c) && !path.includes(c)) { path.push(c); redraw(); if (c === task.goal) { done = true; api.ok(); } }
      else if (!open(last, c) && Math.abs(c - last) <= n) { bumps++; if (bumps % 6 === 0) api.say([G.PT('Há uma parede! Procura outro caminho.')]); }
    }
    svg.addEventListener('pointerdown', e => { e.preventDefault(); svg.setPointerCapture(e.pointerId); drawing = true; const c = cellAt(e); if (path.includes(c)) { while (path[path.length - 1] !== c) path.pop(); redraw(); } else visit(c); });
    svg.addEventListener('pointermove', e => { if (drawing) visit(cellAt(e)); });
    svg.addEventListener('pointerup', () => { drawing = false; });
    function solve() { // BFS desde a posição atual
      const from = path[path.length - 1]; const prev = { [from]: -1 }; const q = [from];
      while (q.length) { const a = q.shift(); if (a === task.goal) break; for (const b of [a - n, a + n, a - 1, a + 1]) if (b >= 0 && b < n * n && prev[b] === undefined && open(a, b)) { prev[b] = a; q.push(b); } }
      const out = []; for (let c = task.goal; c !== from && c !== undefined; c = prev[c]) out.unshift(c); return out;
    }
    return {
      hint(level) {
        // se o caminho atual não leva ao fim, volta atrás até um ponto que leve
        let sol = solve(); while (!sol.length && path.length > 1) { path.pop(); sol = solve(); } redraw();
        const steps = level === 1 ? sol.slice(0, 2) : sol.slice(0, Math.ceil(sol.length / 2));
        steps.forEach(c => { path.push(c); }); redraw(); if (path[path.length - 1] === task.goal) { done = true; api.ok(); }
      },
      destroy() { },
    };
  };

  // ---------- Mangueiras emaranhadas ----------
  Mod.tangle = function (task, root, api) {
    const k = task.ys.length; const cols = ['#e53935', '#1e88e5', '#43a047', '#fb8c00'];
    const ends = task.ys.map((y, j) => `<rect x="528" y="${y - 9}" width="20" height="18" rx="4" fill="#546e7a"/>` + (j === task.target ? `<text x="566" y="${y + 40}" font-size="50" text-anchor="middle" dominant-baseline="middle">🪴</text><text x="560" y="${y + 6}" font-size="20" text-anchor="middle">💧</text>` : '')).join('');
    const faucet = '<svg viewBox="0 0 48 48" width="52" height="52"><rect x="2" y="17" width="12" height="16" rx="2" fill="#78909c"/><path d="M14 19h18a9 9 0 0 1 9 9v7h-9v-4a3 3 0 0 0-3-3H14z" fill="#b0bec5" stroke="#455a64" stroke-width="2"/><rect x="21" y="7" width="5" height="13" fill="#455a64"/><rect x="13" y="3" width="21" height="6" rx="3" fill="#e53935"/></svg>';
    root.innerHTML = `<div class="tangle"><svg viewBox="0 0 ${task.W} ${task.H}">
      ${task.paths.map((d, i) => `<path class="hose" data-i="${i}" d="${d}" stroke="${task.colored ? cols[i] : '#5c6bc0'}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${d}" stroke="rgba(255,255,255,.45)" stroke-width="4" fill="none"/>`).join('')}
      ${ends}</svg>
      <div class="taps">${task.ys.map((y, i) => `<button class="tap" data-i="${i}" style="top:${(y / task.H) * 100}%">${faucet}</button>`).join('')}</div></div>`;
    U.$$('.tap', root).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i === task.answer) { b.classList.add('right'); const h = U.$(`.hose[data-i="${i}"]`, root); h.setAttribute('stroke', '#00c853'); h.setAttribute('stroke-width', '22'); api.ok(); }
      else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); const h = U.$(`.hose[data-i="${i}"]`, root); h.style.opacity = .25; api.bad('Essa mangueira vai para outro sítio. Segue outra!'); }
    }));
    return {
      hint(level) { const h = U.$(`.hose[data-i="${task.answer}"]`, root); if (level === 1) { h.classList.add('glow'); setTimeout(() => h.classList.remove('glow'), 3000); } else { h.setAttribute('stroke', '#ffca28'); U.$(`.tap[data-i="${task.answer}"]`, root).classList.add('pulse'); } },
      destroy() { },
    };
  };

  // ---------- Ordenar acontecimentos ----------
  Mod.order = function (task, root, api) {
    root.innerHTML = `<div class="ordercards">${task.cards.map(c => `<button class="opt oc" data-o="${c.order}">${G.Cat.html.emo(c.e, 'big')}<small>${c.label}</small><span class="badge"></span></button>`).join('')}</div>`;
    let next = 0;
    U.$$('.oc', root).forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('right')) return;
      const c = task.cards.find(x => x.order === +b.dataset.o);
      if (+b.dataset.o === next) { next++; b.classList.add('right'); U.$('.badge', b).textContent = next; api.say([G.PT(c.label)]); if (next === task.cards.length) api.ok(); else api.step(); }
      else { b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); api.bad(next === 0 ? 'O que acontece primeiro de tudo?' : 'O que acontece a seguir?'); }
    }));
    return { hint(level) { const b = U.$(`.oc[data-o="${next}"]`, root); if (!b) return; if (level === 1) { b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 2500); } else b.click(); }, destroy() { } };
  };

  // ---------- Labirinto circular ----------
  Mod.cmaze = function (task, root, api) {
    const R = task.R, S = task.S, Rc = 46, w = 46, C = Rc + R * w + 8, th = 2 * Math.PI / S;
    const id = (ri, s) => ri * S + ((s + S) % S);
    const P = (rr, a) => [(C + rr * Math.cos(a)).toFixed(1), (C + rr * Math.sin(a)).toFixed(1)];
    const arc = (rr, s) => { const [x0, y0] = P(rr, s * th), [x1, y1] = P(rr, (s + 1) * th); return `M${x0} ${y0}A${rr} ${rr} 0 0 1 ${x1} ${y1}`; };
    let d = '';
    for (let s = 0; s < S; s++) if (s !== task.goalSector) d += arc(Rc, s); // parede do centro, com uma entrada
    for (let s = 0; s < S; s++) if (s !== 0) d += arc(Rc + R * w, s); // parede de fora, com a entrada no setor 0
    for (let ri = 0; ri < R - 1; ri++) for (let s = 0; s < S; s++) if (task.circ[id(ri, s)]) d += arc(Rc + (ri + 1) * w, s);
    for (let ri = 0; ri < R; ri++) for (let s = 0; s < S; s++) if (task.rad[id(ri, s)]) { const [x0, y0] = P(Rc + ri * w, (s + 1) * th), [x1, y1] = P(Rc + (ri + 1) * w, (s + 1) * th); d += `M${x0} ${y0}L${x1} ${y1}`; }
    root.innerHTML = `<div class="maze"><svg viewBox="0 0 ${2 * C} ${2 * C}"><circle cx="${C}" cy="${C}" r="${Rc + R * w}" fill="#fff8ea"/><circle cx="${C}" cy="${C}" r="${Rc}" fill="#ffe0b2"/>
      <path class="trailp" d="" stroke="#ff9800" stroke-width="${w * 0.34}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
      <text x="${C}" y="${C + 4}" font-size="44" text-anchor="middle" dominant-baseline="middle">${task.prize}</text>
      <path d="${d}" stroke="#4e3418" stroke-width="5" stroke-linecap="round" fill="none"/>
      <text class="whoe" font-size="34" text-anchor="middle" dominant-baseline="middle">${task.who}</text></svg></div>`;
    const svg = U.$('svg', root), trailp = U.$('.trailp', root), whoE = U.$('.whoe', root);
    const start = id(R - 1, 0), CENTER = -1; const path = [start]; let done = false;
    const cpos = c => c === CENTER ? [C, C] : (() => { const ri = Math.floor(c / S), s = c % S; return P(Rc + (ri + 0.5) * w, (s + 0.5) * th).map(Number); })();
    const redraw = () => { trailp.setAttribute('d', path.map((c, k) => (k ? 'L' : 'M') + cpos(c).join(' ')).join('')); const [x, y] = cpos(path[path.length - 1]); whoE.setAttribute('x', x); whoE.setAttribute('y', y + 3); };
    const open = (a, b) => {
      if (b === CENTER) return a === id(0, task.goalSector);
      if (a === CENTER) return false;
      const ar = Math.floor(a / S), as = a % S, br = Math.floor(b / S), bs = b % S;
      if (ar === br && bs === (as + 1) % S) return !task.rad[a];
      if (ar === br && as === (bs + 1) % S) return !task.rad[b];
      if (as === bs && br === ar + 1) return !task.circ[a];
      if (as === bs && ar === br + 1) return !task.circ[b];
      return false;
    };
    const cellAt = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); const dx = p.x - C, dy = p.y - C; const rr = Math.hypot(dx, dy); if (rr < Rc) return CENTER; const ri = Math.floor((rr - Rc) / w); if (ri >= R) return -2; let a = Math.atan2(dy, dx); if (a < 0) a += 2 * Math.PI; return id(ri, Math.floor(a / th)); };
    let drawing = false;
    function visit(c) {
      if (done || c === -2) return; const last = path[path.length - 1]; if (c === last) return;
      if (path.length > 1 && c === path[path.length - 2]) { path.pop(); redraw(); return; }
      if (open(last, c) && !path.includes(c)) { path.push(c); redraw(); if (c === CENTER) { done = true; api.ok(); } }
    }
    redraw();
    svg.addEventListener('pointerdown', e => { e.preventDefault(); svg.setPointerCapture(e.pointerId); drawing = true; const c = cellAt(e); if (path.includes(c)) { while (path[path.length - 1] !== c) path.pop(); redraw(); } else visit(c); });
    svg.addEventListener('pointermove', e => { if (drawing) visit(cellAt(e)); });
    svg.addEventListener('pointerup', () => { drawing = false; });
    const nbs = a => { const ri = Math.floor(a / S), s = a % S; const out = [id(ri, s + 1), id(ri, s - 1)]; if (ri + 1 < R) out.push(id(ri + 1, s)); if (ri > 0) out.push(id(ri - 1, s)); if (ri === 0) out.push(CENTER); return out; };
    function solve() { const from = path[path.length - 1]; const prev = new Map([[from, null]]); const q = [from]; while (q.length) { const a = q.shift(); if (a === CENTER) break; for (const b of nbs(a)) if (!prev.has(b) && open(a, b)) { prev.set(b, a); q.push(b); } } if (!prev.has(CENTER)) return []; const out = []; for (let c = CENTER; c !== from; c = prev.get(c)) out.unshift(c); return out; }
    G._cmazeSolve = () => { const s0 = solve(); return s0.map(cpos); };
    return {
      hint(level) { let sol = solve(); while (!sol.length && path.length > 1) { path.pop(); sol = solve(); } const steps = level === 1 ? sol.slice(0, 2) : sol.slice(0, Math.ceil(sol.length / 2)); steps.forEach(c => path.push(c)); redraw(); if (path[path.length - 1] === CENTER) { done = true; api.ok(); } },
      destroy() { },
    };
  };

  G.Mod = Mod;
})();
