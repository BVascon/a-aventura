/* Perfil, motor de progressão, revisão espaçada, avaliação inicial e recomendações */
'use strict';
(function () {
  const U = G.U, Cat = () => G.Cat;
  const REVIEW_INTERVALS = [2, 4, 8, 16, 32, 64];

  // ---------- PERFIL ----------
  const Profile = {
    create({ name, age, avatar, theme }) {
      const p = { id: 'p_' + U.uid(), schema: G.Store.SCHEMA, name, age: +age || 5, avatar: avatar || '🦖', theme: theme || 'dinos', createdAt: Date.now(), seed: U.seed() };
      Profile.ensureDefaults(p);
      return p;
    },
    // Garante valores iniciais seguros para campos novos (catálogo ou app atualizados) sem apagar dados.
    ensureDefaults(p) {
      const C = Cat();
      p.settings = Object.assign({ minigameInterval: 3, englishVariant: 'en-GB', readingMode: false, pauseMin: 12, pauseOn: true, limitOn: false, limitMin: 20, graceMin: 2, voiceVol: 1, sfxVol: 0.5, rate: 0.9, assessOn: true, minigamesOn: { snake: true, memory: true, eggs: true }, favGame: null, upAfter: 2, musicOn: true, musicVol: 0.35 }, p.settings || {});
      p.settings.minigamesOn = Object.assign({ snake: true, memory: true, eggs: true }, p.settings.minigamesOn);
      p.prio = p.prio || {}; p.subPrio = p.subPrio || {}; p.tiers = p.tiers || {}; p.assessed = p.assessed || {};
      for (const cid of C.compOrder) {
        if (p.prio[cid] === undefined) p.prio[cid] = 2;
        for (const sid of C.comps[cid].subs) {
          const s = C.subs[sid];
          if (p.subPrio[sid] === undefined) p.subPrio[sid] = s.defaultPrio;
          if (!p.tiers[sid]) p.tiers[sid] = { tier: Engine.startTier(p.age, s), mode: 'auto', auto: 0, help: 0, lvls: 0 };
        }
      }
      p.levels = p.levels || []; p.items = p.items || {}; p.history = p.history || []; p.stats = p.stats || {};
      p.introSeen = p.introSeen || {}; p.tierLog = p.tierLog || []; p.clock = p.clock || 0;
      p.rewards = Object.assign({ stars: 0, decor: {}, pending: 0 }, p.rewards || {});
      p.session = Object.assign({ start: 0, activeMs: 0, lastTs: 0, extraMs: 0, pauseShown: false, ended: false }, p.session || {});
      p.dismissed = p.dismissed || {}; p.prioLog = p.prioLog || [];
      if (!p.current) p.current = null;
      return p;
    },
  };
  G.Profile = Profile;

  // ---------- MOTOR ----------
  const Engine = {
    startTier(age, sub) { const t = age <= 5 ? 1 : age === 6 ? 2 : age === 7 ? 3 : 4; return U.clamp(t, 1, sub.maxTier); },
    subActive(p, sid) {
      const s = Cat().subs[sid]; if (!s) return false;
      if (s.reading && !p.settings.readingMode) return false;
      return (p.subPrio[sid] || 0) > 0;
    },
    activeSubs(p, cid) { return Cat().comps[cid].subs.filter(sid => Engine.subActive(p, sid)); },
    activeComps(p) { return Cat().compOrder.filter(cid => (p.prio[cid] || 0) > 0 && Engine.activeSubs(p, cid).length > 0); },
    tierOf(p, sid) { const s = Cat().subs[sid]; return U.clamp(p.tiers[sid].tier, 1, s.maxTier); },
    currentLevel(p) { return p.levels.find(l => !l.done) || null; },
    learnSinceSpecial(p) {
      let k = 0;
      for (let i = p.levels.length - 1; i >= 0; i--) { if (p.levels[i].kind === 'special') break; k++; }
      return k;
    },
    activeGames(p) { return Object.keys(Cat().minigames).filter(g => p.settings.minigamesOn[g]); },
    // Atribui o próximo nível (apenas um à frente). Nunca renumera níveis já atribuídos.
    assignNext(p) {
      if (Engine.currentLevel(p)) return Engine.currentLevel(p);
      const n = p.levels.length + 1;
      const r = U.rng(p.seed * 31 + n * 7919);
      const lvl = { n, seed: U.seed(), assignedAt: Date.now(), catalog: Cat().version, done: false };
      const games = Engine.activeGames(p);
      if (games.length && Engine.learnSinceSpecial(p) >= p.settings.minigameInterval) {
        const lastGame = [...p.levels].reverse().find(l => l.kind === 'special');
        let cand = games.filter(g => !lastGame || g !== lastGame.game);
        if (!cand.length) cand = games;
        const fav = p.settings.favGame;
        lvl.kind = 'special';
        lvl.game = U.weighted(r, cand.map(g => [g, g === fav ? 3 : 1]));
      } else {
        Object.assign(lvl, Engine.pickLearning(p, r));
      }
      p.levels.push(lvl);
      return lvl;
    },
    lastLearning(p, k = 1) { return p.levels.filter(l => l.kind !== 'special').slice(-k); },
    pickLearning(p, r) {
      const comps = Engine.activeComps(p);
      if (!comps.length) return { kind: 'learn', comp: null };
      const prev = Engine.lastLearning(p, 1)[0];
      let cand = comps.length >= 2 && prev ? comps.filter(c => c !== prev.comp) : comps;
      // Nenhuma área ativa fica indefinidamente sem aparecer
      const window_ = Math.max(8, comps.length * 3);
      const recent = Engine.lastLearning(p, window_).map(l => l.comp);
      const starving = cand.filter(c => !recent.includes(c));
      let comp;
      if (recent.length >= window_ && starving.length) comp = starving[0];
      else comp = U.weighted(r, cand.map(c => [c, p.prio[c]]));
      // Avaliação inicial (A.1)
      if (p.settings.assessOn && !p.assessed[comp]) return { kind: 'assess', comp };
      const subs = Engine.activeSubs(p, comp);
      // Revisão: ~25% quando há itens pendentes
      const due = Engine.dueItems(p, comp);
      if (due.length && (r() < 0.25 || p.clock - due[0].due >= 8)) { // 25% revisão; garante que um item atrasado volta
        const it = due[0];
        if (subs.includes(it.sub)) return { kind: 'learn', comp, sub: it.sub, tier: Engine.tierOf(p, it.sub), review: true, focus: due.filter(d => d.sub === it.sub).slice(0, 2).map(d => d.id) };
      }
      const lastSubs = Engine.lastLearning(p, 3).filter(l => l.comp === comp).map(l => l.sub);
      const sub = U.weighted(r, subs.map(s => [s, p.subPrio[s] * (lastSubs.includes(s) ? 0.4 : 1) * (Engine.dueItems(p, comp).some(d => d.sub === s) ? 1.5 : 1)]));
      return { kind: 'learn', comp, sub, tier: Engine.tierOf(p, sub), review: false, focus: [] };
    },
    dueItems(p, comp) {
      return Object.entries(p.items)
        .filter(([id, it]) => it.box <= 1 && it.err + it.hints > 0 && it.due <= p.clock && (!comp || id.startsWith(comp + '.')) && Engine.subActive(p, it.sub))
        .map(([id, it]) => Object.assign({ id }, it)).sort((a, b) => a.due - b.due);
    },
    ctxFor(p, extra) {
      return Object.assign({ age: p.age, variant: p.settings.englishVariant, activeSounds: [] }, extra || {});
    },
    // Gera as tarefas do nível (determinístico pela semente) e guarda no estado em curso.
    buildLevel(p, lvl, mode) {
      const C = Cat();
      const r = U.rng(lvl.seed);
      let tasks = [];
      if (lvl.kind !== 'special' && !C.comps[lvl.comp]) { // competência retirada do catálogo: substitui por outra ativa
        lvl.replacedFrom = lvl.comp; delete lvl.sub; Object.assign(lvl, Engine.pickLearning(p, r));
      }
      if (lvl.kind === 'special') {
        tasks = [{ module: 'game', game: lvl.game, seed: lvl.seed, tier: Math.min(3, 1 + Math.floor(p.levels.filter(l => l.kind === 'special' && l.done).length / 3)) }];
      } else if (lvl.kind === 'assess') {
        tasks = []; // tarefas geradas de forma adaptativa durante a avaliação
      } else {
        let sid = lvl.sub;
        if (!C.subs[sid]) { // conteúdo retirado: alternativa equivalente na mesma competência
          const alt = Engine.activeSubs(p, lvl.comp)[0] || Object.keys(C.subs)[0];
          lvl.replacedFrom = sid; sid = lvl.sub = alt;
        }
        const sub = C.subs[sid];
        const ctx = Engine.ctxFor(p, { focus: lvl.focus || [] });
        for (let i = 0; i < (sub.tasks || 3); i++) {
          const ctxI = Object.assign({}, ctx, { focus: i === 0 ? ctx.focus : (ctx.focus || []).slice(1) });
          // Evita tarefas com a mesma solução no mesmo nível (sempre) e nos níveis anteriores desta categoria (sempre que possível)
          const recent = (p.recent && p.recent[sid]) || [];
          const levelKeys = tasks.map(Engine.taskKey);
          let tk, key, guard = 0;
          for (;;) {
            tk = sub.gen(r, lvl.tier, ctxI); key = Engine.taskKey(tk); guard++;
            if (!key || guard >= 25) break;
            if (levelKeys.includes(key)) continue;
            const isFocus = i === 0 && (ctx.focus || []).length;
            if (!isFocus && guard < 10 && recent.includes(key)) continue; // evita os últimos níveis
            if (!isFocus && guard < 18 && recent.slice(-3).includes(key)) continue; // pelo menos não repete o nível anterior
            break;
          }
          tk.sub = sid; tk.tier = lvl.tier; tasks.push(tk);
          if (key) { p.recent = p.recent || {}; p.recent[sid] = recent.concat(key).slice(-10); }
        }
      }
      p.current = { n: lvl.n, mode: mode || 'adventure', kind: lvl.kind, comp: lvl.comp, sub: lvl.sub, tier: lvl.tier, game: lvl.game, tasks, idx: 0, stats: [], startedAt: Date.now(), assess: lvl.kind === 'assess' ? Engine.assessPlan(p, lvl.comp) : null };
      return p.current;
    },
    // Chave da "solução" de uma tarefa: duas tarefas com a mesma chave pareceriam repetidas à criança
    taskKey(tk) {
      if (!tk || ['sudoku', 'maze', 'cmaze', 'diff', 'findall', 'hidden', 'tangle', 'game', 'repeat'].includes(tk.module)) return null;
      const txt = h => String(h || '').replace(/<[^>]+>/g, '').trim();
      if (tk.module === 'choice') { const o = tk.options.find(x => x.id === tk.answer) || {}; return tk.module + '|' + (tk.items || []).join() + '|' + txt(o.html) + '|' + (o.html && !txt(o.html) ? o.html.length : ''); }
      if (tk.module === 'match') return 'match|' + tk.left.map(o => o.id).sort().join();
      return tk.module + '|' + JSON.stringify([tk.items, tk.vals, tk.n, tk.word, tk.letter, tk.cards && tk.cards.map(c => c.label), tk.words && tk.words.map(w => w.id).sort()]);
    },
    // Treino livre: nível fora da aventura (não desbloqueia nada)
    buildTraining(p, sid, tier) {
      const lvl = { n: 0, kind: 'learn', comp: Cat().subs[sid].comp, sub: sid, tier: tier || Engine.tierOf(p, sid), seed: U.seed(), focus: Engine.dueItems(p).filter(d => d.sub === sid).slice(0, 2).map(d => d.id) };
      return Engine.buildLevel(p, lvl, 'training');
    },
    buildReplay(p, n) {
      const lvl = p.levels.find(l => l.n === n);
      if (!lvl || !lvl.done) throw new Error('Nível bloqueado ou inexistente');
      const copy = Object.assign({}, lvl, { seed: U.seed() });
      if (copy.kind === 'assess') { copy.kind = 'learn'; const subs = Engine.activeSubs(p, copy.comp); copy.sub = subs[0]; copy.tier = subs[0] ? Engine.tierOf(p, subs[0]) : 1; }
      if (!Cat().comps[copy.comp]) { Object.assign(copy, Engine.pickLearning(p, U.rng(copy.seed))); if (copy.kind === 'assess') { copy.kind = 'learn'; copy.sub = Engine.activeSubs(p, copy.comp)[0]; copy.tier = Engine.tierOf(p, copy.sub); } }
      if (copy.kind === 'learn' && !Cat().subs[copy.sub]) { copy.sub = Engine.activeSubs(p, copy.comp)[0]; copy.tier = Engine.tierOf(p, copy.sub); }
      return Engine.buildLevel(p, copy, 'replay');
    },
    canOpen(p, n) { const cur = Engine.currentLevel(p); const lvl = p.levels.find(l => l.n === n); return !!lvl && (lvl.done || (cur && cur.n === n)); },

    // ---------- Avaliação inicial adaptativa ----------
    assessPlan(p, comp) {
      const subs = Engine.activeSubs(p, comp).sort((a, b) => p.subPrio[b] - p.subPrio[a]).slice(0, 3);
      return { subs, i: 0, step: 0, tiers: {}, results: {} };
    },
    nextAssessTask(p) {
      const cur = p.current, A = cur.assess; const C = Cat();
      if (A.i >= A.subs.length) return null;
      const sid = A.subs[A.i]; const sub = C.subs[sid];
      if (A.step === 0) A.tiers[sid] = Engine.startTier(p.age, sub);
      const tier = A.tiers[sid];
      const r = U.rng(p.seed + cur.tasks.length * 101 + Date.now() % 1000);
      const tk = sub.gen(r, tier, Engine.ctxFor(p)); tk.sub = sid; tk.tier = tier; tk.assess = true;
      cur.tasks.push(tk);
      return tk;
    },
    assessAnswer(p, firstTry) {
      const A = p.current.assess; const sid = A.subs[A.i]; const sub = Cat().subs[sid];
      const tier = A.tiers[sid];
      const res = (A.results[sid] = A.results[sid] || []); res.push({ tier, ok: firstTry });
      // Sobe enquanto acerta (até 3 tarefas por subcompetência); se falhar logo a primeira, testa um escalão abaixo.
      let done = false;
      if (firstTry) {
        if (A.dir === 'down' || tier >= sub.maxTier || res.length >= 3) done = true;
        else { A.tiers[sid] = tier + 1; A.dir = 'up'; }
      } else if (res.length === 1 && tier > 1) { A.tiers[sid] = tier - 1; A.dir = 'down'; }
      else done = true;
      A.step = 1;
      if (done) { A.i++; A.step = 0; A.dir = null; }
    },
    finishAssess(p) {
      const A = p.current.assess; const C = Cat(); const comp = p.current.comp;
      const tested = {};
      for (const [sid, res] of Object.entries(A.results)) {
        const okT = res.filter(x => x.ok).map(x => x.tier);
        tested[sid] = okT.length ? Math.max(...okT) : 1;
      }
      const vals = Object.values(tested);
      const conservative = vals.length ? Math.max(1, Math.min(...vals)) : 1;
      for (const sid of C.comps[comp].subs) {
        const t = p.tiers[sid]; if (t.mode === 'manual') continue;
        const old = t.tier;
        if (tested[sid] !== undefined) t.tier = tested[sid];
        else if (!t.lvls) t.tier = U.clamp(Math.max(conservative - 1, 1), 1, C.subs[sid].maxTier); // sem evidência: conservador
        t.auto = 0; t.help = 0;
        if (old !== t.tier) p.tierLog.push({ ts: Date.now(), sub: sid, from: old, to: t.tier, why: 'avaliação inicial' });
      }
      p.assessed[comp] = { ts: Date.now(), tested };
    },

    // ---------- Registo de respostas ----------
    recordTask(p, task, st, mode) {
      // st = {errors, hints, demo, first}
      if (task.noScore) return;
      const C = Cat();
      for (const id of task.items || []) {
        const it = p.items[id] || (p.items[id] = { sub: task.sub, n: 0, first: 0, err: 0, hints: 0, box: 0, due: 0, last: 0 });
        it.n++; it.last = Date.now();
        if (st.first) it.first++;
        it.err += st.errors; it.hints += st.hints + (st.demo ? 1 : 0);
        if (st.first) { it.box = Math.min(it.box + 1, REVIEW_INTERVALS.length - 1); }
        else if (st.hints || st.demo || st.errors >= 2) { it.box = 0; }
        it.due = p.clock + REVIEW_INTERVALS[it.box];
      }
      const s = p.stats[task.sub] || (p.stats[task.sub] = { tasks: 0, first: 0, retry: 0, hinted: 0, levels: 0, auto: 0, assisted: 0, training: 0, assess: 0 });
      s.tasks++;
      if (st.first) s.first++; else if (!st.hints && !st.demo) s.retry++; else s.hinted++;
      void C;
    },
    // Fim de nível: desbloqueio, escalão independente por subcompetência, histórico
    completeLevel(p) {
      const cur = p.current; if (!cur) return null;
      const C = Cat();
      const tot = cur.stats.reduce((a, s) => ({ errors: a.errors + s.errors, hints: a.hints + s.hints, demos: a.demos + (s.demo ? 1 : 0), first: a.first + (s.first ? 1 : 0) }), { errors: 0, hints: 0, demos: 0, first: 0 });
      const assisted = tot.hints > 0 || tot.demos > 0;
      const autonomous = !assisted && tot.errors <= 1;
      const out = { assisted, autonomous, tierChange: null, reward: null, mode: cur.mode };
      p.clock++;
      if (cur.kind === 'assess') Engine.finishAssess(p);
      if (cur.mode === 'adventure') {
        const lvl = p.levels.find(l => l.n === cur.n);
        lvl.done = true; lvl.doneAt = Date.now(); lvl.result = { assisted, autonomous, errors: tot.errors, hints: tot.hints, demos: tot.demos };
        if (cur.kind === 'learn') out.tierChange = Engine.adaptTier(p, cur.sub, autonomous, tot);
        p.rewards.stars += cur.kind === 'special' ? 2 : 1;
        if (cur.kind === 'special' || p.rewards.stars % 3 === 0) { p.rewards.pending++; out.reward = true; }
      }
      if (cur.kind === 'learn' && cur.sub) {
        const s = p.stats[cur.sub] || (p.stats[cur.sub] = { tasks: 0, first: 0, retry: 0, hinted: 0, levels: 0, auto: 0, assisted: 0, training: 0, assess: 0 });
        s.levels++; if (autonomous) s.auto++; if (assisted) s.assisted++; if (cur.mode === 'training') s.training++;
      }
      if (cur.kind === 'assess') for (const sid of cur.assess.subs) { const s = p.stats[sid]; if (s) s.assess++; }
      p.history.push({ ts: Date.now(), mode: cur.mode, n: cur.n, kind: cur.kind, comp: cur.comp, sub: cur.sub, game: cur.game, tier: cur.tier, tasks: cur.stats.length, first: tot.first, errors: tot.errors, hints: tot.hints, demos: tot.demos, assisted, autonomous });
      if (p.history.length > 3000) p.history.splice(0, p.history.length - 3000);
      p.current = null;
      if (out.mode === 'adventure') Engine.assignNext(p);
      return out;
    },
    adaptTier(p, sid, autonomous, tot) {
      const t = p.tiers[sid]; const s = Cat().subs[sid]; t.lvls++;
      if (t.mode === 'manual') return null;
      const old = t.tier;
      const heavyHelp = tot.demos > 0 || tot.hints >= 2;
      const perfect = autonomous && tot.errors === 0;
      if (autonomous) { t.auto += perfect ? 1.5 : 1; t.help = 0; if (t.auto >= (p.settings.upAfter || 2) && t.tier < s.maxTier) { t.tier++; t.auto = 0; } }
      else if (heavyHelp) { t.help++; t.auto = 0; if (t.help >= 2 && t.tier > 1) { t.tier--; t.help = 0; } }
      else { t.auto = 0; }
      if (old !== t.tier) { p.tierLog.push({ ts: Date.now(), sub: sid, from: old, to: t.tier, why: t.tier > old ? 'níveis autónomos seguidos' : '2 níveis com muita ajuda' }); return { sub: sid, from: old, to: t.tier }; }
      return null;
    },

    // ---------- Pais: orientação de dificuldade e recomendações ----------
    evidence(p, sid, k = 6) {
      const h = p.history.filter(x => x.sub === sid && x.kind === 'learn' && x.mode !== 'replay').slice(-k);
      const assisted = h.filter(x => x.assisted).length, auto = h.filter(x => x.autonomous).length;
      return { n: h.length, assisted, auto, rateAssisted: h.length ? assisted / h.length : 0, rateAuto: h.length ? auto / h.length : 0 };
    },
    tierAdvice(p, sid, newTier) {
      const cur = p.tiers[sid].tier; const ev = Engine.evidence(p, sid);
      if (newTier > cur && ev.n >= 2 && ev.rateAssisted >= 0.5) return { level: 'warn', msg: `Ainda não parece pronto: nos últimos ${ev.n} níveis desta categoria, ${ev.assisted} precisaram de ajuda. Sugerimos manter o escalão ${cur}.` };
      if (newTier < cur && ev.n >= 3 && ev.rateAuto >= 0.67) return { level: 'warn', msg: `Esta categoria parece consolidada: ${ev.auto} de ${ev.n} níveis recentes sem ajuda. Baixar a dificuldade não é benéfico.` };
      if (ev.n < 2) return { level: 'info', msg: `Ainda há pouca evidência (${ev.n} níveis). A alteração aplica-se aos próximos níveis.` };
      return { level: 'ok', msg: 'A alteração aplica-se aos próximos níveis, sem apagar progresso.' };
    },
    summary(p) {
      const C = Cat(); const cons = [], diff = [], sugg = [];
      for (const sid of Object.keys(C.subs)) {
        if (!Engine.subActive(p, sid)) continue;
        const ev = Engine.evidence(p, sid); const s = C.subs[sid];
        if (ev.n >= 3 && ev.rateAuto >= 0.67) cons.push({ sid, ev });
        if (ev.n >= 4 && ev.rateAssisted >= 0.5) {
          diff.push({ sid, ev });
          const key = 'prio:' + sid;
          if (p.subPrio[sid] < 3 && !p.dismissed[key]) sugg.push({ key, sid, text: `Aumentar a prioridade de "${s.name}" (${ev.assisted} de ${ev.n} níveis recentes com ajuda).`, apply: () => { p.subPrio[sid] = 3; } });
        }
        const t = p.tiers[sid];
        if (t.mode === 'manual' && ev.n >= 3 && ev.rateAuto >= 0.67 && t.tier < s.maxTier && !p.dismissed['up:' + sid]) sugg.push({ key: 'up:' + sid, sid, text: `"${s.name}" está em modo manual e ${ev.auto} de ${ev.n} níveis foram sem ajuda. Passar a automático para progredir?`, apply: () => { t.mode = 'auto'; } });
      }
      const pending = Engine.dueItems(p).length;
      return { cons, diff, sugg, pending };
    },
    distribution(p) {
      const comps = Engine.activeComps(p); const tot = comps.reduce((a, c) => a + p.prio[c], 0);
      return comps.map(c => ({ comp: c, pct: tot ? Math.round(100 * p.prio[c] / tot) : 0 }));
    },
  };
  G.Engine = Engine;
})();
