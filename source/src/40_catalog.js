/* Catálogo: competências, subcompetências, geradores parametrizados e introduções.
   Cada gerador devolve uma tarefa serializável (guardada no nível em curso). */
'use strict';
(function () {
  const U = G.U, PT = G.PT, EN = G.EN;

  // ---------- construtores de HTML ----------
  const emo = (e, cls = '') => `<span class="emo ${cls}">${e}</span>`;
  const numH = n => `<span class="num">${n}</span>`;
  function grp(e, n, cls = '', crossFrom = 99) {
    let s = `<div class="grp ${cls}">`;
    for (let i = 0; i < n; i++) s += `<span class="it${i >= crossFrom ? ' x' : ''}" data-i="${i}">${e}</span>`;
    return s + '</div>';
  }
  function balloon(c, size = 64) {
    const stroke = c === '#ffffff' ? '#9e9e9e' : 'rgba(0,0,0,.25)';
    return `<svg class="balloon" viewBox="0 0 60 90" width="${size}" height="${size * 1.5}"><path d="M30 62 Q28 75 32 88" stroke="#888" stroke-width="1.5" fill="none"/><ellipse cx="30" cy="30" rx="22" ry="27" fill="${c}" stroke="${stroke}" stroke-width="2"/><path d="M27 57 L33 57 L30 62 Z" fill="${c}" stroke="${stroke}"/><ellipse cx="22" cy="20" rx="5" ry="8" fill="rgba(255,255,255,.45)"/></svg>`;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const dots = n => `<div class="dots">${'<i></i>'.repeat(n)}</div>`;
  const numOpt = v => ({ id: 'n' + v, html: numH(v), say: [PT(G.NUM_PT[v] || String(v))] });
  const nPT = v => G.NUM_PT[v] || String(v);
  function numOptions(r, ans, k, min, max) {
    const set = new Set([ans]);
    let guard = 0;
    while (set.size < k && guard++ < 200) {
      const d = U.int(r, -3, 3); const v = U.clamp(ans + d, min, max);
      set.add(v);
    }
    for (let v = min; set.size < k && v <= max; v++) set.add(v);
    return U.shuffle(r, [...set]).map(numOpt);
  }
  const wordOpt = w => ({ id: 'w_' + w.id, html: emo(w.e, 'big'), say: [PT(w.id)] });

  function choice(o) { return Object.assign({ module: 'choice' }, o); }
  function focusOf(ctx, prefix) { return (ctx.focus || []).filter(f => f.startsWith(prefix)); }

  // ---------- MATEMÁTICA ----------
  const mat = {};
  mat.contagem = {
    name: 'Contagem', maxTier: 4,
    gen(r, t, ctx) {
      if (t === 4) {
        const n = U.int(r, 12, 59); const tens = Math.floor(n / 10), units = n % 10;
        const stage = `<div class="rods">${U.range(1, tens).map(() => `<span class="rod">${'<i></i>'.repeat(10)}</span>`).join('')}<span class="units">${'<i class="unit"></i>'.repeat(units)}</span></div>`;
        return choice({ say: [PT('Cada barra tem dez cubos. Quantos cubos há ao todo?')], text: 'Quantos cubos?', stage, options: numOptions(r, n, 4, 10, 60), answer: 'n' + n, items: ['mat.cont:dezenas'], explain: { say: [PT(G.NUM_PT[tens] + ' barras de dez e ' + G.NUM_PT[units] + ' cubos soltos.')] } });
      }
      const ranges = [[1, 5], [1, 10], [8, 20]];
      const f = focusOf(ctx, 'mat.cont:');
      let n = f.length ? +f[0].split(':')[1] : U.int(r, ...ranges[t - 1]);
      const e = U.pick(r, G.EMOJI_COUNT);
      return choice({
        say: [PT('Quantos há? Conta e toca no número certo.')], text: 'Quantos há?',
        stage: grp(e, n, n > 10 ? 'tens' : ''), options: numOptions(r, n, t === 1 ? 3 : 4, t === 3 ? 5 : 1, t === 1 ? 6 : 20),
        answer: 'n' + n, items: ['mat.cont:' + n], explain: { count: true, after: [PT('São ' + G.NUM_PT[n] + '!')] },
      });
    },
    intro: () => ({ title: 'Vamos contar!', say: [PT('Para contar, tocamos em cada um, só uma vez. Um, dois, três! O último número diz quantos são.')], cards: [1, 2, 3].map(n => ({ html: grp('🦕', n) + numH(n), say: [PT(G.NUM_PT[n])] })) }),
    family: 'Contar degraus, frutas ao lanche ou carros da mesma cor no passeio.',
  };
  mat.comparacao = {
    name: 'Comparação', maxTier: 4,
    gen(r, t) {
      const e = U.pick(r, G.EMOJI_COUNT);
      if (t <= 2) {
        let a, b; const max = t === 1 ? 5 : 10, gap = t === 1 ? 2 : 1;
        do { a = U.int(r, 1, max); b = U.int(r, 1, max); } while (Math.abs(a - b) < gap);
        const more = t === 1 ? true : r() < 0.5;
        const ans = (more ? a > b : a < b) ? 'L' : 'R';
        return choice({
          say: [PT(more ? 'Onde há mais? Toca no grupo com mais.' : 'Onde há menos? Toca no grupo com menos.')], text: more ? 'Onde há mais?' : 'Onde há menos?',
          stage: '', options: [{ id: 'L', html: grp(e, a, 'cmp') }, { id: 'R', html: grp(e, b, 'cmp') }], answer: ans,
          items: ['mat.comp:' + (more ? 'mais' : 'menos')], wide: true,
          explain: { say: [PT('Deste lado há ' + G.NUM_PT[a] + ' e do outro há ' + G.NUM_PT[b] + '.')] },
        });
      }
      const top = t >= 4 ? 99 : 20;
      let a, b; do { a = U.int(r, 1, top); b = U.int(r, 1, top); } while (a === b || (t >= 4 && Math.floor(a / 10) === Math.floor(b / 10) && r() < 0.3));
      const more = r() < 0.5; const ans = (more ? a > b : a < b) ? 'n' + a : 'n' + b;
      return choice({
        say: [PT(more ? 'Qual é o número maior?' : 'Qual é o número menor?')], text: more ? 'Qual é o maior?' : 'Qual é o menor?',
        stage: '', options: [numOpt(a), numOpt(b)], answer: ans, items: ['mat.comp:num'],
        explain: { say: [PT((more ? 'O maior é ' : 'O menor é ') + nPT(+ans.slice(1)) + '.')] },
      });
    },
    intro: () => ({ title: 'Mais e menos', say: [PT('Aqui há mais dinossauros. Ali há menos. Mais é o grupo maior!')], cards: [{ html: grp('🦕', 4), say: [PT('Quatro. Mais!')] }, { html: grp('🦕', 1), say: [PT('Um. Menos!')] }] }),
    family: 'Comparar pilhas de peças de LEGO: qual tem mais? qual tem menos?',
  };
  function opTask(r, t, ctx, op) {
    const pref = op === '+' ? 'mat.add:' : 'mat.sub:';
    const f = focusOf(ctx, pref);
    const max = [5, 10, 10, 20, 20, 99][t - 1];
    let a, b;
    if (t === 6) {
      if (op === '+') { a = U.int(r, 11, 88); b = U.int(r, 1, 9 - (a % 10) || 1); if ((a % 10) + b > 9) b = 9 - (a % 10); if (b < 1) { a -= 1; b = 1; } }
      else { a = U.int(r, 21, 99); if (a % 10 === 0) a += 1; b = U.int(r, 1, a % 10); }
    } else if (f.length) { const m = f[0].slice(pref.length).split(/[+-]/); a = +m[0]; b = +m[1]; }
    else if (op === '+') { do { a = U.int(r, 1, max - 1); b = U.int(r, 1, max - a); } while (a + b > max); }
    else { a = U.int(r, 2, max); b = U.int(r, 1, a - 1); }
    const res = op === '+' ? a + b : a - b;
    const e = U.pick(r, G.EMOJI_COUNT);
    const img = t <= 2;
    if (t === 5) { // número em falta
      const sign = op === '+' ? '+' : '−';
      return choice({
        say: [PT(op === '+' ? G.NUM_PT[a] + ' mais quanto dá ' + G.NUM_PT[res] + '?' : G.NUM_PT[a] + ' menos quanto dá ' + G.NUM_PT[res] + '?')], text: 'Que número falta?',
        stage: `<div class="eq sym">${numH(a)}<b>${sign}</b>${numH('?')}<b>=</b>${numH(res)}</div>`, options: numOptions(r, b, 4, 0, 20), answer: 'n' + b,
        items: [pref + a + op + b], explain: { say: [PT(G.NUM_PT[a] + (op === '+' ? ' mais ' : ' menos ') + G.NUM_PT[b] + ' dá ' + G.NUM_PT[res] + '. Falta o ' + G.NUM_PT[b] + '.')] },
      });
    }
    const stage = img
      ? (op === '+' ? `<div class="eq">${grp(e, a)}<b>+</b>${grp(e, b)}</div>` : `<div class="eq">${grp(e, a, '', a - b)}</div>`)
      : `<div class="eq sym">${numH(a)}<b>${op === '+' ? '+' : '−'}</b>${numH(b)}<b>=</b>${numH('?')}</div>`;
    const say = img
      ? (op === '+' ? [PT('Temos ' + G.NUM_PT[a] + ' e mais ' + G.NUM_PT[b] + '. Quantos há ao todo?')] : [PT('Tínhamos ' + G.NUM_PT[a] + '. ' + cap(G.NUM_PT[b]) + (b === 1 ? ' foi embora' : ' foram embora') + '. Quantos ficaram?')])
      : [PT('Quanto é ' + nPT(a) + (op === '+' ? ' mais ' : ' menos ') + nPT(b) + '?')];
    return choice({
      say, text: img ? (op === '+' ? 'Quantos há ao todo?' : 'Quantos ficaram?') : `${a} ${op === '+' ? '+' : '−'} ${b} = ?`,
      stage, options: numOptions(r, res, t === 1 ? 3 : 4, 0, max), answer: 'n' + res,
      items: [t === 6 ? pref + 'dezenas' : pref + a + op + b], explain: img ? { count: true, after: [PT('São ' + G.NUM_PT[res] + '!')] } : { say: [PT(t === 6 ? 'Primeiro as unidades: ' + (a % 10) + (op === '+' ? ' mais ' : ' menos ') + b + '. As dezenas ficam iguais. Dá ' + nPT(res) + '.' : nPT(a) + (op === '+' ? ' mais ' : ' menos ') + nPT(b) + ' dá ' + nPT(res) + '.')] },
    });
  }
  mat.adicao = {
    name: 'Adição', maxTier: 6, gen: (r, t, c) => opTask(r, t, c, '+'),
    intro: t => t === 5 ? { title: 'O número escondido', say: [PT('Agora falta um número! Três mais quanto dá cinco? Contamos do três até ao cinco: quatro, cinco. Faltam dois!')], cards: [{ html: `<div class="eq sym">${numH(3)}<b>+</b>${numH('?')}<b>=</b>${numH(5)}</div>`, say: [PT('Três mais dois dá cinco.')] }] }
      : t === 6 ? { title: 'Números grandes', say: [PT('Com números grandes, juntamos primeiro as unidades. Vinte e três mais quatro: três mais quatro dá sete, por isso vinte e sete!')], cards: [{ html: `<div class="eq sym">${numH(23)}<b>+</b>${numH(4)}<b>=</b>${numH(27)}</div>`, say: [PT('vinte e três mais quatro dá vinte e sete')] }] }
      : t <= 2 ? { title: 'Juntar', say: [PT('Somar é juntar! Dois dinossauros e mais um dinossauro… juntamos e contamos todos: três!')], cards: [{ html: `<div class="eq">${grp('🦕', 2)}<b>+</b>${grp('🦕', 1)}</div>`, say: [PT('Dois mais um, são três.')] }] }
      : { title: 'O sinal +', say: [PT('Agora usamos números. O sinal mais quer dizer juntar.')], cards: [{ html: `<div class="eq sym">${numH(2)}<b>+</b>${numH(1)}<b>=</b>${numH(3)}</div>`, say: [PT('Dois mais um é igual a três.')] }] },
    family: 'Ao pôr a mesa: dois garfos e mais um, quantos são?',
  };
  mat.subtracao = {
    name: 'Subtração', maxTier: 6, gen: (r, t, c) => opTask(r, t, c, '-'),
    intro: t => t >= 5 ? { title: t === 5 ? 'O número escondido' : 'Números grandes', say: [PT(t === 5 ? 'Agora falta um número! Cinco menos quanto dá três? Faltam dois!' : 'Com números grandes, tiramos primeiro às unidades. Vinte e oito menos cinco: oito menos cinco dá três, por isso vinte e três!')], cards: [{ html: t === 5 ? `<div class="eq sym">${numH(5)}<b>−</b>${numH('?')}<b>=</b>${numH(3)}</div>` : `<div class="eq sym">${numH(28)}<b>−</b>${numH(5)}<b>=</b>${numH(23)}</div>`, say: [PT(t === 5 ? 'Cinco menos dois dá três.' : 'vinte e oito menos cinco dá vinte e três')] }] }
      : t <= 2 ? { title: 'Tirar', say: [PT('Subtrair é tirar! Tínhamos três balões, um voou. Contamos os que ficaram: dois!')], cards: [{ html: `<div class="eq">${grp('🎈', 3, '', 2)}</div>`, say: [PT('Três, tira um, ficam dois.')] }] }
      : { title: 'O sinal −', say: [PT('O sinal menos quer dizer tirar.')], cards: [{ html: `<div class="eq sym">${numH(3)}<b>−</b>${numH(1)}<b>=</b>${numH(2)}</div>`, say: [PT('Três menos um é igual a dois.')] }] },
    family: 'Com bolachas no lanche: tinhas quatro, comeste uma, quantas ficam?',
  };
  mat.multiplicacao = {
    name: 'Multiplicação', maxTier: 2, defaultPrio: 0,
    gen(r, t) {
      const g = U.int(r, 2, t === 1 ? 3 : 5), k = t === 1 ? U.int(r, 2, 3) : U.pick(r, [2, 5, 10]);
      const e = U.pick(r, G.EMOJI_COUNT);
      const stage = t === 1 ? `<div class="eq">${U.range(1, g).map(() => grp(e, k, 'box')).join('')}</div>` : `<div class="eq sym">${numH(g)}<b>×</b>${numH(k)}<b>=</b>${numH('?')}</div>`;
      return choice({
        say: [PT(t === 1 ? 'Há ' + G.NUM_PT[g] + ' grupos com ' + G.NUM_PT[k] + ' em cada. Quantos são ao todo?' : 'Quanto é ' + G.NUM_PT[g] + ' vezes ' + G.NUM_PT[k] + '?')], text: 'Quantos são?',
        stage, options: numOptions(r, g * k, 4, 1, 50), answer: 'n' + g * k, items: ['mat.mul:' + g + 'x' + k], explain: t === 1 ? { count: true } : { say: [PT(G.NUM_PT[g] + ' vezes ' + G.NUM_PT[k] + ' dá ' + (G.NUM_PT[g * k] || g * k) + '.')] },
      });
    },
    intro: () => ({ title: 'Grupos iguais', say: [PT('Multiplicar é contar grupos iguais. Dois grupos de três: três, e mais três, seis!')], cards: [{ html: `<div class="eq">${grp('🍓', 3, 'box')}${grp('🍓', 3, 'box')}</div>`, say: [PT('Dois grupos de três são seis.')] }] }),
    family: 'Contar pares de meias: cada par tem duas.',
  };
  mat.divisao = {
    name: 'Divisão', maxTier: 1, defaultPrio: 0,
    gen(r) {
      const g = U.int(r, 2, 3), k = U.int(r, 1, 3), tot = g * k;
      return choice({
        say: [PT('Vamos dividir ' + G.NUM_PT[tot] + ' morangos por ' + G.NUM_PT[g] + ' pratos, de forma igual. Quantos fica em cada prato?')], text: 'Quantos em cada prato?',
        stage: `<div class="eq">${grp('🍓', tot)}<b>→</b>${'🍽️'.repeat(g)}</div>`, options: numOptions(r, k, 3, 1, 6), answer: 'n' + k, items: ['mat.div:' + tot + '/' + g],
        explain: { say: [PT('Damos um a cada prato, à vez. Cada prato fica com ' + G.NUM_PT[k] + '.')] },
      });
    },
    intro: () => ({ title: 'Partilhar', say: [PT('Dividir é partilhar de forma igual: um para ti, um para mim!')], cards: [{ html: grp('🍪', 4), say: [PT('Quatro bolachas para dois: duas para cada um.')] }] }),
    family: 'Partilhar fruta pelos pratos da família, um de cada vez.',
  };

  // ---------- LÓGICA ----------
  const log = {};
  const PAT_SETS = [['🔴', '🔵', '🟡', '🟢'], ['🍎', '🍌', '🍇', '🍓'], ['🦕', '🦖', '🥚', '🌴'], ['⭐', '🌙', '☀️', '☁️'], ['🐶', '🐱', '🐰', '🐻']];
  log.padroes = {
    name: 'Padrões', maxTier: 5,
    gen(r, t, ctx) {
      const types = [['AB'], ['AAB', 'ABB'], ['ABC', 'AABB'], ['AB', 'AAB', 'ABC', 'ABB'], ['ABCD', 'ABAC', 'AABC', 'ABCB']][t - 1];
      const f = focusOf(ctx, 'log.pad:');
      const type = f.length ? f[0].split(':')[1] : U.pick(r, types);
      const syms = U.sample(r, U.pick(r, PAT_SETS), 4);
      const unit = type.split('').map(ch => syms['ABCD'.indexOf(ch)]);
      const seq = []; while (seq.length < Math.max(7, unit.length * 3)) seq.push(...unit);
      let shown, ans;
      if (t !== 4) { const L = Math.max(5, unit.length * 2 + 1); shown = seq.slice(0, L); ans = seq[L]; shown.push('?'); }
      else { shown = seq.slice(0, unit.length * 3); const idx = U.int(r, 2, shown.length - 2); ans = shown[idx]; shown[idx] = '?'; }
      const opts = U.shuffle(r, [...new Set([ans, ...syms.slice(0, t === 5 ? 4 : 3)])]).slice(0, t === 5 ? 4 : 3);
      if (!opts.includes(ans)) opts[0] = ans;
      return choice({
        say: [PT(t !== 4 ? 'Olha para o padrão. O que vem a seguir?' : 'Falta uma peça no padrão. Qual é?')], text: t !== 4 ? 'O que vem a seguir?' : 'O que falta?',
        stage: `<div class="pat">${shown.map(s => s === '?' ? '<span class="q">?</span>' : `<span class="it">${s}</span>`).join('')}</div>`,
        options: U.shuffle(r, opts).map(s => ({ id: 's' + s, html: emo(s, 'big') })), answer: 's' + ans, items: ['log.pad:' + type],
        explain: { say: [PT('O padrão repete-se sempre igual. Vamos ver com o dedo.')], highlightPattern: unit.length },
      });
    },
    intro: () => ({ title: 'Padrões', say: [PT('Um padrão é uma coisa que se repete. Vermelho, azul, vermelho, azul… o que vem a seguir? Vermelho!')], cards: [{ html: `<div class="pat">${'<span class="it">🔴</span><span class="it">🔵</span>'.repeat(2)}<span class="it pulse">🔴</span></div>`, say: [PT('Vermelho, azul, vermelho, azul, vermelho!')] }] }),
    family: 'Fazer colares de massa ou filas de LEGO com padrões: vermelho, azul, vermelho…',
  };
  log.sequencias = {
    name: 'Sequências', maxTier: 5,
    gen(r, t) {
      if (t === 1) {
        const e = U.pick(r, ['🦕', '🌳', '🐢', '🎈', '🍎']);
        const sz = s => `<span class="it" style="font-size:${s}px">${e}</span>`;
        return choice({
          say: [PT('Cada um é maior do que o anterior. Qual vem a seguir?')], text: 'Qual vem a seguir?',
          stage: `<div class="pat">${sz(28)}${sz(42)}${sz(58)}<span class="q">?</span></div>`,
          options: U.shuffle(r, [{ id: 'big', html: sz(78) }, { id: 'small', html: sz(24) }, { id: 'mid', html: sz(42) }]), answer: 'big', items: ['log.seq:tamanho'],
          explain: { say: [PT('Pequeno, médio, grande… e a seguir, ainda maior!')] },
        });
      }
      const step = t === 2 ? 1 : t === 3 ? U.pick(r, [2, -1]) : t === 4 ? U.pick(r, [5, 10]) : U.pick(r, [3, -2, 4]);
      const start = t === 4 ? step * U.int(r, 0, 4) : step > 0 ? U.int(r, 1, t === 2 ? 5 : 6) : U.int(r, 12, 20);
      const s = [0, 1, 2, 3].map(i => start + i * step); const ans = start + 4 * step;
      return choice({
        say: [PT('Que número vem a seguir?')], text: 'Que número vem a seguir?',
        stage: `<div class="pat">${s.map(n => `<span class="it num">${n}</span>`).join('')}<span class="q">?</span></div>`,
        options: t >= 4 ? U.shuffle(r, [ans, ans + step, ans + (step > 0 ? 1 : -1)]).map(numOpt) : numOptions(r, ans, 3, 0, 20), answer: 'n' + ans, items: ['log.seq:' + (step > 0 ? 'mais' + step : 'menos' + -step)],
        explain: { say: [PT(s.map(nPT).join(', ') + ', ' + nPT(ans) + '! Vai sempre ' + (step > 0 ? 'mais ' : 'menos ') + nPT(Math.abs(step)) + '.')] },
      });
    },
    intro: () => ({ title: 'Sequências', say: [PT('Numa sequência, as coisas seguem uma ordem. Pequeno, médio, grande!')], cards: [{ html: '<div class="pat"><span class="it" style="font-size:28px">🦕</span><span class="it" style="font-size:44px">🦕</span><span class="it" style="font-size:62px">🦕</span></div>', say: [PT('Pequeno, médio, grande.')] }] }),
    family: 'Arrumar brinquedos do mais pequeno para o maior.',
  };

  // ---------- SUDOKU ----------
  function solveCount(grid, n, box, limit = 2) {
    let count = 0; const g = grid.map(r => r.slice());
    function ok(r, c, v) {
      for (let i = 0; i < n; i++) if (g[r][i] === v || g[i][c] === v) return false;
      if (box) { const br = r - (r % box[0]), bc = c - (c % box[1]); for (let i = 0; i < box[0]; i++) for (let j = 0; j < box[1]; j++) if (g[br + i][bc + j] === v) return false; }
      return true;
    }
    function rec(pos) {
      if (count >= limit) return;
      if (pos === n * n) { count++; return; }
      const r = Math.floor(pos / n), c = pos % n;
      if (g[r][c] !== null) { rec(pos + 1); return; }
      for (let v = 0; v < n; v++) if (ok(r, c, v)) { g[r][c] = v; rec(pos + 1); g[r][c] = null; }
    }
    rec(0); return count;
  }
  G.sudokuSolveCount = solveCount;
  const SUDOKU_SYMS6 = [['🦕', '🦖', '🥚', '🌴', '🌋', '🦴'], ['🔴', '🔵', '🟡', '🟢', '🟣', '🟠'], ['🐶', '🐱', '🐰', '🐻', '🐸', '🐵']];
  const SUDOKU_SYMS = [['🦕', '🦖', '🥚', '🌴'], ['🐶', '🐱', '🐰', '🐻'], ['🍎', '🍌', '🍇', '🍓'], ['🔴', '🔵', '🟡', '🟢']];
  const sud = {
    grelha: {
      name: 'Grelhas', maxTier: 7, tasks: 1,
      gen(r, t) {
        const n = t <= 2 ? 3 : t <= 5 ? 4 : 6; const box = n === 4 ? [2, 2] : n === 6 ? [2, 3] : null;
        const holes = [2, 4, 5, 8, 10, 14, 20][t - 1];
        let sol;
        if (n === 3) { const base = [0, 1, 2]; sol = [0, 1, 2].map(i => base.map(j => (i + j) % 3)); }
        else if (n === 6) sol = U.range(0, 5).map(rr => U.range(0, 5).map(c => (c + 3 * (rr % 2) + Math.floor(rr / 2)) % 6));
        else sol = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]];
        // permutações que preservam a validade
        const perm = U.shuffle(r, U.range(0, n - 1)); sol = sol.map(row => row.map(v => perm[v]));
        if (n === 3) { sol = U.shuffle(r, sol); const cp = U.shuffle(r, [0, 1, 2]); sol = sol.map(row => cp.map(c => row[c])); }
        else if (n === 6) {
          const rows = []; U.shuffle(r, [0, 1, 2]).forEach(b => U.shuffle(r, [0, 1]).forEach(k => rows.push(sol[b * 2 + k]))); sol = rows;
          const cols = []; U.shuffle(r, [0, 1]).forEach(st => U.shuffle(r, [0, 1, 2]).forEach(k => cols.push(st * 3 + k))); sol = sol.map(row => cols.map(c => row[c]));
        } else {
          const bands = U.shuffle(r, [0, 1]); const rows = []; bands.forEach(b => U.shuffle(r, [0, 1]).forEach(k => rows.push(sol[b * 2 + k]))); sol = rows;
          const stacks = U.shuffle(r, [0, 1]); const cols = []; stacks.forEach(s => U.shuffle(r, [0, 1]).forEach(k => cols.push(s * 2 + k))); sol = sol.map(row => cols.map(c => row[c]));
          if (r() < 0.5) sol = sol[0].map((_, c) => sol.map(row => row[c]));
        }
        const grid = sol.map(row => row.slice());
        const cells = U.shuffle(r, U.range(0, n * n - 1)); let removed = 0;
        for (const pos of cells) {
          if (removed >= holes) break;
          const rr = Math.floor(pos / n), cc = pos % n; const keep = grid[rr][cc];
          grid[rr][cc] = null;
          if (solveCount(grid, n, box) === 1) removed++; else grid[rr][cc] = keep;
        }
        const symbols = (n === 6 ? U.pick(r, SUDOKU_SYMS6) : U.pick(r, SUDOKU_SYMS)).slice(0, n);
        return { module: 'sudoku', n, box, symbols, grid, sol, say: [PT(n === 6 ? 'Sudoku grande! Cada figura aparece uma vez em cada linha, em cada coluna e em cada retângulo.' : n === 3 ? 'Completa a grelha. Em cada linha e em cada coluna, cada figura aparece só uma vez.' : 'Completa a grelha. Cada figura aparece uma vez em cada linha, em cada coluna e em cada quadrado.')], text: 'Completa a grelha', items: ['sud.grelha:' + n + 'x' + n] };
      },
      intro: t => ({
        title: t <= 2 ? 'O que é um sudoku?' : t >= 6 ? 'Sudoku grande' : 'Sudoku com quadrados',
        say: [PT(t <= 2 ? 'No sudoku, cada figura aparece só uma vez em cada linha, deitada, e em cada coluna, em pé. Se já lá está um dinossauro, não podemos pôr outro igual! Toca num espaço vazio e depois na figura.' : 'Agora a grelha é maior e tem quatro quadrados. Cada figura aparece uma vez em cada linha, em cada coluna, e também em cada quadrado.')],
        cards: [{ html: '<div class="mini-sud"><span>🦕</span><span>🦖</span><span>🥚</span><span>🦖</span><span>🥚</span><span>🦕</span><span>🥚</span><span>🦕</span><span class="pulse">🦖</span></div>', say: [PT('Nesta linha já há dinossauro verde e ovo. Falta o dinossauro vermelho!')] }],
      }),
      family: 'Jogar ao "não pode repetir": pôr 3 brinquedos diferentes em cada fila de uma grelha no chão.',
    },
  };

  // ---------- LETRAS ----------
  const VOWELS = ['A', 'E', 'I', 'O', 'U'];
  const CONS = ['B', 'C', 'D', 'F', 'G', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'];
  const letOpt = (L, lower) => ({ id: 'L' + L, html: `<span class="let">${lower ? L.toLowerCase() : L}</span>`, say: [PT(G.LETTER_NAMES[L])] });
  const firstLetter = w => w.id.normalize('NFD').replace(/[̀-ͯ]/g, '')[0].toUpperCase();
  const let_ = {};
  let_.reconhecimento = {
    name: 'Reconhecer letras', maxTier: 3,
    gen(r, t, ctx) {
      const pool = t === 1 ? VOWELS : VOWELS.concat(CONS);
      const f = focusOf(ctx, 'let.rec:'); const L = f.length ? f[0].split(':')[1] : U.pick(r, pool);
      const opts = U.shuffle(r, [L, ...U.sample(r, pool.filter(x => x !== L), t === 1 ? 2 : 3)]);
      return choice({ say: [PT('Toca na letra ' + G.LETTER_NAMES[L] + '.')], text: 'Toca na letra ' + (t === 3 ? L.toLowerCase() : L), stage: '', options: opts.map(x => letOpt(x, t === 3)), answer: 'L' + L, items: ['let.rec:' + L], explain: { say: [PT('Esta é a letra ' + G.LETTER_NAMES[L] + '.')] } });
    },
    intro: t => ({ title: 'As letras', say: [PT(t === 1 ? 'Estas são as vogais: á, é, i, ó, u. Toca em cada uma para ouvir o nome.' : 'Vamos conhecer mais letras. Toca para ouvir o nome de cada uma.')], cards: (t === 1 ? VOWELS : CONS.slice(0, 6)).map(L => ({ html: `<span class="let">${L}</span>`, say: [PT(G.LETTER_NAMES[L])] })) }),
    family: 'Procurar letras nas embalagens do supermercado ou nas matrículas.',
  };
  let_.maiusculas = {
    name: 'Maiúsculas e minúsculas', maxTier: 2, tasks: 1,
    gen(r, t) {
      const Ls = U.sample(r, t === 1 ? VOWELS : VOWELS.concat(CONS), t === 1 ? 3 : 4);
      return { module: 'match', say: [PT('Liga cada letra grande à letra pequena igual. Toca numa e depois na outra.')], text: 'Liga a grande à pequena', left: U.shuffle(r, Ls).map(L => ({ id: L, html: `<span class="let">${L}</span>`, say: [PT(G.LETTER_NAMES[L])] })), right: U.shuffle(r, Ls).map(L => ({ id: L, html: `<span class="let">${L.toLowerCase()}</span>`, say: [PT(G.LETTER_NAMES[L])] })), items: Ls.map(L => 'let.maj:' + L) };
    },
    intro: () => ({ title: 'Grande e pequena', say: [PT('Cada letra tem duas formas: a grande, maiúscula, e a pequena, minúscula. É a mesma letra!')], cards: ['A', 'E', 'B'].map(L => ({ html: `<span class="let">${L} ${L.toLowerCase()}</span>`, say: [PT(G.LETTER_NAMES[L])] })) }),
    family: 'Escrever o nome com letras grandes e pequenas e encontrar as iguais.',
  };
  let_.inicial = {
    name: 'Letra inicial', maxTier: 2,
    gen(r, t, ctx) {
      const pool = G.WORDS.filter(w => !w.id.startsWith('h') && !w.id.startsWith('q'));
      const f = focusOf(ctx, 'let.ini:');
      const w = f.length && G.WORD[f[0].split(':')[1]] ? G.WORD[f[0].split(':')[1]] : U.pick(r, pool);
      const L = firstLetter(w);
      const opts = U.shuffle(r, [L, ...U.sample(r, VOWELS.concat(CONS).filter(x => x !== L), t === 1 ? 2 : 3)]);
      return choice({ say: [PT('Com que letra começa ' + w.id + '?')], text: 'Com que letra começa?', stage: emo(w.e, 'huge'), stageSay: [PT(w.id)], options: opts.map(x => letOpt(x)), answer: 'L' + L, items: ['let.ini:' + w.id], explain: { say: [PT(w.id + ' começa com a letra ' + G.LETTER_NAMES[L] + '.')] } });
    },
    intro: () => ({ title: 'A primeira letra', say: [PT('Cada palavra começa com uma letra. Gato começa com guê. Bola começa com bê.')], cards: [{ html: emo('🐱', 'big') + '<span class="let">G</span>', say: [PT('gato, guê')] }, { html: emo('⚽', 'big') + '<span class="let">B</span>', say: [PT('bola, bê')] }] }),
    family: 'Jogo do "Eu vejo uma coisa que começa por…".',
  };
  let_.tracado = {
    name: 'Traçar letras', maxTier: 3, tasks: 2,
    gen(r, t, ctx) {
      const pool = t === 1 ? VOWELS : t === 2 ? ['L', 'T', 'F', 'H', 'M', 'N', 'V', 'P', 'B', 'D'] : VOWELS.concat(['l', 't', 'm', 'n', 'v', 'b', 'd']);
      const f = focusOf(ctx, 'let.tr:');
      const L = f.length ? f[0].split(':')[1] : U.pick(r, pool);
      const lower = t === 3 && L === L.toUpperCase() && VOWELS.includes(L);
      const ch = lower ? L.toLowerCase() : L;
      return { module: 'trace', letter: ch, say: [PT('Com o dedo, desenha a letra ' + G.LETTER_NAMES[ch.toUpperCase()] + ' por cima do desenho.')], text: 'Desenha a letra', items: ['let.tr:' + L] };
    },
    intro: () => ({ title: 'Desenhar letras', say: [PT('Vamos desenhar letras com o dedo! Começa em cima e vai devagarinho por cima da letra clarinha.')], cards: [{ html: '<span class="let ghost">A</span>', say: [PT('á')] }] }),
    family: 'Desenhar letras na areia, na farinha ou com o dedo nas costas uns dos outros.',
  };

  const SPELL = { 1: ['sol', 'lua', 'uva', 'ovo', 'pato', 'gato', 'bola', 'mala', 'sapo', 'dado', 'bota', 'vaca', 'casa', 'mota', 'rato', 'gota', 'sino', 'cama', 'pera', 'fogo', 'neve', 'sumo'], 2: ['pato', 'gato', 'bola', 'sapo', 'dado', 'bota', 'vaca', 'casa', 'mota', 'cama', 'pera', 'sumo', 'peixe', 'chave', 'folha', 'leite', 'tomate', 'banana', 'cavalo', 'morango'] };
  let_.palavras = {
    name: 'Construir palavras', maxTier: 3, tasks: 2,
    gen(r, t, ctx) {
      const pool = t === 3 ? SPELL[2] : t === 2 ? SPELL[1].filter(w => w.length <= 4) : SPELL[1];
      const f = focusOf(ctx, 'let.pal:'); const id = f.length && G.WORD[f[0].split(':')[1]] ? f[0].split(':')[1] : U.pick(r, pool);
      const W = id.toUpperCase().split('');
      const given = W.map(() => t !== 1);
      if (t === 1) { const miss = r() < 0.6 ? 0 : U.int(r, 1, W.length - 1); W.forEach((_, i) => { given[i] = i !== miss; }); }
      else W.forEach((_, i) => { given[i] = false; });
      const need = W.filter((_, i) => !given[i]);
      const extra = U.sample(r, VOWELS.concat(CONS).filter(L => !W.includes(L)), t === 1 ? 2 : t === 2 ? 0 : 2);
      return { module: 'spell', word: id, letters: W, given, e: G.WORD[id].e, tiles: (() => { let tl, g = 0; do { tl = U.shuffle(r, need.concat(extra)); } while (g++ < 10 && need.length > 1 && tl.join('') === need.join('')); return tl; })(), say: [PT(t === 1 ? 'Que letra falta em ' + id + '?' : 'Forma a palavra ' + id + '. Toca nas letras pela ordem.')], text: t === 1 ? 'Que letra falta?' : 'Forma a palavra', items: ['let.pal:' + id] };
    },
    intro: () => ({ title: 'Construir palavras', say: [PT('As letras juntam-se para fazer palavras. Pê, á, tê, ó: pato! Vamos construir palavras com letras.')], cards: [{ html: emo('🦆', 'big') + '<div class="slots">' + 'PATO'.split('').map(L => `<span class="slot fill">${L}</span>`).join('') + '</div>', say: [PT('pato')] }] }),
    family: 'Escrever palavras curtas com letras magnéticas no frigorífico.',
  };

  // ---------- CONSCIÊNCIA FONOLÓGICA ----------
  const fon = {};
  const CLOSE_INI = { p: ['b'], b: ['p'], t: ['d'], d: ['t'], k: ['g'], g: ['k'], f: ['v'], v: ['f'], s: ['x', 'j'], x: ['s', 'j'], j: ['x'] };
  fon.som_inicial = {
    name: 'Som inicial', maxTier: 2,
    gen(r, t, ctx) {
      const usable = G.WORDS.filter(w => w.ini && !w.cl && w.ini !== 'R');
      const byIni = {}; usable.forEach(w => (byIni[w.ini] = byIni[w.ini] || []).push(w));
      const codes = Object.keys(byIni).filter(c => byIni[c].length >= 2);
      const f = focusOf(ctx, 'fon.ini:');
      const code = f.length && codes.includes(f[0].split(':')[1]) ? f[0].split(':')[1] : U.pick(r, codes);
      const [target, good] = U.sample(r, byIni[code], 2);
      const avoid = t === 1 ? [code, ...(CLOSE_INI[code] || [])] : [code];
      const others = U.sample(r, usable.filter(w => !avoid.includes(w.ini)), 10);
      const dis = []; for (const w of others) { if (dis.length >= (t === 1 ? 2 : 3)) break; if (!dis.some(d => d.ini === w.ini)) dis.push(w); }
      return choice({ say: [PT('Ouve:'), PT(target.id), PT('Qual começa com o mesmo som?')], text: 'Qual começa pelo mesmo som?', stage: emo(target.e, 'huge'), stageSay: [PT(target.id)], options: U.shuffle(r, [good, ...dis]).map(wordOpt), answer: 'w_' + good.id, items: ['fon.ini:' + code], explain: { say: [PT(target.id + '… ' + good.id + '. Começam com o mesmo som!')] } });
    },
    intro: () => ({ title: 'O primeiro som', say: [PT('As palavras começam com um som. Ouve: mmmala, mmmota. Começam as duas com o mesmo som! Toca nas imagens para ouvir.')], cards: ['mala', 'mota', 'macaco'].map(id => ({ html: emo(G.WORD[id].e, 'big'), say: [PT(id)] })) }),
    family: 'Jogo: dizer palavras que começam como o nome de cada pessoa da família.',
  };
  fon.rimas = {
    name: 'Rimas', maxTier: 2,
    gen(r, t, ctx) {
      const fam = {}; G.WORDS.filter(w => w.rime).forEach(w => (fam[w.rime] = fam[w.rime] || []).push(w));
      const rimes = Object.keys(fam).filter(k => fam[k].length >= 2);
      const f = focusOf(ctx, 'fon.rima:');
      const rime = f.length && rimes.includes(f[0].split(':')[1]) ? f[0].split(':')[1] : U.pick(r, rimes);
      const [target, good] = U.sample(r, fam[rime], 2);
      const dis = U.sample(r, G.WORDS.filter(w => w.rime !== rime && !w.id.endsWith(rime)), t === 1 ? 2 : 3);
      return choice({ say: [PT('Ouve:'), PT(target.id), PT('Qual rima com ' + target.id + '?')], text: 'Qual rima?', stage: emo(target.e, 'huge'), stageSay: [PT(target.id)], options: U.shuffle(r, [good, ...dis]).map(wordOpt), answer: 'w_' + good.id, items: ['fon.rima:' + rime], explain: { say: [PT(target.id + ', ' + good.id + '. Acabam com o mesmo som. Rimam!')] } });
    },
    intro: () => ({ title: 'Rimas', say: [PT('Duas palavras rimam quando acabam com o mesmo som. Gato, pato, rato! Toca para ouvir.')], cards: ['gato', 'pato', 'rato'].map(id => ({ html: emo(G.WORD[id].e, 'big'), say: [PT(id)] })) }),
    family: 'Inventar rimas no carro: pão, mão, cão…',
  };
  fon.silabas = {
    name: 'Sílabas', maxTier: 3,
    gen(r, t, ctx) {
      const maxS = [3, 4, 5][t - 1];
      const f = focusOf(ctx, 'fon.sil:');
      const w = f.length && G.WORD[f[0].split(':')[1]] ? G.WORD[f[0].split(':')[1]] : U.pick(r, G.WORDS.filter(x => x.syl.length <= maxS && (t < 3 || x.syl.length >= 2)));
      const n = w.syl.length;
      const opts = t === 1 ? [1, 2, 3] : t === 2 ? [1, 2, 3, 4] : [2, 3, 4, 5];
      return choice({ say: [PT('Ouve:'), PT(w.id), PT('Quantos bocadinhos tem? Bate palmas e toca nas bolinhas certas.')], text: 'Quantos bocadinhos?', stage: emo(w.e, 'huge'), stageSay: [PT(w.id)], options: opts.map(k => ({ id: 's' + k, html: dots(k), say: [PT(G.NUM_PT[k])] })), answer: 's' + n, items: ['fon.sil:' + w.id], explain: { say: [PT(w.syl.join('… ') + '. ' + (n === 1 ? 'Um bocadinho!' : G.NUM_PT[n] + ' bocadinhos!'))], syl: w.syl } });
    },
    intro: () => ({ title: 'Bocadinhos das palavras', say: [PT('As palavras dividem-se em bocadinhos. Sa… pa… to! Três palmas! Toca para ouvir.')], cards: [{ html: emo('👞', 'big') + dots(3), say: [PT('sa… pa… to')] }, { html: emo('⚽', 'big') + dots(2), say: [PT('bo… la')] }, { html: emo('☀️', 'big') + dots(1), say: [PT('sol')] }] }),
    family: 'Bater palmas aos bocadinhos dos nomes da família: A-fon-so!',
  };
  fon.juntar = {
    name: 'Juntar sílabas', maxTier: 2,
    gen(r, t, ctx) {
      const pool = G.WORDS.filter(w => w.syl.length >= 2 && w.syl.length <= (t === 1 ? 3 : 5));
      const f = focusOf(ctx, 'fon.junt:'); const w = f.length && G.WORD[f[0].split(':')[1]] ? G.WORD[f[0].split(':')[1]] : U.pick(r, pool);
      let dis = t === 2 ? G.WORDS.filter(x => x !== w && x.syl[0] === w.syl[0]) : [];
      dis = U.sample(r, dis, 1).concat(U.sample(r, G.WORDS.filter(x => x !== w && !dis.includes(x) && x.syl[0] !== w.syl[0]), 3)).slice(0, t === 1 ? 2 : 3);
      const parts = []; w.syl.forEach((sy, i) => { parts.push(PT(sy)); if (i < w.syl.length - 1) parts.push({ pause: 350 }); });
      return choice({ say: [PT('Ouve os bocadinhos e junta-os:')].concat(parts, [PT('Que palavra é?')]), text: 'Junta os bocadinhos', stage: `<div class="sylrow">${w.syl.map(() => '<span>?</span>').join('')}</div>`, stageSay: parts, options: U.shuffle(r, [w, ...dis]).map(wordOpt), answer: 'w_' + w.id, items: ['fon.junt:' + w.id], explain: { say: [PT(w.syl.join('… ') + '… ' + w.id + '!')], syl: w.syl } });
    },
    intro: () => ({ title: 'Juntar bocadinhos', say: [PT('Ouve os bocadinhos e junta-os para descobrir a palavra. Ba… na… na… banana!')], cards: [{ html: emo('🍌', 'big'), say: [PT('ba'), { pause: 300 }, PT('na'), { pause: 300 }, PT('na'), PT('banana!')] }] }),
    family: 'Dizer palavras aos bocadinhos ("sa-pa-to") e a criança adivinha.',
  };
  fon.discriminacao = {
    name: 'Discriminação auditiva', maxTier: 2, defaultPrio: 0, therapist: true,
    gen(r, t, ctx) {
      const pair = U.pick(r, G.MIN_PAIRS); const target = U.pick(r, pair);
      const opts = pair.map(id => G.WORD[id]);
      if (t === 2) opts.push(U.pick(r, G.WORDS.filter(w => !pair.includes(w.id))));
      return choice({ say: [PT('Ouve com atenção:'), PT(target), PT('Toca na imagem certa.')], text: 'Ouve e toca', stage: '', stageSay: [PT(target)], options: U.shuffle(r, opts).map(wordOpt), answer: 'w_' + target, items: ['fon.disc:' + pair.join('-')], explain: { say: [PT('Era ' + target + '. Ouve: ' + pair.join('… ') + '.')] } });
    },
    intro: () => ({ title: 'Ouvir com atenção', say: [PT('Algumas palavras são quase iguais! Pato e gato. Ouve bem o primeiro som.')], cards: ['pato', 'gato'].map(id => ({ html: emo(G.WORD[id].e, 'big'), say: [PT(id)] })) }),
    family: 'Jogo do "quase igual": o adulto diz duas palavras e a criança diz se são iguais.',
  };
  function soundSub(key) {
    const S = G.TARGET_SOUNDS[key];
    return {
      name: S.name, maxTier: 2, therapist: true, soundKey: key,
      gen(r, t, ctx) {
        const has = G.WORDS.filter(w => w.snd.includes(key));
        const clean = G.WORDS.filter(w => !w.snd.includes(key) && !S.close.some(c => w.snd.includes(c)) && w.ini !== key);
        const close = G.WORDS.filter(w => !w.snd.includes(key) && S.close.some(c => w.snd.includes(c)));
        const f = focusOf(ctx, 'fon.' + key + ':');
        const good = f.length && G.WORD[f[0].split(':')[1]] ? G.WORD[f[0].split(':')[1]] : U.pick(r, has);
        const dis = t === 1 ? U.sample(r, clean, 2) : [...U.sample(r, close, 1), ...U.sample(r, clean, 2)];
        return choice({
          say: [PT('Ouve o som:'), { rec: 'som_' + key, alt: [PT(S.tell)] }, PT('Qual destas palavras tem este som? Toca no altifalante para ouvir cada uma.')], text: 'Qual tem o som?',
          stage: `<div class="sound-badge">${key.toUpperCase()}</div>`, stageSay: [{ rec: 'som_' + key, alt: [PT(S.tell)] }],
          options: U.shuffle(r, [good, ...dis]).map(wordOpt), answer: 'w_' + good.id, items: ['fon.' + key + ':' + good.id],
          explain: { say: [PT('Ouve: ' + good.id + '. Tem o som!')] },
        });
      },
      intro: () => ({ title: S.name, say: [PT('Vamos treinar um som especial. Ouve:'), { rec: 'som_' + key, alt: [PT(S.tell)] }, PT('Ouve-o nestas palavras. Toca em cada uma.')], cards: S.exWords.map(id => ({ html: emo(G.WORD[id].e, 'big'), say: [PT(id)] })) }),
      family: 'Seguir os exercícios e palavras indicados pela terapeuta para o ' + S.name + '.',
    };
  }
  fon.som_lh = soundSub('lh'); fon.som_j = soundSub('j'); fon.som_x = soundSub('x');
  fon.repetir = {
    name: 'Ouvir e repetir', maxTier: 1, defaultPrio: 1, therapist: true,
    gen(r, t, ctx) {
      const keys = (ctx.activeSounds && ctx.activeSounds.length) ? ctx.activeSounds : null;
      const pool = keys ? G.WORDS.filter(w => keys.some(k => w.snd.includes(k))) : G.WORDS;
      const w = U.pick(r, pool.length ? pool : G.WORDS);
      return { module: 'repeat', word: w.id, e: w.e, say: [PT('Ouve e repete em voz alta:'), PT(w.id)], text: 'Ouve e repete', items: ['fon.rep:' + w.id], noScore: true };
    },
    intro: () => ({ title: 'Ouvir e repetir', say: [PT('Ouves a palavra e repetes em voz alta, devagarinho. Ninguém está a gravar, é só para treinar! Um adulto pode ajudar.')], cards: [] }),
    family: 'Repetir em casa as palavras indicadas pela terapeuta, sem pressão.',
  };

  // ---------- INGLÊS ----------
  const ing = {};
  function vocabSub(cat, label) {
    return {
      name: label, maxTier: 3, isVocab: cat,
      gen(r, t, ctx) {
        const all = G.EN_VOCAB[cat]; const mixed = [].concat(...Object.entries(G.EN_VOCAB).filter(([k]) => k !== 'emocoes').map(([, v]) => v));
        const pool = t === 1 ? all.slice(0, 5) : all;
        const f = focusOf(ctx, 'ing.w:');
        const focusW = f.map(x => x.split(':')[1]).find(en => pool.some(p => p.en === en));
        const w = focusW ? pool.find(p => p.en === focusW) : U.pick(r, pool);
        const opts = U.shuffle(r, [w, ...U.sample(r, (t === 3 ? mixed : pool).filter(p => p !== w && p.en !== w.en), t === 1 ? 2 : t === 2 ? 3 : 5)]);
        return choice({ say: t === 3 ? [EN('Find the ' + w.en)] : [PT('Ouve e toca em:'), EN(w.en)], text: 'Ouve e toca', stage: '', stageSay: [EN(w.en)], options: opts.map(p => ({ id: 'e_' + p.en, html: emo(p.e, 'big'), say: [EN(p.en)] })), answer: 'e_' + w.en, items: ['ing.w:' + w.en], explain: { say: [EN(w.en), PT('quer dizer ' + w.pt + '.')] } });
      },
      intro: t => {
        const all = G.EN_VOCAB[cat]; const words = t === 1 ? all.slice(0, 5) : t === 2 ? all.slice(5) : all;
        return { title: 'New words!', say: [PT('Vamos aprender palavras em inglês. Toca em cada imagem para ouvir.')], cards: words.map(p => ({ html: emo(p.e, 'big') + `<small>${p.pt}</small>`, say: [EN(p.en), PT(p.pt)] })) };
      },
      family: 'Dizer em inglês os nomes de ' + label.toLowerCase() + ' que aparecem em livros ou na rua.',
    };
  }
  ing.animais = vocabSub('animais', 'Animais'); ing.alimentos = vocabSub('alimentos', 'Alimentos'); ing.transportes = vocabSub('transportes', 'Transportes');
  ing.corpo = vocabSub('corpo', 'Corpo'); ing.brinquedos = vocabSub('brinquedos', 'Brinquedos'); ing.familia = vocabSub('familia', 'Família'); ing.roupa = vocabSub('roupa', 'Roupa');
  ing.cores = {
    name: 'Cores', maxTier: 2,
    gen(r, t, ctx) {
      const pool = t === 1 ? G.EN_COLORS.slice(0, 4) : G.EN_COLORS;
      const f = focusOf(ctx, 'ing.cor:'); const fc = f.length && pool.find(c => c.en === f[0].split(':')[1]);
      const c = fc || U.pick(r, pool);
      const opts = U.shuffle(r, [c, ...U.sample(r, pool.filter(x => x !== c), t === 1 ? 2 : 3)]);
      const say = t === 1 ? [PT('Toca no balão'), EN(c.en)] : [EN('Find the ' + c.en + ' balloon')];
      return choice({ say, text: 'Find the balloon', stage: '', stageSay: say.filter(s => s.l === 'en'), options: opts.map(x => ({ id: 'c_' + x.en, html: balloon(x.c), say: [EN(x.en)] })), answer: 'c_' + c.en, items: ['ing.cor:' + c.en], explain: { say: [EN(c.en), PT('é ' + c.pt + '.')] } });
    },
    intro: t => { const cs = t === 1 ? G.EN_COLORS.slice(0, 4) : G.EN_COLORS.slice(4); return { title: 'Colours!', say: [PT('Vamos aprender as cores em inglês. Toca em cada balão.')], cards: cs.map(c => ({ html: balloon(c.c, 44) + `<small>${c.pt}</small>`, say: [EN(c.en), PT(c.pt)] })) }; },
    family: 'Jogo "I spy something red" em casa, apontando para objetos de cada cor.',
  };
  ing.numeros = {
    name: 'Números', maxTier: 2,
    gen(r, t, ctx) {
      const max = t === 1 ? 5 : 10;
      const f = focusOf(ctx, 'ing.num:'); const n = f.length ? +f[0].split(':')[1] : U.int(r, 1, max);
      const e = t === 1 ? '🎈' : '⭐'; const noun = t === 1 ? (n === 1 ? 'balloon' : 'balloons') : (n === 1 ? 'star' : 'stars');
      const set = new Set([n]); while (set.size < 3) set.add(U.int(r, 1, max));
      const say = t === 1 ? [PT('Encontra'), EN(G.NUM_EN[n] + ' ' + noun)] : [EN('Find ' + G.NUM_EN[n] + ' ' + noun)];
      return choice({ say, text: 'Find…', stage: '', stageSay: say.filter(s => s.l === 'en'), options: U.shuffle(r, [...set]).map(k => ({ id: 'k' + k, html: grp(e, k, 'small'), say: [EN(G.NUM_EN[k])] })), answer: 'k' + n, items: ['ing.num:' + n], wide: true, explain: { say: [EN(G.NUM_EN[n]), PT('quer dizer ' + G.NUM_PT[n] + '.')] } });
    },
    intro: t => ({ title: 'Numbers!', say: [PT('Vamos contar em inglês! Toca em cada número.')], cards: U.range(t === 1 ? 1 : 6, t === 1 ? 5 : 10).map(n => ({ html: numH(n), say: [EN(G.NUM_EN[n]), PT(G.NUM_PT[n])] })) }),
    family: 'Contar em inglês os degraus da escada: one, two, three…',
  };
  ing.emocoes = {
    name: 'Emoções', maxTier: 2,
    gen(r, t, ctx) {
      const pool = t === 1 ? G.EN_VOCAB.emocoes.slice(0, 4) : G.EN_VOCAB.emocoes;
      const f = focusOf(ctx, 'ing.emo:'); const w = (f.length && pool.find(p => p.en === f[0].split(':')[1])) || U.pick(r, pool);
      const opts = U.shuffle(r, [w, ...U.sample(r, pool.filter(p => p !== w), t === 1 ? 2 : 3)]);
      const say = t === 1 ? [PT('Toca na cara'), EN(w.en)] : [EN('I am ' + w.en)];
      return choice({ say, text: 'How do I feel?', stage: '', stageSay: say.filter(s => s.l === 'en'), options: opts.map(p => ({ id: 'e_' + p.en, html: emo(p.e, 'big'), say: [EN(p.en)] })), answer: 'e_' + w.en, items: ['ing.emo:' + w.en], explain: { say: [EN(w.en), PT('quer dizer ' + w.pt + '.')] } });
    },
    intro: t => { const ws = t === 1 ? G.EN_VOCAB.emocoes.slice(0, 4) : G.EN_VOCAB.emocoes.slice(4); return { title: 'Feelings', say: [PT('Como nos sentimos? Toca em cada cara para ouvir em inglês.')], cards: ws.map(p => ({ html: emo(p.e, 'big') + `<small>${p.pt}</small>`, say: [EN(p.en), PT(p.pt)] })) }; },
    family: 'Ao deitar, dizer como se sentiu o dia em inglês: happy, tired…',
  };
  const POS = { on: { pt: 'em cima', css: 'top:2%;left:34%' }, under: { pt: 'debaixo', css: 'top:58%;left:34%' }, 'next to': { pt: 'ao lado', css: 'top:40%;left:68%' } };
  const ANIMALS_PL = [['cat', 'cats', '🐱'], ['dog', 'dogs', '🐶'], ['duck', 'ducks', '🦆'], ['pig', 'pigs', '🐷'], ['bird', 'birds', '🐦']];
  ing.compreensao = {
    name: 'Compreensão oral', maxTier: 3,
    gen(r, t, ctx) {
      if (t === 3) {
        const [c1, c2] = U.sample(r, G.EN_COLORS.slice(0, 6), 2); const n = U.int(r, 2, 4); const m = n === 2 ? 3 : n - 1;
        const g = (c, k) => `<div class="grp small">${U.range(1, k).map(() => balloon(c.c, 38)).join('')}</div>`;
        const say = [EN('Find ' + G.NUM_EN[n] + ' ' + c1.en + ' balloons')];
        return choice({ say, text: 'Listen and find', stage: '', stageSay: say, options: U.shuffle(r, [{ id: 'ok', html: g(c1, n) }, { id: 'c', html: g(c2, n) }, { id: 'n', html: g(c1, m) }]), answer: 'ok', items: ['ing.comp:num-cor'], wide: true, explain: { say: [EN(G.NUM_EN[n] + ' ' + c1.en + ' balloons'), PT('quer dizer ' + G.NUM_PT[n] + ' balões ' + c1.pt.replace(/o$/, 'os').replace('azul', 'azuis').replace('verde', 'verdes') + '.')] } });
      }
      if (t === 1) {
        const [a, b] = U.sample(r, ANIMALS_PL, 2); const n = U.int(r, 2, 4); const m = n === 2 ? 3 : n - 1;
        const opts = [{ id: 'ok', html: grp(a[2], n, 'small') }, { id: 'n', html: grp(a[2], m, 'small') }, { id: 'a', html: grp(b[2], n, 'small') }];
        const say = [EN('Find ' + G.NUM_EN[n] + ' ' + a[1])];
        return choice({ say, text: 'Listen and find', stage: '', stageSay: say, options: U.shuffle(r, opts), answer: 'ok', items: ['ing.comp:num-animal'], wide: true, explain: { say: [EN(G.NUM_EN[n] + ' ' + a[1]), PT('quer dizer ' + G.NUM_PT[n] + ' ' + (G.EN_VOCAB.animais.find(x => x.en === a[0]) || { pt: '' }).pt + 's.')] } });
      }
      const a = U.pick(r, ANIMALS_PL); const rel = U.pick(r, Object.keys(POS));
      const scene = k => `<div class="scene"><span class="chair">🪑</span><span class="who" style="${POS[k].css}">${a[2]}</span></div>`;
      const say = [EN('The ' + a[0] + ' is ' + rel + ' the chair')];
      return choice({ say, text: 'Listen and find', stage: '', stageSay: say, options: U.shuffle(r, Object.keys(POS)).map(k => ({ id: 'p_' + k, html: scene(k) })), answer: 'p_' + rel, items: ['ing.pos:' + rel], wide: true, explain: { say: [EN(rel), PT('quer dizer ' + POS[rel].pt + '.')] } });
    },
    intro: t => t === 3 ? { title: 'Number + colour', say: [PT('Agora ouves o número e a cor. Find two red balloons: encontra dois balões vermelhos.')], cards: [{ html: `<div class="grp small">${balloon('#e53935', 26)}${balloon('#e53935', 26)}</div>`, say: [EN('two red balloons')] }] }
      : t === 1 ? { title: 'Listen!', say: [PT('Agora ouvimos frases em inglês. Find two cats quer dizer: encontra dois gatos.')], cards: [{ html: grp('🐱', 2, 'small'), say: [EN('two cats')] }] }
      : { title: 'On, under, next to', say: [PT('On é em cima. Under é debaixo. Next to é ao lado. Toca para ouvir.')], cards: Object.keys(POS).map(k => ({ html: `<div class="scene"><span class="chair">🪑</span><span class="who" style="${POS[k].css}">🐱</span></div>`, say: [EN(k), PT(POS[k].pt)] })) },
    family: 'Dar instruções simples em inglês durante uma brincadeira: "put the teddy on the chair".',
  };
  ing.palavras = {
    name: 'Palavras escritas', maxTier: 1, reading: true,
    gen(r) {
      const pool = [].concat(G.EN_VOCAB.animais.slice(0, 6), G.EN_VOCAB.alimentos.slice(0, 4));
      const w = U.pick(r, pool); const opts = U.shuffle(r, [w, ...U.sample(r, pool.filter(p => p !== w), 2)]);
      return choice({ say: [PT('Lê a palavra e toca na imagem certa.')], text: 'Lê e toca', stage: `<div class="word">${w.en}</div>`, stageSay: [EN(w.en)], options: opts.map(p => ({ id: 'e_' + p.en, html: emo(p.e, 'big') })), answer: 'e_' + w.en, items: ['ing.read:' + w.en], explain: { say: [EN(w.en)] } });
    },
    intro: () => ({ title: 'Read!', say: [PT('Agora as palavras aparecem escritas. Toca para ouvir.')], cards: G.EN_VOCAB.animais.slice(0, 3).map(p => ({ html: `<div class="word">${p.en}</div>` + emo(p.e), say: [EN(p.en)] })) }),
    family: 'Fazer cartões com palavras em inglês e o desenho correspondente.',
  };

  // ---------- PERCEÇÃO VISUAL ----------
  const vis = {};
  vis.intruso = {
    name: 'Qual é diferente', maxTier: 4,
    gen(r, t) {
      const cats = Object.keys(G.CATEGORIES);
      let items, odd, say;
      if (t === 1 || t === 3 || t === 4) {
        const n = t === 4 ? 9 : t === 3 ? 6 : 4;
        let a, b;
        if (t === 1) { const [c1, c2] = U.sample(r, cats, 2); a = U.pick(r, G.CATEGORIES[c1]); b = U.pick(r, G.CATEGORIES[c2]); }
        else { const p = U.shuffle(r, U.pick(r, G.SUBTLE)); a = p[0]; b = p[1]; }
        items = Array(n).fill(a); odd = U.int(r, 0, n - 1); items[odd] = b; say = 'Qual é diferente dos outros?';
      } else {
        const [c1, c2] = U.sample(r, cats, 2); items = U.sample(r, G.CATEGORIES[c1], 5); odd = U.int(r, 0, 5); items.splice(odd, 0, U.pick(r, G.CATEGORIES[c2])); say = 'Qual não pertence a este grupo?';
      }
      return choice({ say: [PT(say)], text: say, stage: '', options: items.map((e, i) => ({ id: 'i' + i, html: emo(e, 'big') })), answer: 'i' + odd, items: ['vis.int:' + t], grid: items.length > 6 ? 3 : 0, explain: { say: [PT(t === 2 ? 'Este é de outra família!' : 'Olha bem: este é diferente.')] } });
    },
    intro: () => ({ title: 'O intruso', say: [PT('Num grupo há um que não é igual aos outros. Procura-o com os olhos de detetive!')], cards: [{ html: '<div class="pat"><span class="it">🍎</span><span class="it">🍎</span><span class="it pulse">🚗</span><span class="it">🍎</span></div>', say: [PT('O carro é diferente!')] }] }),
    family: 'Pôr na mesa três colheres e um garfo: qual é diferente?',
  };
  vis.iguais = {
    name: 'Encontrar o igual', maxTier: 3,
    gen(r, t) {
      const pool = [].concat(...Object.values(G.CATEGORIES));
      const len = t; const model = U.sample(r, pool, len);
      const opts = [model.slice()];
      if (t === 1) U.sample(r, pool.filter(x => x !== model[0]), 2).forEach(x => opts.push([x]));
      else {
        opts.push(model.slice().reverse().join() === model.join() ? [model[0], U.pick(r, pool)] : model.slice().reverse());
        const ch = model.slice(); ch[U.int(r, 0, len - 1)] = U.pick(r, pool.filter(x => !model.includes(x))); opts.push(ch);
        if (t === 3) { const sw = model.slice(); [sw[0], sw[1]] = [sw[1], sw[0]]; if (sw.join() !== model.join()) opts.push(sw); }
      }
      const uniq = []; opts.forEach(o => { if (!uniq.some(u => u.join() === o.join())) uniq.push(o); });
      return choice({ say: [PT('Olha para o modelo. Encontra o que é igual.')], text: 'Encontra o igual', stage: `<div class="model">${model.map(e => `<span>${e}</span>`).join('')}</div>`, options: U.shuffle(r, uniq.map((o, i) => ({ id: 'o' + (i === 0 ? 'k' : i), html: `<div class="combo">${o.map(e => `<span>${e}</span>`).join('')}</div>` }))), answer: 'ok', items: ['vis.igu:' + t], explain: { say: [PT('Compara um de cada vez, da esquerda para a direita.')] } });
    },
    intro: () => ({ title: 'Igual ao modelo', say: [PT('Olha bem para o modelo lá em cima e procura o que é exatamente igual, pela mesma ordem.')], cards: [{ html: '<div class="combo"><span>🐱</span><span>🍎</span></div>', say: [PT('Gato e maçã.')] }] }),
    family: 'Copiar uma pequena fila de brinquedos feita por um adulto.',
  };
  vis.escondidos = {
    name: 'Objetos escondidos', maxTier: 4, tasks: 1,
    gen(r, t) { return hiddenScene(r, t, 'vis.esc:' + t); },
    intro: () => ({ title: 'Detetive!', say: [PT('Há coisas escondidas no desenho. Procura com atenção e toca em cada uma. Em cima aparece quantas faltam.')], cards: [] }),
    family: 'Esconder 3 brinquedos pequenos numa sala e procurar juntos.',
  };
  function hiddenScene(r, t, item, forceTarget) {
    const cfg = [{ k: 3, d: 6, s: 56 }, { k: 4, d: 14, s: 46 }, { k: 5, d: 24, s: 38 }, { k: 6, d: 34, s: 32 }][t - 1];
    const pair = U.pick(r, G.SUBTLE);
    const target = forceTarget || pair[0];
    const distractPool = ['🌴', '🌿', '🪨', '🌸', '🍄', '🐌', '🦋', '🌳', '🍂', '🌼', '🐞', '🪵'].filter(x => x !== target);
    const cols = Math.ceil(Math.sqrt((cfg.k + cfg.d) * 1.6)), rows = Math.ceil((cfg.k + cfg.d) / cols);
    const slots = U.shuffle(r, U.range(0, cols * rows - 1)).slice(0, cfg.k + cfg.d);
    const scene = slots.map((s, i) => {
      const isT = i < cfg.k;
      const e = isT ? target : (t >= 3 && i < cfg.k + (t === 4 ? 6 : 3) && !forceTarget ? pair[1] : U.pick(r, distractPool));
      return { id: 'h' + i, e, t: isT, x: ((s % cols) + 0.15 + r() * 0.7) / cols * 100, y: (Math.floor(s / cols) + 0.15 + r() * 0.7) / rows * 100, rot: U.int(r, -25, 25), s: cfg.s };
    });
    return { module: 'findall', target, count: cfg.k, scene: U.shuffle(r, scene), say: [PT('Encontra todos os ' + (forceTarget === '🥚' ? 'ovos' : 'iguais a este') + '! São ' + G.NUM_PT[cfg.k] + '.')], text: 'Encontra todos', items: [item] };
  }
  G.hiddenScene = hiddenScene;
  vis.diferencas = {
    name: 'Diferenças', maxTier: 4, tasks: 1,
    gen(r, t) {
      const [cols, rows, k] = [[3, 2, 2], [3, 3, 3], [4, 3, 4], [4, 4, 5]][t - 1];
      const pool = [].concat(G.CATEGORIES.animais, G.CATEGORIES.frutos, G.CATEGORIES.dinos);
      const left = U.sample(r, pool, cols * rows);
      const right = left.slice(); const diffs = U.sample(r, U.range(0, left.length - 1), k);
      diffs.forEach(i => {
        const sub = G.SUBTLE.find(p => p.includes(left[i]));
        right[i] = t >= 3 && sub ? sub.find(x => x !== left[i]) : (r() < 0.25 ? '' : U.pick(r, pool.filter(x => !left.includes(x))));
      });
      return { module: 'diff', cols, left, right, diffs, say: [PT('Os dois desenhos parecem iguais, mas há ' + G.NUM_PT[k] + ' diferenças. Toca nelas no desenho da direita.')], text: 'Encontra as diferenças', items: ['vis.dif:' + t] };
    },
    intro: () => ({ title: 'Diferenças', say: [PT('Compara os dois desenhos. Quando vires uma coisa que mudou, toca nela no desenho da direita.')], cards: [] }),
    family: 'Jogo: um adulto muda uma coisa na sala e a criança descobre o quê.',
  };

  // ---------- REGISTO ----------
  const COMPS = [
    ['mat', 'Matemática', '🔢', '#ff8f00', mat],
    ['fon', 'Sons e palavras', '👂', '#8e24aa', fon],
    ['ing', 'Inglês', '🇬🇧', '#1e88e5', ing],
    ['vis', 'Olhos de detetive', '🔍', '#00897b', vis],
    ['log', 'Lógica', '🧩', '#e53935', log],
    ['let', 'Letras', '🔤', '#3949ab', let_],
    ['sud', 'Sudoku', '🟩', '#43a047', sud],
  ];
  const Cat = { version: '1.1.0', comps: {}, subs: {}, compOrder: [] };
  for (const [id, name, icon, color, subs] of COMPS) {
    Cat.comps[id] = { id, name, icon, color, subs: [] };
    Cat.compOrder.push(id);
    for (const [k, def] of Object.entries(subs)) {
      const sid = id + '.' + k;
      Cat.subs[sid] = Object.assign({ id: sid, comp: id, tasks: 3, defaultPrio: def.reading ? 0 : 2 }, def);
      Cat.comps[id].subs.push(sid);
    }
  }
  // Minijogos especiais
  Cat.minigames = {
    snake: { id: 'snake', name: 'Cobra dos ovos', icon: '🐍' },
    memory: { id: 'memory', name: 'Memória dos dinos', icon: '🃏' },
    eggs: { id: 'eggs', name: 'Caça aos ovos', icon: '🥚' },
  };
  Cat.register = function (compId, def) { /* ponto de extensão para futuras competências */
    Cat.comps[compId] = Object.assign({ id: compId, subs: [] }, def.comp);
    if (!Cat.compOrder.includes(compId)) Cat.compOrder.push(compId);
    for (const [k, s] of Object.entries(def.subs)) { const sid = compId + '.' + k; Cat.subs[sid] = Object.assign({ id: sid, comp: compId, tasks: 3, defaultPrio: 2 }, s); Cat.comps[compId].subs.push(sid); }
  };
  Cat.html = { emo, grp, balloon, numH };
  G.Cat = Cat;
})();
