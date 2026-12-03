// Hemdem "Kağıt Dünyası" — bağımsız stil denemesi (3 Aralık 2026).
// İlham: lhlGitHub/create-paper-world-videos (yalnızca fikir: kâğıt dokusu, yırtık kenar, temas gölgesi, el katmanı, ahşap masa).
// Çizimler ve karakter bize ait; hiçbir şey o depodan alınmadı.
// Kare:  node render.js ornekler/kagit-dunya-deneme.js --still 6 --out kare.png
// Video: node render.js ornekler/kagit-dunya-deneme.js --scale 0.5 --fps 24 --out kagit-dunya.mp4
// Konu (test): kâğıttan küçük bir kız, bir elin uzattığı kâğıt aya uzanır.
window.FILM = {
  style: 'minyatur', cerceve: false, duration: 7.5, fps: 30, seed: 5, subs: [],

  render(g, t, M) {
    const W = 1080, H = 1920, TAU = Math.PI * 2;
    const rngf = (s) => { s >>>= 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    const lerp = (a, b, u) => a + (b - a) * u;
    const K = (FILM._k = FILM._k || initKit());

    function initKit() {
      const tile = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
      const R = rngf(7);
      // kâğıt lifi: kısa açık ve koyu çizgiler + ince benek
      const fib = tile(320, 320, (q, w, h) => {
        for (let i = 0; i < 1500; i++) {
          q.globalAlpha = .10 + R() * .24; q.strokeStyle = R() < .5 ? '#ffffff' : '#3a2010'; q.lineWidth = .5 + R() * .9;
          const x = R() * w, y = R() * h, a = R() * TAU, l = 5 + R() * 22;
          q.beginPath(); q.moveTo(x, y);
          q.quadraticCurveTo(x + Math.cos(a) * l / 2 + R() * 3, y + Math.sin(a) * l / 2 + R() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke();
        }
        for (let i = 0; i < 2600; i++) { q.globalAlpha = .05 + R() * .09; q.fillStyle = R() < .5 ? '#ffffff' : '#2a1608'; q.fillRect(R() * w, R() * h, 1 + R() * 1.5, 1 + R() * 1.5); }
      });
      // ahşap masa: tahtalar, damar, budak
      const table = tile(W, H, (q) => {
        const edges = [0, 360, 700, 1040, 1380, 1650, H + 1];
        const tones = ['#7B5337', '#6D472F', '#835A3B', '#694430', '#785036', '#72492F'];
        edges.slice(0, -1).forEach((y0, i) => {
          const y1 = edges[i + 1];
          q.globalAlpha = 1; const gr = q.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, tones[i]); gr.addColorStop(1, tones[(i + 2) % 6]);
          q.fillStyle = gr; q.fillRect(0, y0, W, y1 - y0);
          for (let k = 0; k < 70; k++) {
            const yy = y0 + R() * (y1 - y0), ph = R() * 6, f = .002 + R() * .004, am = 2 + R() * 7;
            q.globalAlpha = .05 + R() * .12; q.strokeStyle = R() < .6 ? '#2A1408' : '#C79A68'; q.lineWidth = .6 + R() * 1.8;
            q.beginPath();
            for (let x = -10; x <= W + 10; x += 36) { const y = yy + Math.sin(x * f + ph) * am + Math.sin(x * f * 3.1 + ph) * am * .3; x < 0 ? q.moveTo(x, y) : q.lineTo(x, y); }
            q.stroke();
          }
          q.globalAlpha = .55; q.fillStyle = '#1E0E05'; q.fillRect(0, y0, W, 3);
          q.globalAlpha = .18; q.fillStyle = '#F0C890'; q.fillRect(0, y0 + 3, W, 2);
        });
        for (let k = 0; k < 3; k++) {
          const cx = 140 + R() * 800, cy = 1180 + R() * 700;
          for (let r = 4; r < 34; r += 5) { q.globalAlpha = .12; q.strokeStyle = '#2A1408'; q.lineWidth = 1.4; q.beginPath(); q.ellipse(cx, cy, r * 2.2, r * .8, 0, 0, TAU); q.stroke(); }
        }
        q.globalAlpha = 1;
      });
      return { fib, table, pat: g.createPattern(fib, 'repeat') };
    }

    // ---------- yırtık kenarlı kâğıt kalıbı ----------
    function jit(pts, seed, amp, step) {
      const R = rngf(seed), out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
        const k = Math.max(1, Math.round(len / step)), nx = -dy / len, ny = dx / len;
        for (let j = 0; j < k; j++) { const u = j / k, o = (R() - .5) * 2 * amp; out.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]); }
      }
      return out;
    }
    function pathOf(P) {
      const p = new Path2D(), n = P.length;
      p.moveTo((P[0][0] + P[n - 1][0]) / 2, (P[0][1] + P[n - 1][1]) / 2);
      for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      p.closePath(); return p;
    }
    // pts: [[x,y]...] kapalı çokgen. o: seed, z (yükseklik: gölge), amp (yırtık), fiber, rim, flat (gölgesiz)
    function kagit(pts, color, o = {}) {
      const z = o.z ?? 1, seed = o.seed ?? 1;
      const P = jit(pts, seed, o.amp ?? 1.4, o.step ?? 9), path = pathOf(P);
      g.save();
      if (!o.flat) {
        g.shadowColor = `rgba(28,12,4,${(.26 + .07 * z).toFixed(2)})`; g.shadowBlur = 4 + z * 6; g.shadowOffsetX = z * 3; g.shadowOffsetY = z * 5.5;
      }
      const rim = o.rim || '#F4ECD8';
      g.fillStyle = rim; g.fill(path);
      g.shadowColor = 'transparent'; g.strokeStyle = rim; g.lineWidth = o.rimW ?? 3.4; g.lineJoin = 'round'; g.stroke(path);
      g.fillStyle = color; g.fill(path);
      g.clip(path);
      g.globalAlpha = o.fiber ?? .55; g.fillStyle = K.pat;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      P.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
      g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
      // yumuşak kıvrım: üst-sol açık, alt-sağ koyu
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(255,248,230,.13)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,12,4,.14)');
      g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
      g.restore();
    }
    const circ = (cx, cy, rx, ry = rx, n = 26) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
    // çok noktalı şerit (uzuv, parmak); w: her noktanın yarı genişliği; ucu yuvarlak
    function strip(pts, w, capEnd = true) {
      const n = pts.length, L = [], Rr = [];
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        L.push([pts[i][0] - dy * w[i], pts[i][1] + dx * w[i]]); Rr.push([pts[i][0] + dy * w[i], pts[i][1] - dx * w[i]]);
      }
      const e = pts[n - 1], pr = pts[n - 2], ang = Math.atan2(e[1] - pr[1], e[0] - pr[0]), cap = [];
      if (capEnd) for (let i = 1; i < 6; i++) { const th = ang - Math.PI / 2 + (i / 6) * Math.PI * 1; cap.push([e[0] + Math.cos(th + Math.PI) * 0 + Math.cos(th) * w[n - 1], e[1] + Math.sin(th) * w[n - 1]]); }
      return [...L, ...cap.reverse(), ...Rr.reverse()];
    }

    // ---------- sahne parametreleri ----------
    const DUR = 7.5;
    const sm = Math.floor(t * 12), J = rngf(sm * 977 + 3), jx = () => (J() - .5) * 2.4, jy = () => (J() - .5) * 2.0, jr = () => (J() - .5) * .012;
    const hI = ease((t - 1.1) / 2.0);                 // el girişi
    const walkU = clamp((t - 2.3) / 2.3);              // yürüyüş
    const reach = ease((t - 4.5) / 0.9);               // uzanma
    const gl = ease((t - 5.0) / 1.1);                  // ay parlaması
    const FS = 1.3, figX = lerp(240, 560, ease(walkU)), figY = 1585;
    const walking = walkU > 0 && walkU < 1;
    const ph = t * 9.5;
    const bob = walking ? -Math.abs(Math.sin(ph)) * 6 : Math.sin(t * 1.7) * 1.4;
    const handPos = [760, lerp(-420, 544, hI)];
    const sway = Math.sin(t * 2.3) * 9 * (1 - ease((t - 3.4) / 1.2)) * (hI > .5 ? 1 : .3);
    const tipX = handPos[0] - 15, tipY = handPos[1] + 246, THR = 262;
    const moonX = tipX + sway, moonY = tipY + THR + 70 - 14 * gl;

    // ---------- kamera ----------
    g.save();
    const cz = 1 + .07 * ease(t / DUR), cx = lerp(540, 600, ease(t / DUR)), cy = 1330;
    g.translate(W / 2, cy); g.scale(cz, cz); g.translate(-cx, -cy);

    // ---------- masa ----------
    g.drawImage(K.table, -120, -120, W + 240, H + 240);

    // ---------- gökyüzü kartı (ayakta duran mavi kâğıt) ----------
    const sky = [[-80, -120], [1160, -120], [1160, 1112], [900, 1106], [640, 1115], [360, 1104], [100, 1112], [-80, 1108]];
    g.save();
    kagit(sky, '#35435C', { z: 2.4, seed: 4, amp: 1.6, step: 14, fiber: .5, rim: '#E8DFC6' });
    g.restore();
    // gökyüzü derinliği
    { const gr = g.createLinearGradient(0, 0, 0, 1110); gr.addColorStop(0, 'rgba(14,18,34,.55)'); gr.addColorStop(.7, 'rgba(14,18,34,0)'); gr.addColorStop(1, 'rgba(120,140,170,.12)'); g.fillStyle = gr; g.fillRect(-80, -120, 1240, 1230); }
    // yıldızlar (küçük kâğıt)
    { const R = rngf(44); for (let i = 0; i < 16; i++) { const x = 40 + R() * 1000, y = 60 + R() * 760, s = 7 + R() * 9, tw = .75 + .25 * Math.sin(t * 2 + i * 1.7); const p = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2, r = k % 2 ? s * .35 : s; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } g.save(); g.globalAlpha = tw; kagit(p, '#EFDC9A', { z: .3, seed: i + 9, amp: .3, step: 6, fiber: .3, rimW: 1.6 }); g.restore(); } }
    // tepeler
    const hill = (base, amp, ph, y0, y1, col, seed, z) => {
      const pts = [[-90, y1], [-90, y0 + Math.sin(ph) * amp]];
      for (let x = -30; x <= 1150; x += 70) pts.push([x, y0 + Math.sin(x * .006 + ph) * amp + Math.sin(x * .017 + ph * 2) * amp * .35]);
      pts.push([1170, y1]); kagit(pts, col, { z, seed, amp: 1.5, step: 12 });
    };
    hill(0, 70, 1.2, 905, 1130, '#6F8394', 12, 1.6);
    hill(0, 55, 3.6, 985, 1135, '#8A9A62', 15, 1.8);
    // minik kâğıt ağaçlar
    [[140, 1030], [208, 1050], [860, 1020], [940, 1038], [1010, 1012]].forEach(([x, y], i) => {
      kagit([[x - 20, y], [x + 20, y], [x, y - 62]], '#5C6B3A', { z: 1.2, seed: 20 + i, amp: .8, step: 8, rimW: 2.4 });
      kagit([[x - 24, y + 26], [x + 24, y + 26], [x, y - 22]], '#6B7A44', { z: 1.2, seed: 30 + i, amp: .8, step: 8, rimW: 2.4 });
    });

    // ---------- masa ışığı: sol üst lamba ----------
    { const gr = g.createRadialGradient(240, 1200, 40, 240, 1200, 1300); gr.addColorStop(0, 'rgba(255,214,150,.20)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(-80, 1100, 1240, 900); }

    // ---------- masadaki gerçek nesneler: kurşun kalem + silgi ----------
    g.save(); g.translate(250, 1790); g.rotate(-.12);
    kagit([[-210, -13], [150, -13], [150, 13], [-210, 13]], '#D9A441', { z: 1.2, seed: 61, amp: .6, step: 10, rimW: 2, fiber: .25 });
    g.fillStyle = 'rgba(255,240,190,.55)'; g.fillRect(-206, -9, 352, 4);
    g.fillStyle = 'rgba(80,40,10,.3)'; g.fillRect(-206, 6, 352, 5);
    kagit([[150, -13], [205, 0], [150, 13]], '#E2BE8A', { z: .8, seed: 62, amp: .5, step: 7, rimW: 1.6 });
    g.fillStyle = '#2B2824'; g.beginPath(); g.moveTo(188, -4); g.lineTo(205, 0); g.lineTo(188, 4); g.fill();
    kagit([[-244, -13], [-206, -13], [-206, 13], [-244, 13]], '#C9605A', { z: 1.2, seed: 63, amp: .5, step: 8, rimW: 1.6, fiber: .25 });
    kagit([[-206, -13], [-198, -13], [-198, 13], [-206, 13]], '#A9A6A0', { z: 1, seed: 64, amp: .3, step: 8, rimW: 1, fiber: .2 });
    g.restore();
    // kâğıt parçacıkları
    kagit([[820, 1760], [885, 1748], [902, 1796], [840, 1812]], '#B7C0A0', { z: .6, seed: 71, amp: 1.5 });
    kagit([[742, 1840], [790, 1834], [786, 1870], [738, 1866]], '#D9A441', { z: .6, seed: 72, amp: 1.2 });

    // ---------- kız figürü ----------
    const feet = figY;
    // yer gölgesi
    { g.save(); g.translate(figX, feet + 12); g.scale(1, .16); const gr = g.createRadialGradient(0, 0, 4, 0, 0, 130); gr.addColorStop(0, 'rgba(20,8,2,.55)'); gr.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 130, 0, TAU); g.fill(); g.restore(); }
    g.save(); g.translate(figX + jx(), feet + bob + jy()); g.rotate(jr()); g.scale(FS, FS);
    const IK = (sx, sy, tx, ty, l1, l2, flip) => {
      let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const m = l1 + l2 - .5;
      if (d > m) { dx *= m / d; dy *= m / d; d = m; }
      const a = Math.atan2(dy, dx), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), b = Math.acos(clamp(c, -1, 1)) * flip;
      return { e: [sx + l1 * Math.cos(a + b), sy + l1 * Math.sin(a + b)], h: [sx + dx, sy + dy] };
    };
    const COAT = '#D4492A', COATD = '#B93A20', SKIN = '#F3E6CC', DARK = '#2A2723', YEL = '#DDA843';
    // arka kol (sol)
    { const sw = walking ? Math.sin(ph) * 16 : Math.sin(t * 1.7) * 3; const a = IK(-46, -322, -66 + sw, -232, 78, 72, -1);
      kagit(strip([[-46, -322], a.e, a.h], [15, 13, 11]), COATD, { z: .8, seed: 81, amp: .9, step: 8, rimW: 2.8 });
      kagit(circ(a.h[0], a.h[1] + 4, 12, 13, 14), SKIN, { z: .8, seed: 82, amp: .5, step: 6, rimW: 2.2 }); }
    // bacaklar
    for (let s = -1; s <= 1; s += 2) {
      const swing = walking ? Math.sin(ph + (s > 0 ? 0 : Math.PI)) : 0, lift = walking ? Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 12 : 0;
      const ax = s * 24 + swing * 24, ay = -34 - lift;
      kagit(strip([[s * 22, -140], [(s * 22 + ax) / 2, -88], [ax, ay]], [10, 9, 8]), DARK, { z: .9, seed: 90 + s, amp: .7, step: 8, rimW: 2.2, fiber: .4 });
      kagit([[ax - 12, ay - 4], [ax + 12, ay - 4], [ax + 13, ay + 22], [ax + 30, ay + 30], [ax + 30, ay + 38], [ax - 14, ay + 38]], YEL, { z: .9, seed: 95 + s, amp: .6, step: 7, rimW: 2.2 });
    }
    // etek, manto
    kagit([[-40, -224], [40, -224], [84, -124], [-84, -124]], '#27241F', { z: 1.0, seed: 101, amp: 1.0, step: 10, fiber: .5 });
    kagit([[-48, -350], [48, -350], [60, -214], [-60, -214]], COAT, { z: 1.2, seed: 102, amp: 1.0, step: 10 });
    kagit([[-12, -352], [12, -352], [0, -300]], '#EF6A40', { z: .6, seed: 103, amp: .5, step: 6, rimW: 2.2 });
    [-300, -268, -236].forEach((y, i) => kagit(circ(0, y, 6, 6, 12), YEL, { z: .5, seed: 110 + i, amp: .25, step: 5, rimW: 1.6, fiber: .2 }));
    // boyun
    kagit([[-12, -366], [12, -366], [12, -345], [-12, -345]], SKIN, { z: .6, seed: 120, amp: .4, step: 6, rimW: 2 });
    // baş
    g.save(); g.translate(0, -352); g.rotate((walkU < .02 ? Math.sin(t * 1.3) * .05 : -.04) - .1 * reach * (1 - gl * .2)); g.translate(0, 352);
    kagit(circ(0, -402, 72, 80, 30), '#1F1B19', { z: 1.0, seed: 130, amp: 1.1, step: 9, fiber: .4 });
    kagit(circ(0, -404, 58, 64, 30), SKIN, { z: .5, seed: 131, amp: .8, step: 8, rimW: 2.6, fiber: .45 });
    kagit([[-62, -420], [-52, -458], [-4, -482], [46, -460], [62, -420], [44, -438], [24, -428], [4, -446], [-22, -430], [-42, -440]], '#1F1B19', { z: .8, seed: 132, amp: .9, step: 8, rimW: 2.4, fiber: .4 });
    // yüz (mürekkep)
    const bl = (t % 3.2) < .13 ? .15 : 1, fx = 12 + 6 * clamp(reach + hI * .5, 0, 1);
    g.fillStyle = '#251D18';
    [fx - 14, fx + 22].forEach(ex => { g.beginPath(); g.ellipse(ex, -404, 4.6, 6.4 * bl, 0, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(232,170,60,.85)'; [fx - 22, fx + 30].forEach(cx2 => { g.beginPath(); g.arc(cx2, -386, 9, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(120,60,30,.55)'; [[fx - 18, -392], [fx - 26, -388], [fx + 26, -392], [fx + 32, -386], [fx + 20, -396]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); });
    g.strokeStyle = '#3A241A'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath();
    g.arc(fx + 4, -378 - gl * 2, 8 + gl * 4, .15 * Math.PI, .85 * Math.PI); g.stroke();
    g.restore();
    // ön kol (ay'a uzanan)
    { const rest = [64, -226], tgt = [(moonX - 74 - figX) / FS, (moonY + 22 - (feet + bob)) / FS];
      const T = [lerp(rest[0], tgt[0], reach), lerp(rest[1], tgt[1], reach)];
      const a = IK(46, -322, T[0], T[1], 82, 76, 1);
      kagit(strip([[46, -322], a.e, a.h], [15, 13, 11]), COAT, { z: 1.3, seed: 140, amp: .9, step: 8, rimW: 2.8 });
      kagit(circ(a.h[0] + 4, a.h[1] - 2, 12, 13, 14), SKIN, { z: 1.3, seed: 141, amp: .5, step: 6, rimW: 2.2 }); }
    g.restore();

    // ---------- büyük el (gerçek katman) ----------
    const hz = 3.6, SK = '#E5AF92', SKD = '#C98B6C';
    // ip: orta parmak ucundan aya
    g.save(); g.strokeStyle = '#CDB98C'; g.lineWidth = 3.6; g.shadowColor = 'rgba(28,12,4,.35)'; g.shadowBlur = 6; g.shadowOffsetX = 6; g.shadowOffsetY = 10;
    g.beginPath(); g.moveTo(tipX, tipY + 8); g.lineTo(moonX, moonY - 66); g.stroke(); g.restore();
    g.save(); g.translate(handPos[0] + jx(), handPos[1] + jy()); g.rotate(-Math.PI / 2 + .03 + jr());
    // ön kol + manşet
    kagit(strip([[40, 6], [320, 14], [640, 22]], [58, 64, 70]), SK, { z: hz, seed: 201, amp: 1.2, step: 14, fiber: .4, rim: '#F0DCC8' });
    kagit([[250, -64], [330, -68], [338, 100], [246, 96]], '#52677A', { z: hz + .4, seed: 202, amp: 1.2, step: 12 });
    // parmaklar
    const bases = [[-100, -52], [-104, -16], [-104, 20], [-98, 54]];
    const lens = [112, 132, 122, 98], ang = [-.10, -.04, .03, .10], wd = [16, 17, 16, 14];
    bases.forEach(([bx, by], i) => {
      const a = ang[i], L = lens[i], k1 = [bx - Math.cos(a) * L * .5, by + Math.sin(a) * L * .5 + 2], k2 = [bx - Math.cos(a) * L, by + Math.sin(a) * L + 6];
      kagit(strip([[bx + 20, by], k1, k2], [wd[i], wd[i] - 1, wd[i] - 4]), SK, { z: hz, seed: 210 + i, amp: .9, step: 8, rimW: 3, rim: '#F0DCC8', fiber: .4 });
      g.strokeStyle = 'rgba(150,80,50,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(k1[0], k1[1] - wd[i] + 3); g.lineTo(k1[0], k1[1] + wd[i] - 3); g.stroke();
    });
    kagit(strip([[-34, -62], [-88, -112], [-126, -140]], [20, 17, 13]), SK, { z: hz, seed: 220, amp: .9, step: 8, rimW: 3, rim: '#F0DCC8', fiber: .4 });
    // avuç
    kagit([[50, -66], [-60, -84], [-108, -66], [-116, -14], [-112, 34], [-98, 74], [-50, 90], [50, 78]], SK, { z: hz, seed: 230, amp: 1.1, step: 11, rim: '#F0DCC8', fiber: .4 });
    g.strokeStyle = 'rgba(150,80,50,.4)'; g.lineWidth = 2; g.lineCap = 'round';
    [[[-14, -30], [-52, -10], [-78, 20]], [[2, 22], [-30, 40], [-66, 52]]].forEach(c => { g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.quadraticCurveTo(c[1][0], c[1][1], c[2][0], c[2][1]); g.stroke(); });
    g.restore();

    // ---------- ay ----------
    g.save(); g.translate(moonX + jx() * .5, moonY + jy() * .5); g.rotate(.15 + jr());
    const mc = gl > .01 ? `rgb(${Math.round(lerp(236, 255, gl))},${Math.round(lerp(214, 236, gl))},${Math.round(lerp(150, 168, gl))})` : '#ECD696';
    kagit(circ(0, 0, 70, 70, 34), mc, { z: 2.4, seed: 301, amp: 1.5, step: 9, rim: '#FFF6DC', fiber: .4 });
    [[-20, -16, 17], [24, 14, 12], [-4, 32, 8], [28, -30, 8]].forEach(([x, y, r], i) => kagit(circ(x, y, r, r, 14), '#DCC278', { z: .3, seed: 310 + i, amp: .6, step: 6, flat: true, rimW: 1.2, rim: '#E8D08C', fiber: .35 }));
    g.restore();

    // ---------- ışık: ay parlaması, masaya düşen sıcak leke ----------
    if (gl > .005) {
      g.save(); g.globalCompositeOperation = 'lighter';
      let gr = g.createRadialGradient(moonX, moonY, 30, moonX, moonY, 640); gr.addColorStop(0, `rgba(255,205,120,${(.42 * gl).toFixed(3)})`); gr.addColorStop(.5, `rgba(255,170,80,${(.12 * gl).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = gr; g.fillRect(-80, 400, 1240, 1500);
      g.restore();
    }
    g.restore(); // kamera

    // ---------- vinyet ----------
    { const gr = g.createRadialGradient(W / 2, 1000, 500, W / 2, 1000, 1250); gr.addColorStop(0, 'rgba(10,4,0,0)'); gr.addColorStop(1, 'rgba(10,4,0,.5)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    // çok ince film tanesi
    { g.save(); g.globalAlpha = .05; g.fillStyle = K.pat; g.translate((t * 977) % 320, (t * 551) % 320); g.fillRect(-320, -320, W + 640, H + 640); g.restore(); }
  },
};
