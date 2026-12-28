/* Mais jogos (pt-PT), a partir de cartões de perguntas e livros de atividades:
   perguntas do dia a dia, contar na cena, formas, direção, somar e ligar, a sombra certa, labirinto circular. */
'use strict';
(function () {
  const U = G.U, PT = G.PT, Cat = G.Cat;
  const { emo, grp, numH } = Cat.html;
  const NUM = n => G.NUM_PT[n] || String(n);
  function addSub(comp, key, def) {
    const sid = comp + '.' + key;
    Cat.subs[sid] = Object.assign({ id: sid, comp, tasks: 3, defaultPrio: 2 }, def);
    if (!Cat.comps[comp].subs.includes(sid)) Cat.comps[comp].subs.push(sid);
  }
  Cat.version = '1.3.0';
  const opt = (e, name, id) => ({ id: id || 'q_' + name, html: emo(e, 'big'), say: [PT(name)] });

  // ---------- Nova competência: Descobrir o mundo ----------
  Cat.comps.mundo = { id: 'mundo', name: 'Descobrir o mundo', icon: '🌍', color: '#00838f', subs: [] };
  if (!Cat.compOrder.includes('mundo')) Cat.compOrder.push('mundo');

  // [pergunta, imagem da cena, resposta [emoji, nome], erradas [[emoji, nome], ...]]
  const Q1 = [
    ['Qual é o animal que nos dá a lã?', '🧶', ['🐑', 'ovelha'], [['🐴', 'cavalo'], ['🐷', 'porco']]],
    ['Qual é o animal que nos dá o leite?', '🥛', ['🐄', 'vaca'], [['🐔', 'galinha'], ['🐟', 'peixe']]],
    ['Que animal põe ovos?', '🥚', ['🐔', 'galinha'], [['🐶', 'cão'], ['🐱', 'gato']]],
    ['Qual é o animal que faz o mel?', '🍯', ['🐝', 'abelha'], [['🦋', 'borboleta'], ['🐞', 'joaninha']]],
    ['O que usas para pesar?', '🍎', ['⚖️', 'balança'], [['📏', 'régua'], ['🌡️', 'termómetro']]],
    ['O que usas para medir o comprimento?', '✏️', ['📏', 'régua'], [['⚖️', 'balança'], ['⏰', 'relógio']]],
    ['O que usas para cortar papel?', '📄', ['✂️', 'tesoura'], [['🖌️', 'pincel'], ['🥄', 'colher']]],
    ['O que usas quando chove?', '🌧️', ['☂️', 'guarda-chuva'], [['🕶️', 'óculos de sol'], ['🧤', 'luvas']]],
    ['O que usas para ver as horas?', '🕗', ['⏰', 'relógio'], [['📏', 'régua'], ['🔑', 'chave']]],
    ['Com que parte do corpo ouvimos?', '🎵', ['👂', 'orelha'], [['👃', 'nariz'], ['✋', 'mão']]],
    ['Com que parte do corpo cheiramos as flores?', '🌸', ['👃', 'nariz'], [['👂', 'orelha'], ['🦶', 'pé']]],
    ['Com que parte do corpo vemos?', '🌈', ['👁️', 'olho'], [['👂', 'orelha'], ['👄', 'boca']]],
    ['Qual destes voa no céu?', '☁️', ['✈️', 'avião'], [['🚗', 'carro'], ['🚂', 'comboio']]],
    ['Qual destes anda nos carris?', '🛤️', ['🚂', 'comboio'], [['🚗', 'carro'], ['⛵', 'barco']]],
    ['Qual destes anda no mar?', '🌊', ['⛵', 'barco'], [['🚌', 'autocarro'], ['🚲', 'bicicleta']]],
    ['Qual é o carro dos bombeiros?', '🔥', ['🚒', 'carro dos bombeiros'], [['🚓', 'carro da polícia'], ['🚕', 'táxi']]],
    ['O que vês no céu à noite?', '🌃', ['🌙', 'lua'], [['☀️', 'sol'], ['🌈', 'arco-íris']]],
    ['Qual destes está muito frio?', '🥶', ['🧊', 'gelo'], [['🔥', 'fogo'], ['☕', 'café quente']]],
    ['Qual destes está quente?', '🥵', ['🔥', 'fogo'], [['❄️', 'neve'], ['🧊', 'gelo']]],
    ['Qual destes é um fruto?', '🧺', ['🍎', 'maçã'], [['🥕', 'cenoura'], ['🧀', 'queijo']]],
    ['Qual é o animal maior?', '📏', ['🐘', 'elefante'], [['🐭', 'rato'], ['🐱', 'gato']]],
    ['Qual é o animal mais lento?', '🐢', ['🐌', 'caracol'], [['🐆', 'chita'], ['🐎', 'cavalo']]],
    ['Onde vive o peixe?', '🐟', ['🌊', 'água'], [['🌳', 'árvore'], ['🏜️', 'deserto']]],
    ['O que usas para lavar os dentes?', '🦷', ['🪥', 'escova de dentes'], [['🧽', 'esponja'], ['🥄', 'colher']]],
    ['O que calças nos pés?', '🦶', ['👟', 'sapatilhas'], [['🧤', 'luvas'], ['🎩', 'chapéu']]],
    ['O que pões nas mãos quando está frio?', '❄️', ['🧤', 'luvas'], [['👟', 'sapatilhas'], ['🕶️', 'óculos de sol']]],
    ['Que animal faz "miau"?', '🔊', ['🐱', 'gato'], [['🐶', 'cão'], ['🐮', 'vaca']]],
    ['Que animal faz "ão ão"?', '🔊', ['🐶', 'cão'], [['🐱', 'gato'], ['🐑', 'ovelha']]],
    ['Que animal faz "mu"?', '🔊', ['🐮', 'vaca'], [['🐷', 'porco'], ['🐔', 'galinha']]],
    ['Que animal faz "cocorocó"?', '🌅', ['🐓', 'galo'], [['🦆', 'pato'], ['🐱', 'gato']]],
  ];
  const Q2 = [
    ['De onde vem a maçã?', '🍎', ['🌳', 'árvore'], [['🌊', 'mar'], ['🐄', 'vaca']]],
    ['Onde vive o pinguim?', '🐧', ['🧊', 'gelo'], [['🏜️', 'deserto'], ['🌴', 'praia tropical']]],
    ['Qual destes animais vive no deserto?', '🏜️', ['🐪', 'camelo'], [['🐧', 'pinguim'], ['🐟', 'peixe']]],
    ['Do que precisa uma planta para crescer?', '🌱', ['💧', 'água'], [['🍫', 'chocolate'], ['🧸', 'peluche']]],
    ['Qual destes é um legume?', '🥗', ['🥕', 'cenoura'], [['🍌', 'banana'], ['🍇', 'uvas']]],
    ['Qual é o animal mais rápido?', '💨', ['🐆', 'chita'], [['🐢', 'tartaruga'], ['🐌', 'caracol']]],
    ['Qual é o animal que tem tromba?', '👃', ['🐘', 'elefante'], [['🦒', 'girafa'], ['🦁', 'leão']]],
    ['Qual tem o pescoço mais comprido?', '📏', ['🦒', 'girafa'], [['🐘', 'elefante'], ['🐷', 'porco']]],
    ['O que vês no inverno?', '❄️', ['⛄', 'boneco de neve'], [['🏖️', 'praia'], ['🌻', 'girassol']]],
    ['O que usas para escrever?', '📒', ['✏️', 'lápis'], [['🍴', 'garfo'], ['🔑', 'chave']]],
    ['O que usas para comer a sopa?', '🍲', ['🥄', 'colher'], [['🍴', 'garfo'], ['✏️', 'lápis']]],
    ['Qual destes dá luz?', '🌑', ['💡', 'lâmpada'], [['📦', 'caixa'], ['🧸', 'peluche']]],
    ['O que usas para abrir a porta de casa?', '🚪', ['🔑', 'chave'], [['✂️', 'tesoura'], ['📏', 'régua']]],
    ['O que levas para a praia num dia de sol?', '🏖️', ['🕶️', 'óculos de sol'], [['🧤', 'luvas'], ['🧣', 'cachecol']]],
    ['Qual destes não é um animal?', '🔍', ['🌳', 'árvore'], [['🐶', 'cão'], ['🐸', 'sapo']]],
    ['Qual destes come cenouras?', '🥕', ['🐰', 'coelho'], [['🦁', 'leão'], ['🦈', 'tubarão']]],
  ];
  const QN = [ // perguntas de número
    ['Quantas patas tem uma galinha?', '🐔', 2, [4, 6]], ['Quantas patas tem um cão?', '🐶', 4, [2, 6]],
    ['Quantas rodas tem uma bicicleta?', '🚲', 2, [3, 4]], ['Quantas rodas tem um carro?', '🚗', 4, [2, 3]],
    ['Quantos olhos temos?', '👀', 2, [1, 3]], ['Quantos dedos tem uma mão?', '✋', 5, [4, 6]],
  ];
  addSub('mundo', 'perguntas', {
    name: 'Perguntas do dia a dia', maxTier: 2,
    gen(r, t, ctx) {
      if (t === 2 && r() < 0.3) {
        const q = U.pick(r, QN);
        return { module: 'choice', say: [PT(q[0])], text: q[0], stage: emo(q[1], 'huge'), options: U.shuffle(r, [q[2], ...q[3]]).map(v => ({ id: 'n' + v, html: numH(v), say: [PT(NUM(v))] })), answer: 'n' + q[2], items: ['mundo.q:' + q[0]], explain: { say: [PT('A resposta é ' + NUM(q[2]) + '.')] } };
      }
      const bank = t === 1 ? Q1 : Q1.concat(Q2, Q2);
      const q = U.pick(r, bank);
      const opts = U.shuffle(r, [opt(q[2][0], q[2][1], 'ok')].concat(q[3].map(([e, n]) => opt(e, n))));
      return { module: 'choice', say: [PT(q[0])], text: q[0], stage: emo(q[1], 'huge'), options: opts, answer: 'ok', items: ['mundo.q:' + q[0]], explain: { say: [PT('A resposta é: ' + q[2][1] + '.')] } };
    },
    intro: () => ({ title: 'Perguntas', say: [PT('Vou fazer-te perguntas sobre o mundo. Ouve bem e toca na imagem certa. Toca no altifalante para ouvir o nome de cada imagem.')], cards: [{ html: emo('🐑', 'big'), say: [PT('A ovelha dá-nos a lã.')] }] }),
    family: 'Fazer perguntas destas no supermercado ou no passeio: "de onde vem o leite?".',
  });

  // ---------- Contar na cena ----------
  const SCENES = [
    { bg: '🍽️', it: '🍒', q: 'Quantas cerejas estão no prato?', dis: ['🍓', '🫐'] },
    { bg: '🤡', it: '🎈', q: 'Quantos balões tem o palhaço?', dis: ['⭐', '🎁'] },
    { bg: '🌳', it: '🍎', q: 'Quantas maçãs tem a árvore?', dis: ['🍐', '🐦'] },
    { bg: '🌊', it: '🐟', q: 'Quantos peixes estão no mar?', dis: ['🐚', '🦀'] },
    { bg: '🌙', it: '⭐', q: 'Quantas estrelas estão no céu?', dis: ['☁️', '🪐'] },
    { bg: '🧺', it: '🥚', q: 'Quantos ovos estão no cesto?', dis: ['🍞', '🧀'] },
  ];
  addSub('mat', 'cena', {
    name: 'Contar na imagem', maxTier: 2,
    gen(r, t) {
      const sc = U.pick(r, SCENES); const n = t === 1 ? U.int(r, 2, 6) : U.int(r, 4, 10);
      const pos = []; const items = [];
      const place = () => { for (let k = 0; k < 60; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.38; const x = 50 + Math.cos(a) * d * 100, y = 52 + Math.sin(a) * d * 85; if (pos.every(([px, py]) => Math.hypot(px - x, py - y) > 13)) { pos.push([x, y]); return [x, y]; } } const p = [15 + r() * 70, 15 + r() * 70]; pos.push(p); return p; };
      for (let i = 0; i < n; i++) { const [x, y] = place(); items.push(`<span class="ci" style="left:${x}%;top:${y}%">${sc.it}</span>`); }
      if (t === 2) for (let i = 0; i < U.int(r, 2, 4); i++) { const [x, y] = place(); items.push(`<span class="ci" style="left:${x}%;top:${y}%">${U.pick(r, sc.dis)}</span>`); }
      const set = new Set([n]); while (set.size < 3) set.add(U.clamp(n + U.pick(r, [-2, -1, 1, 2]), 1, 12));
      return { module: 'choice', say: [PT(sc.q)], text: sc.q, stage: `<div class="cena"><span class="cbg">${sc.bg}</span>${U.shuffle(r, items).join('')}</div>`, options: U.shuffle(r, [...set]).map(v => ({ id: 'n' + v, html: numH(v), say: [PT(NUM(v))] })), answer: 'n' + n, items: ['mat.cena:' + sc.it + n], explain: { say: [PT('Conta só esses, um de cada vez. São ' + NUM(n) + '.')] } };
    },
    intro: () => ({ title: 'Contar na imagem', say: [PT('Olha bem para a imagem e conta só o que a pergunta pede. Os outros não contam!')], cards: [{ html: '<div class="cena mini"><span class="cbg">🍽️</span><span class="ci" style="left:40%;top:45%">🍒</span><span class="ci" style="left:60%;top:55%">🍒</span></div>', say: [PT('Duas cerejas.')] }] }),
    family: 'Contar objetos de uma cor na sala: "quantas coisas vermelhas vês?".',
  });

  // ---------- Formas ----------
  const SHAPES = {
    circulo: { n: 'círculo', sides: 0, svg: c => `<circle cx="40" cy="40" r="30" fill="${c}"/>` },
    triangulo: { n: 'triângulo', sides: 3, svg: c => `<polygon points="40,8 74,70 6,70" fill="${c}"/>` },
    quadrado: { n: 'quadrado', sides: 4, svg: c => `<rect x="12" y="12" width="56" height="56" fill="${c}"/>` },
    retangulo: { n: 'retângulo', sides: 4, svg: c => `<rect x="4" y="22" width="72" height="38" fill="${c}"/>` },
    losango: { n: 'losango', sides: 4, svg: c => `<polygon points="40,4 72,40 40,76 8,40" fill="${c}"/>` },
    pentagono: { n: 'pentágono', sides: 5, svg: c => `<polygon points="${U.range(0, 4).map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return (40 + 34 * Math.cos(a)).toFixed(1) + ',' + (42 + 34 * Math.sin(a)).toFixed(1); }).join(' ')}" fill="${c}"/>` },
    hexagono: { n: 'hexágono', sides: 6, svg: c => `<polygon points="${U.range(0, 5).map(i => { const a = i * Math.PI / 3; return (40 + 34 * Math.cos(a)).toFixed(1) + ',' + (40 + 34 * Math.sin(a)).toFixed(1); }).join(' ')}" fill="${c}"/>` },
  };
  const COLS = ['#29b6f6', '#ab47bc', '#ff7043', '#66bb6a', '#ffca28', '#ec407a'];
  const shapeH = (k, c) => `<svg viewBox="0 0 80 80" width="92" height="92" class="shape">${SHAPES[k].svg(c)}</svg>`;
  addSub('mat', 'formas', {
    name: 'Formas', maxTier: 2,
    gen(r, t) {
      const cols = U.shuffle(r, COLS);
      if (t === 1) {
        const pool = ['circulo', 'triangulo', 'quadrado', 'retangulo']; const ks = U.sample(r, pool, 3); const ans = ks[0];
        return { module: 'choice', say: [PT('Qual é o ' + SHAPES[ans].n + '?')], text: 'Qual é o ' + SHAPES[ans].n + '?', stage: '', options: U.shuffle(r, ks.map((k, i) => ({ id: 's_' + k, html: shapeH(k, cols[i]), say: [PT(SHAPES[k].n)] }))), answer: 's_' + ans, items: ['mat.forma:' + ans], explain: { say: [PT('Este é o ' + SHAPES[ans].n + '.')] } };
      }
      const bySides = { 3: ['triangulo'], 4: ['quadrado', 'retangulo', 'losango'], 5: ['pentagono'], 6: ['hexagono'] };
      const n = U.pick(r, [3, 4, 5, 6]); const ans = U.pick(r, bySides[n]);
      const others = U.sample(r, Object.keys(SHAPES).filter(k => SHAPES[k].sides !== n), 2);
      return { module: 'choice', say: [PT('Que figura tem ' + NUM(n) + ' lados?')], text: 'Que figura tem ' + n + ' lados?', stage: '', options: U.shuffle(r, [ans, ...others].map((k, i) => ({ id: 's_' + k, html: shapeH(k, cols[i]), say: [PT(SHAPES[k].n)] }))), answer: 's_' + ans, items: ['mat.lados:' + n], explain: { say: [PT('Conta os lados: ' + U.range(1, n).map(NUM).join(', ') + '. É o ' + SHAPES[ans].n + '.')] } };
    },
    intro: t => ({ title: 'Formas', say: [PT(t === 1 ? 'Vamos conhecer as formas. Toca em cada uma para ouvir o nome.' : 'As figuras têm lados. O triângulo tem três, o quadrado tem quatro, o pentágono tem cinco e o hexágono tem seis!')], cards: (t === 1 ? ['circulo', 'triangulo', 'quadrado', 'retangulo'] : ['triangulo', 'quadrado', 'pentagono', 'hexagono']).map((k, i) => ({ html: shapeH(k, COLS[i]), say: [PT(SHAPES[k].n + (SHAPES[k].sides ? ', ' + NUM(SHAPES[k].sides) + ' lados' : ''))] })) }),
    family: 'Procurar formas em casa: a janela é um retângulo, o relógio é um círculo.',
  });

  // ---------- Direção (esquerda/direita, cima/baixo) ----------
  const fishSVG = c => `<svg viewBox="0 0 100 60" width="120" height="72"><polygon points="8,8 30,30 8,52" fill="${c}"/><ellipse cx="56" cy="30" rx="34" ry="22" fill="${c}"/><circle cx="76" cy="24" r="5" fill="#fff"/><circle cx="77" cy="24" r="2.5" fill="#222"/><path d="M50 14 q8 16 0 32" stroke="rgba(0,0,0,.2)" stroke-width="3" fill="none"/></svg>`;
  const boatSVG = c => `<svg viewBox="0 0 120 80" width="132" height="88"><path d="M6 50 h96 l14 -8 l-14 26 h-86z" fill="${c}"/><rect x="30" y="30" width="40" height="20" fill="#fff" stroke="#555" stroke-width="2"/><rect x="40" y="34" width="8" height="8" fill="#81d4fa"/><rect x="54" y="34" width="8" height="8" fill="#81d4fa"/><line x1="50" y1="30" x2="50" y2="8" stroke="#555" stroke-width="3"/><polygon points="50,8 70,13 50,18" fill="#e53935"/><path d="M0 72 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#29b6f6" stroke-width="3" fill="none"/></svg>`;
  const arrowSVG = c => `<svg viewBox="0 0 80 80" width="88" height="88"><path d="M10 32 h36 v-16 l26 24 -26 24 v-16 h-36z" fill="${c}"/></svg>`;
  const DIRS = { esquerda: 'scaleX(-1)', direita: 'none', cima: 'rotate(-90deg)', baixo: 'rotate(90deg)' };
  addSub('vis', 'direcao', {
    name: 'Esquerda e direita', maxTier: 2,
    gen(r, t) {
      const cols = U.shuffle(r, COLS);
      if (t === 1) {
        const want = U.pick(r, ['esquerda', 'direita']); const other = want === 'esquerda' ? 'direita' : 'esquerda';
        const [draw, nome] = U.pick(r, [[fishSVG, 'peixe'], [boatSVG, 'barco']]);
        const dirs = U.shuffle(r, [want, other, other]);
        return { module: 'choice', say: [PT('Qual ' + nome + ' vai para a ' + want + '?')], text: 'Qual vai para a ' + want + '?', stage: '', options: dirs.map((d, i) => ({ id: d === want ? 'ok' : 'x' + i, html: `<div style="transform:${DIRS[d]}">${draw(cols[i])}</div>` })), answer: 'ok', items: ['vis.dir:' + want], explain: { say: [PT('A ' + want + ' é deste lado. ' + (want === 'esquerda' ? 'Levanta a mão esquerda!' : 'Levanta a mão direita!'))] } };
      }
      const want = U.pick(r, Object.keys(DIRS)); const others = U.sample(r, Object.keys(DIRS).filter(d => d !== want), 3);
      const dirs = U.shuffle(r, [want, ...others]);
      return { module: 'choice', say: [PT('Qual seta aponta para ' + (want === 'cima' || want === 'baixo' ? '' : 'a ') + want + '?')], text: 'Qual aponta para ' + (want === 'cima' || want === 'baixo' ? '' : 'a ') + want + '?', stage: '', options: dirs.map((d, i) => ({ id: d === want ? 'ok' : 'x' + d, html: `<div style="transform:${DIRS[d]}">${arrowSVG(cols[i])}</div>` })), answer: 'ok', items: ['vis.dir:' + want], explain: { say: [PT('Esta seta aponta para ' + want + '.')] } };
    },
    intro: () => ({ title: 'Esquerda e direita', say: [PT('Esta é a mão esquerda, e esta é a mão direita. O peixe vai para o lado para onde aponta a cabeça.')], cards: [{ html: `<div style="transform:scaleX(-1)">${fishSVG('#ff7043')}</div><small>esquerda</small>`, say: [PT('Vai para a esquerda.')] }, { html: fishSVG('#29b6f6') + '<small>direita</small>', say: [PT('Vai para a direita.')] }] }),
    family: 'Jogo do "Simão diz": levanta a mão esquerda, dá um passo para a direita.',
  });

  // ---------- Somar conjuntos e ligar ao número ----------
  addSub('mat', 'somar_ligar', {
    name: 'Somar e ligar', maxTier: 2, tasks: 1,
    gen(r, t) {
      const k = t === 1 ? 3 : 4; const max = t === 1 ? 5 : 10;
      const sums = U.sample(r, U.range(2, max), k); const em = U.sample(r, ['🧤', '🍎', '📕', '🐢', '🦕', '🐟', '🌸', '🚗'], k);
      const left = sums.map((s, i) => { const a = U.int(r, 1, s - 1); return { id: 'v' + s, html: `<div class="sets"><span>${grp(em[i], a, 'small')}</span><span>${grp(em[i], s - a, 'small')}</span></div>` }; });
      const right = sums.map(s => ({ id: 'v' + s, html: numH(s), say: [PT(NUM(s))] }));
      return { module: 'match', lines: true, say: [PT('Junta os dois grupos de cada conjunto e liga-o ao número certo.')], text: 'Soma e liga', left: U.shuffle(r, left), right: U.shuffle(r, right), items: sums.map(s => 'mat.soml:' + s) };
    },
    intro: () => ({ title: 'Somar e ligar', say: [PT('Cada conjunto tem dois grupos. Contamos todos juntos e ligamos ao número.')], cards: [{ html: `<div class="sets"><span>${grp('🍎', 2, 'small')}</span><span>${grp('🍎', 1, 'small')}</span></div>` + numH(3), say: [PT('Dois mais um, três.')] }] }),
    family: 'Juntar duas mãos-cheias de peças e contar quantas são ao todo.',
  });

  // ---------- A sombra certa ----------
  const SIDE = ['🐘', '🦒', '🐢', '🐬', '🐌', '🦕', '🦖', '🐿️', '🦩', '🐊', '🐎', '🐖', '🐄', '🦔', '🐓', '🦆', '🐕', '🐈'];
  addSub('vis', 'sombra_certa', {
    name: 'A sombra certa', maxTier: 2,
    gen(r, t) {
      const e = U.pick(r, SIDE); const others = U.sample(r, SIDE.filter(x => x !== e), 2);
      const opts = t === 1 ? [{ id: 'ok', html: emo(e, 'big shadow') }, ...others.map((o, i) => ({ id: 'x' + i, html: emo(o, 'big shadow') }))]
        : [{ id: 'ok', html: emo(e, 'big shadow') }, { id: 'mirror', html: `<span style="display:inline-block;transform:scaleX(-1)">${emo(e, 'big shadow')}</span>` }, { id: 'x0', html: emo(others[0], 'big shadow') }];
      return { module: 'choice', say: [PT(t === 1 ? 'Qual é a sombra deste animal?' : 'Qual é a sombra certa? Cuidado: há uma virada ao contrário!')], text: 'Qual é a sombra certa?', stage: emo(e, 'huge'), options: U.shuffle(r, opts), answer: 'ok', items: ['vis.sc:' + e], explain: { say: [PT('Olha para onde está virada a cabeça e compara a forma.')] } };
    },
    intro: () => ({ title: 'A sombra certa', say: [PT('A sombra tem a mesma forma e está virada para o mesmo lado.')], cards: [{ html: emo('🐘', 'big') + emo('🐘', 'big shadow'), say: [PT('O elefante e a sua sombra.')] }] }),
    family: 'Fazer sombras com brinquedos e uma lanterna e adivinhar qual é qual.',
  });

  // ---------- Labirinto circular ----------
  addSub('vis', 'lab_circular', {
    name: 'Labirinto redondo', maxTier: 2, tasks: 1,
    gen(r, t) {
      const R = t === 1 ? 3 : 4, S = t === 1 ? 8 : 12; // anéis (0 = interior) e setores
      const id = (ri, s) => ri * S + ((s + S) % S);
      const rad = Array.from({ length: R * S }, () => 1); // parede radial entre (ri,s) e (ri,s+1)
      const circ = Array.from({ length: R * S }, () => 1); // parede entre o anel ri e ri+1 no setor s
      const seen = new Set([id(R - 1, 0)]); const stack = [id(R - 1, 0)];
      while (stack.length) {
        const c = stack[stack.length - 1]; const ri = Math.floor(c / S), s = c % S;
        const nb = U.shuffle(r, [[ri, s + 1, 'r', c], [ri, s - 1, 'r', id(ri, s - 1)], [ri + 1, s, 'c', c], [ri - 1, s, 'c', id(ri - 1, s)]]).filter(([a, b]) => a >= 0 && a < R && !seen.has(id(a, b)));
        if (!nb.length) { stack.pop(); continue; }
        const [a, b, kind, wall] = nb[0]; (kind === 'r' ? rad : circ)[wall] = 0; const nx = id(a, b); seen.add(nx); stack.push(nx);
      }
      const gs = U.int(r, 0, S - 1);
      const [who, prize, nome] = U.pick(r, [['🐭', '🧀', 'rato'], ['🐝', '🌸', 'abelha'], ['🐶', '🦴', 'cão'], ['🦕', '🥚', 'dinossauro']]);
      return { module: 'cmaze', R, S, rad, circ, goalSector: gs, who, prize, say: [PT('Leva o ' + nome + ' até ao centro do labirinto. Arrasta o dedo pelo caminho.')], text: 'Chega ao centro', items: ['vis.labc:' + t] };
    },
    intro: () => ({ title: 'Labirinto redondo', say: [PT('Começa por fora e anda às voltas até chegares ao centro, sem passar pelas paredes!')], cards: [] }),
    family: 'Desenhar caracóis no papel e seguir o caminho até ao meio.',
  });
})();
