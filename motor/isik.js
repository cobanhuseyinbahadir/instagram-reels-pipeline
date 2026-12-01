// Hemdem Işık (1 Aralık 2026) — yeni görsel dil.
// Oda yalnızca çerçevedir; videonun çoğu görsel benzetme sahnelerinde geçer. Işıkla anlatılan tek görsel fikir,
// gravür gibi ince tarama, kumlu doku, büyük beyaz altyazı. Duyguyu yüz değil benzetme taşır; her sahne ayrı dünya.
// Vakit sahnenin duygusuna göre seçilir: gece, sabah, gündüz, akşam (IS.VAKIT). Gece zorunlu değildir.
// Film dosyasında `style: 'isik'`; render(g, t, M, IS). Minyatür motorunun M'sine yaslanır (ses zamanı, M.c, M.k, subs:'ses').
// İlk deneme: ../tasarim/yeni-gorsel-deneme/ (film.js, kare-1..3.png, onizleme.mp4). Örnek: ornekler/isik-deneme.js
(function () {
  const M = window.M, TAU = Math.PI * 2, W = 1080, H = 1920;
  const IS = window.IS = {
    INK: '#121419',
    // palet: zeminler soğuk ve koyu, tek sıcak vurgu
    C: {
      ZEMIN: '#23262F', DUVAR: '#30353F', DUVAR_K: '#272B35', YER: '#3A3633', YER_K: '#2F2D2C',
      GECE: '#1B2440', AY: '#E9DDBF', AHSAP: '#5B4A3A', AHSAP_K: '#4A3C32',
      ISIK: '#F2B04E', ISIK_A: '#FFD58A', ISIK_C: '#FFE2A0',
      HARDAL: '#C9963A', TEAL: '#3F7C77', MAVI: '#4F6E8C', TERRA: '#9A5338', LILA: '#6A5874', KIRMIZI: '#A8483A',
      KREM: '#EAE0C8', CAY: '#B4471F',
    },
    subY: 1330,            // altyazının ilk satırının ortası (Instagram alt alanının üstünde)
    subW: 680,             // satır genişliği sınırı (sağdaki düğme sütunu x > 885)
    subFont: (s = 54) => `800 ${s}px 'Nunito'`,
  };

  // ---- dokular (bir kez) ----
  IS.setup = function (g, seed = 11) {
    const tile = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
    let s = seed >>> 0; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const hatch = (ang) => tile(160, 160, (q, w, h) => {
      q.strokeStyle = '#000'; q.lineCap = 'round';
      for (let i = -h; i < w + h; i += 7) {
        q.lineWidth = 1.1 + R() * .9; q.globalAlpha = .55 + R() * .45;
        q.beginPath();
        for (let y = -10; y <= h + 10; y += 16) { const x = i + y * ang + (R() - .5) * 1.4; y === -10 ? q.moveTo(x, y) : q.lineTo(x, y); }
        q.stroke();
      }
    });
    IS.pA = g.createPattern(hatch(.85), 'repeat');
    IS.pB = g.createPattern(hatch(-.85), 'repeat');
    IS.pG = g.createPattern(tile(256, 256, (q, w, h) => {
      for (let i = 0; i < 5000; i++) { q.fillStyle = R() < .5 ? 'rgba(255,240,210,.07)' : 'rgba(0,0,0,.10)'; q.fillRect(R() * w, R() * h, 1 + R() * 1.6, 1 + R() * 1.6); }
      q.strokeStyle = 'rgba(255,240,210,.05)'; q.lineWidth = 1;
      for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 9, y - 7); q.stroke(); }
    }), 'repeat');
  };

  IS.P = (f) => { const p = new Path2D(); f(p); return p; };
  IS.ramp = (t, a, d) => { const x = Math.max(0, Math.min(1, (t - a) / d)); return x * x * (3 - 2 * x); };

  // ---- kare başı / sonu (sahne.html çağırır) ----
  IS.begin = function (g) { g.fillStyle = IS.C.ZEMIN; g.fillRect(0, 0, W, H); };
  IS.end = function (g) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = .07; g.fillStyle = IS.pA; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1; g.fillStyle = IS.pG; g.fillRect(0, 0, W, H);
    g.restore();
  };

  // ---- çizim kalıpları ----
  // şekil: düz renk + tarama gölgesi (ha) + çapraz tarama (cross) + mürekkep kontur (lw; 0 = kontursuz)
  IS.sh = function (g, path, col, ha = .16, cross = 0, lw = 3) {
    g.fillStyle = col; g.fill(path);
    g.save(); g.clip(path);
    g.globalAlpha = ha; g.fillStyle = IS.pA; g.fill(path);
    if (cross) { g.globalAlpha = cross; g.fillStyle = IS.pB; g.fill(path); }
    g.restore();
    if (lw) { g.lineWidth = lw; g.strokeStyle = IS.INK; g.lineJoin = 'round'; g.stroke(path); }
  };
  // kalın, konturlu çizgi (kol, ip, sap)
  IS.kalin = function (g, pts, col, w, lw = 3) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const ciz = () => { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
    g.strokeStyle = IS.INK; g.lineWidth = w + 2 * lw; ciz();
    g.strokeStyle = col; g.lineWidth = w; ciz();
  };
  // sıcak ışık halesi (screen)
  IS.glow = function (g, x, y, r, col = IS.C.ISIK, a = .5) {
    if (a <= 0 || r <= 0) return;
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, a);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  };
  // karanlık: ışık merkezinden (x, y) uzaklaştıkça kararır (r0 içi aydınlık, r1'de a kadar koyu)
  IS.dark = function (g, x, y, r0, r1, a = .72) {
    const gr = g.createRadialGradient(x, y, r0, x, y, r1);
    gr.addColorStop(0, 'rgba(8,9,14,0)'); gr.addColorStop(1, `rgba(8,9,14,${a})`);
    g.save(); g.fillStyle = gr; g.fillRect(-W, -H, W * 3, H * 3); g.restore();
  };
  // ışık konisi: üstteki genişlikten (x0±w0, y0) alttaki genişliğe (x1±w1, y1)
  IS.koni = function (g, x0, y0, w0, x1, y1, w1, a = 1, col = '255,205,120') {
    if (a <= 0) return;
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a;
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(${col},.32)`); gr.addColorStop(1, `rgba(${col},.04)`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x1 + w1, y1); g.lineTo(x1 - w1, y1); g.closePath(); g.fill();
    g.restore();
  };
  // ---- vakit: gece, sabah, gündüz, akşam (sahnenin duygusuna göre seçilir; video boyunca karışabilir) ----
  // gok: göğün üst/alt rengi; duvar/yer: iç mekân tonları; isik: güneş/lamba rengi; karanlik: IS.dark için önerilen koyuluk
  IS.VAKIT = {
    gece:   { gok: ['#141B33', '#24305A'], duvar: '#30353F', yer: '#3A3633', isik: '#F2B04E', karanlik: .72, gokCisim: 'ay' },
    sabah:  { gok: ['#9EC3DA', '#F4D9B0'], duvar: '#E6D6BC', yer: '#B98F66', isik: '#FFE3A8', karanlik: .18, gokCisim: 'gunes' },
    gunduz: { gok: ['#6FA8CF', '#CFE6F0'], duvar: '#EDE2CC', yer: '#C29A6E', isik: '#FFF0C8', karanlik: .12, gokCisim: 'gunes' },
    aksam:  { gok: ['#3E4C7A', '#F0A15E'], duvar: '#C9967A', yer: '#8A5E48', isik: '#FFB065', karanlik: .38, gokCisim: 'gunes' },
  };
  // güneş: disk + yumuşak hale
  IS.gunes = function (g, x, y, r, col = '#FFE6A6', a = 1) {
    IS.glow(g, x, y, r * 4, col, .45 * a);
    g.save(); g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  };
  // bulut: üç dört yumuşak daireden düz renk kümesi
  IS.bulut = function (g, x, y, s = 1, col = '#FBF4E6', a = .9) {
    const p = IS.P(q => { for (const [dx, dy, r] of [[-60, 8, 34], [-20, -14, 46], [30, -4, 40], [70, 10, 28]]) { q.moveTo(x + (dx + r) * s, y + dy * s); q.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } q.rect(x - 90 * s, y + 4 * s, 180 * s, 34 * s); });
    g.save(); g.globalAlpha = a; IS.sh(g, p, col, .06, 0, 0); g.restore();
  };
  // gök: yol (Path2D) içine vakte göre gradyan gök + güneş/ay + bulut/yıldız. o: { vakit, cisim: [x, y, r], bulut: [[x, y, s]...], yildiz: false }
  IS.gok = function (g, yol, x, y, w, h, o = {}) {
    const V = IS.VAKIT[o.vakit || 'gece'];
    g.save(); g.clip(yol);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, V.gok[0]); gr.addColorStop(1, V.gok[1]);
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.globalAlpha = .12; g.fillStyle = IS.pA; g.fillRect(x, y, w, h); g.globalAlpha = 1;
    const c = o.cisim || [x + w * .7, y + h * (o.vakit === 'aksam' ? .62 : .22), Math.min(w, h) * .09];
    if (V.gokCisim === 'ay') {
      g.fillStyle = IS.C.AY; g.beginPath(); g.arc(c[0], c[1], c[2], 0, TAU); g.fill();
      g.fillStyle = V.gok[0]; g.beginPath(); g.arc(c[0] + c[2] * .5, c[1] - c[2] * .35, c[2] * .92, 0, TAU); g.fill();
      if (o.yildiz !== false) for (const [fx, fy] of [[.2, .18], [.38, .42], [.8, .55], [.25, .7], [.55, .3]]) { g.fillStyle = IS.C.AY; g.fillRect(x + w * fx, y + h * fy, 3, 3); }
    } else IS.gunes(g, c[0], c[1], c[2], o.vakit === 'aksam' ? '#FFC27A' : '#FFEBB0');
    for (const [bx, by, bs] of (o.bulut || [])) IS.bulut(g, bx, by, bs, o.vakit === 'aksam' ? '#F6C7A4' : '#FBF4E6');
    g.restore();
  };
  // pencereden düşen gün ışığı lekesi (yerde/duvarda paralelkenar), screen
  IS.gunIsigi = function (g, pts, a = .5, col = '255,236,190') {
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.fillStyle = `rgba(${col},.55)`;
    g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); g.fill(); g.restore();
  };

  // pencere: çerçeve + vakte göre gök (varsayılan gece); yuvarlak: true → lombar. o: { vakit, ay|cisim, bulut, kayit }
  IS.pencere = function (g, x, y, w, h, o = {}) {
    const C = IS.C, P = IS.P;
    let ic;
    if (o.yuvarlak) {
      const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) / 2;
      IS.sh(g, P(p => p.arc(cx, cy, r, 0, TAU)), C.AHSAP_K, .3);
      ic = P(p => p.arc(cx, cy, r - 24, 0, TAU));
    } else {
      IS.sh(g, P(p => p.rect(x, y, w, h)), C.AHSAP, .3);
      ic = P(p => p.rect(x + 18, y + 18, w - 36, h - 36));
    }
    IS.gok(g, ic, x, y, w, h, { vakit: o.vakit, cisim: o.cisim || o.ay, bulut: o.bulut, yildiz: o.yildiz });
    g.lineWidth = 3; g.strokeStyle = IS.INK; g.stroke(ic);
    if (!o.yuvarlak && o.kayit !== false) {
      IS.sh(g, P(p => p.rect(x + w / 2 - 3, y + 18, 6, h - 36)), C.AHSAP, .2, 0, 2);
      IS.sh(g, P(p => p.rect(x + 18, y + h * .49, w - 36, 6)), C.AHSAP, .2, 0, 2);
    }
  };

  // ---- figürler ----
  // Oturan figür (yandan). Yerel: kalça (0,0), yüz +x yönüne; dir -1 aynalar. s ölçek (1,4 ≈ koltukta orta plan).
  // o: { ten, sac, sacOn: 'kisa'|'uzun'|'topuz'|Path2D, ust, alt, yer (yerde, dizler yukarıda), egim, basX, basY,
  //      gulum, gozluk, gozAcik, kol: [[omuz],[dirsek],[el]], elde() (yerel koordinatta elindekini çizer), ayakkabi }
  IS.kisi = function (g, x, y, s, dir, o) {
    const P = IS.P, INK = IS.INK;
    g.save(); g.translate(x, y); g.scale(dir * s, s);
    const lw = 3 / s, S = (p, c, ha = .16, cr = 0) => IS.sh(g, p, c, ha, cr, lw);
    const ayak = o.ayakkabi || '#2a2622';
    if (o.yer) {
      S(P(p => { p.moveTo(70, -112); p.quadraticCurveTo(100, -118, 100, -92); p.lineTo(116, -10); p.lineTo(88, -8); p.lineTo(70, -90); p.closePath(); }), o.alt, .34, .12);
      S(P(p => p.ellipse(110, -6, 28, 9, 0, 0, TAU)), ayak, .2);
      S(P(p => { p.moveTo(-22, 0); p.lineTo(-16, -36); p.lineTo(64, -124); p.quadraticCurveTo(100, -132, 98, -98); p.lineTo(26, 0); p.closePath(); }), o.alt, .26);
    } else {
      S(P(p => { p.moveTo(-24, -30); p.lineTo(104, -27); p.quadraticCurveTo(124, -14, 110, 4); p.lineTo(-28, 4); p.closePath(); }), o.alt, .28);
      S(P(p => { p.moveTo(88, -8); p.lineTo(118, -8); p.lineTo(116, 118); p.lineTo(92, 118); p.closePath(); }), o.alt, .34, .12);
      S(P(p => p.ellipse(112, 124, 26, 9, 0, 0, TAU)), ayak, .2);
    }
    // uzun saçın arkası gövdenin gerisinde
    const hx = 8 + (o.basX || 0), hy = -184 + (o.basY || 0);
    if (o.sacOn === 'uzun') {
      g.save(); g.translate(hx, hy); g.rotate(o.egim || 0);
      S(P(p => { p.moveTo(-36, -10); p.quadraticCurveTo(-48, 50, -30, 96); p.lineTo(8, 96); p.quadraticCurveTo(0, 40, 4, 0); p.closePath(); }), o.sac, .3);
      g.restore();
    }
    S(P(p => { p.moveTo(-28, -128); p.quadraticCurveTo(-46, -60, -34, 0); p.lineTo(38, 0); p.quadraticCurveTo(44, -70, 30, -124); p.quadraticCurveTo(0, -142, -28, -128); p.closePath(); }), o.ust, .2);
    S(P(p => p.rect(-6, -152, 18, 26)), o.ten, .1);
    g.save(); g.translate(hx, hy); g.rotate(o.egim || 0);
    if (o.sacOn === 'topuz') S(P(p => p.ellipse(-32, -30, 16, 14, 0, 0, TAU)), o.sac, .3);
    S(P(p => p.ellipse(0, 0, 33, 37, 0, 0, TAU)), o.ten, .08);
    const sac = o.sacOn === 'kisa' ? P(p => { p.moveTo(-34, -6); p.quadraticCurveTo(-40, -44, 0, -42); p.quadraticCurveTo(34, -44, 34, -14); p.quadraticCurveTo(10, -26, -8, -16); p.quadraticCurveTo(-20, -8, -34, -6); p.closePath(); })
      : o.sacOn === 'topuz' ? P(p => { p.moveTo(-34, 4); p.quadraticCurveTo(-40, -42, 2, -40); p.quadraticCurveTo(30, -40, 32, -18); p.quadraticCurveTo(6, -30, -12, -18); p.quadraticCurveTo(-26, -8, -34, 4); p.closePath(); })
      : o.sacOn === 'uzun' ? P(p => { p.moveTo(-36, 60); p.quadraticCurveTo(-46, -46, 0, -42); p.quadraticCurveTo(34, -42, 34, -12); p.quadraticCurveTo(8, -28, -10, -12); p.quadraticCurveTo(-18, 20, -14, 60); p.closePath(); })
      : o.sacOn;
    if (sac) S(sac, o.sac, .3);
    // yüz: sade. Varsayılan kapalı, huzurlu göz; gozAcik: nokta göz
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 2.6 / s; g.lineCap = 'round';
    if (o.gozAcik) { g.beginPath(); g.arc(16, -2, 3.2, 0, TAU); g.fill(); }
    else { g.beginPath(); g.arc(16, -2, 6, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
    if (o.gulum !== false) { g.beginPath(); g.arc(20, 16, 7, .1 * Math.PI, .6 * Math.PI); g.stroke(); }
    if (o.gozluk) { g.beginPath(); g.arc(17, -2, 10, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(7, -3); g.lineTo(-14, -6); g.stroke(); }
    g.fillStyle = 'rgba(214,120,96,.35)'; g.beginPath(); g.arc(10, 10, 7, 0, TAU); g.fill();
    g.restore();
    if (o.kol) IS.kalin(g, o.kol, o.ust, 24, lw);
    if (o.elde) o.elde(g, s);
    g.restore();
  };
  // kapalı el (MARKA.md el kuralı: başparmak yok, dört parmak çizgisi). Yerel koordinatta, s figür ölçeği
  IS.yumruk = function (g, x, y, r, ten, s = 1) {
    IS.sh(g, IS.P(q => q.ellipse(x, y, r, r * .8, 0, 0, TAU)), ten, .08, 0, 2.6 / s);
    g.strokeStyle = IS.INK; g.lineWidth = 1.6 / s;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + r * .2, y - r * .5 + i * r * .45); g.lineTo(x + r * .8, y - r * .5 + i * r * .45); g.stroke(); }
  };
  // koltuk (yandan); (x, y) oturağın arka üst köşesine yakın kalça noktası, kişiyle aynı (x, y, s, dir)
  IS.koltuk = function (g, x, y, s, dir, c, cD) {
    const P = IS.P; g.save(); g.translate(x, y); g.scale(dir * s, s);
    const lw = 3 / s;
    IS.sh(g, P(p => p.roundRect(-78, -200, 46, 250, 16)), cD, .3, .1, lw);
    IS.sh(g, P(p => p.roundRect(-78, 0, 196, 42, 12)), c, .26, 0, lw);
    IS.sh(g, P(p => p.rect(-66, 42, 10, 90)), '#3A2B22', .2, 0, lw);
    IS.sh(g, P(p => p.rect(100, 42, 10, 90)), '#3A2B22', .2, 0, lw);
    g.restore();
  };
  // sabit danışman (oda sahnelerinde): topuz, gözlük, teal bluz, dizinde defter; konuğa döner (dir -1 = sola bakar)
  IS.danisman = function (g, x, y, s = 1.4, dir = -1, o = {}) {
    IS.koltuk(g, x, y, s, dir, IS.C.TERRA, '#7B4130');
    IS.kisi(g, x, y, s, dir, Object.assign({
      ten: '#E2B394', sac: '#3B2A22', sacOn: 'topuz', ust: IS.C.TEAL, alt: '#2E3550', gozluk: true, egim: .05,
      kol: [[10, -112], [24, -52], [70, -40]],
      elde(g) { IS.sh(g, IS.P(p => { p.moveTo(40, -46); p.lineTo(104, -54); p.lineTo(108, -30); p.lineTo(44, -24); p.closePath(); }), IS.C.KREM, .1, 0, 2); },
    }, o));
  };

  // ---- çekimler: her çekim kendi dünyası; yavaş yaklaşan kamera, kesmede kısa karartma ----
  // liste: [{ a, b, ciz(g, u, t), odak: [x, y], yaklas: .07 }]. u çekim içi zaman (sn). Karartma: kesmeden önce .3, sonra .35 sn
  IS.cekimler = function (g, t, liste, o = {}) {
    const i = Math.max(0, liste.findIndex(c => t >= c.a && t < c.b));
    const c = liste[i], u = t - c.a, d = c.b - c.a;
    const [ox, oy] = c.odak || [540, 1000], z = 1 + (c.yaklas ?? .07) * IS.ramp(u, 0, d);
    g.save(); g.translate(ox, oy); g.scale(z, z); g.translate(-ox, -oy);
    c.ciz(g, u, t);
    g.restore();
    const ilk = i === 0 && !o.acilisKarart, son = i === liste.length - 1 && !o.kapanisKarart;
    const a = Math.max(0, ilk ? 0 : 1 - u / .35, son ? 0 : 1 - (d - u) / .3);
    if (a > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(6,7,10,${a})`; g.fillRect(0, 0, W, H); g.restore(); }
    return { i, u };
  };

  // ---- yazılar ----
  // satırlara böl (en çok 2–3 satır, her biri IS.subW'ye sığar; sığmazsa küçülür)
  const satirla = (g, text, size) => {
    g.font = IS.subFont(size);
    const words = text.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > IS.subW && cur) { lines.push(cur); cur = w; } else cur = n; }
    if (cur) lines.push(cur);
    if (lines.length === 2) {   // iki satırı dengele
      let best = null;
      for (let j = 1; j < words.length; j++) { const a = words.slice(0, j).join(' '), b = words.slice(j).join(' '), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (m <= IS.subW && (!best || m < best.m)) best = { m, l: [a, b] }; }
      if (best) return best.l;
    }
    return lines;
  };
  IS.yaz = function (g, text, o = {}) {
    let size = o.size || 54, lines = satirla(g, text, size);
    while (lines.length > (o.enCok || 2) && size > 38) { size -= 4; lines = satirla(g, text, size); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = IS.subFont(size);
    g.globalAlpha = o.alpha ?? 1;
    const lh = size * 1.3, y0 = o.y ?? IS.subY;
    lines.forEach((L, i) => {
      const yy = y0 + i * lh;
      g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineJoin = 'round'; g.strokeText(L, 540, yy);
      g.fillStyle = '#FBF6EC'; g.fillText(L, 540, yy);
    });
    g.restore();
  };
  // ses zamanlı altyazı (subs: 'ses' ya da [{a, b, text}]). Parşömen yok; beyaz kalın yazı, yumuşak giriş/çıkış
  IS.drawSubs = function (g, subs, t) {
    if (!subs || !subs.length) return;
    const cur = subs.find(s => !s.hidden && t >= s.a && t < s.b + .2);
    if (!cur) return;
    const a = Math.min(IS.ramp(t, cur.a, .2), 1 - IS.ramp(t, cur.b, .2));
    IS.yaz(g, cur.text, { alpha: a });
  };
  // kapak sorusu (serif, güvenli bant y 300–470)
  IS.kapak = function (g, lines, a = 1, y = 330) {
    if (a <= 0) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = a;
    for (let i = 0; i < lines.length; i++) {
      let s = 78; g.font = `600 ${s}px 'Fraunces Variable'`;
      const tw = g.measureText(lines[i]).width; if (tw > 760) { s = Math.floor(s * 760 / tw); g.font = `600 ${s}px 'Fraunces Variable'`; }
      const yy = y + i * 100;
      g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineJoin = 'round'; g.strokeText(lines[i], 540, yy);
      g.fillStyle = '#FBF1DC'; g.fillText(lines[i], 540, yy);
    }
    g.restore();
  };
  IS.imza = function (g, a = .75) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `italic 500 34px 'Fraunces Variable'`; g.fillStyle = `rgba(251,241,220,${a})`; g.fillText('hemdem', 540, 1500); g.restore();
  };
})();
