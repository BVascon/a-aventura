/* Arranque */
'use strict';
G.VERSION = '0.4.0';
G.Audio.resolveRec = async (name) => (G.App.p ? G.Store.getMedia(G.App.p.id, name) : null);
window.addEventListener('hashchange', () => { if (G.App.p && !G.Parents.isOpen) G.App.route(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.App.p) { G.Audio.stop(); G.App.save(); } });
window.addEventListener('DOMContentLoaded', async () => {
  try {
    await G.App.boot();
    G.Session.start();
  } catch (e) {
    console.error(e);
    document.getElementById('app').innerHTML = '<div class="screen center-col"><h2>Não foi possível arrancar 😕</h2><p>' + G.U.esc(e.message || e) + '</p></div>';
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => { /* sem modo offline neste alojamento */ });
  }
});
