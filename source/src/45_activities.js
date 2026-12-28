/* Atividades inspiradas em fichas de papel, adaptadas ao tablet (pt-PT):
   contar e ligar, escrever a conta, pinta N, traçar números, sopa de letras, letras da palavra,
   sombras, labirinto, mangueiras emaranhadas, ordenar acontecimentos. */
'use strict';
(function () {
  const U = G.U, PT = G.PT, Cat = G.Cat;
  const { emo, grp, balloon, numH } = Cat.html;
  const NUM = n => G.NUM_PT[n] || String(n);
  function addSub(comp, key, def) {
    const sid = comp + '.' + key;
    Cat.subs[sid] = Object.assign({ id: sid, comp, tasks: 1, defaultPrio: 2 }, def);
    if (!Cat.comps[comp].subs.includes(sid)) Cat.comps[comp].subs.push(sid);
  }
  Cat.version = '1.2.0';

  // ---------- mão desenhada com N dedos levantados (0–5) ----------
  function hand(n) {
    const up = [1, 2, 3, 4, 0].slice(0, n); // indicador, médio, anelar, mindinho, polegar
    const xs = [0, 16, 26, 36, 46];
    let f = '';
    for (const i of [1, 2, 3, 4]) {
      const raised = up.includes(i);
      f += raised ? `<rect x="${xs[i] - 4.5}" y="${i === 2 ? 3 : i === 4 ? 12 : 6}" width="9" height="34" rx="4.5"/>` : `<rect x="${xs[i] - 4.5}" y="28" width="9" height="12" rx="4.5"/>`;
    }
    f += up.includes(0) ? `<rect x="-2" y="30" width="9" height="26" rx="4.5" transform="rotate(-38 6 52)"/>` : `<rect x="6" y="38" width="9" height="16" rx="4.5" transform="rotate(-20 10 46)"/>`;
    return `<svg class="hand" viewBox="-4 0 60 72" width="64" height="76"><g fill="#f6d2b0" stroke="#8a5a3c" stroke-width="2.2">${f}<rect x="10" y="32" width="40" height="36" rx="13"/></g></svg>`;
  }
  const hands = n => `<div class="hands">${n > 5 ? hand(5) + hand(n - 5) : hand(n)}</div>`;
  Cat.html.hands = hands;
  const ANIMS = ['🐰', '🦊', '🦉', '🦝', '🦔', '🐝', '🐞', '🐛', '🦋', '🐢', '🐟', '🦕'];

  // ---------- MATEMÁTICA ----------
  addSub('mat', 'contar_ligar', {
    name: 'Contar e ligar', maxTier: 3,
    gen(r, t) {
      const k = t === 1 ? 3 : 4; const vals = U.sample(r, U.range(t === 3 ? 4 : 1, t === 3 ? 10 : 5), k);
      const em = U.sample(r, ANIMS, k);
      const left = vals.map((v, i) => t === 1 ? { id: 'v' + v, html: grp(em[i], v, 'small') } : { id: 'v' + v, html: hands(v) });
      const right = vals.map((v, i) => t === 1 ? { id: 'v' + v, html: numH(v), say: [PT(NUM(v))] } : { id: 'v' + v, html: grp(em[i], v, 'small') });
      return { module: 'match', lines: true, say: [PT(t === 1 ? 'Conta os bichinhos e liga cada grupo ao seu número.' : 'Conta os dedos e liga cada mão ao grupo com o mesmo número.')], text: 'Conta e liga', left: U.shuffle(r, left), right: U.shuffle(r, right), items: vals.map(v => 'mat.lig:' + v) };
    },
    intro: () => ({ title: 'Contar e ligar', say: [PT('Conta quantos há. Depois toca num lado e no outro para os ligar com uma linha.')], cards: [{ html: hands(3), say: [PT('Três dedos.')] }, { html: grp('🐞', 3, 'small'), say: [PT('Três joaninhas.')] }] }),
    family: 'Mostrar números com os dedos e a criança traz o mesmo número de brinquedos.',
  });
  addSub('mat', 'conta', {
    name: 'Escrever a conta', maxTier: 3, tasks: 2,
    gen(r, t) {
      const max = [5, 12, 12][t - 1]; const op = t === 1 ? '+' : U.pick(r, ['+', '-']);
      let a, b; if (op === '+') { a = U.int(r, 1, max - 1); b = U.int(r, 1, max - a); } else { a = U.int(r, 3, max); b = U.int(r, 1, a - 1); }
      const c = op === '+' ? a + b : a - b; const e = U.pick(r, ['🦕', '🐢', '🐟', '🐬', '🚗', '🦖']);
      const stage = op === '+' ? `<div class="eq">${grp(e, a, 'small')}<b>+</b>${grp(e, b, 'small')}<b>=</b>${grp(e, c, 'small')}</div>` : `<div class="eq">${grp(e, a, 'small', c)}</div>`;
      return { module: 'formula', op, vals: [a, b, c], keypad: max, stage, say: [PT('Olha para o desenho e escreve a conta. Toca nos números para encher as caixas.')], text: 'Escreve a conta', items: ['mat.conta:' + a + op + b] };
    },
    intro: () => ({ title: 'Escrever a conta', say: [PT('Contamos os desenhos e escrevemos a conta: quantos havia, quantos juntámos ou tirámos, e quantos ficaram.')], cards: [{ html: `<div class="eq">${grp('🦕', 1, 'small')}<b>+</b>${grp('🦕', 1, 'small')}<b>=</b>${grp('🦕', 2, 'small')}</div><div class="eq sym">${numH(1)}<b>+</b>${numH(1)}<b>=</b>${numH(2)}</div>`, say: [PT('Um mais um igual a dois.')] }] }),
    family: 'Fazer contas com brinquedos e escrevê-las num papel.',
  });
  addSub('mat', 'pintar', {
    name: 'Pinta o número', maxTier: 2, tasks: 2,
    gen(r, t) {
      const n = t === 1 ? U.int(r, 1, 5) : U.int(r, 4, 9); const m = Math.min(n + U.int(r, 1, 3), 12);
      const e = U.pick(r, ['🐙', '🐳', '🌵', '🦋', '🐞', '🌸', '🦕', '🐠']);
      return { module: 'paint', n, total: m, e, say: [PT('Pinta ' + NUM(n) + '. Toca em ' + NUM(n) + ' desenhos e depois em pronto.')], text: 'Pinta ' + n, items: ['mat.pint:' + n] };
    },
    intro: () => ({ title: 'Pinta o número', say: [PT('Vês um número. Pinta exatamente esse número de desenhos, tocando neles. Se te enganares, toca outra vez para apagar.')], cards: [{ html: numH(2) + `<div class="grp small"><span class="it">🐙</span><span class="it">🐙</span><span class="it pale">🐙</span></div>`, say: [PT('Dois: pinto dois polvos.')] }] }),
    family: 'Pedir para pôr N peças num prato: "põe três uvas".',
  });
  addSub('mat', 'tracar', {
    name: 'Traçar números', maxTier: 2, tasks: 2,
    gen(r, t) { const d = String(t === 1 ? U.int(r, 1, 5) : U.pick(r, [0, 6, 7, 8, 9])); return { module: 'trace', letter: d, say: [PT('Com o dedo, desenha o número ' + NUM(+d) + ' por cima do desenho.')], text: 'Desenha o número', items: ['mat.tr:' + d] }; },
    intro: () => ({ title: 'Desenhar números', say: [PT('Vamos desenhar números com o dedo, devagarinho, por cima do número clarinho.')], cards: [{ html: '<span class="let ghost">3</span>', say: [PT('três')] }] }),
    family: 'Desenhar números na areia ou no vidro embaciado.',
  });

  // ---------- LETRAS ----------
  const WS_WORDS = G.WORDS.filter(w => /^[a-z]+$/.test(w.id));
  const WS_WORDS_ACC = G.WORDS.filter(w => /^[a-zçãáéíóúâêôõ]+$/.test(w.id)); // a sopa de letras aceita acentos (CÃO, MAÇÃ)
  const LETTERS = 'ABCDEFGHIJLMNOPRSTUVZ';
  addSub('let', 'sopa', {
    name: 'Sopa de letras', maxTier: 3,
    gen(r, t) {
      const n = [5, 6, 7][t - 1], k = [2, 3, 4][t - 1], vert = t >= 2;
      let grid, placed, tries = 0;
      do {
        grid = Array.from({ length: n }, () => Array(n).fill(null)); placed = [];
        const pool = U.shuffle(r, WS_WORDS_ACC.filter(w => w.id.length >= 3 && w.id.length <= n));
        for (const w of pool) {
          if (placed.length >= k) break;
          const W = w.id.toUpperCase();
          for (let att = 0; att < 30; att++) {
            const dir = vert && r() < 0.45 ? 'v' : 'h';
            const r0 = U.int(r, 0, dir === 'v' ? n - W.length : n - 1), c0 = U.int(r, 0, dir === 'h' ? n - W.length : n - 1);
            const cells = W.split('').map((L, i) => [dir === 'v' ? r0 + i : r0, dir === 'h' ? c0 + i : c0, L]);
            if (cells.every(([rr, cc, L]) => grid[rr][cc] === null || grid[rr][cc] === L)) { cells.forEach(([rr, cc, L]) => { grid[rr][cc] = L; }); placed.push({ id: w.id, e: w.e, cells: cells.map(([rr, cc]) => [rr, cc]) }); break; }
          }
        }
      } while (placed.length < k && ++tries < 20);
      grid = grid.map(row => row.map(L => L || LETTERS[U.int(r, 0, LETTERS.length - 1)]));
      return { module: 'wordsearch', n, grid, words: placed, say: [PT('Sopa de letras! Encontra as palavras escondidas. Toca na primeira letra e depois na última.')], text: 'Encontra as palavras', items: ['let.sopa:' + t] };
    },
    intro: () => ({ title: 'Sopa de letras', say: [PT('As palavras estão escondidas no meio das letras, deitadas ou em pé. Toca na primeira letra da palavra e depois na última!')], cards: [{ html: `<div class="ws mini"><span class="f">S</span><span class="f">O</span><span class="f">L</span><span>T</span><span>B</span><span>A</span></div>` + emo('☀️', 'big'), say: [PT('sol')] }] }),
    family: 'Procurar palavras curtas em revistas ou caixas de cereais.',
  });
  addSub('let', 'baloes', {
    name: 'Letras da palavra', maxTier: 2,
    gen(r, t) {
      const w = U.pick(r, WS_WORDS.filter(x => x.id.length >= 3 && x.id.length <= (t === 1 ? 4 : 6)));
      const letters = [...new Set(w.id.toUpperCase().split(''))];
      const extra = U.sample(r, LETTERS.split('').filter(L => !letters.includes(L)), Math.max(2, 8 - letters.length));
      const colors = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00', '#8e24aa', '#f06292', '#00acc1'];
      const choices = U.shuffle(r, letters.concat(extra)).map((L, i) => ({ id: 'b' + L, ok: letters.includes(L), html: `<div class="bal">${balloon(colors[i % 8], 54)}<span>${t === 2 ? L.toLowerCase() : L}</span></div>`, say: [PT(G.LETTER_NAMES[L])] }));
      return { module: 'pick', choices, stage: `<div class="row center">${emo(w.e, 'big')}<span class="word">${t === 2 ? w.id : w.id.toUpperCase()}</span></div>`, stageSay: [PT(w.id)], say: [PT('Toca nos balões que têm as letras da palavra ' + w.id + '.')], text: 'Letras da palavra', items: ['let.bal:' + w.id] };
    },
    intro: () => ({ title: 'Letras da palavra', say: [PT('Olha para a palavra. Procura nos balões as letras que ela tem e toca nelas.')], cards: [{ html: `<span class="word">GATO</span>`, say: [PT('gato: guê, á, tê, ó')] }] }),
    family: 'Escolher letras magnéticas para formar o nome de um animal.',
  });

  // ---------- OLHOS DE DETETIVE ----------
  const SHADOW_SETS = [['🐘', '🦒', '🐢', '🐬', '🦀', '🐌', '🦕', '🐇', '🦉', '🐿️', '🦩', '🐊']];
  addSub('vis', 'sombras', {
    name: 'Sombras', maxTier: 2,
    gen(r, t) {
      const k = t === 1 ? 3 : 4; const es = U.sample(r, SHADOW_SETS[0], k);
      return { module: 'match', lines: true, say: [PT('Liga cada animal à sua sombra.')], text: 'Liga à sombra', left: U.shuffle(r, es.map(e => ({ id: e, html: emo(e, 'big') }))), right: U.shuffle(r, es.map(e => ({ id: e, html: emo(e, 'big shadow') }))), items: ['vis.somb:' + t] };
    },
    intro: () => ({ title: 'Sombras', say: [PT('Cada animal tem uma sombra com a mesma forma. Olha bem para o contorno!')], cards: [{ html: emo('🦒', 'big') + emo('🦒', 'big shadow'), say: [PT('A girafa e a sua sombra.')] }] }),
    family: 'Brincar com sombras chinesas na parede com uma lanterna.',
  });
  addSub('vis', 'labirinto', {
    name: 'Labirinto', maxTier: 3,
    gen(r, t) {
      const n = [4, 6, 8][t - 1];
      const walls = Array.from({ length: n * n }, () => [1, 1, 1, 1]); // cima, direita, baixo, esquerda
      const seen = new Set([0]); const stack = [0];
      const D = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
      while (stack.length) {
        const cur = stack[stack.length - 1]; const cr = Math.floor(cur / n), cc = cur % n;
        const nb = U.shuffle(r, D).filter(([dr, dc]) => { const rr = cr + dr, c2 = cc + dc; return rr >= 0 && rr < n && c2 >= 0 && c2 < n && !seen.has(rr * n + c2); });
        if (!nb.length) { stack.pop(); continue; }
        const [dr, dc, w, wo] = nb[0]; const nx = (cr + dr) * n + cc + dc;
        walls[cur][w] = 0; walls[nx][wo] = 0; seen.add(nx); stack.push(nx);
      }
      const [who, goal] = U.pick(r, [['🐒', '🍪'], ['🦕', '🥚'], ['🐰', '🥕'], ['🐝', '🌸'], ['🐶', '🦴']]);
      return { module: 'maze', n, walls, start: 0, goal: n * n - 1, who, prize: goal, say: [PT('Leva o ' + ({ '🐒': 'macaco', '🦕': 'dinossauro', '🐰': 'coelho', '🐝': 'abelha', '🐶': 'cão' }[who]) + ' até ao fim do labirinto. Arrasta o dedo pelo caminho.')], text: 'Encontra o caminho', items: ['vis.lab:' + t] };
    },
    intro: () => ({ title: 'Labirinto', say: [PT('Arrasta o dedo pelo caminho, sem passar pelas paredes, até chegares ao prémio!')], cards: [] }),
    family: 'Desenhar labirintos simples em papel para o outro resolver.',
  });
  addSub('vis', 'mangueiras', {
    name: 'Caminhos cruzados', maxTier: 2,
    gen(r, t) {
      const k = t === 1 ? 3 : 4; const W = 600, H = 100 + k * 90;
      const ys = U.range(0, k - 1).map(i => 70 + i * ((H - 140) / (k - 1)));
      const perm = U.shuffle(r, U.range(0, k - 1)); if (perm.every((v, i) => v === i)) perm.reverse();
      const target = U.int(r, 0, k - 1); // destino com o vaso
      const paths = U.range(0, k - 1).map(i => {
        const y0 = ys[i], y1 = ys[perm[i]];
        const c1 = [U.int(r, 160, 300), U.int(r, 20, H - 20)], c2 = [U.int(r, 300, 460), U.int(r, 20, H - 20)];
        return `M70 ${y0} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} 530 ${y1}`;
      });
      const answer = perm.indexOf(target);
      return { module: 'tangle', W, H, ys, paths, perm, target, answer, colored: t === 1, say: [PT('Qual torneira rega o vaso? Segue a mangueira com os olhos e toca na torneira certa.')], text: 'Qual torneira rega o vaso?', items: ['vis.mang:' + t] };
    },
    intro: () => ({ title: 'Caminhos cruzados', say: [PT('As mangueiras estão todas cruzadas! Segue cada uma com o dedo ou com os olhos, desde a torneira até ao fim.')], cards: [] }),
    family: 'Fazer um "novelo" com fios de lã e seguir cada um até à ponta.',
  });

  // ---------- LÓGICA ----------
  const STORIES = [
    { name: 'A manhã', steps: [['🛏️', 'Acordar'], ['🪥', 'Lavar os dentes'], ['🥣', 'Tomar o pequeno-almoço'], ['🎒', 'Ir para a escola']] },
    { name: 'A planta', steps: [['🌰', 'Semente'], ['🌱', 'Rebento'], ['🌿', 'Planta'], ['🌳', 'Árvore']] },
    { name: 'O pintainho', steps: [['🥚', 'Ovo'], ['🐣', 'A sair do ovo'], ['🐥', 'Pintainho'], ['🐔', 'Galinha']] },
    { name: 'A borboleta', steps: [['🥚', 'Ovo'], ['🐛', 'Lagarta'], ['🦋', 'Borboleta']] },
    { name: 'O dia', steps: [['🌅', 'Manhã'], ['☀️', 'Meio-dia'], ['🌇', 'Fim da tarde'], ['🌙', 'Noite']] },
    { name: 'O bolo', steps: [['🥚', 'Juntar os ingredientes'], ['🥣', 'Misturar'], ['🎂', 'Bolo pronto'], ['😋', 'Comer']] },
    { name: 'O boneco de neve', steps: [['❄️', 'Cai neve'], ['⛄', 'Fazer o boneco'], ['☀️', 'Vem o sol'], ['💧', 'O boneco derrete']] },
  ];
  addSub('log', 'ordenar', {
    name: 'Ordenar acontecimentos', maxTier: 2,
    gen(r, t) {
      const st = U.pick(r, STORIES.filter(s => t === 2 ? s.steps.length === 4 : true));
      const steps = t === 1 ? st.steps.slice(0, 3) : st.steps;
      const cards = steps.map((s, i) => ({ id: 's' + i, e: s[0], label: s[1], order: i }));
      let sh; do { sh = U.shuffle(r, cards); } while (sh.every((c, i) => c.order === i));
      return { module: 'order', cards: sh, say: [PT('O que acontece primeiro? Toca nos desenhos pela ordem certa: primeiro, depois e no fim.')], text: st.name + ': põe por ordem', items: ['log.ord:' + st.name] };
    },
    intro: () => ({ title: 'Primeiro, depois, no fim', say: [PT('As coisas acontecem por ordem. Primeiro acordamos, depois lavamos os dentes, e no fim vamos para a escola!')], cards: [['🛏️', 1], ['🪥', 2], ['🎒', 3]].map(([e, k]) => ({ html: emo(e, 'big') + `<span class="badge">${k}</span>`, say: [PT(NUM(k))] })) }),
    family: 'Contar a história do dia ao deitar: o que fizeste primeiro? e depois?',
  });
})();
