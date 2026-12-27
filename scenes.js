/* ฉากบนจอ 5 ธีม วาดด้วย canvas ในพิกัด 1600 x 900
   ภาพหลักอยู่ด้านขวาเสมอ เว้นด้านซ้ายไว้ให้ข้อความ */
(() => {
  const W = 1600, H = 900, TAU = Math.PI * 2;
  const rnd = seed0 => { let seed = (Math.abs(Math.round(seed0)) * 48271 + 977231) % 2147483646 + 1; return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; };
  const grad = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const clear = col => col[0] === '#' ? col.slice(0, 7) + '00' : col.replace(/[\d.]+\)$/, '0)');
  const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, clear(col)); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const fill = (c, col, f) => { c.fillStyle = col; c.beginPath(); f(c); c.fill(); };
  const line = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); };
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const oval = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poly = (c, col, ...p) => fill(c, col, c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); });
  const at = (c, x, y, s, r, f) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); f(c); c.restore(); };
  const hill = (c, col, y, amp, len, ph, base = H) => fill(c, col, c => { c.moveTo(0, base); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / len + ph) * amp + Math.sin(x / len * 2.3 + ph * 2) * amp * .35); c.lineTo(W, base); c.closePath(); });
  const star5 = (c, x, y, r, col, rot = -Math.PI / 2) => fill(c, col, c => { for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); });
  const pulse = b => Math.pow(1 - (b % 1), 2.2);            // ตุบตามจังหวะ

  /* ---------- ของที่ลอยหรือร่วง ---------- */
  const drift = (n, seed, make) => { const r = rnd(seed); return Array.from({ length: n }, () => make(r)); };
  const mod = (v, m) => ((v % m) + m) % m;

  /* ================= คริสต์มาส ================= */
  const flakes = drift(170, 7, r => ({ x: r() * W, y: r() * H, z: .35 + r() * .9, s: r() * TAU }));
  function pine(c, x, y, s, cols) {
    at(c, x, y, s, 0, c => {
      box(c, -9, -14, 18, 26, 3, '#5b3626');
      [[0, 78, 86], [-52, 64, 80], [-98, 48, 72]].forEach(([dy, w, h], i) => {
        poly(c, cols[0], -w, dy - 8, 0, dy - h - 8, w, dy - 8);
        poly(c, cols[1], 0, dy - h - 8, w, dy - 8, w * .1, dy - 8);
        fill(c, cols[2], c => { c.moveTo(0, dy - h - 8); c.lineTo(-w * .42, dy - 8 - h * .56); c.quadraticCurveTo(-w * .2, dy - h * .5, -w * .05, dy - h * .62); c.quadraticCurveTo(w * .18, dy - h * .45, w * .4, dy - 8 - h * .58); c.closePath(); });
      });
    });
  }
  function house(c, x, y, w, h, wall, roof) {
    box(c, x, y - h, w, h, 2, wall); poly(c, 'rgba(0,0,0,.18)', x + w * .62, y - h, x + w, y - h, x + w, y, x + w * .62, y);
    poly(c, roof, x - 16, y - h + 6, x + w / 2, y - h - w * .48, x + w + 16, y - h + 6);
    fill(c, '#f4fbff', c => { c.moveTo(x - 20, y - h + 6); c.lineTo(x + w / 2, y - h - w * .52); c.lineTo(x + w + 20, y - h + 6); c.quadraticCurveTo(x + w * .82, y - h + 16, x + w * .74, y - h - w * .1); c.quadraticCurveTo(x + w * .6, y - h - w * .1, x + w / 2, y - h - w * .26); c.quadraticCurveTo(x + w * .34, y - h - w * .06, x + w * .24, y - h - w * .1); c.quadraticCurveTo(x + w * .14, y - h + 14, x - 20, y - h + 6); });
    [[.16, .3], [.6, .3]].forEach(([a, b]) => { box(c, x + w * a, y - h * (1 - b) - 6, w * .24, h * .34, 3, '#ffd873'); line(c, wall, 4, c => { c.moveTo(x + w * (a + .12), y - h * (1 - b) - 6); c.lineTo(x + w * (a + .12), y - h * (1 - b) + h * .34 - 6); }); });
    box(c, x + w * .42, y - h * .4, w * .17, h * .4, [8, 8, 0, 0], '#7d2b25');
  }
  const xmas = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, H, '#0a2540', '#17527a', '#5fa3b8'); c.fillRect(0, 0, W, H);
      const r = rnd(5); for (let i = 0; i < 90; i++) circ(c, r() * W, r() * 420, .8 + r() * 1.6, 'rgba(255,255,255,' + (.3 + r() * .6) + ')');
      glow(c, 250, 150, 230, 'rgba(255,246,214,.5)'); circ(c, 250, 150, 54, '#fff6d8'); circ(c, 232, 140, 9, '#efe2b6'); circ(c, 268, 166, 13, '#efe2b6');
      hill(c, '#3f86a0', 600, 46, 210, 1.2); hill(c, '#8cc3d2', 676, 30, 260, 3);
      for (let i = 0; i < 15; i++) pine(c, 40 + i * 116 + (i % 3) * 18, 690 + (i % 4) * 9, .5 + (i % 3) * .1, ['#1d5a62', '#15484f', '#d9eef4']);
      hill(c, '#d5ebf2', 752, 18, 300, .4);
      house(c, 90, 800, 168, 112, '#b7503f', '#6c2c28'); house(c, 330, 786, 132, 92, '#d9a35c', '#7a4a2a'); house(c, 560, 806, 176, 104, '#4d7f8f', '#294a57');
      hill(c, '#f6fcff', 826, 14, 240, 2.1);
      oval(c, 1240, 852, 290, 26, 'rgba(60,110,140,.28)');
    },
    draw(c, t, b) {
      const p = pulse(b);
      // ต้นคริสต์มาส
      at(c, 1240, 846, 1 + p * .006, 0, c => {
        box(c, -30, -66, 60, 74, 6, '#6b3f2b'); box(c, 6, -66, 24, 74, 4, '#53301f');
        const rows = [[-40, 250, 190], [-170, 208, 180], [-296, 164, 168], [-410, 116, 150]];
        rows.forEach(([y, w, h]) => {
          fill(c, '#1c7a4a', c => { c.moveTo(0, y - h); c.quadraticCurveTo(-w * .42, y - h * .36, -w, y); c.quadraticCurveTo(-w * .5, y + 26, 0, y + 14); c.quadraticCurveTo(w * .5, y + 26, w, y); c.quadraticCurveTo(w * .42, y - h * .36, 0, y - h); });
          fill(c, '#125c37', c => { c.moveTo(0, y - h); c.quadraticCurveTo(w * .42, y - h * .36, w, y); c.quadraticCurveTo(w * .5, y + 26, w * .14, y + 16); c.quadraticCurveTo(w * .3, y - h * .4, 0, y - h); });
          line(c, '#ffd66b', 5, c => { c.moveTo(-w * .74, y - 24); c.quadraticCurveTo(-w * .1, y + 14, w * .66, y - 34); });
        });
        const cols = ['#ff4d4d', '#ffd23f', '#58c7ff', '#ff8ad1', '#fff3c4']; let k = 0;
        rows.forEach(([y, w]) => { const n = Math.round(w / 34); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = u * w * .74, yy = y - 26 + (1 - u * u) * 26 - (u > 0 ? u * 12 : 0), on = (Math.floor(b) + k) % 2 === 0, col = cols[k % 5]; if (on) glow(c, x, yy + 9, 34, col, .75); circ(c, x, yy + 9, on ? 10 : 7.5, col); circ(c, x - 3, yy + 6, 2.4, 'rgba(255,255,255,.8)'); k++; } });
        glow(c, 0, -566, 130 + p * 50, 'rgba(255,226,120,.85)'); star5(c, 0, -566, 42 + p * 6, '#ffdc5e'); star5(c, 0, -566, 20, '#fff6cf');
      });
      // กล่องของขวัญ
      [[1010, 846, 92, 74, '#e4483f', '#ffe08a'], [1096, 858, 74, 52, '#3b7fd1', '#fff'], [1398, 854, 104, 84, '#ffc53d', '#d63a38'], [1494, 862, 70, 56, '#c4528f', '#ffe9f3']].forEach(([x, y, w, h, a, r], i) => {
        const d = Math.max(0, Math.sin((b + i * .5) * Math.PI)) * 7; at(c, x, y - d, 1, 0, c => { box(c, 0, -h, w, h, 5, a); box(c, w * .7, -h, w * .3, h, 5, 'rgba(0,0,0,.14)'); box(c, w * .42, -h, w * .16, h, 0, r); box(c, -5, -h - 12, w + 10, 20, 5, a); box(c, w * .42, -h - 12, w * .16, 20, 0, r); line(c, r, 7, c => { c.ellipse(w * .36, -h - 24, 17, 11, .4, 0, TAU); c.moveTo(w * .8, -h - 24); c.ellipse(w * .64, -h - 24, 17, 11, -.4, 0, TAU); }); });
      });
      // ตุ๊กตาหิมะ
      at(c, 850, 850, 1, Math.sin(b * Math.PI) * .035, c => {
        oval(c, 0, 4, 92, 14, 'rgba(60,110,140,.28)'); line(c, '#6b3f2b', 8, c => { c.moveTo(-50, -104); c.lineTo(-108, -150 - p * 22); c.moveTo(50, -104); c.lineTo(108, -150 - p * 22); });
        circ(c, 0, -52, 62, '#fff'); fill(c, '#d3e8f1', c => { c.arc(0, -52, 62, -.9, 2); c.quadraticCurveTo(26, -30, 38, -100); }); circ(c, 0, -138, 44, '#fff'); fill(c, '#d3e8f1', c => { c.arc(0, -138, 44, -.8, 1.8); c.quadraticCurveTo(20, -126, 30, -170); });
        box(c, -44, -112, 88, 20, 10, '#e4483f'); box(c, 16, -106, 20, 50, 6, '#c33a33'); circ(c, -15, -148, 5.5, '#23323b'); circ(c, 15, -148, 5.5, '#23323b'); poly(c, '#ff8b2e', -2, -140, -2, -128, -40, -130);
        line(c, '#23323b', 4, c => c.arc(0, -134, 20, .4, 1.9)); box(c, -48, -186, 96, 12, 5, '#23323b'); box(c, -32, -238, 64, 56, 5, '#23323b'); box(c, -32, -198, 64, 12, 0, '#e4483f'); circ(c, 0, -70, 5, '#23323b'); circ(c, 0, -46, 5, '#23323b');
      });
      c.fillStyle = '#fff'; flakes.forEach(f => { const y = mod(f.y + t * 52 * f.z, H + 20) - 10, x = mod(f.x + Math.sin(t * .7 + f.s) * 26 + t * 9, W); c.globalAlpha = .4 + f.z * .45; c.beginPath(); c.arc(x, y, f.z * 4.2, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    }
  };

  /* ================= ปีใหม่ ================= */
  const lanterns = drift(26, 21, r => ({ x: r() * W, y: r() * 1000, z: .3 + Math.pow(r(), 1.6) * .95, s: r() * TAU }));
  function lantern(c, x, y, s, f) {
    glow(c, x, y + 6 * s, 120 * s, 'rgba(255,164,64,.6)', .7 + f * .3);
    at(c, x, y, s, 0, c => { fill(c, grad(c, 0, -52, 0, 46, '#ff9d3d', '#ffd98a', '#fff3c9'), c => { c.moveTo(-28, -40); c.quadraticCurveTo(0, -62, 28, -40); c.quadraticCurveTo(38, 0, 25, 44); c.quadraticCurveTo(0, 52, -25, 44); c.quadraticCurveTo(-38, 0, -28, -40); }); line(c, 'rgba(196,92,20,.35)', 2, c => { c.moveTo(-10, -52); c.quadraticCurveTo(-16, 0, -9, 47); c.moveTo(10, -52); c.quadraticCurveTo(16, 0, 9, 47); }); oval(c, 0, 45, 25, 6, '#fff8dd'); });
  }
  function chedi(c, x, y, s) {
    at(c, x, y, s, 0, c => {
      glow(c, 0, -150, 330, 'rgba(255,196,84,.42)');
      const G = ['#ffcf5a', '#d98f22', '#fff0b3'];
      [[150, 34, 0], [126, 28, 34], [104, 26, 62]].forEach(([w, h, o]) => { box(c, -w, -o - h, w * 2, h, 3, G[0]); box(c, w * .2, -o - h, w * .8, h, 3, G[1]); box(c, -w - 6, -o - h - 5, w * 2 + 12, 8, 3, G[2]); });
      [[84, 88], [74, 108], [64, 126]].forEach(([w, o]) => { box(c, -w, -o - 18, w * 2, 18, 8, G[0]); box(c, w * .2, -o - 18, w * .8, 18, 8, G[1]); });
      fill(c, G[0], c => { c.moveTo(-58, -142); c.quadraticCurveTo(-60, -214, -24, -236); c.lineTo(24, -236); c.quadraticCurveTo(60, -214, 58, -142); }); fill(c, G[1], c => { c.moveTo(12, -142); c.quadraticCurveTo(20, -214, 6, -236); c.lineTo(24, -236); c.quadraticCurveTo(60, -214, 58, -142); });
      box(c, -28, -252, 56, 18, 3, G[2]); for (let i = 0; i < 7; i++) { const w = 22 - i * 2.6; box(c, -w, -264 - i * 11, w * 2, 9, 4, i % 2 ? G[1] : G[0]); }
      poly(c, G[0], -6, -336, 0, -420, 6, -336); circ(c, 0, -424, 6, '#fff');
      for (const d of [-1, 1]) { line(c, G[1], 4, c => { c.moveTo(d * 168, 0); c.lineTo(d * 168, -130); }); [0, 1, 2].forEach(i => fill(c, i % 2 ? '#fff0b3' : G[0], c => c.ellipse(d * 168, -132 - i * 15, 30 - i * 8, 8, 0, Math.PI, 0))); }
    });
  }
  const FW = ['#ff5d8f', '#ffd76a', '#6fe3ff', '#b7ff7a', '#ff9d4d', '#e9b3ff'];
  function burst(c, x, y, age, col, size, seed) {               // พลุหนึ่งลูก age 0..1
    if (age < 0 || age > 1) return; const n = 34, e = 1 - Math.pow(1 - age, 3), a = Math.pow(1 - age, 1.4), R = rnd(seed + 3);
    if (age < .25) glow(c, x, y, size * 1.4, col, (1 - age * 4) * .5);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) { const an = i / n * TAU + ring * .09, sp = size * (ring ? .58 : 1) * (.86 + R() * .24), d = sp * e, d0 = sp * Math.max(0, e - .16), g = age * age * size * .42; const x1 = x + Math.cos(an) * d, y1 = y + Math.sin(an) * d + g; c.globalAlpha = a; c.strokeStyle = ring ? '#fff3cf' : col; c.lineWidth = ring ? 2.4 : 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + Math.cos(an) * d0, y + Math.sin(an) * d0 + g * .7); c.lineTo(x1, y1); c.stroke(); if (age > .35 && (i + Math.floor(age * 30)) % 3 === 0) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x1, y1, 3, 0, TAU); c.fill(); } }
    c.globalAlpha = 1;
  }
  function show(c, t, dense = 1) {                              // พลุยิงต่อเนื่อง
    const slots = Math.round(4 * dense); for (let k = 0; k < slots; k++) { const per = 3.4 + k * .37, u = t / per + k * .31, n = Math.floor(u), ph = u - n, R = rnd(n * 97 + k * 1313 + 11), x = 120 + R() * 1360, y = 110 + R() * 300, size = 130 + R() * 130; if (ph < .24) { const q = ph / .24, yy = 760 - (760 - y) * (1 - Math.pow(1 - q, 2)); c.globalAlpha = 1 - q * .5; line(c, '#ffe9b0', 3, c => { c.moveTo(x, yy); c.lineTo(x, yy + 46 * (1 - q)); }); c.globalAlpha = 1; } else burst(c, x, y, (ph - .24) / .76, FW[(n * 5 + k) % 6], size, n + k * 40); }
  }
  const newyear = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, H, '#160a33', '#4a1458', '#b52c62', '#ff8d5c'); c.fillRect(0, 0, W, H);
      const r = rnd(15); for (let i = 0; i < 130; i++) circ(c, r() * W, r() * 460, .7 + r() * 1.6, 'rgba(255,255,255,' + (.25 + r() * .6) + ')');
      hill(c, '#7a1f5e', 640, 60, 250, .6);
      fill(c, '#4b1350', c => { c.moveTo(520, H); c.quadraticCurveTo(840, 690, 1060, 600); c.quadraticCurveTo(1200, 548, 1300, 556); c.quadraticCurveTo(1440, 566, W, 690); c.lineTo(W, H); }); hill(c, '#3a0d45', 742, 34, 230, 2.4);
      chedi(c, 1256, 566, .84);
      for (let i = 0; i < 26; i++) { const R = rnd(i + 60); for (let k = 0; k < 7; k++) circ(c, R() * W, 772 + R() * 96, 1.4 + R() * 2.6, ['#ffdf8a', '#ffb45c', '#fff6d6'][k % 3]); }
      hill(c, '#22072f', 846, 12, 180, 1);
      for (let i = 0; i < 34; i++) { const x = i * 50 + (i % 3) * 9, h = 24 + (i * 37 % 46); box(c, x, 866 - h, 34, h + 40, 2, '#22072f'); poly(c, '#22072f', x - 7, 868 - h, x + 17, 848 - h, x + 41, 868 - h); if (i % 2) box(c, x + 9, 876 - h, 7, 9, 1, '#ffcf6b'); if (i % 3) box(c, x + 21, 880 - h, 6, 8, 1, '#ffcf6b'); }
    },
    draw(c, t, b, o) {
      show(c, t, o.wild ? 2.6 : 1.4); const p = pulse(b); glow(c, 1256, 420, 300, 'rgba(255,205,96,.35)', .35 + p * .5);
      lanterns.filter(l => !(l.z > .55 && l.x > 1090 && l.x < 1420)).sort((a, b) => a.z - b.z).forEach(l => { const y = 1000 - mod(l.y + t * 26 * l.z, 1120), x = l.x + Math.sin(t * .3 + l.s) * 34; lantern(c, x, y, .28 + l.z * .72, .5 + .5 * Math.sin(t * 5 + l.s)); });
    }
  };

  /* ================= สงกรานต์ ================= */
  const petals = drift(34, 31, r => ({ x: r() * W, y: r() * H, z: .5 + r() * .7, s: r() * TAU, k: r() }));
  function frangipani(c, x, y, s, rot = 0) { at(c, x, y, s, rot, c => { for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); fill(c, '#fff', c => { c.moveTo(0, 0); c.bezierCurveTo(-24, -14, -20, -46, 4, -48); c.bezierCurveTo(24, -42, 18, -14, 0, 0); }); fill(c, '#ffd23f', c => { c.moveTo(0, 0); c.quadraticCurveTo(-10, -12, -2, -25); c.quadraticCurveTo(10, -12, 0, 0); }); } }); }
  function marigold(c, x, y, r) { circ(c, x, y, r, '#f07c12'); circ(c, x - r * .12, y - r * .14, r * .78, '#ff9d1c'); circ(c, x - r * .18, y - r * .22, r * .46, '#ffc13b'); }
  function tung(c, x, y, h, col, col2, sway) {                 // ตุงล้านนา
    c.save(); c.translate(x, y); const n = 9; line(c, '#7a4a22', 5, c => { c.moveTo(-30, 0); c.lineTo(30, 0); });
    for (let i = 0; i < n; i++) { const y0 = i * h / n, y1 = (i + 1) * h / n, x0 = Math.sin(sway + i * .42) * i * 3.2, x1 = Math.sin(sway + (i + 1) * .42) * (i + 1) * 3.2; poly(c, i % 2 ? col : col2, x0 - 23, y0, x0 + 23, y0, x1 + 23, y1 + 1, x1 - 23, y1 + 1); poly(c, i % 2 ? col2 : col, x0, y0 + 7, x1 + 11, (y0 + y1) / 2, x1, y1 - 7, x0 - 11, (y0 + y1) / 2); }
    const xe = Math.sin(sway + n * .42) * n * 3.2; for (let k = -2; k <= 2; k++) line(c, col2, 3, c => { c.moveTo(xe + k * 9, h); c.lineTo(xe + k * 10 + Math.sin(sway + 4) * 8, h + 30); }); c.restore();
  }
  const songkran = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, H, '#1aa3d8', '#6fd3ea', '#fff0c4'); c.fillRect(0, 0, W, H);
      glow(c, 360, 250, 420, 'rgba(255,246,190,.85)'); circ(c, 360, 250, 74, '#fff4b8');
      [[640, 170, 1.1], [120, 330, .8], [980, 110, .85]].forEach(([x, y, s]) => at(c, x, y, s, 0, c => { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(-60, 0, 34, 0, TAU); c.arc(-14, -22, 48, 0, TAU); c.arc(44, -6, 38, 0, TAU); c.fill(); box(c, -94, 0, 176, 34, 17, 'rgba(255,255,255,.9)'); }));
      hill(c, '#5cb8a6', 622, 40, 220, 2); hill(c, '#2f9077', 690, 26, 190, .4);
      // วิหารล้านนา มองจากหน้าจั่ว
      at(c, 1230, 800, 1, 0, c => {
        const GD = '#ffcb47', GD2 = '#d9962a';
        box(c, -286, -16, 572, 22, 0, '#cdb27b'); box(c, -262, -40, 524, 26, 0, '#e9d5a8'); [0, 1, 2].forEach(i => box(c, -76 + i * 12, -40 + i * 14 - 2, 152 - i * 24 + i * 40, 15, 0, i % 2 ? '#f4e6c4' : '#dcc592'));
        box(c, -214, -190, 428, 152, 0, '#fff7e2'); box(c, 84, -190, 130, 152, 0, '#ead9b3');
        [-206, -140, 112, 178].forEach(x => { box(c, x, -200, 28, 162, 0, '#b6302a'); box(c, x + 18, -200, 10, 162, 0, '#8f211d'); box(c, x - 4, -204, 36, 14, 3, GD); box(c, x - 4, -52, 36, 12, 3, GD); });
        [-1, 1].forEach(d => { box(c, d * 87 - 4 - 14, -150, 36, 72, 4, '#7a1c18'); line(c, GD, 3, c => { for (let i = 0; i < 3; i++) { c.moveTo(d * 87 - 9 + i * 9, -146); c.lineTo(d * 87 - 9 + i * 9, -82); } }); });
        fill(c, '#7a1c18', c => { c.moveTo(-48, -38); c.lineTo(-48, -134); c.quadraticCurveTo(-42, -168, 0, -192); c.quadraticCurveTo(42, -168, 48, -134); c.lineTo(48, -38); }); line(c, GD, 7, c => { c.moveTo(-48, -38); c.lineTo(-48, -134); c.quadraticCurveTo(-42, -168, 0, -192); c.quadraticCurveTo(42, -168, 48, -134); c.lineTo(48, -38); });
        const tier = (x0, y0, x1, y1, th, a, d) => [-1, 1].forEach(k => {   // ปีกหลังคาซ้อนชั้น
          fill(c, k < 0 ? a : d, c => { c.moveTo(k * x0, y0); c.quadraticCurveTo(k * (x0 + (x1 - x0) * .42), y0 + (y1 - y0) * .72, k * x1, y1); c.lineTo(k * (x1 - 8), y1 + th * .55); c.quadraticCurveTo(k * (x0 + (x1 - x0) * .3), y0 + (y1 - y0) * .9 + th, k * (x0 - 40), y0 + th); });
          line(c, GD, 9, c => { c.moveTo(k * x0, y0); c.quadraticCurveTo(k * (x0 + (x1 - x0) * .42), y0 + (y1 - y0) * .72, k * x1, y1); c.quadraticCurveTo(k * (x1 + 26), y1 + 4, k * (x1 + 24), y1 - 30); });
        });
        tier(176, -300, 316, -182, 90, '#a8342a', '#7f231d'); tier(104, -400, 226, -262, 100, '#c5442f', '#962e22');
        fill(c, '#de5d36', c => { c.moveTo(0, -560); c.quadraticCurveTo(-52, -410, -146, -336); c.lineTo(146, -336); c.quadraticCurveTo(52, -410, 0, -560); });
        // หน้าบัน
        fill(c, '#8f211d', c => { c.moveTo(0, -508); c.quadraticCurveTo(-50, -380, -176, -262); c.lineTo(-176, -200); c.lineTo(176, -200); c.lineTo(176, -262); c.quadraticCurveTo(50, -380, 0, -508); });
        for (let r = 0; r < 4; r++) for (let i = -r - 1; i <= r + 1; i++) { const x = i * 38, y = -400 + r * 52; circ(c, x, y, 13, GD2); circ(c, x, y, 8, GD); circ(c, x, y, 3, '#fff3b8'); }
        box(c, -190, -212, 380, 16, 4, GD); box(c, -190, -200, 380, 6, 2, GD2);
        line(c, GD, 13, c => { c.moveTo(-160, -322); c.quadraticCurveTo(-54, -408, 0, -560); c.quadraticCurveTo(54, -408, 160, -322); });
        for (const k of [-1, 1]) line(c, GD, 9, c => { c.moveTo(k * 158, -324); c.quadraticCurveTo(k * 190, -318, k * 186, -356); });
        line(c, GD, 9, c => { c.moveTo(0, -556); c.quadraticCurveTo(-8, -600, 14, -626); });
      });
      hill(c, '#f2d48f', 812, 12, 260, 1); hill(c, '#e6bf6c', 862, 9, 200, 3);
      // เจดีย์ทราย
      at(c, 850, 862, 1, 0, c => { oval(c, 10, 4, 176, 16, 'rgba(120,80,20,.25)'); fill(c, '#eac478', c => { c.moveTo(-150, 0); c.quadraticCurveTo(-90, -40, -74, -86); c.quadraticCurveTo(-46, -120, -34, -166); c.quadraticCurveTo(-14, -200, 0, -246); c.quadraticCurveTo(14, -200, 34, -166); c.quadraticCurveTo(46, -120, 74, -86); c.quadraticCurveTo(90, -40, 150, 0); }); fill(c, '#cf9f4c', c => { c.moveTo(0, -246); c.quadraticCurveTo(14, -200, 34, -166); c.quadraticCurveTo(46, -120, 74, -86); c.quadraticCurveTo(90, -40, 150, 0); c.lineTo(36, 0); c.quadraticCurveTo(26, -120, 0, -246); }); [[-84, -74, 84], [-37, -158, 37]].forEach(([a, y, b]) => line(c, '#c08f3c', 5, c => { c.moveTo(a, y); c.quadraticCurveTo(0, y + 16, b, y); })); });
    },
    draw(c, t, b) {
      const p = pulse(b);
      [[850, 616, 0], [788, 700, -.3], [914, 700, .3], [736, 776, -.42], [966, 776, .42]].forEach(([x, y, r], i) => at(c, x, y, 1, r, c => { line(c, '#7a4a22', 4, c => { c.moveTo(0, 30); c.lineTo(0, -66); }); const q = Math.sin(t * 3 + i) * 7; fill(c, ['#ff4f7b', '#ffd23f', '#19b38a', '#ff7a2f', '#7b5be0'][i], c => { c.moveTo(0, -66); c.quadraticCurveTo(26, -62 + q, 52, -48 + q); c.quadraticCurveTo(24, -40 - q * .4, 0, -26); }); }));
      [[640, '#ff4f7b', '#ffe08a', 250], [44, '#7b5be0', '#ffd1ec', 230], [1548, '#19b38a', '#fff2b0', 300]].forEach(([x, a, d, h], i) => tung(c, x, 34, h, a, d, t * 1.5 + i));
      // พวงมาลัยดาวเรือง
      for (let k = 0; k < 6; k++) { const x0 = -30 + k * 290, w = 290; for (let i = 0; i <= 12; i++) { const u = i / 12; marigold(c, x0 + u * w, 2 + Math.sin(u * Math.PI) * (74 + Math.sin(t * 1.2 + k) * 5), 17); } frangipani(c, x0 + w, 12, .62, Math.sin(t + k) * .15); }
      // น้ำสาด
      const arcs = [[-20, 760, 560, 330, 0], [1620, 740, 1000, 330, .5], [160, 910, 720, 520, .25]];
      arcs.forEach(([x0, y0, x1, y1, off], k) => { const u = mod(b / 4 + off, 1), e = Math.min(1, u * 1.7), fade = u < .6 ? 1 : 1 - (u - .6) / .4; for (let i = 0; i < 80; i++) { const q = e - i * .0075; if (q <= 0) continue; const R = rnd(i * 31 + k * 7 + 3), j = R() - .5, j2 = R() - .5, x = x0 + (x1 - x0) * q + j * 190 * q, y = y0 + (y1 - y0) * Math.sin(q * Math.PI * .56) * 1.1 + q * q * 210 + j2 * 210 * q, s = (5 + R() * R() * 34) * (1 - i / 120); c.globalAlpha = fade * .82; circ(c, x, y, s, i % 3 ? '#bff1ff' : '#6fd6f5'); circ(c, x - s * .3, y - s * .3, s * .32, '#fff'); } }); c.globalAlpha = 1;
      // ขันเงิน
      at(c, 1440, 872, 1 + p * .02, 0, c => { oval(c, 0, 0, 130, 14, 'rgba(120,80,20,.28)'); fill(c, grad(c, -120, 0, 120, 0, '#f6fbff', '#c4d3de', '#eef6fb', '#8fa5b5'), c => { c.moveTo(-122, -104); c.quadraticCurveTo(-112, -20, -58, -8); c.lineTo(58, -8); c.quadraticCurveTo(112, -20, 122, -104); }); for (let i = -3; i <= 3; i++) fill(c, 'rgba(110,135,152,.42)', c => { c.moveTo(i * 30, -84); c.quadraticCurveTo(i * 28 + 13, -56, i * 24, -28); c.quadraticCurveTo(i * 28 - 13, -56, i * 30, -84); }); oval(c, 0, -104, 122, 25, '#dfe9f0'); oval(c, 0, -102, 110, 20, '#58cbe8'); [[-60, -106], [-14, -98], [40, -108], [78, -101]].forEach(([x, y], i) => { const d = Math.sin(t * 2 + i) * 3; i % 2 ? marigold(c, x, y + d, 14) : frangipani(c, x, y + d, .38, i); }); });
      petals.forEach((f, i) => { const y = mod(f.y + t * 34 * f.z, H + 40) - 20, x = mod(f.x + Math.sin(t * .8 + f.s) * 40, W); i % 4 === 0 ? frangipani(c, x, y, .24 * f.z, t + f.s) : oval(c, x, y, 7 * f.z, 4 * f.z, ['#ff9d1c', '#ffc13b', '#ff6f91'][i % 3], t + f.s); });
    }
  };

  /* ================= วันเกิด ================= */
  const balloons = drift(15, 41, r => ({ x: r() * W, y: r() * 1200, z: .55 + r() * .6, s: r() * TAU, k: Math.floor(r() * 6) }));
  const conf = drift(120, 43, r => ({ x: r() * W, y: r() * H, z: .5 + r() * .8, s: r() * TAU, k: Math.floor(r() * 6) }));
  const PARTY = ['#ffd23f', '#ff5d6c', '#46c6e8', '#7ddc8a', '#ff9bd2', '#fff'];
  const DARK = ['#e0a800', '#c93848', '#2795b8', '#4fae61', '#d968a8', '#d9d9e8'];
  function balloon(c, x, y, s, k, sw) { at(c, x, y, s, sw * .08, c => { line(c, 'rgba(255,255,255,.55)', 2, c => { c.moveTo(0, 74); c.quadraticCurveTo(sw * 22, 130, -sw * 14, 196); }); oval(c, 0, 0, 56, 68, PARTY[k]); fill(c, DARK[k], c => { c.ellipse(0, 0, 56, 68, 0, -.9, 1.7); c.quadraticCurveTo(38, 18, 34, -54); }); poly(c, DARK[k], -8, 78, 8, 78, 0, 64); oval(c, -20, -28, 10, 18, 'rgba(255,255,255,.55)', .4); }); }
  const birthday = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, H, '#ff7aa8', '#ff9fae', '#ffd0a8'); c.fillRect(0, 0, W, H);
      c.save(); c.translate(1220, 520); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); poly(c, 'rgba(255,255,255,.13)', 0, 0, 1600, -140, 1600, 140); } c.restore();
      for (let row = 0; row < 2; row++) for (let i = 0; i < 17; i++) { const u = i / 16, x = u * (W + 60) - 30, sag = Math.sin((u * (row ? 2 : 3) % 1) * Math.PI) * (row ? 80 : 60), y = (row ? 64 : 4) + sag; poly(c, PARTY[(i + row * 2) % 5], x - 34, y, x + 34, y + 4, x, y + 66); poly(c, 'rgba(0,0,0,.09)', x + 4, y + 2, x + 34, y + 4, x, y + 66); }
      box(c, 0, 806, W, 94, 0, '#e4486d'); for (let i = 0; i < 28; i++) { fill(c, '#fff4ea', c => c.arc(i * 60 + 10, 806, 32, 0, Math.PI)); } box(c, 0, 796, W, 14, 0, '#fff4ea');
      oval(c, 1220, 812, 300, 22, 'rgba(120,20,50,.3)');
    },
    draw(c, t, b) {
      const p = pulse(b);
      balloons.slice().sort((a, b) => a.z - b.z).forEach(f => balloon(c, f.x + Math.sin(t * .5 + f.s) * 22, 1040 - mod(f.y + t * 40 * f.z, 1300), f.z, f.k, Math.sin(t + f.s)));
      at(c, 1220, 806, 1, 0, c => {
        oval(c, 0, 0, 282, 24, '#fff'); oval(c, 0, 5, 282, 22, '#e6d6de'); oval(c, 0, -4, 270, 20, '#fff');
        [[226, 150, -6, '#fff1e2', '#f0cfc0', '#ff5d8f'], [168, 128, -156, '#ffc2d8', '#ee93b6', '#fff'], [112, 110, -284, '#bdeaf6', '#86c8dd', '#ffd23f']].forEach(([w, h, y, a, d, ic], k) => {
          fill(c, a, c => { c.moveTo(-w, y - h); c.lineTo(-w, y - 12); c.quadraticCurveTo(0, y + 22, w, y - 12); c.lineTo(w, y - h); }); fill(c, d, c => { c.moveTo(w * .4, y - h); c.lineTo(w * .4, y + 2); c.quadraticCurveTo(w * .8, y - 4, w, y - 12); c.lineTo(w, y - h); });
          oval(c, 0, y - h, w, 22, ic === '#fff' ? '#fff' : ic); const n = 8; fill(c, ic, c => { c.moveTo(-w, y - h); for (let i = 0; i < n; i++) { const x0 = -w + i * w * 2 / n, x1 = x0 + w * 2 / n, L = 26 + ((i * 7 + k * 3) % 4) * 9; c.bezierCurveTo(x0, y - h + L * 1.5, x1, y - h + L * 1.5, x1, y - h); } });
          for (let i = 0; i < 9; i++) circ(c, -w * .86 + i * w * .215, y - 24 + (1 - Math.pow((i - 4) / 4, 2)) * 14, 9, PARTY[(i + k) % 5]);
        });
        for (let i = 0; i < 5; i++) { const x = -72 + i * 36, y = -396 + (1 - Math.pow((i - 2) / 2, 2)) * 9, f = Math.sin(t * 11 + i * 1.7) * 3; box(c, x - 6, y - 54, 12, 58, 4, PARTY[i]); for (let q = 0; q < 3; q++) line(c, 'rgba(255,255,255,.8)', 3, c => { c.moveTo(x - 5, y - 10 - q * 16); c.lineTo(x + 5, y - 18 - q * 16); }); glow(c, x, y - 78, 58 + p * 18, 'rgba(255,206,92,.75)'); fill(c, '#ff9a2e', c => { c.moveTo(x, y - 56); c.quadraticCurveTo(x - 15, y - 72, x + f, y - 102 - p * 8); c.quadraticCurveTo(x + 15, y - 72, x, y - 56); }); fill(c, '#fff3b0', c => { c.moveTo(x, y - 58); c.quadraticCurveTo(x - 7, y - 68, x + f * .5, y - 82); c.quadraticCurveTo(x + 7, y - 68, x, y - 58); }); }
      });
      [[880, 806, 120, 96, 2, 0], [1486, 806, 96, 124, 0, 1], [800, 806, 82, 62, 3, 2]].forEach(([x, y, w, h, k, i]) => at(c, x, y - Math.abs(Math.sin((b + i * .33) * Math.PI)) * 14, 1, 0, c => { box(c, 0, -h, w, h, 4, PARTY[k]); box(c, w * .7, -h, w * .3, h, 4, DARK[k]); box(c, w * .42, -h, w * .16, h, 0, '#fff'); box(c, -6, -h - 14, w + 12, 24, 5, PARTY[k]); box(c, w * .42, -h - 14, w * .16, 24, 0, '#fff'); line(c, '#fff', 8, c => { c.ellipse(w * .34, -h - 28, 20, 12, .4, 0, TAU); c.moveTo(w * .84, -h - 28); c.ellipse(w * .66, -h - 28, 20, 12, -.4, 0, TAU); }); }));
      conf.forEach(f => { const y = mod(f.y + t * 80 * f.z, H + 20) - 10; at(c, mod(f.x + Math.sin(t + f.s) * 30, W), y, f.z, t * 2 + f.s, c => { c.scale(1, Math.cos(t * 4 + f.s)); box(c, -6, -9, 12, 18, 2, PARTY[f.k]); }); });
    }
  };

  /* ================= เพลงเด็ก ================= */
  const notes = drift(14, 51, r => ({ x: r() * 900, y: r() * 900, z: .6 + r() * .6, s: r() * TAU, k: Math.floor(r() * 5) }));
  const cloud = (c, x, y, s) => at(c, x, y, s, 0, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(-64, 0, 38, 0, TAU); c.arc(-12, -26, 54, 0, TAU); c.arc(50, -8, 42, 0, TAU); c.fill(); box(c, -102, 0, 194, 38, 19, '#fff'); });
  const eye = (c, x, y, r = 7) => { circ(c, x, y, r, '#2b2233'); circ(c, x - r * .3, y - r * .35, r * .36, '#fff'); };
  function hop(b, off) { return Math.abs(Math.sin((b + off) * Math.PI)); }
  function squash(c, x, y, b, off, h, f) { const j = hop(b, off), sq = 1 - Math.pow(1 - j, 4) * .1; oval(c, x, y + 4, 92 - j * 26, 13, 'rgba(20,80,30,.28)'); c.save(); c.translate(x, y - j * h); c.scale(2 - sq, sq); f(c, j); c.restore(); }
  function elephant(c, j) {
    const A = '#8fb4e3', D = '#6d93c6'; [-52, -16, 24, 56].forEach((x, i) => box(c, x - 17, -56, 34, 58, 10, i % 2 ? D : A)); oval(c, 6, -104, 100, 74, A); fill(c, D, c => { c.ellipse(6, -104, 100, 74, 0, .1, 2.2); c.quadraticCurveTo(30, -70, 104, -98); });
    line(c, D, 7, c => { c.moveTo(102, -120); c.quadraticCurveTo(130, -110, 126, -80); }); circ(c, -74, -156, 66, A); oval(c, -26, -160, 44 + j * 6, 54, D, .2); oval(c, -26, -160, 30 + j * 5, 38, '#ffb3c8', .2);
    line(c, A, 28, c => { c.moveTo(-122, -140); c.quadraticCurveTo(-168, -110, -160, -160 - j * 40); }); fill(c, '#fff', c => { c.moveTo(-112, -118); c.quadraticCurveTo(-138, -90, -146, -104); c.quadraticCurveTo(-128, -112, -122, -128); }); eye(c, -96, -170, 8); oval(c, -80, -134, 12, 8, 'rgba(255,120,150,.6)'); line(c, '#2b2233', 4, c => c.arc(-92, -134, 14, .4, 1.8)); poly(c, '#ff5d6c', -110, -214, -46, -226, -72, -284); circ(c, -72, -286, 10, '#ffd23f');
  }
  function duck(c, j) {
    line(c, '#ff8b2e', 9, c => { c.moveTo(-14, -20); c.lineTo(-16, 0); c.lineTo(-32, 0); c.moveTo(18, -20); c.lineTo(20, 0); c.lineTo(4, 0); }); oval(c, 6, -58, 62, 46, '#ffd93b'); fill(c, '#f2b81f', c => { c.moveTo(56, -82); c.quadraticCurveTo(92, -112, 86, -74); c.quadraticCurveTo(76, -46, 44, -36); }); oval(c, 20, -62 - j * 10, 32, 21, '#f2b81f', -.3 - j * .5); circ(c, -34, -110, 38, '#ffd93b'); fill(c, '#ff8b2e', c => { c.moveTo(-66, -116); c.quadraticCurveTo(-104, -114, -100, -103); c.quadraticCurveTo(-92, -92, -62, -96); }); eye(c, -44, -120, 7); oval(c, -34, -102, 9, 6, 'rgba(255,110,80,.55)'); line(c, '#f2b81f', 6, c => { c.moveTo(-34, -146); c.quadraticCurveTo(-30, -164, -16, -160); });
  }
  function monkey(c, j) {
    const A = '#a9683c', F = '#f3cf9f'; line(c, A, 11, c => { c.moveTo(38, -40); c.quadraticCurveTo(96, -30, 88, -84); c.quadraticCurveTo(82, -112, 64, -98); }); line(c, A, 17, c => { c.moveTo(-34, -84); c.quadraticCurveTo(-74, -96, -72, -136 - j * 26); c.moveTo(34, -84); c.quadraticCurveTo(74, -96, 72, -136 - j * 26); }); line(c, A, 20, c => { c.moveTo(-18, -26); c.lineTo(-24, -4); c.moveTo(18, -26); c.lineTo(24, -4); }); oval(c, 0, -62, 42, 48, A); oval(c, 0, -56, 26, 32, F); [-1, 1].forEach(s => { circ(c, s * 48, -138, 18, A); circ(c, s * 48, -138, 10, F); }); circ(c, 0, -140, 48, A); fill(c, F, c => { c.ellipse(-15, -146, 21, 23, 0, 0, TAU); c.ellipse(15, -146, 21, 23, 0, 0, TAU); c.ellipse(0, -122, 32, 21, 0, 0, TAU); }); eye(c, -14, -146, 6.5); eye(c, 14, -146, 6.5); fill(c, '#a83246', c => c.arc(0, -124, 13, 0, Math.PI));
  }
  function rabbit(c, j) {
    const A = '#fff', D = '#e3e2f2'; [-1, 1].forEach(s => { oval(c, s * 18, -172 - j * 8, 14, 44, A, s * .16); oval(c, s * 18, -170 - j * 8, 7, 32, '#ffb3c8', s * .16); }); oval(c, 0, -48, 40, 46, A); fill(c, D, c => { c.ellipse(0, -48, 40, 46, 0, -.6, 1.7); c.quadraticCurveTo(22, -40, 32, -76); }); oval(c, -20, -4, 21, 10, A); oval(c, 20, -4, 21, 10, D); circ(c, 0, -112, 42, A); eye(c, -15, -116, 6.5); eye(c, 15, -116, 6.5); oval(c, 0, -103, 6, 4.5, '#ff7f9f'); [-1, 1].forEach(s => oval(c, s * 26, -100, 9, 6, 'rgba(255,140,170,.6)')); line(c, '#2b2233', 3, c => { c.moveTo(0, -98); c.quadraticCurveTo(-7, -90, -12, -95); c.moveTo(0, -98); c.quadraticCurveTo(7, -90, 12, -95); }); box(c, -26, -76, 52, 13, 6, '#46c6e8');
  }
  const kids = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, H, '#38b6ee', '#a3e2fb', '#fff7cf'); c.fillRect(0, 0, W, H);
      ['#ff5d6c', '#ff9f3d', '#ffdc48', '#68cc74', '#4aa8f0', '#8a6fe0'].forEach((k, i) => line(c, k, 25, c => c.arc(1130, 760, 520 - i * 25, Math.PI, 0)));
      cloud(c, 640, 690, 1.05); cloud(c, 1600, 650, 1);
      hill(c, '#8fd46a', 716, 30, 230, 1.5); hill(c, '#63bb4b', 786, 18, 190, 3.6); hill(c, '#4aa53c', 858, 8, 160, .5);
      const r = rnd(9); for (let i = 0; i < 46; i++) { const x = r() * W, y = 800 + r() * 88, k = PARTY[i % 5]; for (let q = 0; q < 5; q++) circ(c, x + Math.cos(q * TAU / 5) * 6, y + Math.sin(q * TAU / 5) * 6, 4.6, k === '#7ddc8a' ? '#fff' : k); circ(c, x, y, 4, '#ff9f3d'); }
    },
    draw(c, t, b) {
      const p = pulse(b);
      at(c, 200, 176, 1 + p * .03, 0, c => { c.save(); c.rotate(t * .25); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); box(c, 96, -9, 44 + (i % 2) * 14, 18, 9, '#ffd02e'); } c.restore(); circ(c, 0, 0, 82, '#ffdc48'); fill(c, '#ffc21f', c => { c.arc(0, 0, 82, -.6, 1.9); c.quadraticCurveTo(44, 30, 66, -46); }); eye(c, -26, -12, 9); eye(c, 26, -12, 9); line(c, '#8a4b12', 6, c => c.arc(0, 6, 32, .35, Math.PI - .35)); oval(c, -46, 14, 12, 8, 'rgba(255,110,60,.5)'); oval(c, 46, 14, 12, 8, 'rgba(255,110,60,.5)'); });
      cloud(c, mod(420 + t * 14, W + 300) - 150, 240, .8); cloud(c, mod(1150 + t * 9, W + 300) - 150, 120, 1);
      squash(c, 1270, 836, b, 0, 34, elephant); squash(c, 990, 842, b, .5, 58, monkey); squash(c, 1500, 848, b, .5, 52, rabbit); squash(c, 800, 868, b, 0, 44, duck);
      notes.forEach(n => { const y = 900 - mod(n.y + t * 44 * n.z, 960); at(c, 60 + n.x + Math.sin(t + n.s) * 24, y, n.z, Math.sin(t * 1.4 + n.s) * .25, c => { const k = ['#ff5d6c', '#fff', '#8a6fe0', '#ff9f3d', '#1f8fd6'][n.k]; c.globalAlpha = Math.min(1, y / 260); oval(c, -10, 22, 13, 10, k, -.3); line(c, k, 6, c => { c.moveTo(1, 20); c.lineTo(1, -30); if (n.k % 2) { c.lineTo(34, -38); c.lineTo(34, 12); } else c.quadraticCurveTo(22, -22, 18, -2); }); if (n.k % 2) oval(c, 23, 14, 13, 10, k, -.3); }); });
    }
  };

  /* ================= เพลงสากลฮิต ================= */
  const DISCO = ['#ff4d6d', '#ffd23f', '#27d3c3', '#ff8a2b', '#5b8cff', '#ff7ad0'], BX = 1210, BY = 292, BR = 158;
  const spots = drift(46, 61, r => ({ a: r() * TAU, d: .25 + r() * .95, z: .5 + r(), k: Math.floor(r() * 6) }));
  const crowd = drift(26, 67, r => ({ x: r(), s: .82 + r() * .42, o: r(), up: r() > .38, k: r() }));
  function person(c, x, y, s, j, up, sw) {
    at(c, x, y - j, s, 0, c => { c.fillStyle = c.strokeStyle = '#150b4a'; c.lineCap = 'round'; c.beginPath(); c.arc(sw * 6, -152, 27, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-46, 40); c.quadraticCurveTo(-52, -106, -22, -114); c.lineTo(24, -114); c.quadraticCurveTo(54, -106, 46, 40); c.fill(); c.lineWidth = 19; c.beginPath(); if (up) { c.moveTo(-34, -98); c.quadraticCurveTo(-66, -130, -58 + sw * 14, -206); c.moveTo(34, -98); c.quadraticCurveTo(66, -130, 58 + sw * 14, -206); } else { c.moveTo(-36, -96); c.lineTo(-72, -52); c.lineTo(-52, -108 - sw * 10); c.moveTo(34, -98); c.quadraticCurveTo(70, -128, 62 + sw * 14, -200); } c.stroke(); });
  }
  const hits = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, 640, '#170b57', '#3a1fae', '#e23f7d'); c.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) box(c, i * 190 - 40, 60 + k * 112, 168, 92, 10, 'rgba(255,255,255,.035)');
      line(c, '#120845', 26, c => { c.moveTo(-10, 40); c.lineTo(W + 10, 40); }); for (let i = 0; i < 27; i++) line(c, '#2b1a86', 5, c => { c.moveTo(i * 62, 30); c.lineTo(i * 62 + 31, 52); c.lineTo(i * 62 + 62, 30); });
      for (const [x, d] of [[42, 1], [1558, -1]]) { [[0, 210], [218, 150]].forEach(([o, h]) => { box(c, x - 74, 652 - o - h, 148, h, 10, '#130a45'); box(c, x - 66, 660 - o - h, 132, h - 16, 6, '#20126a'); }); circ(c, x, 548, 58, '#0d0633'); circ(c, x, 548, 44, '#38248f'); circ(c, x, 548, 17, '#0d0633'); circ(c, x, 358, 40, '#0d0633'); circ(c, x, 358, 29, '#38248f'); circ(c, x, 358, 11, '#0d0633'); }
      c.fillStyle = '#150b4a'; c.fillRect(0, 640, W, 260);
    },
    draw(c, t, b) {
      const p = pulse(b), n = Math.floor(b), VX = 1000, VY = 500;
      // พื้นฟลอร์สลับสีตามจังหวะ
      const row = [640, 676, 724, 790, 900], X = (u, y) => VX + (u - VX) * (y - VY) / (900 - VY);
      for (let r = 0; r < 4; r++) for (let i = -8; i < 20; i++) { const a = i * 150 - 100, y0 = row[r], y1 = row[r + 1], on = (i * 7 + r * 5 + n * 3) % 4 === 0 || (i + r * 3 + n) % 5 === 0; poly(c, DISCO[mod(i * 2 + r + n, 6)], X(a, y0), y0, X(a + 150, y0), y0, X(a + 150, y1), y1, X(a, y1), y1); if (!on) poly(c, 'rgba(24,12,84,.82)', X(a, y0), y0, X(a + 150, y0), y0, X(a + 150, y1), y1, X(a, y1), y1); }
      c.strokeStyle = '#150b4a'; c.lineWidth = 5; c.beginPath(); for (let i = -8; i <= 20; i++) { const a = i * 150 - 100; c.moveTo(X(a, 640), 640); c.lineTo(a, 900); } row.forEach(y => { c.moveTo(0, y); c.lineTo(W, y); }); c.stroke();
      // ลำแสง
      [[180, 0], [560, 1], [900, 2], [1480, 3]].forEach(([x, i]) => { const a = Math.sin(t * .7 + i * 1.7) * .5 + (x > 1000 ? .32 : -.12), L = 900, w = .1; c.globalAlpha = .26 + p * .2; c.fillStyle = grad(c, x, 50, x + Math.sin(a) * L, 50 + Math.cos(a) * L, DISCO[(i + (n >> 2)) % 6], DISCO[(i + (n >> 2)) % 6] + '00'); c.beginPath(); c.moveTo(x, 50); c.lineTo(x + Math.sin(a - w) * L, 50 + Math.cos(a - w) * L); c.lineTo(x + Math.sin(a + w) * L, 50 + Math.cos(a + w) * L); c.fill(); c.globalAlpha = 1; box(c, x - 24, 40, 48, 32, 8, '#0d0633'); circ(c, x, 72, 15, '#fff6cf'); });
      // จุดแสงสะท้อนบนผนัง
      spots.forEach(s => { const a = s.a + t * .16, d = 230 + s.d * 900; c.globalAlpha = .5 + p * .3; oval(c, BX + Math.cos(a) * d, BY + Math.sin(a) * d * .62, 13 * s.z, 8 * s.z, ['#fff', '#ffe9a8', '#bff6ff'][s.k % 3], a); }); c.globalAlpha = 1;
      // ลูกบอลกระจก
      line(c, '#0d0633', 7, c => { c.moveTo(BX, 40); c.lineTo(BX, BY - BR); }); glow(c, BX, BY, 330 + p * 60, 'rgba(255,255,255,.34)'); circ(c, BX, BY, BR, '#5a49c4'); c.save(); c.beginPath(); c.arc(BX, BY, BR - 1, 0, TAU); c.clip();
      const TL = ['#8f84ea', '#cfd3ff', '#6f60d8', '#ff9ccb', '#8be9ee', '#ffe59a', '#5846c0', '#f4f5ff'];
      for (let r = 0; r < 13; r++) { const la0 = -Math.PI / 2 + r * Math.PI / 13, la1 = la0 + Math.PI / 13, m = Math.max(6, Math.round(26 * Math.cos((la0 + la1) / 2))); for (let i = 0; i < m; i++) { const lo0 = mod(i / m * TAU + t * .35, TAU) - Math.PI, lo1 = lo0 + TAU / m; if (lo1 < -Math.PI / 2 || lo0 > Math.PI / 2) continue; const q = (lo, la) => [BX + BR * Math.sin(Math.max(-1.571, Math.min(1.571, lo))) * Math.cos(la), BY + BR * Math.sin(la)], g = .012, k = (i * 5 + r * 3 + (((i * 31 + r * 17) % 7 === n % 7) ? 7 : 0)) % 8; poly(c, TL[k], ...q(lo0 + g, la0 + g), ...q(lo1 - g, la0 + g), ...q(lo1 - g, la1 - g), ...q(lo0 + g, la1 - g)); } }
      c.fillStyle = grad(c, BX - BR, BY - BR, BX + BR, BY + BR, 'rgba(255,255,255,.34)', 'rgba(255,255,255,0)', 'rgba(20,8,84,.62)'); c.fillRect(BX - BR, BY - BR, BR * 2, BR * 2); c.restore(); box(c, BX - 22, BY - BR - 18, 44, 24, 5, '#0d0633');
      [[-74, -84, 0], [58, -112, 1], [92, 22, 2], [-26, 40, 3]].forEach(([x, y, i]) => { const z = Math.max(0, Math.sin(b * Math.PI * .5 + i * 1.6)) * 34 + 6; line(c, '#fff', 4, c => { c.moveTo(BX + x - z, BY + y); c.lineTo(BX + x + z, BY + y); c.moveTo(BX + x, BY + y - z); c.lineTo(BX + x, BY + y + z); }); });
      // คนเต้น
      crowd.slice().sort((a, b) => a.s - b.s).forEach((q, i) => { const x = -20 + (i * .618 % 1) * (W + 40), left = x < 900; person(c, x, 976 + (left ? 78 : 0) - q.s * 20, q.s * (left ? .8 : 1), hop(b, q.o * .5 > .25 ? .5 : 0) * 26, q.up, Math.sin(b * Math.PI + q.o * 6)); });
    }
  };

  /* ================= บรรเลงสากล: เลานจ์เปียโน ================= */
  const airNotes = drift(16, 71, r => ({ x: r(), y: r() * 1000, z: .5 + r() * .6, s: r() * TAU, k: Math.floor(r() * 4) }));
  const inst = {
    bg(c) {
      c.fillStyle = grad(c, 0, 0, 0, 660, '#2c150f', '#5a2a1b', '#7c3d25'); c.fillRect(0, 0, W, 660);
      for (let i = 0; i < 9; i++) { box(c, i * 186 - 20, 470, 160, 176, 6, 'rgba(32,12,6,.34)'); box(c, i * 186 - 8, 482, 136, 152, 4, 'rgba(255,190,120,.07)'); } box(c, 0, 446, W, 12, 0, '#3a1a10'); box(c, 0, 436, W, 10, 0, '#a35a34');
      // หน้าต่างโค้งเห็นเมืองยามค่ำ
      [[96, 330], [506, 330], [916, 300]].forEach(([x, w], q) => {
        const arch = (c, m) => { c.moveTo(x - m, 436); c.lineTo(x - m, 196); c.arc(x + w / 2, 196, w / 2 + m, Math.PI, 0); c.lineTo(x + w + m, 436); c.closePath(); };
        fill(c, '#3a1a10', c => arch(c, 20)); fill(c, '#b8693d', c => arch(c, 12)); c.save(); c.beginPath(); arch(c, 0); c.clip(); c.fillStyle = grad(c, 0, 30, 0, 436, '#1b2a63', '#5b4a94', '#e07f72', '#ffc07e'); c.fillRect(x, 0, w, 440);
        const r = rnd(80 + q); for (let i = 0; i < 26; i++) circ(c, x + r() * w, 30 + r() * 170, .8 + r() * 1.5, 'rgba(255,255,255,.7)'); if (q === 1) { circ(c, x + 236, 132, 34, '#fff3cf'); circ(c, x + 222, 124, 31, '#3f3a80'); }
        for (let i = 0; i < 9; i++) { const bw = 34 + r() * 26, h = 60 + r() * 130, bx = x - 10 + i * 42; box(c, bx, 436 - h, bw, h, 2, i % 2 ? '#3d2a5e' : '#51366e'); for (let a = 0; a < h / 20 - 1; a++) for (let b = 0; b < 3; b++) if (r() > .45) box(c, bx + 6 + b * (bw / 3.4), 436 - h + 10 + a * 20, 6, 9, 1, '#ffd98c'); }
        c.restore(); line(c, '#8a4727', 7, c => { c.moveTo(x + w / 2, 196 - w / 2); c.lineTo(x + w / 2, 436); c.moveTo(x, 236); c.lineTo(x + w, 236); });
      });
      // พื้นไม้
      c.fillStyle = grad(c, 0, 650, 0, H, '#8a4a2a', '#57291a'); c.fillRect(0, 650, W, 250); c.strokeStyle = 'rgba(40,16,8,.42)'; c.lineWidth = 3; c.beginPath(); for (let i = -14; i < 34; i++) { c.moveTo(800 + (i * 90 - 100) * .55, 650); c.lineTo(800 + (i * 90 - 100) * 1.25, H); } c.stroke(); box(c, 0, 640, W, 14, 0, '#34160d');
      oval(c, 1236, 826, 372, 58, '#8f2f35'); oval(c, 1236, 826, 346, 50, '#c9973f'); oval(c, 1236, 826, 334, 46, '#7a252c');
    },
    draw(c, t, b) {
      const p = pulse(b), sway = Math.sin(b * Math.PI * .5);
      // โคมแขวน
      [[300, 150], [690, 112], [1110, 158], [1470, 104]].forEach(([x, y], i) => { const a = Math.sin(t * .6 + i) * .018; at(c, x, 0, 1, a, c => { line(c, '#1d0b06', 4, c => { c.moveTo(0, -10); c.lineTo(0, y - 38); }); glow(c, 0, y + 22, 210 + p * 16, 'rgba(255,190,96,.55)'); fill(c, grad(c, -48, 0, 48, 0, '#e8a93f', '#ffe09a', '#b97924'), c => { c.moveTo(-14, y - 40); c.lineTo(14, y - 40); c.quadraticCurveTo(50, y - 22, 56, y + 14); c.lineTo(-56, y + 14); c.quadraticCurveTo(-50, y - 22, -14, y - 40); }); oval(c, 0, y + 14, 56, 9, '#fff2c4'); circ(c, 0, y + 20, 13, '#fffbe6'); }); });
      // เปียโนกับนักเปียโน
      at(c, 1066, 836, 1.02, 0, c => {
        const K1 = '#1a1220', K2 = '#352a42', GD = '#e6b04a';
        oval(c, 190, 4, 300, 20, 'rgba(30,8,8,.4)');
        fill(c, '#241a2e', c => { c.moveTo(74, -206); c.quadraticCurveTo(70, -350, 112, -452); c.quadraticCurveTo(230, -470, 306, -398); c.quadraticCurveTo(352, -344, 424, -330); c.quadraticCurveTo(470, -318, 462, -206); });
        fill(c, '#a4562c', c => { c.moveTo(88, -210); c.quadraticCurveTo(84, -346, 122, -436); c.quadraticCurveTo(226, -452, 298, -384); c.quadraticCurveTo(348, -330, 420, -316); c.quadraticCurveTo(454, -306, 448, -210); }); fill(c, 'rgba(255,220,150,.22)', c => { c.moveTo(108, -300); c.quadraticCurveTo(112, -380, 130, -428); c.quadraticCurveTo(170, -432, 206, -420); c.quadraticCurveTo(140, -372, 134, -270); });
        line(c, GD, 6, c => { c.moveTo(306, -206); c.lineTo(336, -346); });
        [[46, 0], [206, -6], [410, 0]].forEach(([x, y]) => { poly(c, K1, x - 13, -132, x + 15, -132, x + 9, y - 10, x - 7, y - 10); circ(c, x + 1, y - 6, 9, GD); }); line(c, GD, 5, c => { c.moveTo(118, -130); c.lineTo(118, -26); c.moveTo(134, -130); c.lineTo(134, -26); c.moveTo(108, -24); c.lineTo(146, -24); });
        fill(c, K1, c => { c.moveTo(-6, -170); c.lineTo(62, -170); c.lineTo(70, -214); c.lineTo(440, -214); c.quadraticCurveTo(486, -212, 484, -168); c.quadraticCurveTo(482, -128, 440, -126); c.lineTo(8, -126); c.quadraticCurveTo(-8, -128, -6, -170); }); fill(c, K2, c => { c.moveTo(74, -206); c.lineTo(438, -206); c.quadraticCurveTo(472, -204, 474, -184); c.lineTo(70, -184); }); box(c, 86, -172, 240, 7, 3, 'rgba(255,230,190,.3)');
        box(c, -10, -178, 74, 10, 2, '#fffaf0'); for (let i = 0; i < 7; i++) box(c, -4 + i * 9.4, -180, 5, 6, 1, K1); poly(c, K1, 74, -212, 84, -212, 116, -268, 106, -270); poly(c, '#fffaf0', 62, -222, 98, -226, 112, -274, 78, -270);
        // ม้านั่งและคนเล่น
        box(c, -136, -104, 104, 17, 7, '#7a252c'); box(c, -128, -88, 10, 88, 3, K1); box(c, -50, -88, 10, 88, 3, K1);
        c.save(); c.translate(-82, -102); c.rotate(sway * .035); const SK = '#f2c39b', DR = '#f0644f', D2 = '#c5432f', HR = '#2a130d', h1 = Math.sin(b * Math.PI * 2) * 7, h2 = Math.cos(b * Math.PI * 2) * 7;
        line(c, SK, 17, c => { c.moveTo(66, 4); c.lineTo(84, 76); }); poly(c, HR, 74, 78, 116, 96, 72, 98); fill(c, DR, c => { c.moveTo(-34, 4); c.quadraticCurveTo(-46, 60, -30, 84); c.lineTo(70, 40); c.quadraticCurveTo(92, 14, 74, -8); c.lineTo(-20, -14); }); fill(c, D2, c => { c.moveTo(-30, 84); c.lineTo(70, 40); c.quadraticCurveTo(84, 24, 82, 8); c.quadraticCurveTo(30, 34, -36, 40); });
        fill(c, DR, c => { c.moveTo(-32, 6); c.quadraticCurveTo(-34, -82, -14, -132); c.quadraticCurveTo(12, -148, 32, -128); c.quadraticCurveTo(38, -66, 30, 6); });
        line(c, D2, 19, c => { c.moveTo(12, -120); c.quadraticCurveTo(26, -84, 44, -76); }); line(c, SK, 13, c => { c.moveTo(44, -76); c.lineTo(90, -84 + h1); }); line(c, DR, 19, c => { c.moveTo(4, -118); c.quadraticCurveTo(14, -72, 40, -66); }); line(c, SK, 13, c => { c.moveTo(40, -66); c.lineTo(104, -80 + h2); });
        box(c, 4, -158, 18, 30, 8, SK); circ(c, 18, -182, 34, SK); fill(c, HR, c => { c.moveTo(48, -200); c.quadraticCurveTo(30, -228, 2, -220); c.quadraticCurveTo(-30, -208, -22, -164); c.quadraticCurveTo(-14, -146, 2, -150); c.quadraticCurveTo(-2, -178, 14, -192); c.quadraticCurveTo(30, -204, 48, -200); }); circ(c, -26, -206, 19, HR); line(c, HR, 3.5, c => c.arc(36, -182, 6, .2, Math.PI - .2)); oval(c, 28, -168, 7, 4.5, 'rgba(240,90,80,.5)'); line(c, '#8d2b20', 3, c => c.arc(38, -170, 7, .5, 2)); circ(c, 8, -174, 4, GD); c.restore();
      });
      airNotes.forEach(n => { const y = 560 - mod(n.y + t * 38 * n.z, 620), x = 1180 + n.x * 330 + Math.sin(t * .9 + n.s) * 36; at(c, x, y, n.z, Math.sin(t + n.s) * .25, c => { const k = ['#ffe2a6', '#ffc46b', '#fff', '#ff9d7a'][n.k]; c.globalAlpha = Math.max(0, Math.min(1, (y + 40) / 200, (560 - y) / 90)); oval(c, -10, 22, 13, 10, k, -.3); line(c, k, 5.5, c => { c.moveTo(1, 20); c.lineTo(1, -30); if (n.k % 2) { c.lineTo(34, -38); c.lineTo(34, 12); } else c.quadraticCurveTo(22, -22, 18, -2); }); if (n.k % 2) oval(c, 23, 14, 13, 10, k, -.3); }); c.globalAlpha = 1; });
      // โต๊ะเชิงเทียน
      [[250, 872, 1], [640, 848, .82]].forEach(([x, y, s], i) => at(c, x, y, s, 0, c => {
        oval(c, 0, 62, 190, 18, 'rgba(30,8,8,.35)'); fill(c, '#fff3e2', c => { c.moveTo(-170, 0); c.quadraticCurveTo(-190, 60, -176, 90); c.lineTo(176, 90); c.quadraticCurveTo(190, 60, 170, 0); }); fill(c, '#e9cfb4', c => { c.moveTo(60, 6); c.quadraticCurveTo(76, 60, 66, 90); c.lineTo(176, 90); c.quadraticCurveTo(190, 60, 170, 0); }); oval(c, 0, 0, 170, 25, '#fffaf0');
        const f = Math.sin(t * 9 + i * 2) * 3; glow(c, 0, -92, 150 + p * 14, 'rgba(255,190,90,.6)'); box(c, -9, -66, 18, 62, 4, '#fff6e6'); oval(c, 0, -3, 26, 7, '#d59a3a'); fill(c, '#ff9a2e', c => { c.moveTo(0, -66); c.quadraticCurveTo(-13, -82, f, -112); c.quadraticCurveTo(13, -82, 0, -66); }); fill(c, '#fff3b0', c => { c.moveTo(0, -68); c.quadraticCurveTo(-6, -78, f * .5, -92); c.quadraticCurveTo(6, -78, 0, -68); });
        for (const d of [-1, 1]) { const gx = d * 84; fill(c, 'rgba(255,255,255,.42)', c => { c.moveTo(gx - 21, -78); c.quadraticCurveTo(gx - 23, -36, gx, -32); c.quadraticCurveTo(gx + 23, -36, gx + 21, -78); }); fill(c, d > 0 ? '#ffb03b' : '#ff6b57', c => { c.moveTo(gx - 21, -62); c.quadraticCurveTo(gx - 19, -38, gx, -35); c.quadraticCurveTo(gx + 19, -38, gx + 21, -62); }); line(c, 'rgba(255,255,255,.75)', 4, c => { c.moveTo(gx, -32); c.lineTo(gx, -6); }); oval(c, gx, -4, 18, 5, 'rgba(255,255,255,.75)'); }
      }));
    }
  };

  const SCENES = { xmas, newyear, songkran, birthday, kids, hits, inst };

  class SceneView {
    constructor(canvas) { this.cv = canvas; this.name = 'newyear'; this.bgs = {}; this.beat = null; this.wild = 0; this.t0 = performance.now(); this.last = 0; this.on = true; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); this.size(); const loop = n => { requestAnimationFrame(loop); if (this.on && !document.hidden && n - this.last > 30) { this.last = n; this.draw(n); } }; requestAnimationFrame(loop); }
    size() { const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.min(1920, Math.round(r.width * d)); if (!w || (w === this.cv.width && Math.round(r.height * d) === this.ch)) return; this.ch = Math.round(r.height * d); this.cv.width = w; this.cv.height = Math.round(w * r.height / Math.max(1, r.width)); this.bgs = {}; this.draw(performance.now()); }
    set(name) { if (SCENES[name] && name !== this.name) { this.name = name; this.draw(performance.now()); } }
    party(sec) { this.wild = performance.now() + sec * 1000; }
    draw(now) {
      const c = this.cv.getContext('2d'), w = this.cv.width, h = this.cv.height; if (!w || !h) return; const s = Math.max(w / W, h / H), ox = (w - W * s) * (w / h < W / H ? .78 : .5), oy = h - H * s, sc = SCENES[this.name];
      let bg = this.bgs[this.name]; if (!bg) { bg = document.createElement('canvas'); bg.width = w; bg.height = h; const g = bg.getContext('2d'); g.setTransform(s, 0, 0, s, ox, oy); sc.bg(g); this.bgs[this.name] = bg; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(s, 0, 0, s, ox, oy);
      const t = this.still ? 20 : (now - this.t0) / 1000 + 20, bt = this.beat && this.beat(), wild = now < this.wild; c.save(); sc.draw(c, t, this.still ? 0 : bt == null ? t * .9 : bt, { wild }); if (wild && this.name !== 'newyear' && !this.still) show(c, t, 2.2); c.restore();
    }
  }
  /* ภาพนิ่งของฉาก ใช้เป็นปุ่มธีมและภาพปกเพลงบรรเลง */
  SceneView.still = (name, w, h, t = 21.4) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), s = Math.max(w / W, h / H); c.setTransform(s, 0, 0, s, (w - W * s) / 2, h - H * s); SCENES[name].bg(c); c.save(); SCENES[name].draw(c, t, 2.5, {}); c.restore(); return cv; };
  window.SceneView = SceneView;
})();
