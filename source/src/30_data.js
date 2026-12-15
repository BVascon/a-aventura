/* Bancos de conteúdos (originais). Palavras pt-PT a validar com a terapeuta antes de uso terapêutico. */
'use strict';
(function () {
  // id, emoji, sílabas, som inicial (código fonético simples; null = vogal/evitar), rima, sons presentes, grupo consonântico inicial
  const W = (id, e, syl, ini, rime, snd, cl) => ({ id, e, syl, ini, rime: rime || null, snd: snd || [], cl: !!cl });
  G.WORDS = [
    W('gato', '🐱', ['ga', 'to'], 'g', 'ato'), W('pato', '🦆', ['pa', 'to'], 'p', 'ato'), W('rato', '🐭', ['ra', 'to'], 'R', 'ato'),
    W('sapato', '👞', ['sa', 'pa', 'to'], 's', 'ato'), W('prato', '🍽️', ['pra', 'to'], 'p', 'ato', [], true),
    W('bola', '⚽', ['bo', 'la'], 'b'), W('mala', '🧳', ['ma', 'la'], 'm'), W('macaco', '🐒', ['ma', 'ca', 'co'], 'm'),
    W('mota', '🏍️', ['mo', 'ta'], 'm', 'ota'), W('maçã', '🍎', ['ma', 'çã'], 'm'), W('lua', '🌙', ['lu', 'a'], 'l'),
    W('leão', '🦁', ['le', 'ão'], 'l', 'ão'), W('limão', '🍋', ['li', 'mão'], 'l', 'ão'), W('mão', '✋', ['mão'], 'm', 'ão'),
    W('pão', '🍞', ['pão'], 'p', 'ão'), W('cão', '🐶', ['cão'], 'k', 'ão'), W('avião', '✈️', ['a', 'vi', 'ão'], null, 'ão'),
    W('balão', '🎈', ['ba', 'lão'], 'b', 'ão'), W('peixe', '🐟', ['pei', 'xe'], 'p', null, ['x']),
    W('chave', '🔑', ['cha', 've'], 'x', null, ['x']), W('chapéu', '🎩', ['cha', 'péu'], 'x', null, ['x']),
    W('caixa', '📦', ['cai', 'xa'], 'k', null, ['x']), W('abelha', '🐝', ['a', 'be', 'lha'], null, 'elha', ['lh']),
    W('coelho', '🐰', ['co', 'e', 'lho'], 'k', null, ['lh']), W('ovelha', '🐑', ['o', 've', 'lha'], null, 'elha', ['lh']),
    W('olho', '👁️', ['o', 'lho'], null, null, ['lh']), W('folha', '🍃', ['fo', 'lha'], 'f', null, ['lh']),
    W('joaninha', '🐞', ['jo', 'a', 'ni', 'nha'], 'j', null, ['j', 'nh']), W('girafa', '🦒', ['gi', 'ra', 'fa'], 'j', null, ['j']),
    W('queijo', '🧀', ['quei', 'jo'], 'k', null, ['j']), W('gelado', '🍦', ['ge', 'la', 'do'], 'j', 'ado', ['j']),
    W('crocodilo', '🐊', ['cro', 'co', 'di', 'lo'], 'k', null, [], true), W('bolo', '🎂', ['bo', 'lo'], 'b'),
    W('tartaruga', '🐢', ['tar', 'ta', 'ru', 'ga'], 't'), W('borboleta', '🦋', ['bor', 'bo', 'le', 'ta'], 'b'),
    W('cavalo', '🐴', ['ca', 'va', 'lo'], 'k'), W('vaca', '🐄', ['va', 'ca'], 'v'), W('casa', '🏠', ['ca', 'sa'], 'k'),
    W('carro', '🚗', ['car', 'ro'], 'k'), W('comboio', '🚂', ['com', 'boi', 'o'], 'k'), W('barco', '⛵', ['bar', 'co'], 'b'),
    W('sol', '☀️', ['sol'], 's'), W('flor', '🌸', ['flor'], 'f', null, [], true), W('estrela', '⭐', ['es', 'tre', 'la'], null, 'ela', ['x']),
    W('vela', '🕯️', ['ve', 'la'], 'v', 'ela'), W('banana', '🍌', ['ba', 'na', 'na'], 'b'), W('uva', '🍇', ['u', 'va'], null),
    W('pera', '🍐', ['pe', 'ra'], 'p'), W('morango', '🍓', ['mo', 'ran', 'go'], 'm'), W('cenoura', '🥕', ['ce', 'nou', 'ra'], 's'),
    W('ovo', '🥚', ['o', 'vo'], null), W('urso', '🐻', ['ur', 'so'], null), W('porco', '🐷', ['por', 'co'], 'p'),
    W('dinossauro', '🦕', ['di', 'nos', 'sau', 'ro'], 'd'), W('elefante', '🐘', ['e', 'le', 'fan', 'te'], null),
    W('sapo', '🐸', ['sa', 'po'], 's'), W('bota', '👢', ['bo', 'ta'], 'b', 'ota'), W('gota', '💧', ['go', 'ta'], 'g', 'ota'),
    W('dado', '🎲', ['da', 'do'], 'd', 'ado'), W('sino', '🔔', ['si', 'no'], 's', 'ino'), W('menino', '👦', ['me', 'ni', 'no'], 'm', 'ino'),
    W('cama', '🛏️', ['ca', 'ma'], 'k'), W('lápis', '✏️', ['lá', 'pis'], 'l', null, ['x']), W('leite', '🥛', ['lei', 'te'], 'l'),
    W('fogo', '🔥', ['fo', 'go'], 'f'), W('sumo', '🧃', ['su', 'mo'], 's'), W('árvore', '🌳', ['ár', 'vo', 're'], null),
    W('nuvem', '☁️', ['nu', 'vem'], 'n'), W('neve', '❄️', ['ne', 've'], 'n'), W('dente', '🦷', ['den', 'te'], 'd'),
    W('pipoca', '🍿', ['pi', 'po', 'ca'], 'p'), W('tomate', '🍅', ['to', 'ma', 'te'], 't'), W('telefone', '📞', ['te', 'le', 'fo', 'ne'], 't'),
    W('bicicleta', '🚲', ['bi', 'ci', 'cle', 'ta'], 'b'), W('autocarro', '🚌', ['au', 'to', 'car', 'ro'], null),
    W('helicóptero', '🚁', ['he', 'li', 'cóp', 'te', 'ro'], null),
  ];
  G.WORD = Object.fromEntries(G.WORDS.map(w => [w.id, w]));

  // Pares mínimos (discriminação auditiva) — ativar só com indicação da terapeuta
  G.MIN_PAIRS = [['pato', 'gato'], ['mão', 'pão'], ['cão', 'pão'], ['bota', 'gota'], ['mota', 'bota'], ['vela', 'estrela'], ['sapo', 'sapato'], ['bolo', 'bola'], ['pato', 'rato'], ['dado', 'gelado']];

  // Sons-alvo: grafema(s) e som. X representa vários sons; aqui o alvo é o som de "chave"/"peixe".
  G.TARGET_SOUNDS = {
    lh: { name: 'Som LH', ex: 'olho', exWords: ['olho', 'abelha', 'coelho'], close: ['nh', 'l'], tell: 'o som que se escreve com L e H, como em olho' },
    j: { name: 'Som J (como em girafa)', ex: 'girafa', exWords: ['girafa', 'queijo', 'joaninha'], close: ['x'], tell: 'o som de jóta, como em girafa e queijo' },
    x: { name: 'Som X/CH (como em chave)', ex: 'chave', exWords: ['chave', 'peixe', 'caixa'], close: ['j'], tell: 'o som de chave e peixe, chiu' },
  };

  // Inglês (compreensão oral) — palavra, emoji, tradução pt
  const E = (en, e, pt) => ({ en, e, pt });
  G.EN_VOCAB = {
    animais: [E('dog', '🐶', 'cão'), E('cat', '🐱', 'gato'), E('cow', '🐄', 'vaca'), E('horse', '🐴', 'cavalo'), E('pig', '🐷', 'porco'), E('duck', '🦆', 'pato'), E('sheep', '🐑', 'ovelha'), E('lion', '🦁', 'leão'), E('elephant', '🐘', 'elefante'), E('monkey', '🐒', 'macaco'), E('fish', '🐟', 'peixe'), E('bird', '🐦', 'pássaro')],
    alimentos: [E('apple', '🍎', 'maçã'), E('banana', '🍌', 'banana'), E('bread', '🍞', 'pão'), E('milk', '🥛', 'leite'), E('egg', '🥚', 'ovo'), E('cheese', '🧀', 'queijo'), E('grapes', '🍇', 'uvas'), E('carrot', '🥕', 'cenoura'), E('strawberry', '🍓', 'morango'), E('cake', '🎂', 'bolo')],
    transportes: [E('car', '🚗', 'carro'), E('bus', '🚌', 'autocarro'), E('train', '🚂', 'comboio'), E('plane', '✈️', 'avião'), E('boat', '⛵', 'barco'), E('bike', '🚲', 'bicicleta'), E('helicopter', '🚁', 'helicóptero')],
    corpo: [E('hand', '✋', 'mão'), E('eye', '👁️', 'olho'), E('nose', '👃', 'nariz'), E('ear', '👂', 'orelha'), E('mouth', '👄', 'boca'), E('foot', '🦶', 'pé')],
    brinquedos: [E('ball', '⚽', 'bola'), E('teddy bear', '🧸', 'urso de peluche'), E('robot', '🤖', 'robô'), E('kite', '🪁', 'papagaio de papel'), E('balloon', '🎈', 'balão')],
    familia: [E('mum', '👩', 'mãe'), E('dad', '👨', 'pai'), E('baby', '👶', 'bebé'), E('grandma', '👵', 'avó'), E('grandpa', '👴', 'avô')],
    roupa: [E('hat', '👒', 'chapéu'), E('shoe', '👟', 'sapatilha'), E('socks', '🧦', 'meias'), E('T-shirt', '👕', 't-shirt'), E('dress', '👗', 'vestido'), E('coat', '🧥', 'casaco')],
    emocoes: [E('happy', '😀', 'contente'), E('sad', '😢', 'triste'), E('angry', '😠', 'zangado'), E('scared', '😨', 'assustado'), E('tired', '😴', 'cansado'), E('surprised', '😮', 'surpreendido')],
  };
  G.EN_COLORS = [
    { en: 'red', pt: 'vermelho', c: '#e53935' }, { en: 'blue', pt: 'azul', c: '#1e88e5' }, { en: 'yellow', pt: 'amarelo', c: '#fdd835' }, { en: 'green', pt: 'verde', c: '#43a047' },
    { en: 'orange', pt: 'laranja', c: '#fb8c00' }, { en: 'purple', pt: 'roxo', c: '#8e24aa' }, { en: 'pink', pt: 'cor-de-rosa', c: '#f06292' }, { en: 'brown', pt: 'castanho', c: '#795548' },
    { en: 'black', pt: 'preto', c: '#263238' }, { en: 'white', pt: 'branco', c: '#ffffff' },
  ];

  G.LETTER_NAMES = { A: 'á', B: 'bê', C: 'cê', D: 'dê', E: 'é', F: 'éfe', G: 'guê', H: 'agá', I: 'i', J: 'jóta', K: 'capa', L: 'éle', M: 'éme', N: 'éne', O: 'ó', P: 'pê', Q: 'quê', R: 'érre', S: 'ésse', T: 'tê', U: 'u', V: 'vê', W: 'dâblio', X: 'xis', Y: 'ípsilon', Z: 'zê' };

  G.EMOJI_COUNT = ['🦕', '🍎', '🐞', '⭐', '🌸', '🐟', '🎈', '🚗', '🐥', '🍓', '🦖', '🥚'];
  // pares subtis para perceção visual
  G.SUBTLE = [['🍎', '🍏'], ['🐶', '🐕'], ['😀', '😃'], ['⭐', '🌟'], ['🌸', '🌼'], ['🚗', '🚙'], ['🐱', '🐈'], ['🦕', '🦖'], ['🌳', '🌲'], ['🐟', '🐠'], ['🍊', '🍋'], ['🐭', '🐹']];
  G.CATEGORIES = {
    frutos: ['🍎', '🍌', '🍇', '🍓', '🍐', '🍊', '🍉', '🍒'],
    animais: ['🐶', '🐱', '🐰', '🐻', '🐷', '🐮', '🐸', '🐵'],
    veiculos: ['🚗', '🚌', '🚂', '✈️', '⛵', '🚲', '🚜', '🚒'],
    dinos: ['🦕', '🦖', '🥚', '🌋', '🦴', '🌴'],
    roupa: ['👕', '👗', '🧦', '👟', '🧥', '👒'],
  };
})();
