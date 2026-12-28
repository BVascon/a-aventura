/* Cenários ilustrados (SVG) dos mundos e ícones do jogo — visual de videojogo de aventura */
'use strict';
(function () {
  const U = G.U;

  // ---------- Ícones (SVG, traço claro) ----------
  const sv = (body, vb = '0 0 48 48') => `<svg viewBox="${vb}" class="ico" aria-hidden="true">${body}</svg>`;
  const ST = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  G.ICONS = {
    mat: sv(`<path ${ST} d="M10 17h12M16 11v12M28 31h12M10 35l10-10M10 25l10 10"/><path ${ST} d="M30 13h8"/>`),
    fon: sv(`<path ${ST} d="M8 19h7l9-7v24l-9-7H8z"/><path ${ST} d="M30 17a9 9 0 0 1 0 14M35 12a16 16 0 0 1 0 24"/>`),
    ing: sv(`<path ${ST} d="M7 10h34v22H22l-9 7v-7H7z"/><text x="24" y="27" text-anchor="middle" font-size="14" font-family="Lilita One,sans-serif" fill="currentColor">EN</text>`),
    vis: sv(`<circle ${ST} cx="20" cy="20" r="11"/><path ${ST} d="M28 28l11 11"/>`),
    log: sv(`<path ${ST} d="M10 14h9a4 4 0 1 1 8 0h9v9a4 4 0 1 0 0 8v7H27a4 4 0 1 0-8 0h-9v-9a4 4 0 1 1 0-8z"/>`),
    let: sv(`<text x="24" y="33" text-anchor="middle" font-size="26" font-family="Lilita One,sans-serif" fill="currentColor">Ab</text>`),
    sud: sv(`<rect ${ST} x="8" y="8" width="32" height="32" rx="3"/><path ${ST} d="M18.7 8v32M29.3 8v32M8 18.7h32M8 29.3h32" stroke-width="2.5"/>`),
    snake: sv(`<path ${ST} d="M8 34c6 0 6-8 12-8s6 8 12 8 8-10 2-14-10 2-12-4 6-8 12-6"/><circle cx="38" cy="10" r="2.6" fill="currentColor"/>`),
    memory: sv(`<rect ${ST} x="7" y="11" width="16" height="24" rx="3" transform="rotate(-10 15 23)"/><rect ${ST} x="25" y="13" width="16" height="24" rx="3" transform="rotate(8 33 25)"/>`),
    eggs: sv(`<path ${ST} d="M24 7c8 0 13 13 13 21a13 13 0 0 1-26 0c0-8 5-21 13-21z"/><path ${ST} d="M15 27l5-4 4 4 4-4 5 4" stroke-width="3"/>`),
    lock: sv(`<rect ${ST} x="12" y="21" width="24" height="18" rx="3"/><path ${ST} d="M17 21v-5a7 7 0 0 1 14 0v5"/>`),
    star: sv(`<path d="M24 5l5.6 12 13 1.5-9.7 8.8 2.7 12.9L24 33.6 12.4 40.2l2.7-12.9-9.7-8.8 13-1.5z" fill="currentColor"/>`),
    home: sv(`<path ${ST} d="M8 23L24 9l16 14M13 20v18h22V20"/>`),
    sound: sv(`<path ${ST} d="M8 19h7l9-7v24l-9-7H8z"/><path ${ST} d="M30 18a8 8 0 0 1 0 12M35 13a15 15 0 0 1 0 22"/>`),
    bulb: sv(`<path ${ST} d="M17 30c-4-3-6-7-6-11a13 13 0 0 1 26 0c0 4-2 8-6 11v4H17z"/><path ${ST} d="M19 40h10"/>`),
    help: sv(`<path ${ST} d="M17 17a7 7 0 1 1 9 7c-2 1-2 2-2 5"/><circle cx="24" cy="37" r="2.6" fill="currentColor"/>`),
    gear: sv(`<circle ${ST} cx="24" cy="24" r="6"/><path ${ST} d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/>`),
    gift: sv(`<rect ${ST} x="8" y="18" width="32" height="22" rx="2"/><path ${ST} d="M6 18h36M24 18v22M24 18c-4-8-12-8-11-3 1 4 11 3 11 3zM24 18c4-8 12-8 11-3-1 4-11 3-11 3z"/>`),
    play: sv(`<path d="M16 10l22 14-22 14z" fill="currentColor"/>`),
    music: sv(`<path ${ST} d="M18 34V12l20-5v22"/><circle cx="13" cy="34" r="5" fill="currentColor"/><circle cx="33" cy="29" r="5" fill="currentColor"/>`),
    mute: sv(`<path ${ST} d="M18 34V12l20-5v22"/><circle cx="13" cy="34" r="5" fill="currentColor"/><circle cx="33" cy="29" r="5" fill="currentColor"/><path ${ST} d="M8 8l32 32" stroke="#ff6b5e"/>`),
    lockpad: sv(`<rect ${ST} x="12" y="21" width="24" height="18" rx="3"/><path ${ST} d="M17 21v-5a7 7 0 0 1 14 0v5"/>`),
    mundo: sv(`<circle ${ST} cx="24" cy="24" r="16"/><path ${ST} d="M8 24h32M24 8c-6 6-6 26 0 32M24 8c6 6 6 26 0 32" stroke-width="3"/>`),
    map: sv(`<path ${ST} d="M6 12l12-4 12 4 12-4v28l-12 4-12-4-12 4zM18 8v28M30 12v28"/>`),
  };
  G.icon = (k) => G.ICONS[k] || G.ICONS.star;

  // ---------- Primitivas de cenário ----------
  const P = {
    palm(x, y, s, c) {
      const t = `<path d="M${x} ${y} q${4 * s} ${-30 * s} ${-2 * s} ${-60 * s}" stroke="${c.trunk}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`;
      const tx = x - 2 * s, ty = y - 60 * s;
      const leaves = [[-38, 8], [-26, -14], [0, -22], [26, -14], [38, 8], [16, 18], [-16, 18]].map(([dx, dy]) => `<path d="M${tx} ${ty} q${dx * 0.5 * s} ${(dy - 18) * s} ${dx * s} ${dy * s} q${-dx * 0.35 * s} ${-6 * s} ${-dx * s} ${-dy * s}z" fill="${c.leaf}"/>`).join('');
      return t + leaves;
    },
    fern(x, y, s, col) {
      let o = '';
      for (let i = -3; i <= 3; i++) { const a = i * 0.32; const ex = x + Math.sin(a) * 46 * s, ey = y - Math.cos(a) * 40 * s; o += `<path d="M${x} ${y} Q${x + Math.sin(a) * 18 * s} ${y - 34 * s} ${ex} ${ey}" stroke="${col}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>`; }
      return o;
    },
    rock(x, y, s, c) { return `<ellipse cx="${x}" cy="${y}" rx="${26 * s}" ry="${15 * s}" fill="${c.rock}"/><ellipse cx="${x - 6 * s}" cy="${y - 5 * s}" rx="${11 * s}" ry="${5 * s}" fill="${c.rockHi}"/>`; },
    volcano(x, y, s, c) {
      return `<radialGradient id="lv${Math.round(x + y)}"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
        <circle cx="${x}" cy="${y - 120 * s}" r="${90 * s}" fill="url(#lv${Math.round(x + y)})"/>
        <path d="M${x - 150 * s} ${y} L${x - 30 * s} ${y - 120 * s} L${x + 30 * s} ${y - 120 * s} L${x + 150 * s} ${y}z" fill="${c.volcano}"/>
        <path d="M${x - 30 * s} ${y - 120 * s} L${x + 30 * s} ${y - 120 * s} L${x + 18 * s} ${y - 104 * s} L${x + 4 * s} ${y - 70 * s} L${x - 8 * s} ${y - 96 * s} L${x - 20 * s} ${y - 108 * s}z" fill="#ff6a2b"/>
        <path d="M${x - 4 * s} ${y - 130 * s} q${-20 * s} ${-30 * s} ${6 * s} ${-60 * s} q${24 * s} ${-24 * s} ${-2 * s} ${-56 * s}" stroke="rgba(200,190,180,.35)" stroke-width="${22 * s}" fill="none" stroke-linecap="round"/>`;
    },
    longneck(x, y, s, col) {
      return `<path d="M${x} ${y} c${10 * s} ${-26 * s} ${50 * s} ${-30 * s} ${70 * s} ${-18 * s} c${10 * s} ${-30 * s} ${14 * s} ${-62 * s} ${34 * s} ${-70 * s} c${10 * s} ${-3 * s} ${16 * s} ${4 * s} ${8 * s} ${9 * s} c${-12 * s} ${8 * s} ${-14 * s} ${40 * s} ${-18 * s} ${70 * s} c${16 * s} ${8 * s} ${30 * s} ${10 * s} ${50 * s} ${4 * s} c${-20 * s} ${12 * s} ${-40 * s} ${10 * s} ${-52 * s} ${8 * s} l${-2 * s} ${18 * s} h${-10 * s} l${-2 * s} ${-14 * s} h${-36 * s} l${-2 * s} ${14 * s} h${-10 * s}z" fill="${col}"/>`;
    },
    range(y, w, h, col, r, peaks = 6) {
      let d = `M0 ${y}`; const step = w / peaks;
      for (let i = 0; i <= peaks; i++) d += ` L${i * step + step / 2 * (0.6 + r() * 0.8)} ${y - h * (0.5 + r() * 0.5)} L${(i + 1) * step} ${y - h * 0.15 * r()}`;
      return `<path d="${d} L${w} ${y + 2000} L0 ${y + 2000}z" fill="${col}"/>`;
    },
    hill(cx, y, rw, rh, col) { return `<ellipse cx="${cx}" cy="${y}" rx="${rw}" ry="${rh}" fill="${col}"/>`; },
    stars(w, h, r, n) { let o = ''; for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 0.6 + r() * 1.8; o += `<circle cx="${x}" cy="${y}" r="${s}" fill="#fff" opacity="${0.3 + r() * 0.7}"/>`; } return o; },
    planet(x, y, s, c1, c2) { return `<circle cx="${x}" cy="${y}" r="${40 * s}" fill="${c1}"/><circle cx="${x - 12 * s}" cy="${y - 10 * s}" r="${12 * s}" fill="${c2}" opacity=".5"/><ellipse cx="${x}" cy="${y}" rx="${66 * s}" ry="${14 * s}" fill="none" stroke="${c2}" stroke-width="${5 * s}" opacity=".8"/>`; },
    crater(x, y, s, c) { return `<ellipse cx="${x}" cy="${y}" rx="${30 * s}" ry="${10 * s}" fill="${c}"/><ellipse cx="${x}" cy="${y - 2 * s}" rx="${22 * s}" ry="${6 * s}" fill="rgba(0,0,0,.25)"/>`; },
    building(x, y, w, h, col, win) { let o = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${col}" rx="3"/>`; for (let yy = y - h + 12; yy < y - 14; yy += 20) for (let xx = x + 8; xx < x + w - 12; xx += 16) o += `<rect x="${xx}" y="${yy}" width="8" height="10" fill="${win}" opacity=".85"/>`; return o; },
    castle(x, y, s, c) { const t = (tx, tw, th) => `<rect x="${tx}" y="${y - th}" width="${tw}" height="${th}" fill="${c}"/><path d="M${tx - 4} ${y - th} L${tx + tw / 2} ${y - th - 34 * s} L${tx + tw + 4} ${y - th}z" fill="#e05297"/>`; return t(x - 70 * s, 34 * s, 110 * s) + t(x + 36 * s, 34 * s, 110 * s) + `<rect x="${x - 40 * s}" y="${y - 80 * s}" width="${80 * s}" height="${80 * s}" fill="${c}"/>` + t(x - 18 * s, 36 * s, 140 * s) + `<path d="M${x - 14 * s} ${y} v${-30 * s} a${14 * s} ${14 * s} 0 0 1 ${28 * s} 0 v${30 * s}z" fill="#4a2b4f"/>`; },
    acacia(x, y, s, c) { return `<path d="M${x} ${y} l${4 * s} ${-50 * s} l${-18 * s} ${-14 * s} M${x + 4 * s} ${y - 50 * s} l${20 * s} ${-12 * s}" stroke="${c.trunk}" stroke-width="${5 * s}" fill="none"/><ellipse cx="${x + 2 * s}" cy="${y - 66 * s}" rx="${52 * s}" ry="${14 * s}" fill="${c.leaf}"/>`; },
    wave(y, w, col, amp, r) { let d = `M0 ${y}`; for (let x = 0; x <= w; x += 40) d += ` q20 ${-amp * (0.6 + r() * 0.8)} 40 0`; return `<path d="${d} L${w} ${y + 3000} L0 ${y + 3000}z" fill="${col}"/>`; },
    island(x, y, s, c) { return `<ellipse cx="${x}" cy="${y}" rx="${70 * s}" ry="${16 * s}" fill="${c.sand}"/>` + P.palm(x + 10 * s, y - 4 * s, 0.8 * s, c); },
    ship(x, y, s) { return `<path d="M${x - 50 * s} ${y} h${100 * s} l${-14 * s} ${22 * s} h${-72 * s}z" fill="#5d3a1a"/><path d="M${x} ${y} v${-80 * s}" stroke="#3e2712" stroke-width="${4 * s}"/><path d="M${x + 2 * s} ${y - 76 * s} q${36 * s} ${30 * s} 0 ${64 * s}z" fill="#f3e9d2"/><path d="M${x} ${y - 80 * s} h${-22 * s} v${12 * s} h${22 * s}" fill="#1b1b1b"/>`; },
    flag(x, y, s) { let o = `<path d="M${x} ${y} v${-60 * s}" stroke="#ddd" stroke-width="${3 * s}"/>`; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) o += `<rect x="${x + i * 8 * s}" y="${y - 60 * s + j * 8 * s}" width="${8 * s}" height="${8 * s}" fill="${(i + j) % 2 ? '#111' : '#fff'}"/>`; return o; },
  };

  // ---------- Paletas e composição por mundo ----------
  const SCENES = {
    dinos: {
      sky: ['#0d2b2a', '#16433a', '#1f5a3f'], far: '#14382f', mid: '#1b4a36', near: '#0c2219',
      c: { trunk: '#4b3621', leaf: '#2f7d3f', rock: '#3c4a45', rockHi: '#56665f', volcano: '#2a1f1d' },
      path: '#c9a46b', pathEdge: '#7a5b34',
      seg(r, w, y0, h) {
        let o = '';
        o += P.range(y0 + h * 0.35, w, 160, this.far, r, 5);
        if (r() < 0.6) o += P.volcano(w * (r() < 0.5 ? 0.18 : 0.82), y0 + h * 0.42, 0.9 + r() * 0.4, this.c);
        if (r() < 0.6) o += P.longneck(w * (0.1 + r() * 0.7), y0 + h * 0.52, 0.9, '#123528');
        o += P.range(y0 + h * 0.62, w, 90, this.mid, r, 7);
        for (let i = 0; i < 4; i++) o += P.palm(w * (i < 2 ? 0.02 + r() * 0.18 : 0.8 + r() * 0.18), y0 + h * (0.55 + r() * 0.4), 1 + r() * 0.6, this.c);
        for (let i = 0; i < 3; i++) o += P.fern(w * (i % 2 ? 0.92 : 0.06) + (r() - .5) * 40, y0 + h * (0.3 + r() * 0.6), 0.9 + r() * 0.5, '#24603a');
        for (let i = 0; i < 2; i++) o += P.rock(w * (r() < 0.5 ? 0.12 : 0.88), y0 + h * (0.2 + r() * 0.7), 0.8 + r() * 0.6, this.c);
        return o;
      },
    },
    cidade: {
      sky: ['#1c2541', '#3a506b', '#5bc0be'], far: '#2b3a55', mid: '#22304a', near: '#131c2e',
      path: '#8d99ae', pathEdge: '#4a5568',
      seg(r, w, y0, h) {
        let o = ''; let x = 0;
        while (x < w) { const bw = 40 + r() * 50; o += P.building(x, y0 + h * 0.45, bw, 80 + r() * 140, this.far, '#ffd166'); x += bw + 6; }
        x = 0; while (x < w) { const bw = 50 + r() * 60; if (x < w * 0.22 || x > w * 0.72) o += P.building(x, y0 + h * 0.95, bw, 70 + r() * 120, this.mid, '#f6bd60'); x += bw + 10; }
        return o;
      },
    },
    espaco: {
      sky: ['#0b0820', '#1a1040', '#2d1b5e'], far: '#3b2a6b', mid: '#4a3580', near: '#1a1238',
      path: '#b39ddb', pathEdge: '#5e35b1',
      seg(r, w, y0, h) {
        let o = `<g transform="translate(0 ${y0})">${P.stars(w, h, r, 70)}</g>`;
        o += P.planet(w * (r() < 0.5 ? 0.15 : 0.85), y0 + h * (0.2 + r() * 0.4), 0.8 + r() * 0.8, U.pick(r, ['#ff8a65', '#4dd0e1', '#ba68c8', '#ffd54f']), '#fff3e0');
        for (let i = 0; i < 3; i++) o += P.crater(w * (r() < 0.5 ? 0.08 + r() * 0.15 : 0.78 + r() * 0.15), y0 + h * (0.3 + r() * 0.6), 0.8 + r() * 0.8, this.far);
        return o;
      },
    },
    reino: {
      sky: ['#2a1b3d', '#5b3a73', '#a86ca8'], far: '#4b2e5f', mid: '#3a2450', near: '#21142f',
      path: '#f3d37a', pathEdge: '#9c7a2c',
      seg(r, w, y0, h) {
        let o = P.range(y0 + h * 0.4, w, 120, this.far, r, 4);
        if (r() < 0.7) o += P.castle(w * (r() < 0.5 ? 0.16 : 0.84), y0 + h * 0.5, 0.9, '#c9b6e4');
        o += P.hill(w * 0.1, y0 + h * 0.9, 180, 70, this.mid) + P.hill(w * 0.9, y0 + h * 0.75, 200, 80, this.mid);
        o += `<g transform="translate(0 ${y0})">${P.stars(w, h * 0.4, r, 25)}</g>`;
        return o;
      },
    },
    piratas: {
      sky: ['#0b3c5d', '#1d6fa3', '#4fb3d9'], far: '#155e8a', mid: '#0f4c75', near: '#083553',
      c: { trunk: '#6d4c2f', leaf: '#3c9d5d', sand: '#e9c46a' },
      path: '#f1d397', pathEdge: '#a77b3b',
      seg(r, w, y0, h) {
        let o = P.wave(y0 + h * 0.1, w, this.far, 10, r);
        o += P.island(w * (r() < 0.5 ? 0.14 : 0.86), y0 + h * 0.4, 1 + r() * 0.4, this.c);
        if (r() < 0.6) o += P.ship(w * (r() < 0.5 ? 0.12 : 0.88), y0 + h * 0.8, 0.9);
        o += P.wave(y0 + h * 0.6, w, this.mid, 8, r);
        return o;
      },
    },
    animais: {
      sky: ['#3d2c12', '#8a5a1f', '#e0a339'], far: '#6b4a1d', mid: '#5a6b22', near: '#2f3a12',
      c: { trunk: '#3e2a14', leaf: '#4f6b1f' },
      path: '#e6c88f', pathEdge: '#8d6a32',
      seg(r, w, y0, h) {
        let o = `<circle cx="${w * 0.75}" cy="${y0 + h * 0.15}" r="60" fill="#ffcc66" opacity=".55"/>`;
        o += P.range(y0 + h * 0.4, w, 90, this.far, r, 4);
        for (let i = 0; i < 3; i++) o += P.acacia(w * (i % 2 ? 0.85 + r() * 0.1 : 0.05 + r() * 0.12), y0 + h * (0.45 + r() * 0.5), 1 + r() * 0.5, this.c);
        o += P.hill(w * 0.5, y0 + h * 1.05, w * 0.7, 90, this.mid);
        return o;
      },
    },
    corridas: {
      sky: ['#10202e', '#1f4e5f', '#3c8d6e'], far: '#1d4a3f', mid: '#25624b', near: '#0f2a20',
      path: '#4a4a4a', pathEdge: '#e8e8e8',
      seg(r, w, y0, h) {
        let o = P.range(y0 + h * 0.4, w, 110, this.far, r, 5);
        o += P.hill(w * 0.08, y0 + h * 0.8, 160, 60, this.mid) + P.hill(w * 0.92, y0 + h * 0.6, 170, 70, this.mid);
        o += P.flag(w * (r() < 0.5 ? 0.1 : 0.9), y0 + h * 0.55, 1);
        return o;
      },
    },
  };
  G.SCENES = SCENES;

  // Cenário vertical contínuo, desenhado em píxeis reais (sem distorção)
  G.drawScene = function (themeKey, w, h, seed) {
    const S = SCENES[themeKey] || SCENES.dinos; const r = U.rng(seed || 7);
    const segH = 520; let body = '';
    for (let y0 = -40; y0 < h; y0 += segH) body += S.seg.call(S, r, w, y0, segH);
    return `<svg class="scene-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.sky[0]}"/><stop offset=".5" stop-color="${S.sky[1]}"/><stop offset="1" stop-color="${S.sky[2]}"/></linearGradient>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#skyg)"/>${body}</svg>`;
  };
  // Trilho do mapa (terra batida com pedras)
  G.drawTrail = function (themeKey, pts, w, h) {
    const S = SCENES[themeKey] || SCENES.dinos;
    let d = ''; pts.forEach((p, i) => { if (!i) d = `M${p[0]} ${p[1]}`; else { const q = pts[i - 1]; const my = (q[1] + p[1]) / 2; d += ` C${q[0]} ${my} ${p[0]} ${my} ${p[0]} ${p[1]}`; } });
    return `<svg class="trail" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" stroke="rgba(0,0,0,.35)" stroke-width="40" fill="none" stroke-linecap="round" transform="translate(0 6)"/>
      <path d="${d}" stroke="${S.pathEdge}" stroke-width="40" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${S.path}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="${d}" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-dasharray="2 22" fill="none" stroke-linecap="round"/></svg>`;
  };
  G.sceneCSS = function (themeKey) { const S = SCENES[themeKey] || SCENES.dinos; return `--sky0:${S.sky[0]};--sky1:${S.sky[1]};--sky2:${S.sky[2]};--near:${S.near}`; };
})();
