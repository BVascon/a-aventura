/* Área reservada aos pais: resumo, competências, treino, sons-alvo, definições, perfis, dados */
'use strict';
(function () {
  const U = G.U, A = G.Audio, E = () => G.Engine, C = () => G.Cat, App = () => G.App, PT = G.PT;
  const $ = U.$, $$ = U.$$;
  const PRIO = [['0', 'Desativada'], ['1', 'Reduzida'], ['2', 'Normal'], ['3', 'Elevada']];
  const prioSel = (v, attrs) => `<select ${attrs}>${PRIO.map(([k, l]) => `<option value="${k}" ${+k === +v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;

  const P = {
    isOpen: false, tab: 'resumo',
    voiceStatusHTML() {
      const s = A.status();
      const li = (ok, txt) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✅' : '⚠️'} ${txt}</li>`;
      return `<ul class="voicestatus">${!s.supported ? li(false, 'Este navegador não suporta voz sintetizada.') : ''}
        ${li(!!s.pt, s.pt ? 'Voz pt-PT: ' + U.esc(s.pt) + (s.ptOffline ? ' (offline)' : ' (pode precisar de internet)') : (s.count ? 'O sistema não mostra uma voz português (Portugal); o jogo pede-a ao motor de voz pela língua. Se ouvirem sotaque do Brasil ou nada, instalem: Definições Android → Texto para voz → Google → Instalar dados de voz → Português (Portugal).' : 'O sistema ainda não listou vozes (normal em telemóveis antes do primeiro toque). Carreguem em ▶ Testar.'))}
        ${li(!!s.en && s.enExact, s.en ? 'Voz inglesa: ' + U.esc(s.en) + (s.enExact ? '' : ' — não é a variante escolhida') : 'Sem voz inglesa instalada.')}</ul>`;
    },
    bindGear(btn) {
      if (!btn) return;
      let t = null;
      const start = e => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(async () => { btn.classList.remove('holding'); if (await App().parentGate()) P.open(); }, 1500); };
      const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
      btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop);
      btn.addEventListener('click', e => { e.preventDefault(); App().toast('Pais: mantenham premido ⚙️'); });
    },
    open(fromTraining) {
      App().stopPlay(); P.isOpen = true;
      if (fromTraining) P.tab = 'competencias';
      P.render();
    },
    close() { P.isOpen = false; App().save(); App().menu(); },
    render() {
      const p = App().p;
      const tabs = [['resumo', 'Resumo'], ['competencias', 'Competências'], ['definicoes', 'Definições'], ['historico', 'Histórico'], ['perfis', 'Perfis'], ['dados', 'Dados']];
      App().root().innerHTML = `<div class="screen parents"><header class="pbar"><b>Área dos pais · ${U.esc(p.name)}</b><button class="btn go" id="pclose">Voltar ao menu</button></header>
        <nav class="ptabs">${tabs.map(([k, l]) => `<button class="${k === P.tab ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</nav><main class="pbody" id="pbody"></main></div>`;
      $('#pclose').onclick = P.close;
      $$('.ptabs button').forEach(b => b.onclick = () => { P.tab = b.dataset.t; P.render(); });
      P[P.tab]($('#pbody'), p);
    },
    async persist(msg) { await App().save(); if (msg) App().toast(msg); },

    // ---------- Resumo ----------
    resumo(el, p) {
      const S = E().summary(p); const subs = C().subs;
      const rowsEv = (arr, cls) => arr.length ? `<ul class="${cls}">${arr.map(x => `<li><b>${subs[x.sid].name}</b> <span class="muted">(${C().comps[subs[x.sid].comp].name})</span> — ${x.ev.auto}/${x.ev.n} sem ajuda, ${x.ev.assisted}/${x.ev.n} com ajuda</li>`).join('')}</ul>` : '<p class="muted">Ainda sem evidência suficiente (são precisos alguns níveis por categoria).</p>';
      const fam = (S.diff.length ? S.diff : S.cons).slice(0, 4).map(x => `<li><b>${subs[x.sid].name}:</b> ${subs[x.sid].family || ''}</li>`).join('');
      const done = p.levels.filter(l => l.done).length;
      const dist = E().distribution(p);
      el.innerHTML = `<div class="cards">
        <section class="pcard"><h3>Visão geral</h3><p>Níveis concluídos: <b>${done}</b> · Estrelas: <b>${p.rewards.stars}</b> · Itens a rever: <b>${S.pending}</b></p>
          <p class="muted small">Distribuição estimada (não é uma percentagem exata — a alternância e a revisão alteram-na): ${dist.map(d => `${C().comps[d.comp].icon} ${d.pct}%`).join(' · ')}</p></section>
        <section class="pcard ok"><h3>✅ Consolidado</h3>${rowsEv(S.cons, 'good')}</section>
        <section class="pcard warn"><h3>🌱 A precisar de mais treino</h3>${rowsEv(S.diff, 'hard')}</section>
        <section class="pcard"><h3>💡 Sugestões</h3>${S.sugg.length ? S.sugg.map((s, i) => `<div class="sugg"><span>${s.text}</span><button class="btn go sm" data-acc="${i}">Aceitar</button><button class="btn ghost sm" data-rej="${i}">Rejeitar</button></div>`).join('') : '<p class="muted">Sem sugestões neste momento.</p>'}</section>
        <section class="pcard"><h3>🏡 Atividades para fazer em família</h3><ul>${fam || Object.values(subs).filter(s => E().subActive(p, s.id)).slice(0, 3).map(s => `<li><b>${s.name}:</b> ${s.family || ''}</li>`).join('')}</ul></section>
        <section class="pcard"><h3>🔊 Vozes</h3>${P.voiceStatusHTML()}</section>
        <p class="muted small">Estas indicações resumem a utilização do jogo. Não são um diagnóstico nem uma comparação com outras crianças.</p></div>`;
      $$('[data-acc]', el).forEach(b => b.onclick = async () => { const s = S.sugg[+b.dataset.acc]; s.apply(); p.dismissed[s.key] = Date.now(); await P.persist('Sugestão aplicada aos próximos níveis.'); P.render(); });
      $$('[data-rej]', el).forEach(b => b.onclick = async () => { p.dismissed[S.sugg[+b.dataset.rej].key] = Date.now(); await P.persist(); P.render(); });
    },

    // ---------- Competências ----------
    competencias(el, p) {
      const comps = C().compOrder;
      el.innerHTML = `<p class="muted small">Prioridade decide a frequência (reduzida = 1, normal = 2, elevada = 3). A dificuldade (escalão) é independente e ajusta-se sozinha em modo automático. As alterações aplicam-se aos próximos níveis.</p>
        <div id="activeWarn"></div>
        ${comps.map(cid => {
          const c = C().comps[cid]; const ass = p.assessed[cid];
          return `<details class="comp" ${P.openComp === cid ? 'open' : ''} data-c="${cid}"><summary><span class="compico" style="background:${c.color}">${G.icon(cid)}</span><b>${c.name}</b>${prioSel(p.prio[cid], `data-cp="${cid}"`)}</summary>
          <div class="subs">${c.subs.map(sid => P.subRow(p, sid)).join('')}
          <div class="row"><span class="muted small">Avaliação inicial: ${ass ? 'feita a ' + U.fmtDate(ass.ts) : 'por fazer'}</span><button class="btn ghost sm" data-reassess="${cid}">Repetir avaliação</button></div></div></details>`;
        }).join('')}`;
      P.warnActive(p);
      $$('details.comp', el).forEach(d => d.addEventListener('toggle', () => { if (d.open) P.openComp = d.dataset.c; }));
      $$('[data-cp]', el).forEach(s => { s.onclick = e => e.stopPropagation(); s.onchange = async () => {
        const old = p.prio[s.dataset.cp]; p.prio[s.dataset.cp] = +s.value;
        if (!E().activeComps(p).length) { p.prio[s.dataset.cp] = old; s.value = old; App().toast('Tem de ficar pelo menos uma competência ativa.'); return; }
        p.prioLog.push({ ts: Date.now(), comp: s.dataset.cp, from: old, to: +s.value }); await P.persist('Prioridade atualizada.'); P.warnActive(p);
      }; });
      $$('[data-sp]', el).forEach(s => s.onchange = async () => {
        const sid = s.dataset.sp; const old = p.subPrio[sid]; p.subPrio[sid] = +s.value;
        if (!E().activeComps(p).length) { p.subPrio[sid] = old; s.value = old; App().toast('Tem de ficar pelo menos uma competência ativa.'); return; }
        await P.persist(+s.value === 0 ? 'Desativada. O histórico mantém-se.' : 'Atualizado.'); P.warnActive(p);
      });
      $$('[data-mode]', el).forEach(s => s.onchange = async () => { const t = p.tiers[s.dataset.mode]; t.mode = s.value; await P.persist(); P.render(); });
      $$('[data-tier]', el).forEach(s => s.onchange = async () => {
        const sid = s.dataset.tier; const nt = +s.value; const adv = E().tierAdvice(p, sid, nt);
        const go = adv.level !== 'warn' || await App().confirm(adv.msg + '<br><br>Querem mesmo mudar?', 'Mudar mesmo assim');
        if (!go) { s.value = p.tiers[sid].tier; return; }
        p.tierLog.push({ ts: Date.now(), sub: sid, from: p.tiers[sid].tier, to: nt, why: 'manual (pais)' });
        p.tiers[sid].tier = nt; p.tiers[sid].auto = 0; p.tiers[sid].help = 0;
        await P.persist(adv.level === 'warn' ? 'Escalão alterado.' : adv.msg);
      });
      $$('[data-train]', el).forEach(b => b.onclick = () => { P.isOpen = false; App().startTraining(b.dataset.train); });
      $$('[data-reassess]', el).forEach(b => b.onclick = async () => { delete p.assessed[b.dataset.reassess]; await P.persist('A avaliação será repetida quando esta competência voltar a aparecer na aventura.'); P.render(); });
    },
    warnActive(p) {
      const w = $('#activeWarn'); if (!w) return;
      const n = E().activeComps(p).length;
      w.innerHTML = n === 1 ? '<p class="alert">⚠️ Só há uma competência ativa: não será possível alternar entre áreas.</p>' : '';
    },
    subRow(p, sid) {
      const s = C().subs[sid]; const t = p.tiers[sid]; const st = p.stats[sid] || {}; const ev = E().evidence(p, sid);
      const reading = s.reading && !p.settings.readingMode;
      return `<div class="subrow ${p.subPrio[sid] ? '' : 'off'}">
        <div class="sname"><b>${s.name}</b>${s.therapist ? ' <span class="tag th" title="Validar com a terapeuta">terapeuta</span>' : ''}${reading ? ' <span class="tag">requer modo leitura</span>' : ''}
          <div class="muted small">${st.levels || 0} níveis · ${U.pct(st.first || 0, st.tasks || 0)}% à 1.ª · ${st.hinted || 0} com pista · recentes: ${ev.auto}/${ev.n} autónomos</div></div>
        <label>Prioridade ${prioSel(p.subPrio[sid], `data-sp="${sid}"`)}</label>
        <label>Modo <select data-mode="${sid}"><option value="auto" ${t.mode === 'auto' ? 'selected' : ''}>Automático</option><option value="manual" ${t.mode === 'manual' ? 'selected' : ''}>Manual</option></select></label>
        <label>Escalão <select data-tier="${sid}">${U.range(1, s.maxTier).map(k => `<option ${k === t.tier ? 'selected' : ''}>${k}</option>`).join('')}</select> <span class="muted">/ ${s.maxTier}</span></label>
        <button class="btn ghost sm" data-train="${sid}" ${p.subPrio[sid] ? '' : 'disabled'}>▶ Treinar</button></div>`;
    },

    // ---------- Sons-alvo (gravações) ----------
    async sons(el, p) {
      const keys = Object.keys(G.TARGET_SOUNDS);
      const have = {}; for (const k of keys) have[k] = !!(await G.Store.getMedia(p.id, 'som_' + k));
      el.innerHTML = `<p>Para fonemas isolados, a voz sintetizada não é fiável (pode dizer o nome da letra ou acrescentar vogais). Gravem aqui o som-alvo, idealmente como indicado pela terapeuta. As gravações ficam só neste tablet e entram nas cópias de segurança. Sem gravação, o jogo usa palavras de exemplo.</p>
        ${keys.map(k => { const S = G.TARGET_SOUNDS[k]; return `<div class="pcard rec"><h3>${S.name}</h3><p class="muted small">Exemplos: ${S.exWords.join(', ')} · Ativo: ${E().subActive(p, 'fon.som_' + k) ? 'sim' : 'não'}</p>
          <div class="row"><button class="btn go sm" data-rec="${k}">⏺ Gravar</button><button class="btn ghost sm" data-play="${k}" ${have[k] ? '' : 'disabled'}>▶ Ouvir</button><button class="btn ghost sm" data-del="${k}" ${have[k] ? '' : 'disabled'}>🗑 Apagar</button><span class="muted small">${have[k] ? '✅ Gravado' : 'Sem gravação'}</span></div></div>`; }).join('')}
        <p class="muted small">Recomendação da especificação: confirmar com a terapeuta os objetivos antes de ativar estes conteúdos (Competências → Sons e palavras).</p>`;
      let rec = null;
      $$('[data-rec]', el).forEach(b => b.onclick = async () => {
        const k = b.dataset.rec;
        if (rec) { rec.stop(); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const chunks = []; rec = new MediaRecorder(stream);
          rec.ondataavailable = e => chunks.push(e.data);
          rec.onstop = async () => { stream.getTracks().forEach(t => t.stop()); rec = null; await G.Store.putMedia(p.id, 'som_' + k, new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' })); App().toast('Gravação guardada.'); P.render(); };
          rec.start(); b.textContent = '⏹ Parar'; setTimeout(() => rec && rec.state === 'recording' && rec.stop(), 5000);
        } catch (e) { App().toast('Não foi possível usar o microfone.'); }
      });
      $$('[data-play]', el).forEach(b => b.onclick = async () => { const bl = await G.Store.getMedia(p.id, 'som_' + b.dataset.play); if (bl) A.say([{ blob: bl }]); });
      $$('[data-del]', el).forEach(b => b.onclick = async () => { if (await App().confirm('Apagar esta gravação?', 'Apagar')) { await G.Store.deleteMedia(p.id, 'som_' + b.dataset.del); P.render(); } });
    },

    // ---------- Definições ----------
    definicoes(el, p) {
      const s = p.settings; const games = C().minigames;
      el.innerHTML = `<div class="form">
        <label>Idade <select id="age">${U.range(3, 10).map(a => `<option ${a === p.age ? 'selected' : ''}>${a}</option>`).join('')}</select><span class="muted small">Define só os exercícios iniciais; a progressão não fica limitada.</span></label>
        <label>Mundo <select id="theme">${Object.entries(G.THEMES).map(([k, t]) => `<option value="${k}" ${k === p.theme ? 'selected' : ''}>${t.icon} ${t.name}</option>`).join('')}</select><span class="muted small">Mudar de mundo mantém níveis, estrelas e decorações de cada mundo.</span></label>
        <label>Avatar <span class="avatars">${G.AVATARS.map(a => `<button class="av ${a === p.avatar ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</span></label>
        <label>Inglês <select id="variant"><option value="en-GB" ${s.englishVariant === 'en-GB' ? 'selected' : ''}>Britânico (en-GB)</option><option value="en-US" ${s.englishVariant === 'en-US' ? 'selected' : ''}>Americano (en-US)</option></select></label>
        <label><input type="checkbox" id="reading" ${s.readingMode ? 'checked' : ''}> Modo leitura (ativa exercícios que exigem ler)</label>
        <label><input type="checkbox" id="assess" ${s.assessOn ? 'checked' : ''}> Avaliação inicial em cada competência nova</label>
        <label>Subir de escalão após <select id="upAfter">${[2, 3, 4].map(k => `<option ${k === (s.upAfter || 2) ? 'selected' : ''}>${k}</option>`).join('')}</select> níveis sem ajuda <span class="muted small">(um nível perfeito conta 1,5)</span></label>
        <label>Jogo especial a cada <select id="interval">${[2, 3, 4, 5].map(k => `<option ${k === s.minigameInterval ? 'selected' : ''}>${k}</option>`).join('')}</select> níveis <span class="muted small">(afeta só níveis futuros ainda não atribuídos)</span></label>
        <fieldset><legend>Jogos especiais ativos</legend>${Object.values(games).map(g => `<label><input type="checkbox" data-g="${g.id}" ${s.minigamesOn[g.id] ? 'checked' : ''}> ${g.icon} ${g.name}</label>`).join('')}
          <label>Favorito <select id="fav"><option value="">—</option>${Object.values(games).map(g => `<option value="${g.id}" ${s.favGame === g.id ? 'selected' : ''}>${g.name}</option>`).join('')}</select></label></fieldset>
        <fieldset><legend>Tempo</legend>
          <label><input type="checkbox" id="pauseOn" ${s.pauseOn ? 'checked' : ''}> Sugerir pausa após <input type="number" id="pauseMin" min="5" max="60" value="${s.pauseMin}"> min</label>
          <label><input type="checkbox" id="limitOn" ${s.limitOn ? 'checked' : ''}> Limite de sessão <input type="number" id="limitMin" min="5" max="120" value="${s.limitMin}"> min, margem <input type="number" id="graceMin" min="0" max="10" value="${s.graceMin}"> min</label>
          <p class="muted small">Tempo desta sessão: ${Math.round(p.session.activeMs / 60000)} min. Uma nova sessão começa após 1 hora sem jogar.</p>
          <button class="btn ghost sm" id="extend">Prolongar sessão +10 min</button></fieldset>
        <fieldset><legend>Som</legend>
          <label>Volume da voz <input type="range" id="voiceVol" min="0" max="1" step="0.1" value="${s.voiceVol}"></label>
          <label>Volume dos efeitos <input type="range" id="sfxVol" min="0" max="1" step="0.1" value="${s.sfxVol}"></label>
          <label><input type="checkbox" id="musicOn" ${s.musicOn !== false ? 'checked' : ''}> Música no menu inicial, volume <input type="range" id="musicVol" min="0.05" max="1" step="0.05" value="${s.musicVol ?? 0.35}"></label>
          <label>Velocidade da voz <input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${s.rate}"></label>
          ${P.voiceStatusHTML()}<div class="row"><button class="btn ghost sm" id="tpt">▶ pt-PT</button><button class="btn ghost sm" id="ten">▶ Inglês</button></div></fieldset>
        <button class="btn ghost" id="chpin">Mudar PIN</button></div>`;
      const save = async (msg) => { App().applyAudio(); await P.persist(msg || 'Guardado.'); };
      $('#age').onchange = e => { p.age = +e.target.value; save(); };
      $('#theme').onchange = e => { p.theme = e.target.value; save('Mundo alterado. Progresso mantido.'); };
      $$('.av', el).forEach(b => b.onclick = e => { e.preventDefault(); p.avatar = b.dataset.a; save(); P.render(); });
      $('#variant').onchange = e => { s.englishVariant = e.target.value; save(); };
      $('#reading').onchange = e => { s.readingMode = e.target.checked; if (s.readingMode && !p.subPrio['ing.palavras']) p.subPrio['ing.palavras'] = 2; save(); };
      $('#assess').onchange = e => { s.assessOn = e.target.checked; save(); };
      $('#upAfter').onchange = e => { s.upAfter = +e.target.value; save(); };
      $('#interval').onchange = e => { s.minigameInterval = +e.target.value; save('Aplica-se aos próximos níveis.'); };
      $$('[data-g]', el).forEach(c => c.onchange = () => { s.minigamesOn[c.dataset.g] = c.checked; save(); });
      $('#fav').onchange = e => { s.favGame = e.target.value || null; save(); };
      $('#pauseOn').onchange = e => { s.pauseOn = e.target.checked; save(); };
      $('#pauseMin').onchange = e => { s.pauseMin = U.clamp(+e.target.value || 12, 5, 60); save(); };
      $('#limitOn').onchange = e => { s.limitOn = e.target.checked; save(); };
      $('#limitMin').onchange = e => { s.limitMin = U.clamp(+e.target.value || 20, 5, 120); save(); };
      $('#graceMin').onchange = e => { s.graceMin = U.clamp(+e.target.value || 0, 0, 10); save(); };
      $('#extend').onclick = () => { G.Session.extend(10); save('Sessão prolongada 10 minutos.'); };
      $('#musicOn').onchange = e => { s.musicOn = e.target.checked; save(); };
      $('#musicVol').onchange = e => { s.musicVol = +e.target.value; save(); };
      ['voiceVol', 'sfxVol', 'rate'].forEach(k => $('#' + k).onchange = e => { s[k] = +e.target.value; save(); });
      $('#tpt').onclick = () => A.say([PT('Olá! Toca no número certo.')]);
      $('#ten').onclick = () => A.say([G.EN('Find the blue balloon')]);
      $('#chpin').onclick = async () => { const a = await App().pin('Novo PIN'); if (!a) return; const b = await App().pin('Repetir PIN'); if (a !== b) return App().toast('Os PIN não coincidem.'); App().app.pinHash = await U.hash(a); await G.Store.saveApp(App().app); App().toast('PIN alterado.'); };
    },

    // ---------- Histórico ----------
    historico(el, p) {
      const subs = C().subs;
      const h = p.history.slice(-40).reverse();
      const modeL = { adventure: 'Aventura', training: 'Treino', replay: 'Repetição' };
      el.innerHTML = `<h3>Últimos níveis</h3><table class="tbl"><tr><th>Data</th><th>Tipo</th><th>Conteúdo</th><th>Esc.</th><th>1.ª tentativa</th><th>Erros</th><th>Pistas</th><th>Resultado</th></tr>
        ${h.map(x => `<tr><td>${U.fmtDate(x.ts)}</td><td>${x.kind === 'assess' ? 'Avaliação' : x.kind === 'special' ? 'Jogo especial' : modeL[x.mode]}</td><td>${x.sub && subs[x.sub] ? subs[x.sub].name : x.game ? C().minigames[x.game].name : x.comp ? C().comps[x.comp].name : '—'}</td><td>${x.tier || ''}</td><td>${x.first}/${x.tasks}</td><td>${x.errors}</td><td>${x.hints + x.demos}</td><td>${x.kind === 'special' ? '—' : x.autonomous ? 'Autónomo' : x.assisted ? 'Assistido' : 'Com novas tentativas'}</td></tr>`).join('')}</table>
        <h3>Evolução dos escalões</h3><ul>${p.tierLog.slice(-20).reverse().map(t => `<li>${U.fmtDate(t.ts)} — ${subs[t.sub] ? subs[t.sub].name : t.sub}: ${t.from} → ${t.to} (${t.why})</li>`).join('') || '<li class="muted">Sem alterações ainda.</li>'}</ul>`;
    },

    // ---------- Perfis ----------
    async perfis(el, p) {
      const list = await G.Store.listProfiles();
      el.innerHTML = `<div class="profiles-list">${list.map(x => `<div class="pcard prow"><span class="emo big">${x.avatar}</span><b>${U.esc(x.name)}</b> <span class="muted">${x.age} anos · ${(x.levels || []).filter(l => l.done).length} níveis</span>
        ${x.id === p.id ? '<span class="tag">ativo</span>' : `<button class="btn ghost sm" data-sw="${x.id}">Mudar para este</button>`}
        <button class="btn danger sm" data-rm="${x.id}">Remover</button></div>`).join('')}</div>
        <div class="pcard"><h3>Novo perfil</h3><label>Nome <input id="nn" maxlength="20"></label><label>Idade <select id="na">${U.range(3, 10).map(a => `<option ${a === 5 ? 'selected' : ''}>${a}</option>`).join('')}</select></label><button class="btn go" id="add">Criar</button></div>`;
      $$('[data-sw]', el).forEach(b => b.onclick = async () => { await App().save(); P.isOpen = false; App().openProfile(b.dataset.sw); });
      $$('[data-rm]', el).forEach(b => b.onclick = async () => {
        if (list.length === 1) return App().toast('Tem de existir pelo menos um perfil.');
        if (!await App().confirm('Remover este perfil e todo o seu progresso? Sugerimos exportar uma cópia antes. Esta ação não pode ser desfeita.', 'Remover')) return;
        if (!await App().parentGate()) return;
        await G.Store.deleteProfile(b.dataset.rm);
        if (b.dataset.rm === p.id) { const rest = await G.Store.listProfiles(); P.isOpen = false; return App().openProfile(rest[0].id); }
        P.render();
      });
      $('#add').onclick = async () => {
        const name = $('#nn').value.trim(); if (!name) return App().toast('Escrevam um nome.');
        const np = G.Profile.create({ name, age: +$('#na').value, avatar: G.AVATARS[list.length % G.AVATARS.length], theme: 'dinos' });
        await G.Store.saveProfile(np); App().toast('Perfil criado.'); P.render();
      };
    },

    // ---------- Dados ----------
    async dados(el, p) {
      const bks = (await G.Store.listBackups()).filter(b => b.profileId === p.id).slice(-5).reverse();
      el.innerHTML = `<div class="pcard"><h3>Cópia de segurança</h3><p>Guarda o progresso, definições e gravações deste perfil num ficheiro (para recuperar ou mudar de tablet).</p>
          <button class="btn go" id="exp">⬇ Exportar perfil</button> <label class="btn ghost">⬆ Importar ficheiro<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
        <div class="pcard"><h3>Cópias automáticas</h3><p class="muted small">São criadas antes de cada atualização de dados e de cada importação.</p>
          <ul>${bks.map(b => `<li>${U.fmtDate(b.ts)} — ${b.key.split(':')[0]} <button class="btn ghost sm" data-restore="${b.key}">Repor</button></li>`).join('') || '<li class="muted">Nenhuma.</li>'}</ul></div>
        <div class="pcard danger"><h3>Recomeçar</h3><p>Apaga o progresso deste perfil (níveis, estrelas, histórico). As definições e gravações mantêm-se.</p><button class="btn danger" id="reset">Apagar progresso</button></div>
        <p class="muted small">Versão da app: ${G.VERSION} · catálogo ${C().version} · esquema de dados ${G.Store.SCHEMA}. Todos os dados ficam guardados localmente neste dispositivo.</p>`;
      $('#exp').onclick = async () => {
        const data = await G.Store.exportProfile(p.id);
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `aventura-${p.name.replace(/[^\w-]+/g, '_')}-${U.todayISO()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      };
      $('#imp').onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const obj = JSON.parse(await f.text());
          const exists = (await G.Store.listProfiles()).some(x => x.id === obj.profile.id);
          let asNew = false;
          if (exists) asNew = !(await App().confirm(`Já existe o perfil "${U.esc(obj.profile.name)}". Substituir pelo da cópia? (Cancelar importa como perfil novo.)`, 'Substituir'));
          const np = await G.Store.importProfile(obj, asNew);
          App().toast('Importado: ' + np.name); P.isOpen = false; App().openProfile(np.id);
        } catch (err) { App().toast('Não foi possível importar: ' + err.message, 4000); }
      };
      $$('[data-restore]', el).forEach(b => b.onclick = async () => {
        if (!await App().confirm('Repor esta cópia? O estado atual será substituído.', 'Repor')) return;
        const t = (await G.Store.listBackups()).find(x => x.key === b.dataset.restore);
        if (!t) return;
        const d = await new Promise(res => { const tx = indexedDBTx('backups', b.dataset.restore, res); return tx; });
        if (d) { await G.Store.saveProfile(d.data); P.isOpen = false; App().openProfile(d.data.id); }
      });
      $('#reset').onclick = async () => {
        if (!await App().confirm('Apagar todo o progresso de ' + U.esc(p.name) + '? Esta ação não pode ser desfeita (exportem uma cópia antes, se quiserem).', 'Apagar progresso')) return;
        if (!await App().parentGate()) return;
        Object.assign(p, { levels: [], items: {}, history: [], stats: {}, introSeen: {}, tierLog: [], clock: 0, current: null, assessed: {}, rewards: { stars: 0, decor: {}, pending: 0 } });
        p.tiers = {}; G.Profile.ensureDefaults(p); E().assignNext(p);
        await P.persist('Progresso apagado.'); P.render();
      };
    },
  };
  function indexedDBTx(store, key, cb) {
    const rq = indexedDB.open('aventura-afonso');
    rq.onsuccess = () => { const g = rq.result.transaction(store, 'readonly').objectStore(store).get(key); g.onsuccess = () => cb(g.result); g.onerror = () => cb(null); };
  }
  G.Parents = P;
})();
