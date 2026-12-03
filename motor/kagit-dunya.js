// Hemdem Kâğıt Dünyası — hazır parçalar (3 Aralık 2026).
// Stil: kâğıttan kesilmiş figürler, ahşap masa, yırtık kenar, temas gölgesi, yukarıdan uzanan el, tek doygun kırmızı = ip.
// Kit, ornekler/kagit-dunya-deneme.js'ten taşındı (aynı kâğıt lifi, masa, kalıp). Film dosyasında `style: 'minyatur', cerceve: false` kullanılır;
// bu dosya yalnızca window.KD tanımlar, minyatür/crayon/Işık filmlerini etkilemez.
// Kullanım için bkz. README → "Kâğıt Dünyası parçaları". Her parça (g, x, y, o) alır; g çizim bağlamı, o seçenek nesnesi.
(function () {
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const KD = window.KD = { W, H };

  const rngf = (s) => { s >>>= 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  KD.clamp = clamp; KD.ease = ss; KD.lerp = lerp;

  // ---------- renkler ----------
  // İpin dışında doygun kırmızı YOK: terracotta ve yanak tonları bilerek sönük tutulur.
  KD.C = {
    IP: '#C0281D', IPK: '#8E1A12', IPA: '#DA4A38',
    SKIN_A: '#EBCDA9', SKIN_B: '#F1D8B8', SKIN_C: '#F3DDBD',
    FUME: '#4B515A', FUMEK: '#3C4148', PANT_A: '#2E2F32',
    ZEYTIN: '#7B7A45', ZEYTINK: '#6A6838', KREM: '#EFE5CB', KUM: '#CDB98D', KUMK: '#B9A478',
    KESTANE: '#9A6A44', KESTANEK: '#82563A', KAHVE: '#3B2616',
    CANTA: '#EADFC3', KOYU: '#3A3836', AYAK: '#2E2B29',
    TERRA: '#B7745C', OKUL: '#7E9A94', ANI_GOK: '#F3D2AE',
  };
  const C = KD.C;

  // ---------- kit: lif, masa ----------
  KD.kit = function (g) {
    if (KD._k && KD._kg === g) return KD._k;
    const tile = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
    const R = rngf(7);
    const fib = tile(320, 320, (q, w, h) => {
      for (let i = 0; i < 1500; i++) {
        q.globalAlpha = .10 + R() * .24; q.strokeStyle = R() < .5 ? '#ffffff' : '#3a2010'; q.lineWidth = .5 + R() * .9;
        const x = R() * w, y = R() * h, a = R() * TAU, l = 5 + R() * 22;
        q.beginPath(); q.moveTo(x, y);
        q.quadraticCurveTo(x + Math.cos(a) * l / 2 + R() * 3, y + Math.sin(a) * l / 2 + R() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke();
      }
      for (let i = 0; i < 2600; i++) { q.globalAlpha = .05 + R() * .09; q.fillStyle = R() < .5 ? '#ffffff' : '#2a1608'; q.fillRect(R() * w, R() * h, 1 + R() * 1.5, 1 + R() * 1.5); }
    });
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
    KD._kg = g;
    return (KD._k = { fib, table, pat: g.createPattern(fib, 'repeat') });
  };

  // Ahşap masa (kenardan kenara). Kamera dönüşümü altında çağrılırsa taşma payı vardır.
  KD.masa = function (g) { g.drawImage(KD.kit(g).table, -120, -120, W + 240, H + 240); };
  // Masa lambası ışığı (sıcak, kısık)
  KD.lamba = function (g, x = 240, y = 1200, r = 1300, a = .20) {
    const gr = g.createRadialGradient(x, y, 40, x, y, r); gr.addColorStop(0, `rgba(255,214,150,${a})`); gr.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  // Vinyet ve çok ince film tanesi: kamera dışında, karenin sonunda çağrılır
  KD.vinyet = function (g, t = 0, a = .5) {
    const gr = g.createRadialGradient(W / 2, 1000, 500, W / 2, 1000, 1250); gr.addColorStop(0, 'rgba(10,4,0,0)'); gr.addColorStop(1, `rgba(10,4,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .05; g.fillStyle = KD.kit(g).pat; g.translate((t * 977) % 320, (t * 551) % 320); g.fillRect(-320, -320, W + 640, H + 640); g.restore();
  };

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
  // pts: kapalı çokgen. o: seed, z (yükseklik: gölge), amp (yırtık), step, fiber, rim, rimW, flat (gölgesiz)
  KD.kagit = function (g, pts, color, o = {}) {
    const K = KD.kit(g), z = o.z ?? 1, seed = o.seed ?? 1;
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
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, 'rgba(255,248,230,.13)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,12,4,.14)');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    g.restore();
  };
  const K = (g, pts, color, o) => KD.kagit(g, pts, color, o);
  const circ = KD.circ = (cx, cy, rx, ry = rx, n = 26) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
  const rect = KD.rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  // yuvarlak köşeli dikdörtgen
  const rrect = KD.rrect = (x, y, w, h, r, n = 5) => {
    const o = [], cs = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= n; i++) { const a = (a0 + i / n * 90) * Math.PI / 180; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
    return o;
  };
  // çok noktalı şerit (uzuv, parmak); w: her noktanın yarı genişliği; ucu yuvarlak
  const strip = KD.strip = (pts, w, capEnd = true) => {
    const n = pts.length, L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      L.push([pts[i][0] - dy * w[i], pts[i][1] + dx * w[i]]); Rr.push([pts[i][0] + dy * w[i], pts[i][1] - dx * w[i]]);
    }
    const e = pts[n - 1], pr = pts[n - 2], ang = Math.atan2(e[1] - pr[1], e[0] - pr[0]), cap = [];
    if (capEnd) for (let i = 1; i < 6; i++) { const th = ang - Math.PI / 2 + (i / 6) * Math.PI; cap.push([e[0] + Math.cos(th) * w[n - 1], e[1] + Math.sin(th) * w[n - 1]]); }
    return [...L, ...cap.reverse(), ...Rr.reverse()];
  };
  const IK = (sx, sy, tx, ty, l1, l2, flip) => {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - .5;
    if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    const a = Math.atan2(dy, dx), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), b = Math.acos(clamp(c, -1, 1)) * flip;
    return { e: [sx + l1 * Math.cos(a + b), sy + l1 * Math.sin(a + b)], h: [sx + dx, sy + dy] };
  };

  // Krem kâğıt zemin / düz renkli yırtık kâğıt: KD.zemin(g, x, y, w, h, renk, { seed, z })
  KD.zemin = function (g, x, y, w, h, renk = '#EADFC4', o = {}) {
    K(g, rect(x, y, w, h), renk, { z: o.z ?? 1.2, seed: o.seed ?? 3, amp: o.amp ?? 2.2, step: 16, fiber: .5, rim: o.rim });
  };

  // =====================================================================
  // 1) EL: KD.el  (figür eli)  ve  KD.ustEl  (yukarıdan uzanan büyük el)
  // =====================================================================
  // KD.el(g, x, y, { ang, tip, s, renk, ayna, seed, z })
  //   ang: parmakların gösterdiği yön (rad; varsayılan π/2 = aşağı). tip: 'ac' (5 parmak) | 'kapali' (4 parmak çizgisi, başparmak YOK) | 'serce' (kapalı yumruk + serçe uzanır)
  //   ayna: ±1 başparmağın tarafı. Dönen: { serce: [x, y] } (çağıranın koordinatında, yalnızca 'serce')
  KD.el = function (g, x, y, o = {}) {
    const ang = o.ang ?? Math.PI / 2, tip = o.tip || 'ac', s = o.s ?? 1, col = o.renk || C.SKIN_B, ay = o.ayna ?? 1, sd = o.seed ?? 900, z = o.z ?? .8;
    const r = ang - Math.PI / 2, sk = { z, amp: .45, step: 6, rimW: 2, rim: '#F0DCC8', fiber: .4 };
    let serce = null;
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
    const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    g.strokeStyle = 'rgba(150,90,60,.5)'; g.lineWidth = 1.4; g.lineCap = 'round';
    if (tip === 'ac') {
      K(g, strip([[14 * ay, 8], [23 * ay, 18], [30 * ay, 30]], [5.8, 5.2, 4.4]), col, { ...sk, seed: sd + 1 });          // başparmak
      [[10.8, 28], [3.6, 31], [-3.6, 28], [-10.8, 22]].forEach(([cx, L], i) => {                                          // işaret, orta, yüzük, serçe
        const px = cx * ay;
        K(g, strip([[px, 20], [px * 1.12, 20 + L * .5], [px * 1.25, 20 + L]], [4.4, 4.1, 3.4]), col, { ...sk, seed: sd + 2 + i });
      });
      K(g, [[-16, -8], [16, -8], [18, 14], [11, 26], [-11, 26], [-18, 14]], col, { ...sk, seed: sd + 8, amp: .6 });
      line(-6 * ay, 12, 4 * ay, 20);
    } else {
      const fist = [[-16, -8], [16, -8], [18, 20], [11, 34], [-11, 34], [-18, 20]];
      if (tip === 'serce') {
        K(g, strip([[-ay * 11, 22], [-ay * 17, 38], [-ay * 22, 54]], [5.6, 5.2, 4.6]), col, { ...sk, seed: sd + 3 });
        serce = [-ay * 22, 58];
      }
      K(g, fist, col, { ...sk, seed: sd + 8, amp: .6 });
      [-10.5, -3.5, 3.5, 10.5].forEach((px, i) => K(g, circ(px, 31, 4.6, 6.2, 10), col, { ...sk, seed: sd + 30 + i, amp: .3, step: 5, rimW: 1.6, z: .4, flat: true }));   // dört parmak boğumu, başparmak yok
    }
    g.restore();
    if (serce) { const cs = Math.cos(r), sn = Math.sin(r); return { serce: [x + s * (cs * serce[0] - sn * serce[1]), y + s * (sn * serce[0] + cs * serce[1])] }; }
    return {};
  };

  // KD.ustEl(g, x, y, { tip: 'ac'|'kapali', ang, z, aci })  — yukarıdan uzanan büyük el (kolsuz sade kâğıt el; manşet vardır).
  // x,y: avuç merkezi. ang varsayılan -π/2 (parmaklar aşağı). 'ac': 4 parmak + başparmak; 'kapali': yumruk, 4 parmak çizgisi, başparmak yok.
  KD.ustEl = function (g, x, y, o = {}) {
    const hz = o.z ?? 3.6, SK = o.renk || '#E5AF92', ang = o.ang ?? -Math.PI / 2, sd = o.seed ?? 200, tip = o.tip || 'ac';
    const rim = '#F0DCC8', sk = { z: hz, rim, fiber: .4, rimW: 3 };
    g.save(); g.translate(x, y); g.rotate(ang);
    K(g, strip([[40, 6], [320, 14], [640, 22]], [58, 64, 70]), SK, { ...sk, seed: sd + 1, amp: 1.2, step: 14 });
    K(g, [[250, -64], [330, -68], [338, 100], [246, 96]], '#52677A', { z: hz + .4, seed: sd + 2, amp: 1.2, step: 12 });
    g.strokeStyle = 'rgba(150,80,50,.45)'; g.lineWidth = 1.6; g.lineCap = 'round';
    if (tip === 'ac') {
      const bases = [[-100, -52], [-104, -16], [-104, 20], [-98, 54]], lens = [112, 132, 122, 98], an = [-.10, -.04, .03, .10], wd = [16, 17, 16, 14];
      bases.forEach(([bx, by], i) => {
        const a = an[i], L = lens[i], k1 = [bx - Math.cos(a) * L * .5, by + Math.sin(a) * L * .5 + 2], k2 = [bx - Math.cos(a) * L, by + Math.sin(a) * L + 6];
        K(g, strip([[bx + 20, by], k1, k2], [wd[i], wd[i] - 1, wd[i] - 4]), SK, { ...sk, seed: sd + 10 + i, amp: .9, step: 8 });
        g.beginPath(); g.moveTo(k1[0], k1[1] - wd[i] + 3); g.lineTo(k1[0], k1[1] + wd[i] - 3); g.stroke();
      });
      K(g, strip([[-34, -62], [-88, -112], [-126, -140]], [20, 17, 13]), SK, { ...sk, seed: sd + 20, amp: .9, step: 8 });
      K(g, [[50, -66], [-60, -84], [-108, -66], [-116, -14], [-112, 34], [-98, 74], [-50, 90], [50, 78]], SK, { ...sk, seed: sd + 30, amp: 1.1, step: 11 });
      g.lineWidth = 2; [[[-14, -30], [-52, -10], [-78, 20]], [[2, 22], [-30, 40], [-66, 52]]].forEach(c => { g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.quadraticCurveTo(c[1][0], c[1][1], c[2][0], c[2][1]); g.stroke(); });
    } else {
      // yumruk: avuç + kıvrık parmaklar; başparmak avucun arkasında, çizilmez
      K(g, [[50, -66], [-40, -76], [-92, -66], [-98, -14], [-96, 34], [-90, 78], [-40, 86], [50, 78]], SK, { ...sk, seed: sd + 30, amp: 1.1, step: 11 });
      [-52, -17, 18, 53].forEach((fy, i) => {           // dört kıvrık parmak yan yana; başparmak çizilmez
        K(g, strip([[-70, fy], [-112, fy + 2], [-132, fy + 6]], [19, 18, 16]), SK, { ...sk, seed: sd + 40 + i, amp: .9, step: 8 });
        g.lineWidth = 2; g.beginPath(); g.moveTo(-96, fy - 12); g.quadraticCurveTo(-104, fy, -96, fy + 12); g.stroke();
      });
    }
    g.restore();
  };

  // =====================================================================
  // 2) YETİŞKİN FİGÜRLER: KD.yetiskin
  // =====================================================================
  // KD.yetiskin(g, x, y, o)  x,y = ayak tabanı ortası.
  //  o.kim:  'A' (füme kazak + koyu gri dar pantolon, kısa koyu kahve saç, nötr)
  //          'B' (KADIN: açık kestane çene hizası dalgalı açık saç; kısa zeytin ceket + krem tişört + bol kum pantolon)
  //          'cocuk' (çocuk B: aynı kıyafet, çocuk oranı, krem okul çantası)
  //  o.s ölçek (1 ≈ 600 px yetişkin) · o.dir ±1 (yüz/ayak yönü) · o.yur yürüyüş fazı (rad; yoksa ayakta) · o.t zaman (nefes)
  //  o.bas  başı eğ (rad, + öne) · o.don baş/bakış dönüşü (-1..1, + = dir yönüne) · o.egim gövde eğimi (rad, + dir yönüne) · o.agiz -1..1
  //  o.kolL / o.kolR: el hedefi, GÖVDE koordinatında (x, y: ayak tabanına göre; sol/sağ yön çevrilmeden). yoksa serbest sarkar.
  //  o.elL / o.elR: 'ac' | 'kapali' | 'serce' (varsayılan 'kapali' sarkan eller için gevşek 'ac')
  //  o.canta 0..1 (çocuk: omuz kayışına el)  · o.goz: göz kırpma 0..1 (1 kapalı) · o.golge: false ise yer gölgesi yok
  //  Dönen: { bas: [x,y], serceL: [x,y], serceR: [x,y], elL, elR }  (çağıranın koordinatında; yalnızca el hedefi/serçe/baş)
  const BODY = {
    A: { k: 1, hip: -272, sh: -494, sw: 44, up: 118, fo: 112, hx: 17, lw: [17, 14.5, 12.5], hc: -562, hr: [38, 46], skin: C.SKIN_A, lm: 255 },
    B: { k: .95, hip: -290, sh: -492, sw: 50, up: 114, fo: 108, hx: 27, lw: [29, 31, 34], hc: -556, hr: [37, 45], skin: C.SKIN_B, lm: 270 },
    cocuk: { k: 1, hip: -150, sh: -262, sw: 30, up: 62, fo: 58, hx: 15, lw: [13.5, 12.5, 11.5], hc: -318, hr: [38, 44], skin: C.SKIN_C, lm: 140 },
  };
  KD.yetiskin = function (g, x, y, o = {}) {
    const kim = o.kim || 'A', B = BODY[kim], isA = kim === 'A', isB = kim === 'B', isC = kim === 'cocuk';
    const s = (o.s ?? 1) * B.k, dir = o.dir ?? 1, yur = o.yur, t = o.t ?? 0, sd = (o.seed ?? 1) * 100;
    const walking = yur !== undefined && yur !== null;
    const egim = (o.egim ?? 0) * 1, bobY = walking ? -Math.abs(Math.sin(yur)) * 7 : Math.sin(t * 1.7) * 1.2;
    const sk = B.skin, don = clamp(o.don ?? 0, -1, 1);
    const hipY = B.hip, shY = B.sh, sw = B.sw;
    const out = {};
    const K = (gg, p, c, oo = {}) => KD.kagit(gg, p, c, { fiber: .38, ...oo });   // giysilerde lif daha hafif
    // gövde koordinatı (eğimli) → çağıranın koordinatı
    const Lp = (lx, ly, lean = true) => {
      let px = lx, py = ly + bobY;
      if (lean && egim) { const a = egim, cx = 0, cy = hipY + bobY, dx = px - cx, dy = py - cy; px = cx + dx * Math.cos(a) - dy * Math.sin(a); py = cy + dx * Math.sin(a) + dy * Math.cos(a); }
      return [x + px * s * dir, y + py * s];
    };
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    // yer gölgesi
    if (o.golge !== false) { const sr = isB ? 105 : isC ? 66 : 92; g.save(); g.translate(0, 8); g.scale(1, .16); const gr = g.createRadialGradient(0, 0, 4, 0, 0, sr); gr.addColorStop(0, 'rgba(20,8,2,.5)'); gr.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill(); g.restore(); }
    g.translate(0, bobY);

    const pantC = isA ? C.PANT_A : isB ? C.KUM : C.KOYU, pantD = isB ? C.KUMK : '#2A2C30';
    const jack = isB || isC ? C.ZEYTIN : C.FUME, jackD = isB || isC ? C.ZEYTINK : C.FUMEK;

    // ---- arkada: saç (arka katman), çanta ----
    const hc = B.hc, hrx = B.hr[0], hry = B.hr[1];
    // ---- bacaklar ----
    for (let sgn = -1; sgn <= 1; sgn += 2) {
      const f = walking ? Math.sin(yur + (sgn > 0 ? 0 : Math.PI)) : 0, lift = walking ? Math.max(0, Math.cos(yur + (sgn > 0 ? 0 : Math.PI))) * (isC ? 8 : 12) : 0;
      const hx = sgn * B.hx, ax = sgn * (isB ? 30 : isA ? 19 : 17) + f * (isC ? 18 : 26), ay = -16 - lift;
      const mid = [(hx + ax) / 2 + (isB ? sgn * 2 : 0), (hipY + 6 + ay) / 2];
      const lw = isB ? [B.lw[0], B.lw[1], B.lw[2]] : B.lw;
      K(g, strip([[hx, hipY + 8], mid, [ax, ay]], lw), pantC, { z: .9, seed: sd + 10 + sgn, amp: .7, step: 8, rimW: 2.2, fiber: .45 });
      if (isB) K(g, strip([[ax, ay - 26], [ax, ay]], [lw[2] + .5, lw[2] + .5], false), C.KUMK, { z: .3, seed: sd + 14 + sgn, amp: .5, step: 8, rimW: 1.4, fiber: .3, flat: true });   // paça kıvrımı
      const fy = ay + (isC ? 6 : 8), sl = isC ? 24 : 30;
      K(g, [[ax - 12, fy - 18], [ax + 12, fy - 18], [ax + 13, fy - 3], [ax + sl, fy + 4], [ax + sl, fy + 12], [ax - 13, fy + 12]], C.AYAK, { z: .9, seed: sd + 20 + sgn, amp: .6, step: 7, rimW: 2 });
    }
    // ---- gövde grubu (eğimli) ----
    g.save(); g.translate(0, hipY); g.rotate(egim); g.translate(0, -hipY);
    // çocuk çantası (arkada)
    if (isC) {
      const cx = -sw - 6;
      K(g, rrect(cx - 26, shY + 4, 48, 118, 14), C.CANTA, { z: 1, seed: sd + 30, amp: .8, step: 9, rimW: 2.6 });
      K(g, rrect(cx - 18, shY + 66, 32, 34, 8), '#DCCFAD', { z: .4, seed: sd + 31, amp: .5, step: 7, rimW: 1.6, flat: true });
    }
    // arka saç (B ve çocuk): çene hizasında dalgalı
    const sacBack = () => {
      const pts = [], n = 22;
      for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; pts.push([Math.cos(a) * (hrx + 14), hc + Math.sin(a) * (hry + 12)]); }   // üst yarı (soldan sağa üstten)
      const chinY = hc + hry * .78;
      for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([(hrx + 14) - u * 3 + Math.sin(u * 7 + 1) * 4, lerp(hc, chinY, u) + (i % 2 ? 4 : 0)]); }
      for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([(hrx + 11) - u * 2 * (hrx + 11) + 0, chinY + 10 + Math.sin(u * TAU * 1.5) * 7]); }
      for (let i = 8; i >= 0; i--) { const u = i / 8; pts.push([-(hrx + 14) + u * 3 - Math.sin(u * 7 + 3) * 4, lerp(hc, chinY, u) + (i % 2 ? 4 : 0)]); }
      return pts;
    };
    if (isB || isC) K(g, sacBack(), isC ? C.KESTANE : C.KESTANE, { z: .8, seed: sd + 40, amp: 1.2, step: 8, rimW: 2.4, fiber: .5 });

    // gövde
    const nk = [[-10, shY - 24], [10, shY - 24], [10, shY + 4], [-10, shY + 4]];
    if (isA) {
      K(g, [[-sw, shY + 12], [-sw + 12, shY - 5], [sw - 12, shY - 5], [sw, shY + 12], [sw - 5, hipY + 14], [-sw + 5, hipY + 14]], C.FUME, { z: 1.2, seed: sd + 50, amp: 1.0, step: 10 });
      K(g, [[-sw + 5, hipY - 8], [sw - 5, hipY - 8], [sw - 5, hipY + 14], [-sw + 5, hipY + 14]], C.FUMEK, { z: .3, seed: sd + 51, amp: .6, step: 9, rimW: 1.4, flat: true, fiber: .5 });   // kazak etek bandı
      K(g, nk, sk, { z: .6, seed: sd + 52, amp: .4, step: 6, rimW: 2 });
      K(g, [[-18, shY - 8], [18, shY - 8], [14, shY + 6], [-14, shY + 6]], C.FUMEK, { z: .5, seed: sd + 53, amp: .4, step: 6, rimW: 1.6, fiber: .5 });          // bisiklet yaka
    } else if (isB) {
      K(g, nk, sk, { z: .6, seed: sd + 52, amp: .4, step: 6, rimW: 2 });
      K(g, [[-sw + 10, shY + 8], [sw - 10, shY + 8], [sw - 10, hipY + 6], [-sw + 10, hipY + 6]], C.KREM, { z: 1, seed: sd + 54, amp: .8, step: 9 });             // krem tişört
      K(g, [[-14, shY - 6], [14, shY - 6], [8, shY + 8], [-8, shY + 8]], C.KREM, { z: .3, seed: sd + 55, amp: .4, step: 6, rimW: 1.4, flat: true });
      // ceket: iki panel, ortası açık; kısa ve kutu gibi geniş
      K(g, [[-sw - 4, shY + 12], [-sw + 8, shY - 3], [-14, shY - 3], [-8, shY + 36], [-12, hipY + 8], [-sw - 8, hipY + 8]], C.ZEYTIN, { z: 1.3, seed: sd + 56, amp: 1.0, step: 10 });
      K(g, [[sw + 4, shY + 12], [sw - 8, shY - 3], [14, shY - 3], [8, shY + 36], [12, hipY + 8], [sw + 8, hipY + 8]], C.ZEYTIN, { z: 1.3, seed: sd + 57, amp: 1.0, step: 10 });
      K(g, [[-14, shY - 3], [-26, shY + 4], [-6, shY + 44], [-8, shY + 36]], C.ZEYTINK, { z: .5, seed: sd + 58, amp: .6, step: 6, rimW: 1.6 });                        // klapa
      K(g, [[14, shY - 3], [26, shY + 4], [6, shY + 44], [8, shY + 36]], C.ZEYTINK, { z: .5, seed: sd + 59, amp: .6, step: 6, rimW: 1.6 });
      [-1, 1].forEach((sg, i) => K(g, [[sg * 30, shY + 118], [sg * 56, shY + 118], [sg * 56, shY + 140], [sg * 30, shY + 140]], C.ZEYTINK, { z: .4, seed: sd + 60 + i, amp: .5, step: 7, rimW: 1.4, flat: true, fiber: .4 }));   // cep kapağı
    } else {
      K(g, nk.map(([a, b]) => [a * .8, b + 10]), sk, { z: .6, seed: sd + 52, amp: .4, step: 6, rimW: 2 });
      K(g, [[-sw, shY + 10], [-sw + 10, shY - 4], [sw - 10, shY - 4], [sw, shY + 10], [sw + 6, hipY + 6], [-sw - 6, hipY + 6]], C.ZEYTIN, { z: 1.2, seed: sd + 56, amp: .9, step: 9 });
      K(g, [[-10, shY - 4], [10, shY - 4], [0, shY + 16]], C.KREM, { z: .3, seed: sd + 57, amp: .4, step: 5, rimW: 1.4, flat: true });
      K(g, [[0, shY + 14], [0, hipY + 6]].map(([a, b]) => [a - 1.6, b]).concat([[1.6, hipY + 6], [1.6, shY + 14]]), C.ZEYTINK, { z: .2, seed: sd + 58, amp: .3, step: 8, rimW: 0, flat: true });   // ön fermuar çizgisi
    }

    // ---- kollar ----
    const arm = (sgn) => {
      const sx = sgn * (sw - 5), sy = shY + 15;
      const rest = [sgn * (sw + 12 + (isB ? 2 : 0)), sy + (B.up + B.fo) * .97];
      let tg = sgn < 0 ? o.kolL : o.kolR;
      const sw2 = walking ? Math.sin(yur + (sgn > 0 ? Math.PI : 0)) * (isC ? 14 : 20) : 0;
      if (!tg) tg = [rest[0] + sw2 * .3 * dir * 0, rest[1] - Math.abs(sw2) * .2];
      if (!tg) tg = rest;
      if (!(sgn < 0 ? o.kolL : o.kolR) && walking) tg = [rest[0] + sw2 * .6, rest[1] - Math.abs(sw2) * .15];
      const a = IK(sx, sy, tg[0], tg[1], B.up, B.fo, -sgn);
      const w = isC ? [11.5, 10.5, 9.5] : isB ? [16, 14.5, 13] : [15.5, 14, 12.5];
      K(g, strip([[sx, sy], a.e, a.h], w), jack, { z: 1.3, seed: sd + 70 + sgn, amp: .8, step: 8, rimW: 2.6 });
      // bilek manşeti
      const px = a.e[0] + (a.h[0] - a.e[0]) * .8, py = a.e[1] + (a.h[1] - a.e[1]) * .8;
      K(g, strip([[px, py], a.h], [w[2] + .6, w[2] + .6], false), isA ? C.FUMEK : isB ? C.ZEYTINK : C.ZEYTINK, { z: .4, seed: sd + 72 + sgn, amp: .4, step: 6, rimW: 1.4, flat: true, fiber: .5 });
      const ang = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]);
      const tp = (sgn < 0 ? o.elL : o.elR) || 'ac';
      const hs = isC ? .5 : .68;   // el boyu gövdeye göre (3 Aralık: ilk sürüm çok büyüktü)
      const r = KD.el(g, a.h[0] + Math.cos(ang) * 8 * hs, a.h[1] + Math.sin(ang) * 8 * hs, { ang, tip: tp, s: hs, renk: sk, ayna: -sgn * (tp === 'ac' ? 1 : 1), seed: sd + 80 + sgn });
      if (r.serce) out[sgn < 0 ? 'serceL' : 'serceR'] = Lp(r.serce[0], r.serce[1], false);
      out[sgn < 0 ? 'elL' : 'elR'] = Lp(a.h[0], a.h[1], false);
    };
    arm(-1); arm(1);
    g.restore();   // gövde grubu

    // ---- baş ----
    const neckBase = [0, shY - 6];
    g.save(); g.translate(neckBase[0], neckBase[1]); g.rotate((o.bas ?? 0) * 1 + egim * .5); g.translate(-neckBase[0], -neckBase[1]);
    const fx = don * 16, rxs = hrx * (1 - Math.abs(don) * .06);
    K(g, circ(0, hc, rxs, hry, 30), sk, { z: .6, seed: sd + 100, amp: .7, step: 8, rimW: 2.6, fiber: .45 });
    // yüz
    const bl = o.goz ?? (((t + 2) % 3.6) < .13 ? 1 : 0), ey = hc + 4, es = isC ? 15 : 16.5;
    g.fillStyle = '#251D18';
    [-1, 1].forEach(sg => { g.beginPath(); g.ellipse(fx + sg * es + (sg > 0 ? 0 : 0), ey, 3.5, 5.2 * (1 - bl * .85), 0, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(214,150,120,.45)'; [-1, 1].forEach(sg => { g.beginPath(); g.arc(fx + sg * (es + 9), ey + 15, 7.5, 0, TAU); g.fill(); });
    g.strokeStyle = '#4A3024'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
    const ag = o.agiz ?? .25;
    g.moveTo(fx - 8, hc + 27 - ag * 1); g.quadraticCurveTo(fx, hc + 27 + ag * 9, fx + 8, hc + 27 - ag * 1); g.stroke();
    g.beginPath(); g.moveTo(fx + 1, hc + 9); g.lineTo(fx + 2.5, hc + 17); g.stroke();   // küçük burun çizgisi
    // saç (ön)
    if (isA) {
      K(g, [[-hrx - 4, hc - 4], [-hrx - 1, hc - hry * .55], [-hrx * .5, hc - hry - 8], [hrx * .4, hc - hry - 9], [hrx + 1, hc - hry * .55], [hrx + 4, hc - 4], [hrx - 5, hc - 14], [hrx * .6, hc - hry * .62], [-2, hc - hry * .5], [-hrx * .7, hc - hry * .56], [-hrx + 6, hc - 14]], C.KAHVE, { z: .7, seed: sd + 110, amp: .9, step: 7, rimW: 2.2, fiber: .45 });
    } else {
      // yan ayrık perde saç
      K(g, [[-hrx - 8, hc + 6], [-hrx - 6, hc - hry * .6], [-hrx * .4, hc - hry - 12], [hrx * .6, hc - hry - 11], [hrx + 8, hc - hry * .4], [hrx + 8, hc + 4], [hrx - 2, hc - 12], [hrx * .3 + don * 6, hc - hry * .52], [-hrx * .55 + don * 4, hc - hry * .38], [-hrx + 4, hc - 6]], C.KESTANE, { z: .8, seed: sd + 111, amp: 1.1, step: 7, rimW: 2.2, fiber: .5 });
      K(g, [[-hrx - 8, hc + 6], [-hrx + 2, hc + 20], [-hrx + 8, hc + hry * .7], [-hrx - 6, hc + hry * .66]], C.KESTANEK, { z: .5, seed: sd + 112, amp: .8, step: 6, rimW: 1.8, fiber: .5, flat: true });
      K(g, [[hrx + 8, hc + 6], [hrx - 2, hc + 20], [hrx - 8, hc + hry * .7], [hrx + 6, hc + hry * .66]], C.KESTANEK, { z: .5, seed: sd + 113, amp: .8, step: 6, rimW: 1.8, fiber: .5, flat: true });
    }
    g.restore();
    g.restore();
    out.bas = Lp(0, hc, true);
    return out;
  };

  // =====================================================================
  // 3) KIRMIZI İP: KD.ip
  // =====================================================================
  // KD.ip(g, a, b, o) → { pts, len, ucu }
  //   a, b: [x,y] uçlar (serçe parmak ucu; KD.yetiskin'in döndürdüğü serceL/serceR). Uçlara küçük düğüm/sarım çizilir.
  //   o.via: [[x,y]...] ara noktalar (kıvrım/dolanma; KD.ipKose ile köşe yayı). o.gevsek: gevşek pay (px, kanal sapması; 0 = gergin)
  //   o.p: 0..1 çizilerek belirme (kalınlık sabit) · o.w: yarı kalınlık yerine toplam kalınlık (px, varsayılan 8, SABİT)
  //   o.seed: gevşek payın kıvrım biçimi · o.dugum: false ise uç düğümü yok · o.gunes: parlama (0..1; ışık dar açıya kayınca)
  // Doygun kırmızı yalnız bu parçadır (C.IP).
  function chaikin(P, n) { for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q.push(P[P.length - 1]); P = Q; } return P; }
  function resample(P, step) {
    const out = [P[0]], cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = cum[cum.length - 1], n = Math.max(2, Math.round(L / step));
    let j = 1;
    for (let k = 1; k <= n; k++) { const d = k / n * L; while (j < P.length - 1 && cum[j] < d) j++; const u = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); out.push([lerp(P[j - 1][0], P[j][0], u), lerp(P[j - 1][1], P[j][1], u)]); }
    return { pts: out, len: L };
  }
  KD.ipYol = function (a, b, o = {}) {
    const ctrl = [a, ...(o.via || []), b];
    const r = resample(chaikin(ctrl, o.via && o.via.length ? 3 : 0), 5), P = r.pts, n = P.length, R = rngf(o.seed ?? 11), ph = R() * 6, am = Math.min(o.gevsek ?? 0, r.len * .2);   // kısa mesafede gevşek pay sivri kıvrım yapmasın
    // gevşek pay: kanal boyunca yumuşak S kıvrımı; uçlarda sıfır, uzunluğa bağlı kalınlık değişmez
    const out = P.map((p, i) => {
      const u = i / (n - 1), a0 = P[Math.max(0, i - 1)], b0 = P[Math.min(n - 1, i + 1)];
      let dx = b0[0] - a0[0], dy = b0[1] - a0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const off = am * (Math.sin(u * Math.PI) * Math.sin(u * TAU * 1.5 + ph) + .45 * Math.sin(u * Math.PI) * Math.sin(u * TAU * 3 + ph * 2)) * (o.ipAmp ?? 1);
      return [p[0] - dy * off, p[1] + dx * off];
    });
    return resample(out, 4);
  };
  // Köşe dolanma yayı: bir nokta etrafında a0→a1 (rad) r yarıçaplı yay noktaları (via'ya eklenir)
  KD.ipKose = function (cx, cy, r, a0, a1, n = 10) { return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); };
  KD.ip = function (g, a, b, o = {}) {
    if ((o.p ?? 1) <= .002) return { pts: [], len: 0, ucu: a };   // henüz belirmedi: düğüm de çizilmez
    const w = o.w ?? 8, p = o.p ?? 1, yol = KD.ipYol(a, b, o), P = yol.pts, N = P.length, upto = Math.max(1, Math.round((N - 1) * clamp(p)));
    const dd = P.slice(0, upto + 1);
    if (dd.length < 2) return { pts: P, len: yol.len, ucu: a };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
    // temas gölgesi
    g.strokeStyle = 'rgba(28,10,4,.36)'; g.lineWidth = w + 2; g.save(); g.translate(2.5, 4.5); g.filter = 'blur(2px)'; path(dd); g.stroke(); g.restore();
    // gövde
    g.strokeStyle = C.IPK; g.lineWidth = w + 1.4; path(dd); g.stroke();
    g.strokeStyle = C.IP; g.lineWidth = w; path(dd); g.stroke();
    // mat ışık şeridi (üst-sol)
    g.strokeStyle = 'rgba(232,110,90,.34)'; g.lineWidth = w * .34; g.save(); g.translate(-w * .16, -w * .2); path(dd); g.stroke(); g.restore();
    // büküm / lif: yola dik kısa çapraz çizgiler (aynı kalınlıkta, uzunlukta sabit aralık)
    for (let i = 2; i < dd.length - 1; i += 2) {
      const a0 = dd[i - 1], b0 = dd[i + 1]; let dx = b0[0] - a0[0], dy = b0[1] - a0[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const [cx, cy] = dd[i], hw = w * .5;
      g.strokeStyle = (i / 2) % 2 ? 'rgba(90,10,6,.38)' : 'rgba(240,150,130,.22)'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(cx - dy * hw + dx * 1.5, cy + dx * hw - dy * 1.5); g.lineTo(cx + dy * hw - dx * 1.5, cy - dx * hw + dy * 1.5); g.stroke();
    }
    // uç düğümü: serçe parmak çevresinde küçük sarım
    if (o.dugum !== false) {
      const ends = [[dd[0], dd[Math.min(3, dd.length - 1)]], p >= .995 ? [dd[dd.length - 1], dd[Math.max(0, dd.length - 4)]] : null];
      ends.forEach((e, k) => {
        if (!e) return; const [q, nx] = e; const ang = Math.atan2(nx[1] - q[1], nx[0] - q[0]);
        g.save(); g.translate(q[0], q[1]); g.rotate(ang + Math.PI / 2);
        g.strokeStyle = 'rgba(28,10,4,.3)'; g.lineWidth = w * .9; g.beginPath(); g.ellipse(1.5, 3, w * .95, w * .45, 0, 0, TAU); g.stroke();
        g.strokeStyle = C.IPK; g.lineWidth = w * .95 + 1; g.beginPath(); g.ellipse(0, 0, w * .95, w * .45, 0, 0, TAU); g.stroke();
        g.strokeStyle = C.IP; g.lineWidth = w * .85; g.beginPath(); g.ellipse(0, 0, w * .95, w * .45, 0, 0, TAU); g.stroke();
        g.restore();
      });
    }
    g.restore();
    if (o.gunes) {       // ışık ipin üstünde dar açıda yürür: ipe yakın sıcak parlama
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,150,110,${(.28 * o.gunes).toFixed(2)})`; g.lineWidth = w * 1.8; g.lineCap = 'round'; g.filter = 'blur(5px)';
      g.beginPath(); dd.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
    }
    return { pts: P, len: yol.len, ucu: dd[dd.length - 1] };
  };

  // =====================================================================
  // 5) TELEFON: KD.telefon
  // =====================================================================
  // KD.telefon(g, x, y, { w, h, rot, ses, t })  x,y = merkez. Füme kâğıt çerçeve, krem boş ekran (yazı/marka yok).
  //   ses 0..1: yumuşak ses halkası (ekranın ortasından genişleyen sönük halkalar); t: halka zamanı
  KD.telefon = function (g, x, y, o = {}) {
    const w = o.w ?? 250, h = o.h ?? 500, rot = o.rot ?? 0, sd = o.seed ?? 700, ses = o.ses ?? 0, t = o.t ?? 0, z = o.z ?? 1.1;
    g.save(); g.translate(x, y); g.rotate(rot);
    K(g, rrect(-w / 2, -h / 2, w, h, 34, 6), C.FUME, { z, seed: sd, amp: 1.0, step: 12, rimW: 3 });
    const m = 16, sx = -w / 2 + m, sy = -h / 2 + m + 6, sw2 = w - m * 2, sh = h - m * 2 - 12;
    K(g, rrect(sx, sy, sw2, sh, 22, 5), '#EFE5CC', { z: .2, seed: sd + 1, amp: .5, step: 10, rimW: 1.2, flat: true, rim: '#2E3641', fiber: .35 });
    // üst kenarda küçük hoparlör çizgisi (marka değil)
    g.fillStyle = 'rgba(30,36,46,.7)'; g.beginPath(); g.roundRect(-18, -h / 2 + 8, 36, 5, 2.5); g.fill();
    if (ses > .01) {
      g.save(); g.beginPath(); g.roundRect(sx, sy, sw2, sh, 22); g.clip();
      g.filter = 'blur(3px)';
      for (let i = 0; i < 3; i++) {
        const u = ((t * .7 + i / 3) % 1), r = 24 + u * Math.min(sw2, sh) * .46, al = (1 - u) * .5 * ses;
        g.strokeStyle = `rgba(150,120,70,${al.toFixed(3)})`; g.lineWidth = 9 * (1 - u * .4); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
      }
      g.fillStyle = `rgba(190,160,100,${(.35 * ses).toFixed(3)})`; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill();
      g.restore();
    }
    g.restore();
  };

  // =====================================================================
  // 4) OKUL ÇIKIŞI VE YOL: KD.okulKapisi, KD.evGirisi, KD.okulYol
  // =====================================================================
  // Karton okul kapısı: yan sütunlar + kemer + çit; geride mavi-yeşil okul binası. x = orta, y = zemin çizgisi.
  KD.okulKapisi = function (g, x, y, o = {}) {
    const s = o.s ?? 1, sd = o.seed ?? 600, bina = o.bina !== false, KART = '#B28A5E', KARTK = '#8F6B45';
    g.save(); g.translate(x, y); g.scale(s, s);
    if (bina) {
      K(g, rect(-330, -430, 660, 360), C.OKUL, { z: 1, seed: sd, amp: 1.2, step: 14 });
      K(g, [[-350, -430], [350, -430], [320, -480], [-320, -480]], '#5F7C77', { z: 1.2, seed: sd + 1, amp: 1, step: 12 });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
        const wx = -290 + c * 100; if (c === 2 || c === 3) continue;
        K(g, rect(wx, -400 + r * 140, 58, 84), '#EFE5CB', { z: .3, seed: sd + 10 + r * 6 + c, amp: .6, step: 8, rimW: 2, flat: true, rim: '#5F7C77' });
      }
    }
    // sütunlar ve kemer
    K(g, rect(-150, -330, 44, 330), KART, { z: 1.6, seed: sd + 30, amp: 1, step: 12 });
    K(g, rect(106, -330, 44, 330), KART, { z: 1.6, seed: sd + 31, amp: 1, step: 12 });
    K(g, [[-170, -330], [170, -330], [170, -372], [-170, -372]], KARTK, { z: 1.8, seed: sd + 32, amp: 1, step: 12 });
    K(g, [[-120, -372], [120, -372], [0, -430]], '#C79E70', { z: 1.9, seed: sd + 33, amp: 1, step: 12 });
    // çit (kapının iki yanında)
    for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) K(g, rect(sg * (190 + i * 40) - 10, -150, 20, 150), KART, { z: 1, seed: sd + 40 + i + (sg > 0 ? 8 : 0), amp: .8, step: 10, rimW: 2.6 });
    g.restore();
  };
  // Yakın ev girişi: terracotta (sönük, doygun kırmızı değil) kapı, krem çerçeve, kiremit çatı, basamak. Okulla ilk bakışta ayrılır.
  KD.evGirisi = function (g, x, y, o = {}) {
    const s = o.s ?? 1, sd = o.seed ?? 650;
    g.save(); g.translate(x, y); g.scale(s, s);
    K(g, rect(-200, -380, 400, 380), '#E4CDAA', { z: 1, seed: sd, amp: 1.2, step: 14 });
    K(g, [[-230, -380], [230, -380], [140, -470], [-140, -470]], '#8A6B5A', { z: 1.3, seed: sd + 1, amp: 1, step: 12 });
    K(g, rect(-62, -262, 124, 262), '#F2E7CD', { z: 1.2, seed: sd + 2, amp: .8, step: 10 });          // kapı çerçevesi
    K(g, rect(-48, -248, 96, 248), C.TERRA, { z: .8, seed: sd + 3, amp: .8, step: 10, fiber: .6 });   // kapı
    K(g, circ(30, -126, 6, 6, 12), '#D9B25A', { z: .4, seed: sd + 4, amp: .3, step: 5, flat: true, rimW: 1.4 });
    K(g, rect(-190, -230, 90, 84), '#EFE5CB', { z: .4, seed: sd + 5, amp: .6, step: 8, rimW: 2.4, rim: '#8A6B5A', flat: true });
    K(g, rect(100, -230, 90, 84), '#EFE5CB', { z: .4, seed: sd + 6, amp: .6, step: 8, rimW: 2.4, rim: '#8A6B5A', flat: true });
    K(g, rect(-84, 0, 168, 22), '#CBBFA6', { z: 1.2, seed: sd + 7, amp: .8, step: 12 });             // basamak
    g.restore();
  };
  // Kaldırım kıvrımı: dünya x'inde kx'ten sonra yol yukarı/uzağa döner. 0..1 arası kıvrım ölçüsü.
  KD.yolKivrim = (wx, kx = 2100, len = 900) => ss((wx - kx) / len);

  // KD.okulYol(g, x, y, o): anı sahnesi, kendi dikdörtgenine kırpılır (varsayılan tüm ekran). Katmanlar ayrı paralaksla kayar.
  //   o.w, o.h, o.kam (dünya x kaydırma), o.kivrim (kaldırım kıvrımı başlangıcı, dünya x; false = düz), o.ev (ev girişi, dünya x; false = yok), o.okul (okul kapısı dünya x; false = yok),
  //   o.cocuk: { wx, ph (yürüyüş fazı; yoksa ayakta), canta } çocuk B'yi kaldırımda çizer; yanı boş. o.cs çocuk ölçeği (varsayılan h/1920*1.45)
  //   o.sade: true → yalnız okul kapısı + kaldırım (fotoğraf içi)
  KD.okulYol = function (g, x, y, o = {}) {
    const w = o.w ?? W, h = o.h ?? H, kam = o.kam ?? 0, k = (h / H) * (o.zoom ?? 1), sd = o.seed ?? 500;
    const kiv = o.kivrim === false ? 1e9 : (o.kivrim ?? 2100), okulX = o.okul === false ? null : (o.okul ?? 300), evX = o.ev === false || o.sade ? null : (o.ev ?? 1500);
    const topY = h * .50, botY = h * .76, roadY = h * .90;
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    // gök (sıcak krem-şeftali, anı)
    K(g, rect(-60, -60, w + 120, h + 120), C.ANI_GOK, { flat: true, rimW: 0, seed: sd, amp: 0, step: 40, fiber: .45 });
    { const gr = g.createLinearGradient(0, 0, 0, topY); gr.addColorStop(0, 'rgba(236,170,130,.55)'); gr.addColorStop(1, 'rgba(250,232,196,.0)'); g.fillStyle = gr; g.fillRect(0, 0, w, topY + 4); }
    // uzak tepeler (par .15)
    { const pts = [[-80, topY + 30], [-80, topY - 140 * k]]; for (let sx = -40; sx <= w + 80; sx += 60) { const wx = sx + kam * .15; pts.push([sx, topY - 110 * k + Math.sin(wx * .004) * 70 * k + Math.sin(wx * .011) * 24 * k]); } pts.push([w + 80, topY + 30]); K(g, pts, '#E2B48D', { z: .8, seed: sd + 1, amp: 1.2, step: 14, rimW: 2.4, fiber: .5 }); }
    // okul binası+kapı (par .85), ev (par .85)
    if (okulX !== null) KD.okulKapisi(g, okulX - kam * .85, topY + 20 * k, { s: 1.15 * k * (h / H > .5 ? 1 : 1), seed: sd + 20, bina: !o.sade });
    if (evX !== null) KD.evGirisi(g, evX - kam * .85, topY + 20 * k, { s: 1.0 * k, seed: sd + 30 });
    // kaldırım bandı + yol (par 1.0), kıvrımda yukarı ve daralır
    const edge = (f) => { const pts = []; for (let sx = -60; sx <= w + 60; sx += 30) { const kv = ss((sx + kam - kiv) / 900); pts.push([sx, f(kv)]); } return pts; };
    const upT = edge((kv) => topY - 8 * k - kv * 60 * k), upB = edge((kv) => botY - kv * 170 * k - kv * kv * 40 * k);
    K(g, [...upT, ...upB.slice().reverse()], '#DCCFB6', { z: .6, seed: sd + 40, amp: 1.3, step: 30, rimW: 2.4, fiber: .5 });
    // kaldırım taş derzleri
    g.save(); g.strokeStyle = 'rgba(140,120,90,.4)'; g.lineWidth = 2.2;
    for (let wx = Math.floor((kam - 80) / 150) * 150; wx < kam + w + 150; wx += 150) {
      const sx = wx - kam, kv = ss((wx - kiv) / 900);
      g.beginPath(); g.moveTo(sx, topY - 8 * k - kv * 60 * k); g.lineTo(sx - 20 * k + kv * 40, botY - kv * 170 * k - kv * kv * 40 * k); g.stroke();
    }
    g.restore();
    // kaldırım kenar taşı + yol
    const roadT = edge((kv) => botY - kv * 170 * k - kv * kv * 40 * k + 14 * k), roadB = edge((kv) => roadY - kv * 150 * k);
    K(g, [...roadT, ...upB.slice().reverse()], '#B9AA90', { z: .5, seed: sd + 41, amp: 1, step: 30, rimW: 2, fiber: .4 });
    K(g, [...roadT, ...[...Array(0)], ...roadB.slice().reverse()], '#9C8F7C', { z: .3, seed: sd + 42, amp: 1.2, step: 30, rimW: 2, fiber: .5 });
    K(g, [[-60, roadY - 20 * k], [w + 60, roadY - 20 * k], [w + 60, h + 60], [-60, h + 60]], '#C2B293', { z: .4, seed: sd + 43, amp: 1.2, step: 30, rimW: 2, fiber: .5 });   // ön zemin
    // süs: kaldırımın arka kenarında kâğıt çiçekler (o.cicek !== false)
    if (o.cicek !== false) for (let wx = Math.floor((kam - 100) / 210) * 210; wx < kam + w + 210; wx += 210) {
      const sx = wx - kam, kv = ss((wx - kiv) / 900), i = Math.round(wx / 210);
      KD.cicek(g, sx + ((i * 37) % 60), topY + 38 * k + (i % 2) * 26 * k - kv * 70 * k, 24 * k * 1.5, { seed: Math.abs(i), sap: 60 * k * 1.5 });
    }
    // çocuk: kaldırımın arka yarısında, ön yan şerit boş
    if (o.cocuk) {
      const cc = o.cocuk, cs = o.cs ?? 1.45 * k, kv = ss((cc.wx - kiv) / 900), fy = lerp(topY, botY, .52) - kv * 90 * k;
      const r = KD.yetiskin(g, cc.wx - kam, fy + 0, { kim: 'cocuk', s: cs, dir: 1, yur: cc.ph, t: cc.t ?? 0, canta: cc.canta, kolR: cc.kolR, kolL: cc.kolL, seed: 12 });
      o._cocuk = r;
    }
    if (o.kalp) { const kp = o.kalp; KD.kalp(g, kp.wx - kam, kp.y ?? h * .46, (kp.s ?? 34) * k * 1.6, { a: kp.a ?? 1, rot: kp.rot ?? .12, seed: 21 }); }
    // sıcak ışık yıkaması (kâğıt)
    { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,220,170,.10)'); gr.addColorStop(1, 'rgba(120,70,40,.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.restore();
  };

  // =====================================================================
  // 3b) ÇOCUKLUK FOTOĞRAFI: KD.fotograf
  // =====================================================================
  // KD.fotograf(g, x, y, o)  x,y = merkez. Krem kâğıt çerçeve, sol-üst köşe hafif kalkık; içinde çocuk B + okul kapısı + boş kaldırım.
  //   o.w, o.h (varsayılan 440×360), o.rot (rad), o.kalk (köşe kalkma ölçüsü, 0 = düz; varsayılan 46), o.cocuk: { ph } (içte yürüyen çocuk; yoksa ayakta), o.kam, o.ic: false (boş iç) · yapay sarartma/tarih yok.
  KD.fotograf = function (g, x, y, o = {}) {
    const w = o.w ?? 440, h = o.h ?? 360, rot = o.rot ?? 0, kalk = o.kalk ?? 46, sd = o.seed ?? 800, m = o.kenar ?? 24, z = o.z ?? 1.2;
    g.save(); g.translate(x, y); g.rotate(rot);
    const x0 = -w / 2, y0 = -h / 2, kk = kalk;
    // kâğıt (sol üst köşe kesik: kalkık köşenin altı)
    const pts = kk > 0 ? [[x0 + kk, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h], [x0, y0 + kk]] : rect(x0, y0, w, h);
    K(g, pts, '#F1E7CF', { z, seed: sd, amp: .8, step: 14, rimW: 3, fiber: .4, rim: '#FAF3E1' });
    // iç görüntü
    g.save(); g.beginPath(); g.rect(x0 + m, y0 + m, w - m * 2, h - m * 2); g.clip();
    if (o.ic !== false) {
      const iw = w - m * 2, ih = h - m * 2;
      // fotoğraf içi okul çıkışı: okul kapısı + kaldırım + çocuk (yanı boş); yaklaştırılmış ölçekte
      KD.okulYol(g, x0 + m, y0 + m, { w: iw, h: ih, kam: o.kam ?? 0, sade: true, okul: o.okulX ?? iw * .27, kivrim: false, zoom: o.zoom ?? 1.5, cocuk: o.cocuk === false ? undefined : { wx: o.cocuk?.wx ?? iw * .58, ph: o.cocuk?.ph, canta: 1 }, cs: o.cs, seed: sd + 5 });
    } else { g.fillStyle = '#E9DDC0'; g.fillRect(x0 + m, y0 + m, w - m * 2, h - m * 2); }
    // iç kenar gölgesi
    const inner = g.createLinearGradient(x0 + m, y0 + m, x0 + m + 26, y0 + m + 26); inner.addColorStop(0, 'rgba(40,20,8,.22)'); inner.addColorStop(1, 'rgba(40,20,8,0)');
    g.fillStyle = inner; g.fillRect(x0 + m, y0 + m, w, h);
    g.restore();
    g.strokeStyle = 'rgba(120,95,60,.55)'; g.lineWidth = 1.6; g.strokeRect(x0 + m, y0 + m, w - m * 2, h - m * 2);
    // kalkık köşe: kâğıdın arkası (daha açık), gölgesi altında
    if (kk > 0) {
      g.save();
      const A = [x0 + kk, y0], Bp = [x0, y0 + kk], Cc = [x0 + kk * .98 + 3, y0 + kk * .98 + 3];
      g.shadowColor = 'rgba(28,12,4,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 4; g.shadowOffsetY = 6;
      const flap = pathOf(jit([A, Cc, Bp], sd + 9, .5, 8));
      g.fillStyle = '#FAF3E1'; g.fill(flap); g.shadowColor = 'transparent';
      const gr = g.createLinearGradient(A[0], A[1], Cc[0], Cc[1]); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(120,90,50,.28)');
      g.fillStyle = gr; g.fill(flap); g.strokeStyle = '#E6D9BB'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(flap);
      g.restore();
    }
    g.restore();
  };

  // ---------- gökyüzü / anı kâğıdı yardımcıları ----------
  // KD.aniGok(g, x, y, w, h): masa üstünde anı zemini olarak krem-şeftali kâğıt (sarartma/tarih yok)
  KD.aniGok = function (g, x, y, w, h) { K(g, rect(x, y, w, h), C.ANI_GOK, { z: 1.4, seed: 91, amp: 2, step: 16, fiber: .5 }); };

  // =====================================================================
  // SEMPATİK SÜSLER VE KÂĞIT ARKA PLAN (3 Aralık 2026, içerik sahibi: "arka fon tahta gibi olmasın; çiçek, kalp, yol koy")
  // Pembe/çiçek tonları bilerek sönük: ipin dışında doygun kırmızı yok.
  // =====================================================================
  C.KALP = '#E6A9A4';
  C.CICEK = ['#EFD36E', '#F5EBD2', '#C8B3D8', '#F1B99C', '#B9D3E6'];
  // KD.kalp(g, x, y, s, { renk, rot, z, seed, a }) — s yarı genişlik (px)
  KD.kalp = function (g, x, y, s, o = {}) {
    const pts = [], n = 30;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; pts.push([16 * Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); }
    g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s / 16, s / 16); g.globalAlpha = o.a ?? 1;
    K(g, pts.map(([px, py]) => [px, py + 2]), o.renk || C.KALP, { z: o.z ?? .9, seed: o.seed ?? 5, amp: .35, step: 3, rimW: 2.6, fiber: .45 });
    g.restore();
  };
  // KD.cicek(g, x, y, s, { renk, sap, seed }) — x,y çiçek merkezi; sap aşağı uzanır
  KD.cicek = function (g, x, y, s, o = {}) {
    const col = o.renk || C.CICEK[(o.seed ?? 0) % C.CICEK.length], sap = o.sap ?? s * 2.6, sd = (o.seed ?? 0) * 7 + 400;
    g.save(); g.translate(x, y);
    K(g, strip([[0, s * .3], [s * .12, sap * .5], [0, sap]], [s * .1, s * .1, s * .09], false), '#86A872', { z: .5, seed: sd, amp: .3, step: 6, rimW: 1.6, fiber: .4 });
    K(g, [[0, sap * .55], [s * .9, sap * .3], [s * .55, sap * .72]], '#8DB078', { z: .5, seed: sd + 1, amp: .3, step: 6, rimW: 1.6 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; K(g, circ(Math.cos(a) * s * .62, Math.sin(a) * s * .62, s * .5, s * .5, 12), col, { z: .6, seed: sd + 2 + i, amp: .3, step: 5, rimW: 1.6, fiber: .4 }); }
    K(g, circ(0, 0, s * .36, s * .36, 12), (o.orta || '#E3B24F'), { z: .7, seed: sd + 9, amp: .2, step: 4, rimW: 1.4, fiber: .3 });
    g.restore();
  };
  // KD.bulut(g, x, y, s, { seed }) — yumuşak kâğıt bulut
  KD.bulut = function (g, x, y, s, o = {}) {
    const pts = [[-1.5, 0]]; [[-1.0, .5], [-.35, .8], [.35, .7], [1.0, .45]].forEach(([cx, r]) => { for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; pts.push([cx + Math.cos(a) * r, Math.sin(a) * r]); } });
    pts.push([1.5, 0]);
    K(g, pts.map(([px, py]) => [x + px * s, y + py * s]), o.renk || '#F6F2E6', { z: .9, seed: o.seed ?? 3, amp: .8, step: 12, rimW: 3, fiber: .35 });
  };
  // KD.arka(g, { gok, yer, ufuk }) — tahta masa yerine pastel kâğıt dünyası: gök, bulut, uzak tepe, çim şeridi. Figür ayakları ufuktan aşağıda (varsayılan ufuk 1130).
  // KD.arka(g, { vakit: 'gun'|'aksam'|'gece', t, gok, yer, ufuk, bulut }) — tahta masa yerine pastel kâğıt dünya: gök, bulut, uzak tepe, çim şeridi.
  // 'aksam': leylak-şeftali gök, alçak güneş; 'gece': lacivert gök, kâğıt yıldızlar, hilal, ateş böcekleri. Figür ayakları ufuktan (varsayılan 1130) aşağıda.
  // Figür/ağaç/hayvanları çizdikten SONRA KD.tonla(g, vakit) çağır: akşam sıcak, gece mavi ton bindirir.
  KD.VAKIT = {
    gun: { top: '#C3D5D3', alt: '#DCE6DC', tepe: '#B4CBA8', yer: '#A9BD90', yer2: '#98AF82', bulut: '#F6F2E6' },
    aksam: { top: '#8F84AE', alt: '#F2BB92', tepe: '#9AA08C', yer: '#8CA079', yer2: '#7C9368', bulut: '#F4CBB0' },
    gece: { top: '#1D2848', alt: '#3B4C7E', tepe: '#34456A', yer: '#3E5A55', yer2: '#34504A', bulut: '#56648C' },
  };
  KD.yildiz = function (g, x, y, s, o = {}) {
    const p = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2, r = k % 2 ? s * .32 : s; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    g.save(); g.globalAlpha = o.a ?? 1; K(g, p, o.renk || '#F1DE9C', { z: .3, seed: o.seed ?? 3, amp: .3, step: 6, fiber: .3, rimW: 1.4, rim: '#FFF2C6' }); g.restore();
  };
  // KD.ay(g, x, y, r, { hilal }) — hilal (kâğıt, kenarı yırtık) ya da dolunay
  KD.ay = function (g, x, y, r, o = {}) {
    // yumuşak ay ışığı
    { const gr = g.createRadialGradient(x, y, r * .6, x, y, r * 3.2); gr.addColorStop(0, 'rgba(255,244,200,.28)'); gr.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = gr; g.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); }
    if (o.hilal === false) {
      K(g, circ(x, y, r, r, 30), '#F3E6BC', { z: 1, seed: 7, amp: .7, step: 8, rimW: 2.4, rim: '#FFF6D8' });
      [[-.3, -.25, .22], [.28, .1, .16], [-.08, .38, .12]].forEach(([cx, cy, rr], i) => K(g, circ(x + cx * r, y + cy * r, rr * r, rr * r, 14), '#E4D4A2', { z: .2, seed: 10 + i, amp: .4, step: 6, rimW: 0, flat: true, fiber: .3 }));
      return;
    }
    // hilal: dış daire eksi kaymış iç daire (kesişim noktaları hesapla, çokgeni birleştir)
    const r2 = r * .93, cx2 = x + r * .3, cy2 = y - r * .1, N = 96;   // ince hilal
    const out = [], inn = [];
    for (let i = 0; i < N; i++) { const a = i / N * TAU, p = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (Math.hypot(p[0] - cx2, p[1] - cy2) > r2) out.push(p); }
    for (let i = 0; i < N; i++) { const a = i / N * TAU, p = [cx2 + Math.cos(a) * r2, cy2 + Math.sin(a) * r2]; if (Math.hypot(p[0] - x, p[1] - y) < r) inn.push(p); }
    // dış parçaları ve iç parçaları döngüsel sıralamaya göre kes (başlangıç boşluğunun sonrasından)
    const rot = (arr, test) => { let k = arr.findIndex((p, i) => !test(arr[(i + arr.length - 1) % arr.length], p)); return k < 0 ? arr : arr.slice(k).concat(arr.slice(0, k)); };
    const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < TAU * r / N * 1.6;
    const outR = rot(out, near), innR = rot(inn, near);
    const last = outR[outR.length - 1];
    const innO = Math.hypot(innR[0][0] - last[0], innR[0][1] - last[1]) < Math.hypot(innR[innR.length - 1][0] - last[0], innR[innR.length - 1][1] - last[1]) ? innR : innR.slice().reverse();
    K(g, [...outR, ...innO], '#F3E6BC', { z: 1, seed: 7, amp: .5, step: 7, rimW: 2.4, rim: '#FFF6D8' });
  };
  KD.arka = function (g, o = {}) {
    const v = o.vakit || 'gun', P = KD.VAKIT[v], ufuk = o.ufuk ?? 1130, t = o.t ?? 0, gok = o.gok || P.top, yer = o.yer || P.yer;
    K(g, rect(-140, -140, W + 280, H + 280), gok, { flat: true, rimW: 0, amp: 0, step: 60, seed: 2, fiber: .45 });
    { const gr = g.createLinearGradient(0, -100, 0, ufuk + 20); gr.addColorStop(0, v === 'gun' ? 'rgba(120,150,160,.28)' : 'rgba(0,0,0,0)'); gr.addColorStop(1, P.alt); g.globalAlpha = v === 'gun' ? 1 : 1; g.fillStyle = gr; g.fillRect(-140, -140, W + 280, ufuk + 160); g.globalAlpha = 1; }
    if (v === 'gun') { const gr = g.createLinearGradient(0, -100, 0, ufuk); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,248,230,.28)'); g.fillStyle = gr; g.fillRect(-140, -140, W + 280, ufuk + 140); }
    if (v === 'gece' || v === 'aksam') {
      const R = rngf(31), nS = v === 'gece' ? 46 : 14;
      for (let i = 0; i < nS; i++) { const x = 40 + R() * 1000, y = 60 + R() * (v === 'gece' ? 760 : 380), s = 7 + R() * 10, tw = .7 + .3 * Math.sin(t * 2 + i * 1.7); KD.yildiz(g, x, y, s, { a: tw * (v === 'aksam' ? .55 : 1), seed: i + 9 }); }
    }
    if (v === 'gece') KD.ay(g, 820, 300, 62);
    if (v === 'aksam') {     // alçak güneş: tepenin arkasında yarım kâğıt daire + sıcak hale
      const gr = g.createRadialGradient(780, ufuk - 190, 40, 780, ufuk - 190, 560); gr.addColorStop(0, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(-140, 400, W + 280, 1000);
      K(g, circ(780, ufuk - 190, 105, 105, 30), '#F6CE86', { z: .8, seed: 5, amp: .8, step: 8, rimW: 2.6, rim: '#FFE7B8' });
    }
    if (o.bulut !== false) [[200, 360, 90], [820, 540, 110], [470, 160, 70], [900, 90, 60]].forEach(([x, y, s], i) => { if (v === 'gece' && i > 1) return; KD.bulut(g, x, y, s, { seed: i + 3, renk: P.bulut }); });
    { const p = [[-160, ufuk + 40], [-160, ufuk - 120]]; for (let x = -100; x <= W + 160; x += 70) p.push([x, ufuk - 110 + Math.sin(x * .006 + 1) * 60 + Math.sin(x * .017) * 20]); p.push([W + 160, ufuk + 40]); K(g, p, P.tepe, { z: .8, seed: 12, amp: 1.2, step: 14, rimW: 2.6, rim: v === 'gece' ? '#5C6E98' : undefined }); }
    { const p = [[-160, H + 160], [-160, ufuk]]; for (let x = -100; x <= W + 160; x += 60) p.push([x, ufuk + 8 + Math.sin(x * .008 + 2) * 18]); p.push([W + 160, H + 160]); K(g, p, yer, { z: 1.2, seed: 13, amp: 1.4, step: 14, rimW: 3, rim: v === 'gece' ? '#6C8A82' : undefined }); }
    { const p = [[-160, H + 160], [-160, 1600]]; for (let x = -100; x <= W + 160; x += 60) p.push([x, 1600 + Math.sin(x * .01 + 4) * 16]); p.push([W + 160, H + 160]); K(g, p, o.yer2 || P.yer2, { z: 1.2, seed: 14, amp: 1.4, step: 14, rimW: 3, rim: v === 'gece' ? '#6C8A82' : undefined }); }
  };
  // KD.tonla(g, vakit, a) — figürlerden sonra: akşam sıcak turuncu, gece mavi ton; gecede ateş böcekleri (t)
  KD.tonla = function (g, vakit, a = 1, t = 0) {
    if (vakit === 'aksam') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(255,196,150,${(.30 * a).toFixed(3)})`; g.fillRect(-200, -200, W + 400, H + 400); g.restore(); }
    if (vakit === 'gece') {
      g.save(); g.globalCompositeOperation = 'multiply'; { const gr = g.createLinearGradient(0, 0, 0, 1150); gr.addColorStop(0, `rgba(120,140,210,${(.06 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(120,140,210,${(.46 * a).toFixed(3)})`); g.fillStyle = gr; g.fillRect(-200, -200, W + 400, 1350); g.fillStyle = `rgba(120,140,210,${(.46 * a).toFixed(3)})`; g.fillRect(-200, 1150, W + 400, H); } g.restore();   // gökte hafif (ay ve yıldız parlak kalır), yerde güçlü
      g.save(); g.globalCompositeOperation = 'lighter';
      const R = rngf(77); for (let i = 0; i < 9; i++) { const x = 90 + R() * 900 + Math.sin(t * .8 + i) * 18, y = 1200 + R() * 520 + Math.cos(t * .7 + i * 2) * 14, k = .5 + .5 * Math.sin(t * 2.4 + i * 1.9); const gr = g.createRadialGradient(x, y, 1, x, y, 26); gr.addColorStop(0, `rgba(255,240,150,${(.75 * k * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = gr; g.fillRect(x - 28, y - 28, 56, 56); }
      g.restore();
    }
  };
  // =====================================================================
  // DOĞA VE HAYVANLAR (3 Aralık 2026, içerik sahibi isteği: "ağaç, kedi, köpek, kuş çiz"). Hepsi (g, x, y, o): x,y zemin noktası; o.s ölçek, o.dir ±1 (bakış yönü), o.t zaman.
  // =====================================================================
  const lobed = (cx, cy, r, k, seed, n = 20) => { const R = rngf(seed), ph = R() * 6; return Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [cx + Math.cos(a) * r * (1 + .09 * Math.sin(a * k + ph)), cy + Math.sin(a) * r * .92 * (1 + .09 * Math.sin(a * k + ph))]; }); };
  // KD.agac(g, x, y, { s, tur: 'yuvarlak'|'cam', seed, t }) → { dal: [x, y] (kuşun konabileceği dal ucu), tepe }
  KD.agac = function (g, x, y, o = {}) {
    const s = o.s ?? 1, sd = (o.seed ?? 1) * 50 + 900, t = o.t ?? 0, sway = Math.sin(t * 1.3) * 3;
    g.save(); g.translate(x, y); g.scale(s, s);
    const dal = [235, -392];
    if (o.tur === 'cam') {
      K(g, [[-18, 0], [-12, -150], [12, -150], [20, 0]], '#8A6244', { z: 1, seed: sd, amp: .8, step: 9, rimW: 3 });
      [[0, 190, 150, '#5F8A5A'], [0, 330, 125, '#6B9962'], [0, 450, 100, '#78A76C'], [0, 550, 72, '#86B478']].forEach(([cx, hy, w, col], i) => K(g, [[-w, -hy + 60], [0, -hy - 110 + sway * (i + 1) * .3], [w, -hy + 60], [w * .45, -hy + 40], [-w * .45, -hy + 40]], col, { z: 1.3, seed: sd + 5 + i, amp: 1.2, step: 10, rimW: 3 }));
      g.restore(); return { dal: [x + 60 * s, y - 420 * s], tepe: [x, y - 700 * s] };
    }
    K(g, [[-40, 0], [-48, 6], [-22, -110], [-18, -300], [-12, -430], [14, -430], [20, -300], [30, -110], [58, 6], [48, 0]], '#8A6244', { z: 1.2, seed: sd, amp: 1.0, step: 9, rimW: 3 });
    K(g, circ(-4, -170, 11, 17, 12), '#5E4029', { z: .2, seed: sd + 2, amp: .4, step: 5, rimW: 1.4, flat: true });
    [[-96, -500, 124, '#6E965C'], [100, -512, 128, '#6E965C'], [0, -604, 134, '#7FA66A'], [-34, -450, 104, '#7FA66A'], [66, -432, 96, '#8FB878'], [-120, -400, 80, '#8FB878']].forEach(([cx, cy, r, col], i) => K(g, lobed(cx + sway * (i % 3 - 1) * .4, cy, r, 6, sd + 10 + i), col, { z: 1.4, seed: sd + 10 + i, amp: 1.2, step: 10, rimW: 3 }));
    for (let i = 0; i < 9; i++) { const ax = Math.sin(i * 2.4 + 1) * 140 + 10, ay = -520 - ((i * 53) % 150) + Math.cos(i * 1.7) * 40; K(g, lobed(ax, ay, 14 + (i % 3) * 4, 3, sd + 50 + i, 10), '#A6CC8E', { z: .4, seed: sd + 60 + i, amp: .4, step: 5, rimW: 1.6, flat: true, fiber: .3 }); }
    K(g, strip([[18, -280], [110, -350], [dal[0], dal[1]]], [11, 9, 6]), '#8A6244', { z: 1.2, seed: sd + 1, amp: .8, step: 8, rimW: 2.6 });   // dal yaprakların önünde
    g.restore();
    return { dal: [x + dal[0] * s, y + (dal[1] - 4) * s], tepe: [x, y - 700 * s] };
  };
  // KD.kedi(g, x, y, { s, dir, t, renk }) — oturan kedi, kuyruk yavaş sallanır, göz kırpar
  KD.kedi = function (g, x, y, o = {}) {
    const s = o.s ?? 1, dir = o.dir ?? 1, t = o.t ?? 0, sd = (o.seed ?? 1) * 40 + 1200, col = o.renk || '#D9A066', dk = '#B97C42', cr = '#F1E3C8', tw = Math.sin(t * 2) * 12;
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.save(); g.translate(0, 6); g.scale(1, .15); const gr = g.createRadialGradient(0, 0, 4, 0, 0, 90); gr.addColorStop(0, 'rgba(20,8,2,.45)'); gr.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.fill(); g.restore();
    K(g, strip([[-58, -12], [-108, -22 + tw * .3], [-122, -78 + tw], [-98, -134 + tw * 1.4]], [13, 12, 11, 8.5]), col, { z: .9, seed: sd, amp: .7, step: 7, rimW: 2.6 });
    K(g, [[-62, 0], [-74, -52], [-44, -112], [8, -142], [46, -122], [62, -60], [64, 0]], col, { z: 1.2, seed: sd + 1, amp: .9, step: 9, rimW: 3 });
    K(g, [[10, -100], [44, -112], [56, -60], [52, 0], [20, 0]], cr, { z: .3, seed: sd + 2, amp: .6, step: 8, rimW: 1.4, flat: true });
    [[-52, -80, -30, -92, -34, -72], [-60, -50, -36, -64, -40, -44], [-48, -22, -28, -34, -32, -14]].forEach(([a, b, c, d, e, f], i) => K(g, [[a, b], [c, d], [e, f]], dk, { z: .2, seed: sd + 3 + i, amp: .4, step: 5, rimW: 0, flat: true, fiber: .3 }));
    [30, 52].forEach((lx, i) => K(g, strip([[lx, -78], [lx + 1, -38], [lx, -6]], [9, 8.5, 8], false), i ? col : cr, { z: .9, seed: sd + 8 + i, amp: .5, step: 7, rimW: 2.2 }));
    [30, 52].forEach((lx, i) => K(g, circ(lx + 4, -3, 11, 6, 10), cr, { z: .5, seed: sd + 12 + i, amp: .3, step: 5, rimW: 1.8, flat: true }));
    K(g, [[10, -216], [12, -276], [46, -236]], col, { z: .9, seed: sd + 14, amp: .5, step: 6, rimW: 2.4 });
    K(g, [[56, -236], [84, -272], [90, -212]], col, { z: .9, seed: sd + 15, amp: .5, step: 6, rimW: 2.4 });
    K(g, [[19, -230], [20, -260], [38, -238]], '#E8B7A8', { z: .2, seed: sd + 16, amp: .3, step: 5, rimW: 0, flat: true });
    K(g, [[62, -232], [80, -256], [82, -224]], '#E8B7A8', { z: .2, seed: sd + 17, amp: .3, step: 5, rimW: 0, flat: true });
    K(g, circ(46, -186, 46, 42, 26), col, { z: 1, seed: sd + 18, amp: .8, step: 8, rimW: 3 });
    K(g, [[58, -168], [84, -172], [86, -150], [62, -146]], cr, { z: .2, seed: sd + 19, amp: .5, step: 6, rimW: 0, flat: true });
    const bl = ((t + 1) % 4) < .12 ? .15 : 1;
    g.fillStyle = '#2A2118'; [[34, -196], [62, -196]].forEach(([ex, ey]) => { g.beginPath(); g.ellipse(ex, ey, 4.4, 6.8 * bl, 0, 0, TAU); g.fill(); });
    g.fillStyle = '#D9958F'; g.beginPath(); g.moveTo(66, -178); g.lineTo(76, -178); g.lineTo(71, -171); g.fill();
    g.strokeStyle = '#4A3024'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(71, -171); g.lineTo(71, -166); g.moveTo(71, -166); g.quadraticCurveTo(64, -158, 57, -164); g.moveTo(71, -166); g.quadraticCurveTo(80, -158, 86, -164); g.stroke();
    g.strokeStyle = 'rgba(60,40,30,.55)'; g.lineWidth = 1.4; [[72, -172, 112, -182], [72, -170, 114, -170], [72, -168, 110, -158]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
    g.restore();
  };
  // KD.kopek(g, x, y, { s, dir, t, renk }) — ayakta köpek, kuyruk sallanır, dil dışarıda
  KD.kopek = function (g, x, y, o = {}) {
    const s = o.s ?? 1, dir = o.dir ?? 1, t = o.t ?? 0, sd = (o.seed ?? 1) * 40 + 1400, col = o.renk || '#C9A06B', lt = '#E0C597', dk = '#8B6244', wag = Math.sin(t * 9) * 14;
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.save(); g.translate(0, 8); g.scale(1, .13); const gr = g.createRadialGradient(0, 0, 4, 0, 0, 150); gr.addColorStop(0, 'rgba(20,8,2,.45)'); gr.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 150, 0, TAU); g.fill(); g.restore();
    K(g, strip([[-92, -146], [-122 - wag * .3, -190], [-130 - wag, -250]], [11, 9, 7]), col, { z: .9, seed: sd, amp: .6, step: 7, rimW: 2.6 });
    [[-62, 0], [-36, 0]].forEach(([lx], i) => K(g, strip([[lx, -96], [lx + 4, -50], [lx, -8]], [15, 12, 10], false), i ? col : lt, { z: .9, seed: sd + 1 + i, amp: .6, step: 8, rimW: 2.4 }));
    K(g, [[-98, -112], [-80, -168], [-30, -178], [40, -176], [88, -160], [102, -126], [90, -88], [50, -78], [-60, -78], [-96, -92]], col, { z: 1.2, seed: sd + 4, amp: 1, step: 10, rimW: 3 });
    K(g, [[-50, -168], [10, -174], [14, -140], [-40, -130]], dk, { z: .2, seed: sd + 5, amp: .8, step: 8, rimW: 0, flat: true, fiber: .4 });
    K(g, [[40, -82], [88, -88], [86, -128], [50, -120]], lt, { z: .2, seed: sd + 6, amp: .6, step: 8, rimW: 0, flat: true });
    [[64, 0], [40, 0]].forEach(([lx], i) => K(g, strip([[lx, -100], [lx - 2, -52], [lx, -8]], [15, 12, 10], false), i ? lt : col, { z: 1, seed: sd + 7 + i, amp: .6, step: 8, rimW: 2.4 }));
    [[-62, -4], [-36, -4], [64, -4], [40, -4]].forEach(([px, py], i) => K(g, [[px - 15, py - 8], [px + 20, py - 8], [px + 22, py + 8], [px - 15, py + 8]], lt, { z: .5, seed: sd + 10 + i, amp: .5, step: 7, rimW: 1.8, flat: true }));
    K(g, [[84, -168], [122, -178], [126, -130], [90, -126]], '#6FA8A0', { z: .5, seed: sd + 14, amp: .4, step: 7, rimW: 1.8 });                // tasma
    K(g, [[128, -224], [118, -150], [152, -134], [186, -150], [190, -196], [170, -232]], col, { z: 1.1, seed: sd + 15, amp: .9, step: 9, rimW: 3 });
    K(g, [[150, -192], [206, -182], [210, -150], [150, -138]], lt, { z: .8, seed: sd + 16, amp: .6, step: 8, rimW: 2.6 });
    K(g, circ(208, -178, 12, 9, 12), '#3A2A22', { z: .5, seed: sd + 17, amp: .3, step: 5, rimW: 1.4, flat: true });
    K(g, [[190, -132], [212, -140], [214, -112], [196, -108]], '#E5A9A0', { z: .5, seed: sd + 18, amp: .4, step: 6, rimW: 1.6, flat: true });          // dil
    K(g, [[128, -236], [96, -214], [88, -150], [128, -150], [150, -186]], dk, { z: 1.2, seed: sd + 19, amp: .9, step: 8, rimW: 2.8 });               // sarkık kulak
    g.fillStyle = '#2A2118'; g.beginPath(); g.ellipse(168, -188, 4.8, 6.4, 0, 0, TAU); g.fill();
    g.strokeStyle = '#4A3024'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(196, -156); g.quadraticCurveTo(184, -146, 172, -154); g.stroke();
    g.restore();
  };
  // KD.kus(g, x, y, { s, dir, t, ucus, renk }) — konmuş kuş (y = ayak/dal çizgisi); ucus 0..1 kanat çırpma, 'ucus: true' uçan kuş
  KD.kus = function (g, x, y, o = {}) {
    const s = o.s ?? 1, dir = o.dir ?? 1, t = o.t ?? 0, sd = (o.seed ?? 1) * 40 + 1600, col = o.renk || '#8FB3D1', dk = '#6E93B4', cr = '#F3EAD2', fly = !!o.ucus, fl = Math.sin(t * 10);
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    if (fly) g.translate(0, -60);
    if (!fly) [-8, 12].forEach((lx, i) => { K(g, strip([[lx, -22], [lx, -10], [lx + 1, 0]], [2.6, 2.4, 2.2], false), '#7A5A3A', { z: .3, seed: sd + i, amp: .2, step: 5, rimW: 1, flat: true }); K(g, [[lx - 8, 0], [lx + 10, 0], [lx + 10, 3], [lx - 8, 3]], '#7A5A3A', { z: .2, seed: sd + 3 + i, amp: .2, step: 4, rimW: 1, flat: true }); });
    K(g, strip([[-34, -38], [-72, -32 + (fly ? fl * 6 : 0)], [-104, -22]], [9, 9, 7]), dk, { z: .7, seed: sd + 6, amp: .5, step: 6, rimW: 2.2 });
    K(g, lobed(0, -48, 40, 3, sd + 7, 20).map(([px, py]) => [px, (py + 48) * .86 - 48]), col, { z: 1, seed: sd + 7, amp: .7, step: 8, rimW: 3 });
    K(g, [[2, -34], [30, -48], [34, -30], [14, -14], [-6, -16]], cr, { z: .2, seed: sd + 8, amp: .5, step: 6, rimW: 0, flat: true });
    const wa = fly ? .9 + fl * .5 : -.1 + Math.sin(t * 1.5) * .04;
    g.save(); g.translate(-6, -56); g.rotate(wa);
    K(g, [[-2, -8], [-44, -2], [-62, 14], [-30, 20], [-4, 14]], dk, { z: 1, seed: sd + 9, amp: .6, step: 7, rimW: 2.4 });
    K(g, [[-34, 4], [-60, 12], [-32, 16]], '#587C9C', { z: .2, seed: sd + 10, amp: .3, step: 5, rimW: 0, flat: true });
    g.restore();
    K(g, circ(34, -78, 24, 23, 20), col, { z: 1, seed: sd + 11, amp: .6, step: 7, rimW: 2.8 });
    K(g, [[54, -82], [82, -72], [54, -66]], '#E8B04A', { z: .5, seed: sd + 12, amp: .3, step: 5, rimW: 1.6 });
    g.fillStyle = '#2A2118'; g.beginPath(); g.arc(42, -84, 3.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(43, -85, 1.1, 0, TAU); g.fill();
    g.fillStyle = 'rgba(226,160,140,.5)'; g.beginPath(); g.arc(34, -70, 6, 0, TAU); g.fill();
    g.restore();
  };

  // KD.patika(g, { x, y0, y1, w0, w1, sal, renk }) — çimin üstünde kıvrılan krem yol (ufka doğru daralır)
  KD.patika = function (g, o = {}) {
    const x = o.x ?? 540, y0 = o.y0 ?? 1150, y1 = o.y1 ?? 2000, w0 = o.w0 ?? 40, w1 = o.w1 ?? 230, sal = o.sal ?? 120, L = [], R = [];
    for (let y = y0; y <= y1; y += 40) { const u = (y - y0) / (y1 - y0), cx = x + sal * Math.sin(u * 5.2) * (1 - u * .35), w = lerp(w0, w1, u * u * .7 + u * .3); L.push([cx - w, y]); R.push([cx + w, y]); }
    K(g, [...L, ...R.reverse()], o.renk || '#EBDDB9', { z: .6, seed: 15, amp: 1.3, step: 30, rimW: 3, fiber: .5 });
  };
})();
