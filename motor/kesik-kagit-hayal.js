// Hemdem v2 — Kesik Kâğıt: HAYAL BULUTU ve mini sahne kütüphanesi. (24 Kasım 2026)
// film.js: hayal: [{ t0, t1, kim: 'konuk'|'danisman', sahne: 'tatil'|'tartisma'|'terfi'|'pazartesi'|'yeniev'|'taksit'|'telefon'|'siralar'|'yollar'|'cay'|'dertler'|'yanyana'|'yemek'|'yuzler'|'arkakoltuk'|'vida'|'raflar'|'mesaj'|'mesajSessiz'|'gece' }]
// Bulut dünya koordinatında (kamerayla birlikte) çizilir: konuşanın yüzünü kapatmayan boş tarafta (geniş planda iki karakterin arasında/üstünde).
// Bitişik girdiler (aralık < .3 sn, aynı kişi) tek bulutta sahne değişimi olur.
// HAYAL PALETİ: bulut içi renkler odanın doygun hardal/terracotta paletinden bilerek ayrı; hepsi HP'den gelir (soluk, pastel, lavanta-krem, buğulu).
(function () {
  const KK = window.KK;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const back = (x) => { x = clamp(x); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- ortak hayal paleti ----------
  const HP = KK.HP = {
    zemin: '#ECE6F6',   // krem-lavanta
    gok: '#CFE0F2', denizAcik: '#B5D3EA', deniz: '#9CC0DE',
    lila: '#BBAEDB', gul: '#EFC8D4', seftali: '#F6DCC6', nane: '#C3E2D4', tereyag: '#F7E9AE',
    beyaz: '#FCF9FF', kum: '#F2E3CC',
    murekkep: '#7E7699',   // en koyu ton: tozlu mor (siyah/koyu kahve yok)
    gri: '#B8B3CC', toprak: '#D7BBA8',
  };

  // ---------- çizim yardımcıları (yerel koordinat: ±50 × ±40 birim) ----------
  let D = 1;   // 1 birim kaç piksel (gölge ofseti için)
  const golge = (g) => { g.shadowColor = 'rgba(90,78,130,.26)'; g.shadowOffsetX = .9 * D; g.shadowOffsetY = 1.4 * D; g.shadowBlur = 1.4 * D; };
  const golgeKapa = (g) => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; };
  const R = (g, x, y, w, h, r, c, s = true) => { g.fillStyle = c; if (s) golge(g); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); golgeKapa(g); };
  const C = (g, x, y, r, c, s = true) => { if (r <= 0) return; g.fillStyle = c; if (s) golge(g); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); golgeKapa(g); };
  const E = (g, x, y, rx, ry, rot, c, s = true) => { g.fillStyle = c; if (s) golge(g); g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, Math.PI * 2); g.fill(); golgeKapa(g); };
  const P = (g, pts, c, s = true) => { g.fillStyle = c; if (s) golge(g); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); golgeKapa(g); };
  const L = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const star = (g, x, y, r, c, rot = 0, s = true) => { const pts = []; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } P(g, pts, c, s); };
  const heart = (g, x, y, r, c, s = false) => { g.fillStyle = c; if (s) golge(g); g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .7, y - r * 1.2, x, y - r * .45); g.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.5, y - r * .1, x, y + r * .9); g.fill(); golgeKapa(g); };
  const pop = (e, s, d = .35) => back((e - s) / d);   // e (sn) s'den sonra büyüyerek belirir

  // ---------- mini sahneler: (g, e = sahnenin başlangıcından beri sn, t = mutlak sn) ----------
  const S = {};

  S.tatil = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.gok, false);
    R(g, -52, -2, 104, 44, 0, HP.deniz, false);
    L(g, [[-44, 8], [-36, 5], [-28, 8]], HP.beyaz, 1.6); L(g, [[6, 14], [14, 11], [22, 14]], HP.beyaz, 1.6);
    C(g, 22, -16, 10 * pop(e, 0), HP.tereyag, false);
    C(g, 22, -16, 14 * pop(e, .1), 'rgba(247,233,174,.35)', false);
    P(g, [[-52, 42], [-52, 20], [-30, 16], [-4, 22], [18, 30], [52, 28], [52, 42]], HP.kum);
    const sw = Math.sin(t * 1.6) * .05, pp = pop(e, .2);
    g.save(); g.translate(-22, 22); g.scale(pp, pp); g.translate(22, -22);
    L(g, [[-24, 22], [-21, 6], [-14, -10]], HP.toprak, 4.6);
    for (const a of [-150, -112, -72, -32, 8]) {
      const r = (a + sw * 57) * Math.PI / 180; E(g, -14 + Math.cos(r) * 11, -12 + Math.sin(r) * 7, 13, 4.2, r, HP.nane);
    }
    g.restore();
    const bp = pop(e, .55);   // bavul
    g.save(); g.translate(31, 22); g.scale(bp, bp);
    L(g, [[-4, -10], [-4, -14], [4, -14], [4, -10]], HP.murekkep, 1.8);
    R(g, -10, -10, 20, 16, 3, HP.gul); R(g, -10, -4, 20, 2, 0, HP.beyaz, false);
    g.restore();
  };

  S.tartisma = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.gul, false);
    const sh = e > .5 ? Math.sin(t * 38) * .7 : 0;
    for (const sol of [true, false]) {
      const bx = sol ? -44 : 4, by = sol ? -32 : -26, pp = pop(e, sol ? .1 : .55);
      g.save(); g.translate((sol ? -23 : 25) + sh * (sol ? 1 : -1), (sol ? -20 : -14)); g.scale(pp, pp); g.translate(-(sol ? -23 : 25), -(sol ? -20 : -14));
      R(g, bx, by, 40, 26, 11, HP.beyaz);
      P(g, sol ? [[-18, -8], [-8, -8], [-10, 4]] : [[28, -2], [40, -2], [36, 10]], HP.beyaz, false);
      if (sol) L(g, [[-38, -19], [-32, -26], [-26, -14], [-20, -26], [-14, -14], [-8, -22]], HP.murekkep, 2.2);
      else { P(g, [[28, -22], [18, -12], [25, -12], [20, -2], [34, -15], [26, -15]], HP.tereyag, false); }
      g.restore();
    }
    // yüzsüz siluetler (el yok)
    C(g, -22, 9, 7, HP.lila); E(g, -22, 31, 14, 13, 0, HP.lila);
    C(g, 26, 9, 7, HP.murekkep); E(g, 26, 31, 14, 13, 0, HP.murekkep);
    L(g, [[-8, 12], [-3, 8]], HP.murekkep, 1.8); L(g, [[-8, 20], [-2, 20]], HP.murekkep, 1.8); L(g, [[-8, 28], [-3, 32]], HP.murekkep, 1.8);
  };

  S.terfi = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.nane, false);
    R(g, -50, 14, 100, 6, 2, HP.toprak); R(g, -44, 20, 34, 22, 0, HP.seftali); R(g, 14, 20, 30, 22, 0, HP.seftali);
    for (let i = 0; i < 3; i++) R(g, -40 + i * 1.6, 8 - i * 3.2 + 3, 28, 4, 1.5, i % 2 ? HP.beyaz : HP.kum);
    const sp = pop(e, .15);
    g.save(); g.translate(2, -12); g.rotate(Math.sin(t * 2) * .08); g.scale(sp, sp);
    star(g, 0, 0, 19, HP.tereyag, 0); g.restore();
    const kp = pop(e, .5);
    g.save(); g.translate(31, 14); g.scale(kp, kp);
    R(g, -9, -13, 18, 13, 2, HP.lila); R(g, -1.5, -13, 3, 13, 0, HP.gul, false);
    E(g, -4, -16, 5, 3, -.4, HP.gul); E(g, 4, -16, 5, 3, .4, HP.gul);
    g.restore();
    for (let i = 0; i < 4; i++) { const k = (t * .7 + i * .25) % 1; C(g, -26 + i * 17, -22 - k * 8, 1.4 * (1 - k) * pop(e, .7), HP.beyaz, false); }
  };

  S.pazartesi = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.gri, false);
    const cp = pop(e, 0);   // saat: sabah 8:00
    g.save(); g.translate(-28, -14); g.rotate(Math.sin(t * 6) * .03); g.scale(cp, cp);
    C(g, 0, 0, 14, HP.beyaz); g.strokeStyle = HP.murekkep; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.stroke();
    L(g, [[0, 0], [0, -10]], HP.murekkep, 1.6); L(g, [[0, 0], [-6, 3.5]], HP.murekkep, 2.2);
    g.restore();
    const fp = pop(e, .3), nod = Math.sin(t * 1.3) * 1.2;
    g.save(); g.translate(10, 40); g.scale(fp, fp); g.translate(-10, -40);
    E(g, 8, 32, 22, 15, 0, HP.lila);                              // omuz, çökmüş
    R(g, 3, 12 + nod * .5, 10, 10, 3, '#E9C7B3');                // boyun
    g.save(); g.translate(10, 4 + nod); g.rotate(.14);
    C(g, 0, 0, 11, '#EFD0BC');
    g.fillStyle = HP.murekkep; g.beginPath(); g.arc(0, -2, 11.5, Math.PI * 1.05, Math.PI * 1.98); g.fill();
    L(g, [[-6.5, 1], [-2.5, 2.4]], HP.murekkep, 1.5); L(g, [[2.5, 2.4], [6.5, 1]], HP.murekkep, 1.5);   // kapalı gözler
    L(g, [[-3.5, 7], [3.5, 7]], HP.murekkep, 1.4);
    g.restore(); g.restore();
    R(g, -52, 28, 104, 14, 0, HP.toprak);                          // masa
    const kp = pop(e, .6);                                         // kahve
    g.save(); g.translate(-24, 28); g.scale(kp, kp);
    R(g, -6, -10, 12, 10, 3, HP.beyaz); g.strokeStyle = HP.beyaz; g.lineWidth = 2; g.beginPath(); g.arc(7, -5, 3.4, -1.5, 1.5); g.stroke();
    for (const o of [-2.4, 2.4]) { const k = (t * .8 + o) % 1; L(g, [[o + Math.sin(k * 6) * 1.6, -12], [o + Math.sin(k * 6 + 2) * 1.8, -20 - k * 4]], 'rgba(252,249,255,' + (.9 - k * .6) + ')', 1.5); }
    g.restore();
  };

  S.yeniev = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.gok, false);
    R(g, -52, 20, 104, 22, 0, HP.nane, false);
    E(g, -38, -26, 9, 4, 0, HP.beyaz, false); E(g, -32, -28, 7, 4, 0, HP.beyaz, false);
    const hp = pop(e, 0);
    g.save(); g.translate(-8, 22); g.scale(hp, hp); g.translate(8, -22);
    R(g, -30, -4, 44, 26, 0, HP.kum); P(g, [[-35, -4], [-8, -26], [19, -4]], HP.gul); R(g, 4, -24, 7, 12, 0, HP.lila);
    R(g, -9, 6, 12, 16, 5, HP.lila); R(g, -26, 2, 10, 10, 1, HP.tereyag); R(g, 6, 2, 8, 10, 1, HP.tereyag);
    g.restore();
    const kp = pop(e, .5);   // anahtar: halkadan sallanır
    g.save(); g.translate(35, -10); g.rotate(Math.sin(t * 2.2) * .18); g.scale(kp, kp);
    g.fillStyle = HP.tereyag; golge(g); g.beginPath(); g.arc(0, 0, 7.5, 0, Math.PI * 2); g.fill(); golgeKapa(g);
    C(g, 0, 0, 3, HP.gok, false);
    R(g, -2, 6, 4, 24, 2, HP.tereyag); R(g, 2, 20, 6, 3.4, 1, HP.tereyag, false); R(g, 2, 26, 4.6, 3.4, 1, HP.tereyag, false);
    g.restore();
  };

  S.taksit = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.kum, false);
    const cp = pop(e, 0);   // takvim
    g.save(); g.translate(-22, 0); g.scale(cp, cp); g.translate(22, 0);
    R(g, -42, -32, 40, 54, 5, HP.beyaz); R(g, -42, -32, 40, 12, 5, HP.gul); R(g, -42, -26, 40, 6, 0, HP.gul, false);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = -36 + c * 12, y = -14 + r * 9.4; R(g, x, y, 8, 6, 1.4, HP.gri, false);
      if ((r * 3 + c) % 4 === 1) { const q = pop(e, .7 + r * .12); C(g, x + 4, y + 3, 3.8 * q, HP.murekkep, false); }
    }
    g.restore();
    const bp = pop(e, .35);   // fatura kâğıdı
    g.save(); g.translate(24, -10); g.rotate(-.1); g.scale(bp, bp);
    R(g, -15, -17, 30, 38, 2, HP.nane); R(g, -9, -10, 18, 3, 1, HP.beyaz, false); R(g, -9, -3, 14, 3, 1, HP.beyaz, false); R(g, -9, 4, 16, 3, 1, HP.beyaz, false);
    L(g, [[-9, 13], [9, 13]], HP.murekkep, 1.6);
    g.restore();
    for (let i = 0; i < 3; i++) {   // paralar düşer
      const d = clamp((e - .8 - i * .35) / .45), y = lerp(-40, 30 - i * 5, d * d);
      if (d > 0) { E(g, 26 + (i % 2) * 6, y, 8, 3.4, 0, HP.tereyag); }
    }
  };

  S.telefon = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.seftali, false);
    const pp = pop(e, 0);
    g.save(); g.scale(pp, pp);
    R(g, -18, -39, 36, 78, 8, HP.murekkep); R(g, -15, -34, 30, 68, 4, HP.beyaz, false);
    g.save(); g.beginPath(); g.roundRect(-15, -34, 30, 68, 4); g.clip();
    const sc = e * 12.5, tur = ['yuzuk', 'yildiz', 'ev', 'kalp', 'yuzuk', 'yildiz', 'ev'];
    tur.forEach((k, i) => {
      const y = -32 + i * 25 - sc; if (y < -44 || y > 36) return;
      R(g, -12, y, 24, 21, 3, i % 2 ? HP.gul : HP.gok, false);
      const cx = 0, cy = y + 10.5;
      if (k === 'yuzuk') { g.strokeStyle = HP.tereyag; g.lineWidth = 2.2; g.beginPath(); g.arc(-3, cy + 1, 4, 0, 6.3); g.stroke(); g.beginPath(); g.arc(3, cy + 1, 4, 0, 6.3); g.stroke(); }
      if (k === 'yildiz') star(g, cx, cy, 7.5, HP.tereyag, 0, false);
      if (k === 'ev') { R(g, -5, cy - 1, 10, 7, 0, HP.beyaz, false); P(g, [[-7, cy - 1], [0, cy - 8], [7, cy - 1]], HP.lila, false); }
      if (k === 'kalp') heart(g, cx, cy, 5, HP.murekkep);
      heart(g, 8, y + 17, 2.4, HP.beyaz);
    });
    g.restore(); g.restore();
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; heart(g, -36 + i * 5, 20 - k * 40, 3.2 * Math.sin(k * Math.PI) * pop(e, .5), HP.gul); }
    for (let i = 0; i < 2; i++) { const k = (t * .9 + i * .5) % 1; L(g, [[32, 14 - k * 8], [36, 8 - k * 8], [40, 14 - k * 8]], 'rgba(126,118,153,' + (1 - k) + ')', 1.8); }   // kaydırma oku
  };

  // 25 Kasım: story V4 (herkesin sırası ayrı)
  S.siralar = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const sira = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];   // ev, is, ask: her satır ayrı sırada
    const renk = [HP.lila, HP.tereyag, HP.gul];
    sira.forEach((row, r) => row.forEach((k, c) => {
      const x = -39 + c * 28, y = -36 + r * 26, p = pop(e, r * .25 + c * .12);
      g.save(); g.translate(x + 12, y + 11); g.scale(p, p);
      R(g, -12, -11, 24, 22, 5, renk[k]);
      if (k === 0) { P(g, [[-8, -1], [0, -9], [8, -1]], HP.murekkep, false); R(g, -6, -1, 12, 9, 0, HP.beyaz, false); }
      else if (k === 1) { R(g, -8, -4, 16, 10, 2, HP.murekkep, false); L(g, [[-3, -4], [-3, -7], [3, -7], [3, -4]], HP.murekkep, 1.6); }
      else heart(g, 0, 0, 6, HP.beyaz);
      g.restore();
    }));
  };
  S.yollar = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.gok, false);
    // üç yol aynı yerden başlar, ayrı yönlere ve ayrı uzunluklara gider (p0, c1, c2, p3)
    const yol = [[[-2, 40], [-40, 20], [20, 0], [-34, -28]], [[0, 40], [0, 20], [-6, -10], [2, -22]], [[2, 40], [44, 24], [-10, 14], [38, -4]]];
    const renk = [HP.gul, HP.beyaz, HP.tereyag];
    const bez = (y, u) => { const v = 1 - u; return [0, 1].map(i => v * v * v * y[0][i] + 3 * v * v * u * y[1][i] + 3 * v * u * u * y[2][i] + u * u * u * y[3][i]); };
    yol.forEach((y, i) => {
      const k = ease((e - i * .2) / .9);
      if (k <= 0) return;
      g.strokeStyle = renk[i]; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(y[0][0], y[0][1]);
      for (let n = 1; n <= 24; n++) { const q = bez(y, k * n / 24); g.lineTo(q[0], q[1]); }
      g.stroke();
      if (k > .95) star(g, y[3][0], y[3][1], 6 * pop(e, i * .2 + .9), HP.murekkep, 0, false);
    });
  };

  // 25 Kasım: V13 (kalabalıkta yalnızlık). Üç sahne de yüzsüz siluet, el yok; nesne sayıları sabit.
  // yüzsüz siluet: yuvarlak baş + yarım gövde; (x, taban y, ölçek, renk, eğim rad, omuz kıpırtısı)
  const siluet = (g, x, y, s, c, rot, sw = 0) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    E(g, 0, -2 + sw, 12, 14, 0, c);                 // gövde (omuz yarım yuvarlak)
    R(g, -3, -17 + sw * .5, 6, 6, 2, c, false);     // boyun
    C(g, 0, -22 + sw * .4, 7.5, c);                 // baş
    g.restore();
  };

  S.cay = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const cols = [HP.gul, HP.nane, HP.lila], xs = [-29, 0, 29];
    const egim = [.1, -.04, -.1];                   // sol ve sağ birbirine doğru eğik
    xs.forEach((x, i) => {
      const p = pop(e, i * .12), sg = Math.sin(t * 5.2 + i * 2.1);
      g.save(); g.translate(x, 6); g.scale(p, p); g.translate(-x, -6);
      siluet(g, x, 4, 1, cols[i], egim[i] + sg * .035, sg * .9);   // hafif sallanma = gülme
      g.restore();
    });
    // yuvarlak masa (kum) + üç çay bardağı
    const mp = pop(e, .05);
    g.save(); g.translate(0, 16); g.scale(mp, mp);
    E(g, 0, 8, 46, 11, 0, HP.toprak);                         // masa kenarı
    E(g, 0, 4, 46, 11, 0, HP.kum);                            // masa üstü
    [-20, 0, 20].forEach((x, i) => {
      const bp = pop(e, .45 + i * .12);
      g.save(); g.translate(x, 4); g.scale(bp, bp);
      E(g, 0, 1, 9, 3, 0, HP.beyaz);                          // tabak
      P(g, [[-5, -10], [5, -10], [3.6, 0], [-3.6, 0]], HP.seftali);   // bardak
      R(g, -5, -10, 10, 2, 1, HP.beyaz, false);
      for (const o of [-1.8, 1.8]) { const k = (t * .8 + o * .3 + i * .3) % 1; L(g, [[o + Math.sin(k * 6) * 1.2, -12], [o + Math.sin(k * 6 + 2) * 1.4, -19 - k * 3]], 'rgba(184,179,204,' + (.95 - k * .6) + ')', 1.3); }
      g.restore();
    });
    g.restore();
  };

  S.dertler = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const cols = [HP.gul, HP.nane, HP.gok], xs = [-28, 0, 28];
    xs.forEach((x, i) => {
      const p = pop(e, i * .1);
      g.save(); g.translate(x, 34); g.scale(p, p); g.translate(-x, -34);
      siluet(g, x, 30, 1, cols[i], 0, 0);                       // kıpırtısız
      g.restore();
      // başın üstünde yük bulutçuğu: yavaş yükselir, söner (her silüetin kendi biçimi)
      const k = ((e * .45 + i * .33) % 1), a = Math.sin(k * Math.PI) * clamp((e - .3 - i * .1) / .4);
      if (a <= .01) return;
      const by = -10 - k * 14;
      g.save(); g.globalAlpha *= a; g.translate(x, by);
      if (i === 0) { L(g, [[-9, 0], [-4.5, -4], [0, 0], [4.5, -4], [9, 0]], HP.gri, 4); }        // kısa dalga
      else if (i === 1) { P(g, [[0, -9], [6, 1], [5, 5], [0, 7], [-5, 5], [-6, 1]], HP.gri, false); C(g, 0, 2, 6, HP.gri, false); }   // damla
      else { g.strokeStyle = HP.gri; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke(); }   // boş daire
      g.restore();
    });
  };

  S.yanyana = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const yak = ease(e / 4.2) * .2;                 // çok yavaş yaklaşır, sonra durur
    g.save(); g.translate(0, -2);
    // iki siluet bankta, yan yana (arada boşluk yok)
    const p0 = pop(e, 0), p1 = pop(e, .15);
    g.save(); g.translate(-9, 24); g.scale(p0, p0); g.translate(9, -24); siluet(g, -9, 22, 1.1, HP.lila, 0, Math.sin(t * .9) * .4); g.restore();
    g.save(); g.translate(14, 24); g.scale(p1, p1); g.translate(-14, -24); siluet(g, 14 - yak * 6, 22, 1.1, HP.seftali, -yak, Math.sin(t * .9 + 1) * .4); g.restore();
    // bank (toprak)
    R(g, -46, 20, 92, 6, 2, HP.toprak);
    R(g, -42, 26, 5, 12, 1, HP.toprak, false); R(g, 37, 26, 5, 12, 1, HP.toprak, false);
    // bankın ucunda küçük çay bardağı (tereyağı)
    const bp = pop(e, .5);
    g.save(); g.translate(40, 20); g.scale(bp, bp);
    P(g, [[-3.6, -9], [3.6, -9], [2.6, 0], [-2.6, 0]], HP.tereyag); E(g, 0, 0, 6, 1.6, 0, HP.beyaz, false);
    g.restore();
    g.restore();
  };

  // 25 Kasım: V14 (kendi isteğini duyamamak). Üç yeni sahne; yalnız HP renkleri, el yok, yüzsüz silüetler (yuzler'de nokta göz), sayılar sabit.
  S.yemek = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    [[-31, HP.gul, .14, 0], [31, HP.nane, -.14, 1]].forEach(([x, c, r, i]) => {   // soruyu soran, gülen: tabağa doğru eğik, hafif sallanır
      const p = pop(e, i * .12), sw = Math.sin(t * 4.4 + i * 2);
      g.save(); g.translate(x, 20); g.scale(p, p); g.translate(-x, -20);
      siluet(g, x, 14, 1.12, c, r + sw * .03, sw * .8);
      g.restore();
    });
    const mp = pop(e, .05);                       // yuvarlak masa
    g.save(); g.translate(0, 14); g.scale(mp, mp);
    E(g, 0, 9, 46, 12, 0, HP.toprak);
    E(g, 0, 5, 46, 12, 0, HP.kum);
    g.restore();
    const tp = pop(e, .3);                        // büyük tabak + üç dilim
    g.save(); g.translate(0, 19); g.scale(tp, tp);
    E(g, 0, 1.4, 33, 11.5, 0, HP.gri);
    E(g, 0, 0, 33, 11.5, 0, HP.beyaz);
    E(g, 0, 0, 28, 9.4, 0, HP.zemin, false);
    [[8, 66], [128, 186], [248, 306]].forEach(([a0, a1], i) => {
      const sp = pop(e, .5 + i * .12), r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
      g.save(); g.scale(sp, sp * .36);
      g.fillStyle = HP.tereyag; golge(g); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 25, r0, r1); g.closePath(); g.fill(); golgeKapa(g);
      g.strokeStyle = HP.seftali; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 23.5, r0 + .06, r1 - .06); g.stroke();
      g.restore();
    });
    g.restore();
    const lp = pop(e, .35);                       // lila: önde, küçük, başı öne eğik, tabağa uzanmaz
    g.save(); g.translate(0, 42); g.scale(lp, lp); g.translate(0, -42);
    siluet(g, 0, 46, .86, HP.lila, .1, 0);
    g.restore();
  };

  S.yuzler = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    g.save(); g.beginPath(); g.rect(-52, -42, 104, 84); g.clip();
    // sağda üç yarım silüet: nokta gözlü sade yüzler, hepsi sola bakar, kaşlar yukarıda
    [[2, HP.gul, .25], [24, HP.nane, 0], [46, HP.gok, .12]].forEach(([x, c, d], i) => {
      const p = pop(e, i * .12 + d * .1);
      g.save(); g.translate(x, 40); g.scale(p, p); g.translate(-x, -40);
      E(g, x, 38, 14, 22, 0, c);                                  // gövde (yarım, alttan kırpılı)
      R(g, x - 3, 14, 6, 7, 2, c, false);
      C(g, x, 8, 10.5, c);                                        // baş
      for (const ex of [-5.6, 0.6]) { C(g, x + ex, 8.8, 1.25, HP.murekkep, false); }   // gözler (sola kayık)
      L(g, [[x - 8, 3.6], [x - 3.4, 2.8]], HP.murekkep, 1.1); L(g, [[x - 1.8, 2.8], [x + 2.6, 3.6]], HP.murekkep, 1.1);   // kaşlar, dış uçlar hafif yukarıda: bekleyen bakış
      g.restore();
    });
    // solda küçük lila silüet, profilde, başı onlara dönük; yavaşça geri çekilir
    const geri = ease(e / 2.2) * 9, lp = pop(e, .2);
    g.save(); g.translate(-30 - geri, 40); g.scale(lp, lp); g.translate(30 + geri, -40);
    const x = -30 - geri;
    E(g, x, 36, 11, 20, 0, HP.lila);
    R(g, x - 2.4, 16, 5, 6, 2, HP.lila, false);
    C(g, x, 10, 7.6, HP.lila);
    P(g, [[x + 6.8, 9], [x + 9.4, 11], [x + 6.6, 12.6]], HP.lila, false);   // burun: profil, sağa (onlara) dönük
    C(g, x + 3.4, 8.2, 1, HP.murekkep, false);
    g.restore();
    g.restore();
  };

  // V14 (25 Kasım, revize): "sırasını hiç bulamamış" — sırada bekleyen sıra; sıra işareti öndekileri gezer, en sondaki küçük konuğu atlar.
  S.arkakoltuk = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    R(g, -50, 28, 100, 6, 3, HP.toprak, false);                      // zemin çizgisi
    R(g, -50, -8, 9, 36, 3, HP.nane);                                 // tezgâh (sıranın başı)
    const xs = [-26, -6, 14], cols = [HP.lila, HP.gok, HP.gul];
    xs.forEach((x, i) => { const p = pop(e, i * .12); g.save(); g.translate(x, 28); g.scale(p, p); g.translate(-x, -28); siluet(g, x, 28, 1.05, cols[i], 0, Math.sin(t * 1.2 + i) * .4); g.restore(); });
    const kp = pop(e, .45); g.save(); g.translate(38, 28); g.scale(kp, kp); g.translate(-38, -28);
    siluet(g, 38, 28, .72, HP.seftali, -.06 + Math.sin(t * 1.6) * .03, 0); g.restore();   // konuk: küçük, en sonda
    // sıra işareti (yıldız): öndekilerin üstünde sırayla zıplar, konuğun üstüne hiç gelmez; sonra soluk bir noktaya döner
    const n = Math.floor(Math.max(0, e - .5) / .55), f = (Math.max(0, e - .5) % .55) / .55;
    const i0 = Math.min(n, 2), i1 = Math.min(n + 1, 2), px = lerp(xs[i0], xs[i1], ease(f)), py = -26 - Math.sin(f * Math.PI) * 6 * (n < 2 ? 1 : 0);
    if (e > .5) star(g, px, py, 5, HP.tereyag, t * .8);
  };

  // 26 Kasım: V17 (aradığını unutmak). İki sahne: yüzsüz, el yok, yazı/simge yok; yalnız HP renkleri; nesne sayıları sabit.
  const dishli = (g, x, y, r, h, n, c) => {   // dişli: gövde yarıçapı r, diş yüksekliği h, n diş
    const pts = [], s = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) { const a = i * s; for (const [k, rr] of [[0, r], [.12, r + h], [.38, r + h], [.5, r]]) pts.push([x + Math.cos(a + k * s) * rr, y + Math.sin(a + k * s) * rr]); }
    P(g, pts, c);
  };
  const altigen = (g, x, y, r, rot, c) => { const pts = []; for (let i = 0; i < 6; i++) pts.push([x + Math.cos(rot + i * Math.PI / 3) * r, y + Math.sin(rot + i * Math.PI / 3) * r]); P(g, pts, c, false); };

  // vida: bisiklet ön çarkının (zincir dişlisi) yakını; üç cıvatadan biri gevşek (kalkık, eğik, soketi döner), sağda yatan L alyan anahtarı
  S.vida = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.seftali, false);
    const gx = -20, gy = 16, gp = pop(e, 0);
    g.save(); g.translate(gx, gy); g.scale(gp, gp);
    dishli(g, 0, 0, 40, 4, 20, HP.gri);
    g.strokeStyle = 'rgba(252,249,255,.55)'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, 37, 0, Math.PI * 2); g.stroke();
    C(g, 0, 0, 24, HP.seftali, false);   // ortası boş (kollar arasından oda görünür)
    g.strokeStyle = 'rgba(126,118,153,.32)'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 5; k++) { const a = (k * 72 + 18) * Math.PI / 180; L(g, [[Math.cos(a) * 6, Math.sin(a) * 6], [Math.cos(a) * 25, Math.sin(a) * 25]], HP.gri, 7); }
    C(g, 0, 0, 9, HP.gri); C(g, 0, 0, 4, HP.beyaz, false);
    // sıkı cıvatalar (düz oturmuş, küçük)
    for (const a of [42, 258]) {
      const bp = pop(e, .3 + (a === 42 ? 0 : .1)), x = Math.cos(a * Math.PI / 180) * 32, y = Math.sin(a * Math.PI / 180) * 32;
      g.save(); g.translate(x, y); g.scale(bp, bp); C(g, 0, 0, 5, HP.lila); altigen(g, 0, 0, 2.2, 0, HP.murekkep); g.restore();
    }
    // gevşek cıvata: yüzeyden kalkık (büyük gölge), eğik, soketi yavaş döner
    const lp = pop(e, .45), la = -30 * Math.PI / 180, lx = Math.cos(la) * 32 + Math.sin(t * 2.2) * .35, ly = Math.sin(la) * 32;
    g.save(); g.translate(lx, ly); g.scale(lp, lp);
    E(g, .4, .8, 7.8, 7.2, .5, 'rgba(126,118,153,.3)', false);                 // aralık: altındaki karanlık
    E(g, 0, 0, 7.6, 7, .5, HP.beyaz);                                           // rondela
    g.save(); g.translate(1.8, -2.2);
    E(g, 0, 0, 6.6, 6.1, .5, HP.lila); E(g, -1.6, -1.8, 3, 1.4, .5, 'rgba(252,249,255,.55)', false);
    altigen(g, 0, 0, 3, e * .9, HP.murekkep);
    g.restore(); g.restore();
    g.restore();
    // alyan anahtarı: L biçimli, uzun kol dikey, kısa kol dişliye bakar
    const kp = pop(e, .75);
    g.save(); g.translate(38, 0); g.rotate(.1); g.scale(kp, kp);
    g.save(); golge(g); L(g, [[0, -18], [0, 20], [-10, 20]], HP.murekkep, 3.4); golgeKapa(g); g.restore();
    L(g, [[-.8, -17], [-.8, 19]], 'rgba(252,249,255,.4)', 1);
    C(g, -10, 20, 1.7, HP.murekkep, false); C(g, 0, -18, 1.7, HP.murekkep, false);
    g.restore();
  };

  // raflar: arka depo rafları; üst raf kutu dizisi, orta raf dişli + iç lastik + kutular, alt raf BOŞ (yalnız toz)
  S.raflar = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const pk = (cx, cy, d, fn) => { const p = pop(e, d); g.save(); g.translate(cx, cy); g.scale(p, p); g.translate(-cx, -cy); fn(); g.restore(); };
    pk(0, 0, 0, () => { R(g, -42, -38, 4, 80, 1.5, HP.toprak); R(g, 38, -38, 4, 80, 1.5, HP.toprak); });   // yan direkler
    [-12, 8, 28].forEach((y, i) => pk(0, y, .08 + i * .1, () => R(g, -42, y, 84, 4, 1.5, HP.toprak)));
    // üst raf: sıralı kutular
    [[-29, 13, 11, HP.nane], [-14, 11, 15, HP.gul], [0, 13, 10, HP.tereyag], [15, 12, 13, HP.lila], [29, 10, 9, HP.seftali]].forEach(([x, w, h, c], i) =>
      pk(x, -12, .3 + i * .09, () => { R(g, x - w / 2, -12 - h, w, h, 1.6, c); R(g, x - w / 2, -12 - h, w, 2.6, 1.2, 'rgba(252,249,255,.5)', false); }));
    // orta raf: zincir dişlisi, iç lastik halkası, iki kutu
    pk(-27, 8, .55, () => { dishli(g, -27, 8 - 11, 9, 2.2, 14, HP.gri); C(g, -27, 8 - 11, 5.4, HP.zemin, false); C(g, -27, 8 - 11, 2, HP.gri, false); });
    pk(-6, 8, .64, () => { g.strokeStyle = HP.murekkep; g.lineWidth = 3.6; golge(g); g.beginPath(); g.arc(-6, 8 - 9.8, 8, 0, Math.PI * 2); g.stroke(); golgeKapa(g); g.strokeStyle = 'rgba(252,249,255,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(-6, 8 - 9.8, 8, 3.6, 5); g.stroke(); });
    [[14, 14, 10, HP.seftali], [29, 12, 13, HP.gul]].forEach(([x, w, h, c], i) =>
      pk(x, 8, .72 + i * .09, () => { R(g, x - w / 2, 8 - h, w, h, 1.6, c); R(g, x - w / 2, 8 - h, w, 2.6, 1.2, 'rgba(252,249,255,.5)', false); }));
    // alt raf boş: tahtada tozlu sessizlik (soluk toz yığınları, bir kutunun yeri temiz kalmış)
    const dp = pop(e, .85);
    g.save(); g.globalAlpha *= dp;
    E(g, -2, 27.6, 9, 1.4, 0, 'rgba(252,249,255,.55)', false);
    E(g, -30, 28, 7, 1.2, 0, 'rgba(184,179,204,.55)', false); E(g, 24, 28, 9, 1.2, 0, 'rgba(184,179,204,.55)', false);
    g.restore();
    for (let i = 0; i < 5; i++) {   // havada süzülen toz
      const k = ((t * .22 + i * .2) % 1), x = -30 + i * 15 + Math.sin(t * .8 + i * 2) * 2.5;
      C(g, x, 24 - k * 46, 1 + (i % 2) * .5, 'rgba(184,179,204,' + (.55 * Math.sin(k * Math.PI) * dp) + ')', false);
    }
  };

  // mesaj (27 Kasım, V26): tek balonlu telefon; balonda "tamam", altında üç nokta sırayla yanar (yazıyor...). Nesneler: telefon, balon, 3 nokta.
  const mesajCiz = (g, e, t, nokta) => {
    R(g, -52, -42, 104, 84, 0, HP.zemin, false);
    const p = pop(e, 0);
    g.save(); g.translate(0, 2); g.scale(p, p);
    R(g, -19, -37, 38, 74, 6, HP.murekkep);
    R(g, -16, -33, 32, 66, 3.5, HP.beyaz, false);
    R(g, -5, -35, 10, 1.6, .8, HP.gri, false);
    const bp = pop(e, .25);
    g.save(); g.translate(-13.5, -6); g.scale(bp, bp);
    R(g, 0, -13, 27, 15, 5, HP.lila);
    P(g, [[2, 1], [0, 5.5], [7, 1.5]], HP.lila, false);
    g.fillStyle = '#463F66'; g.font = 'bold 6.2px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('tamam', 13.5, -5.4);
    g.restore();
    for (let i = 0; i < (nokta ? 3 : 0); i++) {
      const ph = (e - .9) * 1.5 - i * .22, on = e > .9 ? Math.max(0, Math.sin(ph * Math.PI * 2)) : 0;
      C(g, -5 + i * 5, 18, 1.5, 'rgba(126,118,153,' + (.3 + .6 * on) + ')', false);
    }
    g.restore();
  };

  S.mesaj = (g, e, t) => mesajCiz(g, e, t, true);
  S.mesajSessiz = (g, e, t) => mesajCiz(g, e, t, false);   // aynı telefon ve balon, nokta yok (V26 kapanış: halka)

  // gece (27 Kasım, V26): yuvarlak pencere, içinde hilal ay yukarı kayar; 3 açık krem yıldız teker teker solar. Nesneler: 1 pencere, 1 ay, 3 yıldız.
  S.gece = (g, e, t) => {
    R(g, -52, -42, 104, 84, 0, '#C9C3E6', false);
    const p = pop(e, 0), kr = '#FFF6DE';
    g.save(); g.scale(p, p);
    C(g, 0, 0, 33, HP.toprak);
    C(g, 0, 0, 29.5, '#8F8BC4', false);
    g.save(); g.beginPath(); g.arc(0, 0, 29.5, 0, Math.PI * 2); g.clip();
    const k = clamp(e / 2.6), ay = lerp(10, -10, ease(k));
    C(g, -6, ay, 11, kr, false);
    C(g, -1.5, ay - 2.5, 9.6, '#8F8BC4', false);
    [[14, -14, .3], [-18, -8, .6], [16, 10, .9]].forEach(([x, y, d], i) => {
      const a = pop(e, d - .25) * (1 - ease((e - (1.6 + i * .5)) / .5));
      g.save(); g.globalAlpha *= clamp(a); star(g, x, y, 3.4, kr, 0, false); g.restore();
    });
    g.restore();
    g.restore();
  };

  KK.hayalSahneler = S;

  // ---------- kurulum: kümeler ----------
  KK.hayalKur = function (film) {
    const liste = (film.hayal || []).map(h => {
      if (!S[h.sahne]) throw new Error('hayal: bilinmeyen sahne "' + h.sahne + '" (' + Object.keys(S).join(', ') + ')');
      return { t0: h.t0, t1: h.t1, kim: h.kim, sahne: h.sahne };
    }).sort((a, b) => a.t0 - b.t0);
    const kumeler = [];
    for (const h of liste) {
      const k = kumeler[kumeler.length - 1];
      if (k && k.kim === h.kim && h.t0 - k.t1 < .3) { k.sahneler.push(h); k.t1 = Math.max(k.t1, h.t1); }
      else kumeler.push({ kim: h.kim, t0: h.t0, t1: h.t1, sahneler: [h] });
    }
    KK.hayalK = kumeler; KK.hayalOlcek = film.hayalOlcek || 1; KK.hayalDy = film.hayalDy || 0;
  };

  // ---------- yerleşim: konuşanın yüzünü kapatmayan boş taraf ----------
  const HEDEF = { konuk: [334, 1034], danisman: [752, 992] };
  function yer(kim, b) {
    let x, y, w, h, bx;   // bx: kuyruk tabanı yönü
    if (kim === 'danisman') {
      const o = KK.hayalOlcek || 1, xr = 746, xl = b[0] + 8; w = clamp(xr - xl, 70, 175 * o); h = .82 * w; x = xr - w; y = Math.max(b[1] + 10, KK.hayalYmin || 0); bx = .26;
    } else {
      const xr = b[0] + b[2] - 10, top = b[1] + 14; h = Math.min(.82 * 175 * (KK.hayalOlcek || 1), 1018 - top); w = h / .82; x = xr - w; y = top; bx = -.26;
    }
    const sk = { cx: x + w / 2, cy: y + h / 2, w, bx, tx: HEDEF[kim][0], ty: HEDEF[kim][1] };
    // geniş plan: iki karakterin arasında/üstünde
    const q = ease((b[2] - 440) / (1000 - 440));
    if (kim === 'danisman') sk.cy += (KK.hayalDy || 0) / (KK.sc || 1) * (1 - clamp(q * 3));
    if (q > 0) {
      const gw = 250 * (KK.hayalOlcek || 1);
      sk.cx = lerp(sk.cx, 540, q); sk.cy = lerp(sk.cy, 800, q); sk.w = lerp(sk.w, gw, q); sk.bx = lerp(sk.bx, kim === 'danisman' ? .2 : -.2, q);
    }
    return sk;
  }

  // ---------- bulut ----------
  const BUMPS = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2 + .2; return [Math.cos(a) * .365, Math.sin(a) * .29, .125 + ((i * 7) % 3) * .012]; });
  function bulut(g, k, t, sk, env, sahneAlpha) {
    const u = sk.w / .98, cx = sk.cx, cy = sk.cy + Math.sin(t * 1.4) * u * .012;
    D = u * .0076 * (KK.sc || 3);
    g.save();
    g.globalAlpha = clamp(env * 1.5);
    // kuyruk: küçük kabarcıklar (konuşana doğru)
    const bx = cx + sk.bx * u, by = cy + .36 * u;
    [[.2, .06], [.52, .042], [.82, .028]].forEach(([f, r], i) => {
      const pk = ease((env - (2 - i) * .08) / .5);
      g.shadowColor = 'rgba(90,78,130,.25)'; g.shadowOffsetY = 1.2 * D; g.shadowBlur = 2 * D;
      g.fillStyle = HP.beyaz; g.beginPath(); g.arc(lerp(bx, sk.tx, f), lerp(by, sk.ty, f), r * u * pk, 0, Math.PI * 2); g.fill(); golgeKapa(g);
    });
    g.translate(cx, cy); g.scale(env > 0 ? lerp(.55, 1, Math.min(1, env)) * (env > 1 ? env : 1) : .01, env > 0 ? lerp(.55, 1, Math.min(1, env)) * (env > 1 ? env : 1) : .01);
    // parıltı halesi (yumuşak)
    const gr = g.createRadialGradient(0, 0, u * .3, 0, 0, u * .75); gr.addColorStop(0, 'rgba(252,249,255,.55)'); gr.addColorStop(1, 'rgba(252,249,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, u * .75, 0, Math.PI * 2); g.fill();
    // kenar: yumuşak beyazımsı bulut (kabarcıklar + orta elips), gölge önce
    g.shadowColor = 'rgba(90,78,130,.28)'; g.shadowOffsetX = .9 * D; g.shadowOffsetY = 1.8 * D; g.shadowBlur = 2.4 * D;
    g.fillStyle = HP.beyaz; g.beginPath();
    for (const [x, y, r] of BUMPS) { g.moveTo(x * u + r * u, y * u); g.arc(x * u, y * u, r * u, 0, Math.PI * 2); }
    g.ellipse(0, 0, .40 * u, .32 * u, 0, 0, Math.PI * 2); g.fill(); golgeKapa(g);
    // iç: hayal zemini (elips kırpma), sahneler, buğu
    g.save(); g.beginPath(); g.ellipse(0, 0, .385 * u, .305 * u, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = HP.zemin; g.fillRect(-.5 * u, -.4 * u, u, .8 * u);
    const ks = u * .0076;
    D = ks * (KK.sc || 3);
    for (const s of k.sahneler) {
      let a = ease((t - (s.t0 - .15)) / .3) * (1 - ease((t - (s.t1 - .15)) / .3));
      if (s === k.sahneler[0]) a = Math.max(a, ease((t - s.t0) / .2)) * (1 - ease((t - (s.t1 - .15)) / .3));
      if (a <= .002) continue;
      g.save(); g.globalAlpha = clamp(env * 1.5) * a; g.scale(ks, ks);
      S[s.sahne](g, t - s.t0, t);
      g.restore();
    }
    // ortak buğu: lavanta-pembe örtü + üst sol hafif ışık + vinyet (hayal hissi, okunurluk için hafif)
    g.globalAlpha = clamp(env * 1.5);
    g.fillStyle = 'rgba(205,190,240,.12)'; g.fillRect(-.5 * u, -.4 * u, u, .8 * u);
    const vg = g.createRadialGradient(0, 0, u * .18, 0, 0, u * .42); vg.addColorStop(0, 'rgba(252,249,255,0)'); vg.addColorStop(1, 'rgba(252,249,255,.55)');
    g.fillStyle = vg; g.fillRect(-.5 * u, -.4 * u, u, .8 * u);
    g.restore();
    // parıltı: küçük yıldız noktaları (kenarda, yavaş yanıp söner)
    const nk = [[-.43, -.26, 1], [.44, -.2, .8], [.3, .32, .7], [-.33, .3, .9], [.02, -.4, .7]];
    nk.forEach(([x, y, r], i) => {
      const tw = .5 + .5 * Math.sin(t * 2.2 + i * 1.7), rr = u * .02 * r * (.6 + tw * .8);
      g.fillStyle = 'rgba(255,255,255,' + (.7 + tw * .3) + ')'; g.beginPath();
      g.moveTo(x * u, y * u - rr * 2); g.quadraticCurveTo(x * u, y * u, x * u + rr * 2, y * u); g.quadraticCurveTo(x * u, y * u, x * u, y * u + rr * 2); g.quadraticCurveTo(x * u, y * u, x * u - rr * 2, y * u); g.quadraticCurveTo(x * u, y * u, x * u, y * u - rr * 2); g.fill();
    });
    g.restore();
  }

  KK.hayalCiz = function (g, t, b, sc) {
    if (!KK.hayalK || !KK.hayalK.length) return;
    KK.sc = sc;
    for (const k of KK.hayalK) {
      if (t < k.t0 - .02 || t > k.t1 + .02) continue;
      const a = back((t - k.t0) / .45), c = ease((k.t1 - t) / .3);
      const env = Math.min(a, c);
      if (env <= 0) continue;
      bulut(g, k, t, yer(k.kim, b), env, 1);
    }
  };
})();
