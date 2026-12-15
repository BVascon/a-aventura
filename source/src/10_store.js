/* Armazenamento local (IndexedDB), perfis, migrações e cópias de segurança */
'use strict';
(function () {
  const DB_NAME = 'aventura-afonso';
  const DB_VER = 1;
  const SCHEMA = 2; // versão do esquema do perfil
  let db = null;

  function open() {
    return new Promise((res, rej) => {
      const rq = indexedDB.open(DB_NAME, DB_VER);
      rq.onupgradeneeded = () => {
        const d = rq.result;
        if (!d.objectStoreNames.contains('app')) d.createObjectStore('app');
        if (!d.objectStoreNames.contains('profiles')) d.createObjectStore('profiles', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('media')) d.createObjectStore('media');
        if (!d.objectStoreNames.contains('backups')) d.createObjectStore('backups', { keyPath: 'key' });
      };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
  }
  function tx(stores, mode, fn) {
    return new Promise((res, rej) => {
      const t = db.transaction(stores, mode);
      let out;
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('abort'));
      out = fn(t);
      if (out && typeof out.then === 'function') out.then(v => { out = v; });
    });
  }
  function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

  // Migrações: cada função recebe o perfil na versão N e devolve na N+1.
  const MIGRATIONS = {
    // v1 → v2: avaliação inicial mais ambiciosa; repete as avaliações sem apagar progresso
    1: p => { p.assessed = {}; p.settings = Object.assign({ upAfter: 2 }, p.settings); p.notes = (p.notes || []).concat([{ ts: Date.now(), text: 'Atualização 0.2: avaliações iniciais repetidas com o novo método.' }]); return p; },
  };

  const Store = {
    SCHEMA,
    async init() {
      db = await open();
      try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* opcional */ }
    },
    async getApp() {
      const t = db.transaction('app', 'readonly');
      return (await req(t.objectStore('app').get('main'))) || { pinHash: null, activeProfile: null, created: Date.now() };
    },
    async saveApp(app) { await tx('app', 'readwrite', t => t.objectStore('app').put(app, 'main')); },
    async listProfiles() {
      const t = db.transaction('profiles', 'readonly');
      const all = await req(t.objectStore('profiles').getAll());
      return all.sort((a, b) => a.createdAt - b.createdAt);
    },
    async rawProfile(id) {
      const t = db.transaction('profiles', 'readonly');
      return req(t.objectStore('profiles').get(id));
    },
    // Carrega e migra de forma transacional, com cópia de segurança anterior.
    async loadProfile(id, opts = {}) {
      let p = await Store.rawProfile(id);
      if (!p) return null;
      if ((p.schema || 0) < SCHEMA || opts.forceMigrate) {
        const backupKey = 'pre-migr:' + id + ':' + Date.now();
        await tx('backups', 'readwrite', t => t.objectStore('backups').put({ key: backupKey, profileId: id, ts: Date.now(), schema: p.schema, data: G.U.clone(p) }));
        try {
          let cur = G.U.clone(p);
          for (let v = cur.schema || 0; v < SCHEMA; v++) {
            if (MIGRATIONS[v]) cur = MIGRATIONS[v](cur);
            cur.schema = v + 1;
          }
          if (opts.simulateFailure) throw new Error('Falha simulada de migração');
          G.Profile.ensureDefaults(cur);
          await Store.saveProfile(cur);
          p = cur;
        } catch (err) {
          console.error('Migração falhou, a restaurar cópia', err);
          const t = db.transaction('backups', 'readonly');
          const b = await req(t.objectStore('backups').get(backupKey));
          await tx('profiles', 'readwrite', t2 => t2.objectStore('profiles').put(b.data));
          p = b.data;
          p._migrationFailed = String(err && err.message || err);
        }
      }
      G.Profile.ensureDefaults(p);
      return p;
    },
    async saveProfile(p) {
      p.updatedAt = Date.now();
      const copy = JSON.parse(JSON.stringify(p, (k, v) => (k.startsWith('_') ? undefined : v)));
      await tx('profiles', 'readwrite', t => t.objectStore('profiles').put(copy));
    },
    async deleteProfile(id) {
      const keys = await Store.listMediaKeys(id);
      await tx(['profiles', 'media'], 'readwrite', t => {
        t.objectStore('profiles').delete(id);
        keys.forEach(k => t.objectStore('media').delete(k));
      });
    },
    async putMedia(pid, name, blob) { await tx('media', 'readwrite', t => t.objectStore('media').put(blob, pid + '|' + name)); },
    async getMedia(pid, name) { const t = db.transaction('media', 'readonly'); return req(t.objectStore('media').get(pid + '|' + name)); },
    async deleteMedia(pid, name) { await tx('media', 'readwrite', t => t.objectStore('media').delete(pid + '|' + name)); },
    async listMediaKeys(pid) {
      const t = db.transaction('media', 'readonly');
      const keys = await req(t.objectStore('media').getAllKeys());
      return keys.filter(k => String(k).startsWith(pid + '|'));
    },
    async listBackups() {
      const t = db.transaction('backups', 'readonly');
      return (await req(t.objectStore('backups').getAll())).map(b => ({ key: b.key, profileId: b.profileId, ts: b.ts, schema: b.schema }));
    },
    async exportProfile(id) {
      const p = await Store.rawProfile(id);
      const keys = await Store.listMediaKeys(id);
      const media = [];
      for (const k of keys) {
        const name = String(k).split('|').slice(1).join('|');
        const blob = await Store.getMedia(id, name);
        if (blob) media.push({ name, type: blob.type, data: await G.U.blobToB64(blob) });
      }
      return { format: 'aventura-afonso-backup', exportedAt: Date.now(), schema: p.schema, catalog: G.Cat.version, profile: p, media };
    },
    async importProfile(obj, asNew) {
      if (!obj || obj.format !== 'aventura-afonso-backup' || !obj.profile) throw new Error('Ficheiro de cópia de segurança inválido.');
      const p = G.U.clone(obj.profile);
      if (asNew) { p.id = 'p_' + G.U.uid(); p.name = p.name + ' (cópia)'; }
      const existing = await Store.rawProfile(p.id);
      if (existing) {
        await tx('backups', 'readwrite', t => t.objectStore('backups').put({ key: 'pre-import:' + p.id + ':' + Date.now(), profileId: p.id, ts: Date.now(), schema: existing.schema, data: existing }));
      }
      await tx('profiles', 'readwrite', t => t.objectStore('profiles').put(p));
      for (const m of obj.media || []) await Store.putMedia(p.id, m.name, await G.U.b64ToBlob(m.data));
      return Store.loadProfile(p.id); // aplica migrações se a cópia for antiga
    },
  };
  G.Store = Store;
})();
