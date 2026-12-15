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
    root.innerHTML = `<div class="match"><div class="col L">${task.left.map(o => `<button class="opt sm" data-id="${o.id}">${o.html}${spk}</button>`).join('')}</div>
      <div class="col R">${task.right.map(o => `<button class="opt sm" data-id="${o.id}">${o.html}${spk}</button>`).join('')}</div></div>`;
    let sel = null; let done = 0;
    const all = (side) => U.$$(`.col.${side} .opt`, root);
    ['L', 'R'].forEach(side => all(side).forEach(b => {
      const o = (side === 'L' ? task.left : task.right).find(x => x.id === b.dataset.id);
      bindSay(U.$('.spk', b), o.say);
      b.addEventListener('click', () => {
        if (b.classList.contains('right')) return;
        G.Audio.sfx('tap');
        if (!sel || sel.side === side) { if (sel) sel.el.classList.remove('sel'); sel = { side, el: b }; b.classList.add('sel'); return; }
        if (sel.el.dataset.id === b.dataset.id) {
          sel.el.classList.remove('sel'); sel.el.classList.add('right'); b.classList.add('right'); sel = null; done++;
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
        const conflict = grid[r].includes(v) ? 'Essa figura já está nesta linha.' : grid.some(row => row[c] === v) ? 'Essa figura já está nesta coluna.' : 'Essa ainda não é a figura certa. Olha para o quadrado.';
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
        if (level === 1) { U.$$('.cell.sel', root).forEach(x => x.classList.remove('sel')); selCell = cell; cell.classList.add('sel', 'pulse'); const p = U.$(`.pal[data-v="${v}"]`, root); p.classList.add('pulse'); setTimeout(() => { cell.classList.remove('pulse'); p.classList.remove('pulse'); }, 3000); return api.say([G.PT('Experimenta neste espaço. Que figura falta nesta linha?')]); }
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

  G.Mod = Mod;
})();
