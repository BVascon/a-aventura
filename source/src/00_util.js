/* Aventura do Afonso — utilitários */
'use strict';
const G = (window.G = window.G || {});

G.U = {
  rng(seed) {
    let a = (seed >>> 0) || 0x9e3779b9;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  int(r, a, b) { return a + Math.floor(r() * (b - a + 1)); },
  pick(r, arr) { return arr[Math.floor(r() * arr.length)]; },
  shuffle(r, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },
  sample(r, arr, n) { return G.U.shuffle(r, arr).slice(0, n); },
  weighted(r, entries) { // entries: [[value, weight]]
    const tot = entries.reduce((s, e) => s + Math.max(0, e[1]), 0);
    if (tot <= 0) return entries.length ? entries[0][0] : null;
    let x = r() * tot;
    for (const [v, w] of entries) { if (w <= 0) continue; x -= w; if (x < 0) return v; }
    return entries[entries.length - 1][0];
  },
  range(a, b) { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; },
  clamp(x, a, b) { return Math.max(a, Math.min(b, x)); },
  uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  seed() { return (Math.random() * 2 ** 31) >>> 0; },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  clone(o) { return JSON.parse(JSON.stringify(o)); },
  $(sel, root) { return (root || document).querySelector(sel); },
  $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); },
  sleep(ms) { return new Promise(r => setTimeout(r, ms)); },
  todayISO() { const d = new Date(); return d.toISOString().slice(0, 10); },
  fmtDate(ts) { if (!ts) return '—'; const d = new Date(ts); return d.toLocaleDateString('pt-PT') + ' ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }); },
  async hash(s) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('aventura:' + s));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  },
  blobToB64(blob) {
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
  },
  async b64ToBlob(dataUrl) { const r = await fetch(dataUrl); return r.blob(); },
  pct(a, b) { return b ? Math.round((100 * a) / b) : 0; },
};

G.NUM_PT = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezasseis', 'dezassete', 'dezoito', 'dezanove', 'vinte'];
G.NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
G.PT = (t) => ({ t, l: 'pt' });
G.EN = (t) => ({ t, l: 'en' });
