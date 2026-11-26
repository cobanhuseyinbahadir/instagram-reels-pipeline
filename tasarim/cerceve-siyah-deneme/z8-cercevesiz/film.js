// Hemdem — Z8 · Cute aggression (sevimli saldırganlık) · 18 Kasım 2026
// Plan 9 çekim, burada 6 kayıt (Ç1+Ç2 ve Ç6+Ç7 ve Ç8+Ç9 aynı bahçede kesintisiz kamerayla birleşir).
// Bütün zamanlar sesten: M.c(n), M.k(n, kelime). Ses 16 cümle (plan 15): plan c11 = ses 11 + 12 ("Seni yerim." = 12).
//  K1 [0 – c4]            Ç1 ısırmak + Ç2 adı (kartuş)           → esles (madalyon → yanak)
//  K2 [c4 – c7-.25]       Ç3 yanak, kenetlenen çene, kabarma    → silme (nar dalı)
//  K3 [.. – c8-.05]       Ç4 avlu: bebek, yavru kedi            → cerceve (kemer)
//  K4 [.. – c10]          Ç5 kıyamam sana, yanağı bırakmıyor    → kesme
//  K5 [c10 – c13+.2]      Ç6 sığmıyor + Ç7 "Seni yerim" (küpe)  → silme (bulut)
//  K6 [.. – son]          Ç8 yemek/ısırmıyorsun/sıkıyorsun + Ç9 kapanış
window.FILM = {
  style: 'minyatur', cerceve: false,
  subs: 'ses',
  gizli: [2, 3],      // ad ve Türkçesi kartuşta
  subKapat: true,     // gizli cümle boyunca boş parşömen kalmasın
  kapanis: 2.5,
  seed: 23,

  render(g, t, M) {
    const C = M.C, TAU = M.TAU, PI = Math.PI, P = M.parcalar(g);
    const c = (n) => M.c(n).bas, e = (n) => M.c(n).son, k = M.k, prog = M.prog, clamp = M.clamp, tr = M.track;
    const bump = (tt, t0, d) => Math.sin(PI * clamp((tt - t0) / d));
    const sat = (tt, t0, d) => clamp((tt - t0) / d);

    // ---------- sesten gelen anlar ----------
    const T = {
      isir: k(1, 'ısırmak'), kyut: k(2, 'kyut'), kenet: k(5, 'kenetleniyor'), kabar: k(6, 'kabarıyor'),
      bebek: k(7, 'bebeğe'), yavru: k(7, 'Yavru'), birak: k(9, 'bırakmıyor'),
      yuz: k(10, 'yüzüne'), eller: k(10, 'ellerine'), ses: k(10, 'sesine'), sig: k(10, 'sığmıyor'),
      agz: k(11, 'ağzından'), cumle: k(11, 'cümle'), yerim: k(12, 'yerim'),
      yemek: k(13, 'yemek'), isirm: k(14, 'Isırmıyorsun'), elb: k(14, 'elbette'), yanagi: k(15, 'yanağı'), sik: k(15, 'sıkıyorsun'),
      yet: k(16, 'yetmediğinde'), bed: k(16, 'bedenin'), dili: k(16, 'dili'),
    };
    const B = {   // çekim sınırları
      k2: c(4), k3: c(7) - .25, k4: c(8) - .05, k5: c(10), k6: c(13) + .2,
    };

    // ---------- sabitler ----------
    const FY = 1440, S = 1.1, WX = 380, MX = 700;
    const HAIR_W = '#7a4a2e';                 // kestane (açık saç, örtü yok)
    const MAN = { coat: C.SAFFRON, coatD: C.SAFFRON_D, sash: C.LEAF, hair: '#2a1c14' };
    const HM = [MX - 4.4, FY - 262 * S];      // sevgilinin baş merkezi (dünya)
    const CHEEK = [HM[0] - 2, HM[1] + 14];   // yanak
    const REST_L = [105, -62];                // kucakta el (yerel)

    // =====================================================================
    // KÜÇÜK ÇİZİMLER
    // =====================================================================
    const yumruk = (x, y, s = 1.1, a = 0) => {
      g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
      M.shape(g, M.P(p => p.roundRect(-14, -12, 28, 25, 9)), C.SKIN, C.SKIN_D, 2.2, 4);
      g.strokeStyle = C.INK; g.lineWidth = 1.5 * M.lwK; g.lineCap = 'round';
      for (const dy of [-5, 1, 7]) { g.beginPath(); g.moveTo(-1, dy); g.lineTo(11, dy + 1); g.stroke(); }
      M.shape(g, M.P(p => p.ellipse(-9, 8, 7, 5, .3, 0, TAU)), C.SKIN, C.SKIN_D, 1.6, 3);   // başparmak
      g.restore();
    };

    // yüz eklentileri: yerel koordinat, baş (0,hy) — M.head'in tilt ekseniyle aynı
    const yuzEk = (o, hy, E) => P.ek(o, () => {
      g.translate(0, hy + 40); g.rotate(o.tilt || 0); g.translate(0, -(hy + 40));
      const x = 0, y = hy;
      if (E.kabar > 0) {     // yanak şişkinliği (sıkılan yanak): yüz kenarından taşan oval
        const q = E.kabar;
        M.shape(g, M.P(p => p.ellipse(x + 33, y + 13, 5 + 9 * q, 7 + 8 * q, 0, 0, TAU)), C.SKIN, C.SKIN_D, 2.2, 4);
        g.save(); g.globalAlpha = .55 * q; g.fillStyle = '#d9534a'; g.beginPath(); g.ellipse(x + 30, y + 14, 6 + 7 * q, 5 + 6 * q, 0, 0, TAU); g.fill(); g.restore();
      }
      if (E.pembe > 0) { g.save(); g.globalAlpha = .5 * E.pembe; g.fillStyle = '#d9534a'; g.beginPath(); g.ellipse(x + 14, y + 14, 13, 9, 0, 0, TAU); g.fill(); g.restore(); }
      if (E.dis > 0.02) {    // gerilim: kapalı, kırışıklı gülümseyen ağız + çene hattı (diş çizgisi yok)
        g.save(); g.globalAlpha = clamp(E.dis); g.strokeStyle = C.INK; g.lineCap = 'round';
        g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 15, y + 24); g.quadraticCurveTo(x + 26, y + 32, x + 38, y + 22); g.stroke();   // ağız
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 39, y + 18); g.quadraticCurveTo(x + 43, y + 21, x + 40, y + 26); g.stroke();      // gülme kırışığı
        g.beginPath(); g.moveTo(x + 13, y + 19); g.quadraticCurveTo(x + 10, y + 22, x + 13, y + 27); g.stroke();
        g.strokeStyle = C.SKIN_D; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, y + 31); g.quadraticCurveTo(x + 18, y + 44, x + 36, y + 34); g.stroke();   // çene hattı
        g.restore();
      }
      if (E.kulak) {         // sağ kulak: saç arkaya atılmış, altın damla küpe
        const kx = x - 6, ky = y + 7;
        M.shape(g, M.P(p => p.ellipse(kx, ky, 5.5, 9, 0, 0, TAU)), C.SKIN, C.SKIN_D, 1.8, 3);
        g.strokeStyle = C.SKIN_D; g.lineWidth = 1.4; g.beginPath(); g.arc(kx + .5, ky - 1, 2.6, -1.2, 2.2); g.stroke();
        g.save(); g.translate(kx, ky + 9); g.rotate(E.sw || 0);
        const bead = M.P(p => p.arc(0, 3, 5.5, 0, TAU));
        const drop = M.P(p => { p.moveTo(0, 8); p.bezierCurveTo(10, 15, 10, 26, 0, 31); p.bezierCurveTo(-10, 26, -10, 15, 0, 8); p.closePath(); });
        const lit = { x: 0, y: 16, r: 30, k: E.lit };
        M.gold(g, bead, lit, 1.6); M.gold(g, drop, lit, 1.8);
        if (E.lit < 1) { g.fillStyle = `rgba(25,35,25,${.34 * (1 - E.lit)})`; g.fill(bead); g.fill(drop); }
        if (E.lit > .15) { M.glow(g, 0, 18, 46, .75 * E.lit * (E.glow ?? 1)); M.flash(g, 0, 18, 14 + 8 * (E.flash || 0), clamp(E.lit * (.55 + .45 * Math.sin(t * 9)) + (E.flash || 0))); }
        g.restore();
      }
    });

    // =====================================================================
    // SERÇELER (3 sabit)
    // =====================================================================
    const PERCH = [[285, 413], [430, 300], [595, 417]];
    const serce = (x, y, fly, face = 1) => {
      g.save(); g.translate(x, y); g.scale(face, 1);
      const wing = fly ? Math.sin(t * 34 + x) * 14 : 0;
      M.shape(g, M.poly([[-10, -9], [-24, -3 - wing * .3], [-14, -4]]), '#6b4b32', null, 1.4);     // kuyruk
      M.shape(g, M.P(p => p.ellipse(0, -9, 13, 9, 0, 0, TAU)), '#9a7650', '#6b4b32', 1.8, 3);
      M.shape(g, M.P(p => p.ellipse(3, -6, 8, 5, 0, 0, TAU)), '#dac7a0', null, 1);
      M.shape(g, M.poly([[-6, -12], [6, -12], [-2, -12 - 10 - wing]]), '#5e4129', null, 1.4);       // kanat
      M.shape(g, M.P(p => p.arc(11, -17, 6.5, 0, TAU)), '#9a7650', '#6b4b32', 1.8, 3);
      M.shape(g, M.poly([[16, -18], [23, -16], [16, -14]]), C.SAFFRON_D, null, 1.2);
      g.fillStyle = C.INK; g.beginPath(); g.arc(13, -18, 1.3, 0, TAU); g.fill();
      g.restore();
    };
    const serceler = () => {
      const hop = bump(t, T.kyut, .9);
      // 1 ve 2: Ç6'da "sığmıyor"da uçar, Ç9'da döner; 3: Ç2'de sıçrayıp geri konar
      for (let i = 0; i < 3; i++) {
        let [px, py] = PERCH[i], fly = false;
        if (i === 2) { py -= 62 * hop; fly = hop > .05 && hop < .95; }
        const out = i === 0 ? [1180, 60] : [980, -160], tl = T.sig + .05 + i * .18, tb = c(16) + .6 + i * .9;
        let u = 0;
        if (t > tl && t < tb) u = prog(t, tl, 1.2); else if (t >= tb) u = 1 - prog(t, tb, 1.0);
        if (i < 2 && u > 0) {
          const q = u; px = px + (out[0] - px) * q; py = py + (out[1] - py) * q - 70 * Math.sin(PI * q) * (q < 1 ? 1 : 0); fly = q > 0 && q < .97;
          if (q >= 1) continue;
        }
        serce(px, py, fly, i === 1 ? -1 : 1);
      }
    };

    // =====================================================================
    // BAHÇE (A) — nar ağacı, kilim, çift
    // =====================================================================
    const bahceDunya = (tt) => {
      // gök
      g.fillStyle = '#b4dcd6'; g.fillRect(-900, -700, 2900, 1700);
      g.fillStyle = '#c6e6df'; g.fillRect(-900, 560, 2900, 300);
      M.cloud(g, 640 + tt * 3, 250, 300, 4); M.cloud(g, 40 - tt * 2, 430, 220, 3);
      // duvar + kapı (sağda)
      M.shape(g, M.P(p => p.rect(-900, 870, 2900, 150)), C.ROSE, C.ROSE_D, 3, 14);
      g.fillStyle = M.PAT.ROSE; g.fillRect(-900, 872, 2900, 146);
      M.shape(g, M.P(p => p.rect(-900, 862, 2900, 20)), C.SAFFRON, C.SAFFRON_D, 2.6, 6);
      M.shape(g, M.P(p => p.rect(740, 650, 250, 372)), C.ROSE_D, null, 3);
      M.shape(g, M.arch(770, 190, 700, 1020), '#3f5a46', '#2c4231', 3, 14);
      M.shape(g, M.P(p => p.rect(730, 640, 270, 20)), C.SAFFRON, C.SAFFRON_D, 2.4, 5);
      // zemin
      M.ground(g, 1010, [-900, 0, 2000, 3000], 8, []);
      // kilim ve madalyon
      P.kilim(230, 1250, 850, 1520);
      M.shape(g, M.P(p => p.rect(230, 1250, 620, 16)), C.TURQ, C.TURQ_D, 2, 4);
      M.shape(g, M.P(p => p.rect(230, 1504, 620, 16)), C.TURQ, C.TURQ_D, 2, 4);
      const mk = M.shape(g, M.P(p => p.arc(540, 1340, 78, 0, TAU)), C.SAFFRON, C.SAFFRON_D, 3, 10);
      M.shape(g, M.P(p => p.arc(540, 1340, 54, 0, TAU)), C.LAPIS, C.LAPIS_D, 2.4, 8);
      M.shape(g, M.star8(540, 1340, 34), C.VELLUM, C.VELLUM_D, 2, 4);
      M.shape(g, M.P(p => p.arc(540, 1340, 10, 0, TAU)), C.VERM, null, 1.8);
      const mg = prog(tt, B.k2 - .7, .6) * (1 - sat(tt, B.k2, .05));
      if (mg > 0) M.glow(g, 540, 1340, 110, .7 * mg);
      // nar ağacı
      M.shape(g, M.P(p => { p.moveTo(188, 1215); p.bezierCurveTo(215, 1060, 205, 900, 222, 700); p.lineTo(262, 700); p.bezierCurveTo(258, 900, 276, 1060, 300, 1215); p.closePath(); }), C.WOOD, C.WOOD_D, 3, 14);
      M.shape(g, M.P(p => { p.moveTo(250, 800); p.bezierCurveTo(300, 760, 360, 700, 420, 640); p.lineTo(432, 656); p.bezierCurveTo(372, 720, 316, 790, 262, 836); p.closePath(); }), C.WOOD, C.WOOD_D, 2.4, 8);
      M.crown(g, 285, 560, 170, 3); M.crown(g, 595, 560, 165, 5); M.crown(g, 430, 470, 200, 7);
      for (const [nx, ny] of [[250, 600], [380, 650], [520, 610], [610, 520]]) {
        M.shape(g, M.P(p => p.arc(nx, ny, 22, 0, TAU)), C.VERM, C.VERM_D, 2.4, 6);
        M.shape(g, M.star8(nx, ny - 21, 8), C.VERM_D, null, 1.4);
      }
      serceler();
    };

    // çift ve ışık
    const bahcePlan = (tt) => {
      // ---- sevgili ----
      const lg = [[2.6, 1.4], [20.3, 1.6], [31.0, 1.7], [36.3, 1.4]].map(([a, d]) => M.gul(tt, a, d));
      const gb = lg.reduce((s, x) => s + x.bob, 0), gt = lg.reduce((s, x) => s + x.tilt, 0), ga = Math.max(...lg.map(x => x.agiz));
      const mGul = tr([[0, .5], [2.4, .9], [8, .9], [9.1, .7], [15.3, .8], [18.8, .7], [19.8, 1], [23.4, 1], [24, .8], [27.5, .9], [31, 1], [32.6, .8], [33.2, .35], [36.1, .35], [36.4, 1], [37.4, 1], [37.8, .3], [38.6, 0], [40.4, 0], [40.9, .6], [43, .6]], tt);
      const mClosed = (tt > 33.2 && tt < 36.15) || (tt > 38.5 && tt < 40.45);
      const squeeze = Math.max(sat(tt, T.birak - .2, .5) * (1 - sat(tt, 23.4, .3)) * (tt > 20.4 ? 1 : 0), bump(tt, T.sik - .2, 1.0));
      const mTilt = tr([[0, 0], [4.2, 0], [4.8, .17], [8.2, .17], [8.9, 0], [19.4, 0], [19.8, -.12], [20.4, -.12], [20.9, 0], [23, 0], [33.3, 0], [33.9, .12], [36.0, .12], [36.4, 0]], tt) + gt * .5;
      const man = { x: MX, y: FY, dir: -1, scale: S, ...MAN, lean: tr([[0, 0], [33.3, 0], [33.9, .035], [36, .035], [36.5, 0]], tt), tilt: mTilt, bob: gb + (tt > 38.5 && tt < 40.4 ? 2 * Math.sin(tt * 16) : 0),
        gulus: mGul, gulusAc: ga > .1 ? ga : (tt > 31.2 && tt < 32.8 ? .6 : 0.15), agiz: (tt > 38.5 && tt < 40.4) ? .7 : 0, eyesClosed: mClosed, hand: tt > 43.6 ? null : [100, -60] };

      // ---- kadın durumu ----
      const W = womanState(tt);
      // Ç9: sevgili elini kadının eline koyar
      const wHandRest = (() => { const o = { x: W.x, y: FY, dir: 1, scale: S, lean: W.lean, bob: W.bob }; return P.dunya(o, REST_L[0] + 6, REST_L[1] + 4); })();
      const mHandK = sat(tt, T.dili - .3, .7);
      if (mHandK > 0 && W.mode === 'sit') { const l = P.yerel(man, wHandRest[0] + 6, wHandRest[1] - 12); man.hand = [100 + (l[0] - 100) * mHandK, -60 + (l[1] - 5 + 60) * mHandK]; }
      else if (!man.hand) man.hand = [100, -60];
      P.oturan(man);
      yuzEk(man, -262, { kabar: squeeze, pembe: .15 + .4 * squeeze });
      if (mHandK > 0 && W.mode === 'sit') {}   // el, kadından sonra üstte yeniden çizilir

      // ---- kadın ----
      kadinCiz(W, tt);
      if (mHandK > .02 && W.mode === 'sit') { P.kolUst(man); }

      // yaprak gölgesi (küpe parlayana kadar gölge)
      const golge = .2 * (1 - .65 * prog(tt, T.yerim - .1, .5));
      g.save(); g.fillStyle = `rgba(30,62,40,${golge})`;
      for (let i = 0; i < 7; i++) { const bx = 360 + i * 62 + 30 * Math.sin(tt * .9 + i * 1.7), by = 1130 + 90 * Math.sin(i * 2.3) + 24 * Math.sin(tt * 1.3 + i); g.beginPath(); g.ellipse(bx, by, 34 + 10 * Math.sin(i), 20, .5 * Math.sin(i), 0, TAU); g.fill(); }
      g.restore();
      return W;
    };

    // ---- kadın: tüm durum ----
    function womanState(tt) {
      const W = { mode: 'sit', x: WX, scale: S, dir: 1, lean: 0, tilt: 0, bob: 0, yOff: 0, h1w: null, h2w: null, fist1: 0, fist2: 0, dis: 0, pembe: .1, gulus: 0, gAc: 0, agiz: 0, eyesClosed: false, sw: 0, lit: 0 };
      const tre = (x) => Math.sin(tt * 38) * x;
      // --- kupe ışığı ve sallanması ---
      W.lit = prog(tt, T.yerim, .4);
      let sw = .07 * Math.sin(tt * 3.1);
      sw += .55 * bump(tt, T.isir - .15, 1.0) * Math.sin((tt - T.isir) * 17);
      sw += .5 * bump(tt, T.ses - .1, 1.1) * Math.sin((tt - T.ses) * 16) + .6 * bump(tt, T.sig + .1, .9) * Math.sin(tt * 18);
      sw += .35 * bump(tt, T.yerim - .1, 1.2) * Math.sin(tt * 14);
      sw += .5 * bump(tt, T.isirm + .3, 1.2) * Math.sin(tt * 17) + .55 * bump(tt, T.sik - .05, 1.0) * Math.sin(tt * 19);
      sw += .25 * bump(tt, T.dili - .2, 1.2) * Math.sin(tt * 12) + .3 * bump(tt, 19.8, 3.2) * Math.sin(tt * 13);
      W.sw = sw;
      W.flash = Math.max(bump(tt, T.yerim - .05, .9), bump(tt, T.sik + .05, .8) * .8);
      W.pembe = tr([[0, .1], [12.6, .1], [14.7, .85], [18, .8], [23, 1], [27, 1], [33, .8], [43, .6]], tt);

      if (tt < B.k2) {                                  // Ç1 + Ç2
        const isir = T.isir - .12;
        W.lean = tr([[0, .03], [1.6, .1], [isir, .1], [isir + .3, .19], [3.2, .09], [4, .08], [8.5, .08], [8.95, .06]], tt);
        W.bob = -5 * bump(tt, isir, 1.0);
        W.tilt = .035 * bump(tt, isir, 1.1) * Math.sin(tt * 30);
        W.dis = .95 * bump(tt, isir + .02, 1.05);
        const h = tr([[0, [548, 1196]], [.6, [586, 1182]], [1.6, [613, 1174]], [isir, [613, 1174]], [isir + .3, [612, 1176]], [3.5, [612, 1176]], [4.15, [690, 1108]], [6.2, [690, 1108]], [6.7, [682, 1170]], [8.4, [682, 1170]], [8.95, [505, 1372]]], tt);
        let [hx, hy] = h;
        if (tt < isir) { hx += tre(1.4) * sat(tt, .6, .5); hy += Math.sin(tt * 31) * 1.4 * sat(tt, .6, .5); }
        if (tt > 4.4 && tt < 6.2) hx += 16 * Math.sin((tt - 4.4) * 7.5) * bump(tt, 4.4, 1.8);          // saçını okşar
        if (tt > 6.9 && tt < 8.4) { hx += 7 * Math.sin((tt - 6.9) * 5); hy += 5 * Math.sin((tt - 6.9) * 7); }   // yanağında gezinir
        W.h1w = [hx, hy];
        W.fist1 = sat(tt, isir, .15) * (1 - sat(tt, 3.5, .3));
        W.gulus = tr([[0, 0], [3.4, 0], [4.2, .65], [8.5, .65], [9.0, .3]], tt) * (1 - W.dis);
        W.gAc = 0;
        W.tilt += tr([[0, 0], [4, 0], [4.6, .08], [8.3, .08], [9, 0]], tt);
        W.eyesClosed = false;
      } else if (tt < B.k3 + 1.0) {                      // Ç3 (ve silme sırasında)
        W.lean = tr([[B.k2, .06], [T.kenet, .1], [T.kabar, .09], [B.k3, .1]], tt);
        W.dis = tr([[B.k2, 0], [T.kenet - .5, 0], [T.kenet, 1], [c(6) + .5, 1], [c(6) + 1.3, .0], [99, 0]], tt);
        const kb = sat(tt, c(6) + .1, 2.2);
        W.bob = -7 * Math.max(0, Math.sin((tt - c(6)) * 3.3)) * kb;           // nefesle omuzlar yükselir
        W.tilt = .03 * Math.sin(tt * 33) * (tt > T.kenet - .2 && tt < c(6) + 1.2 ? 1 : 0);
        W.fist1 = sat(tt, T.kenet - .6, .3); W.h1w = null; W.h1l = REST_L;
        W.gulus = tr([[B.k2, .6], [T.kenet - .6, .1], [T.kenet - .3, 0], [c(6) + 1.3, 0], [B.k3, .35]], tt);
        W.gulus = Math.max(0, W.gulus - W.dis);
      } else if (tt < B.k5) {                            // Ç5 (A'ya kemerden dönüş)
        const a = B.k4;
        W.lean = tr([[a - .1, .12], [a + .2, .16], [19.7, .3], [20.25, .34], [B.k5, .34]], tt);
        const sh = tt > T.birak ? Math.sin(tt * 13) * bump(tt, T.birak, 1.2) : 0;
        W.h1w = tr([[a, [505, 1372]], [19.1, [506, 1372]], [19.75, [650, 1178]], [20.3, [693, 1165]], [99, [693, 1165]]], tt);
        W.h1w = [W.h1w[0] + 4 * sh, W.h1w[1] + 2 * sh];
        const h2 = tr([[19.8, [470, 1380]], [20.9, [680, 1214]], [99, [680, 1214]]], tt);
        W.h2w = tt > 19.85 ? [h2[0] + 4 * sh, h2[1] + 2 * sh] : null;
        W.gulus = tr([[a, .1], [20.4, .55], [22, .7], [23, .5]], tt);
        W.tilt = .06 * sh;
        W.bob = 3 * Math.abs(sh);
      } else if (tt < c(11) + .65) {                     // Ç6: ayağa fırlar
        W.mode = 'stand'; W.scale = .95;
        const up = prog(tt, B.k5 + .1, .65);
        W.x = 405; W.yOff = (1 - up) * 38; W.lean = (1 - up) * .28;
        const jump = Math.max(bump(tt, T.ses + .1, .55), bump(tt, T.sig - .05, .55), bump(tt, T.sig + .5, .5) * .6);
        W.yOff -= 46 * jump; W.bob = 0;
        // yumruklar göğüste titrer → kollar yana açılır
        const open = prog(tt, T.eller + .05, .5);
        const fx = Math.sin(tt * 40) * 2.5 * (1 - open);
        W.h1l = [lerp(34 + fx, 112, open), lerp(-232, -286, open)];
        W.h2l = [lerp(10 - fx, -112, open), lerp(-230, -282, open)];
        W.fist1 = 1 - open; W.fist2 = 1 - open;
        W.pembe = 1; W.gulus = prog(tt, T.yuz, .5); W.gAc = prog(tt, T.eller, .6);
        W.tilt = -.1 * open;
      } else if (tt < T.agz + .72) {                     // Ç7 başı: çömelir
        const dn = 1 - prog(tt, c(11) + .0, .7);   // 1 → 0
        W.mode = dn > .02 ? 'stand' : 'sit';
        if (W.mode === 'stand') { W.scale = .95; W.x = 405; W.yOff = (1 - dn) * 38 - 46 * 0; W.yOff = 38 * (1 - dn); W.lean = .28 * (1 - dn); W.h1l = [34, -232]; W.h2l = [10, -230]; W.fist1 = 1; W.fist2 = 1; }
        W.gulus = 1; W.gAc = .5;
      } else {                                           // Ç7 sonu → Ç9
        W.mode = 'sit';
        const yak = prog(tt, T.agz + .3, c(12) - T.agz - .1);                   // yüzler yaklaşır
        let lean = lerp(.16, .5, yak), x = WX + 20 * yak;
        // Ç8: "yemek" — ağız yanağa yaklaşır (temas yok), "Isırmıyorsun" — geri
        lean += .1 * prog(tt, T.yemek - .2, .55) - .17 * prog(tt, T.isirm - .05, .35);
        lean += .06 * prog(tt, T.yanagi - .2, .4) - .1 * prog(tt, 40.6, .5);
        // Ç9: başını sevgilinin omzuna koyar
        const om = prog(tt, T.bed - .1, 1.1);
        lean += .05 * om; x += 55 * om;
        W.lean = lean; W.x = x;
        W.gulus = 1; W.gAc = tt < c(12) + 1 ? .45 : 0;
        if (tt > T.yemek - .3 && tt < T.isirm + .1) { W.gulus = 0; W.gAc = 0; W.agiz = prog(tt, T.yemek - .1, .3); }
        if (tt >= T.isirm + .1 && tt < T.isirm + .3) { W.gulus = 0; W.agiz = 0; }
        if (tt > T.isirm + .3 && tt < T.sik - 1.1) { const q = M.gul(tt, T.isirm + .3, 1.5); W.bob = q.bob; W.tilt = q.tilt * .8; W.gAc = q.agiz; }
        W.h1l = REST_L; W.h1w = null;
        if (tt > T.yanagi - .1 && tt < 40.8) {   // yanağı kavrar ve sıkar
          const hk = prog(tt, T.yanagi - .1, .6) * (1 - prog(tt, 40.3, .45));
          const base = P.dunya({ x, y: FY, dir: 1, scale: S, lean }, REST_L[0], REST_L[1] + 5);
          W.h1w = [lerp(base[0], CHEEK[0] + 3, hk), lerp(base[1], CHEEK[1] + 4, hk)];
          if (tt > T.sik - .1 && tt < T.sik + .9) { W.h1w[0] += 3 * Math.sin(tt * 18); }
          W.gulus = .8; W.gAc = .3;
        }
        if (tt > c(16) - .2) { W.gulus = .45; W.gAc = 0; }
        if (tt < T.yemek - .3) W.tilt += .04 * Math.sin(tt * 12) * 0;
      }
      return W;
    }
    function lerp(a, b, u) { return a + (b - a) * u; }

    function kadinCiz(W, tt) {
      const stand = W.mode === 'stand', sc = W.scale, hy = stand ? -352 : -262;
      const o = { x: W.x, y: (W.y ?? FY) + (W.yOff || 0), dir: W.dir || 1, scale: sc, coat: C.TURQ, coatD: C.TURQ_D, sash: C.SAFFRON, longHair: HAIR_W, kolInce: stand,
        lean: W.lean || 0, bob: W.bob || 0, tilt: (W.tilt || 0) - (stand ? 0 : Math.max(0, (W.lean || 0) - .08) * .9), gulus: W.gulus || 0, gulusAc: W.gAc || 0, agiz: W.agiz || 0, eyesClosed: W.eyesClosed };
      let h1 = W.h1l || (stand ? [40, -200] : REST_L);
      if (W.h1w) { const l = P.yerel(o, W.h1w[0], W.h1w[1]); h1 = [l[0], l[1] - 5]; }
      o.hand = h1;
      if (stand) {
        // ayakta: dilim dışında kırp (kilimin önünde ayak çıkmasın)
        M.standing(g, o);
      } else P.oturan(o);
      // ikinci kol
      let h2 = W.h2l || null;
      if (W.h2w) { const l = P.yerel(o, W.h2w[0], W.h2w[1]); h2 = [l[0], l[1]]; }
      if (h2) P.ek(o, () => { if (stand) M.kolInce(g, [-22, -284], h2, 24, [C.TURQ, C.TURQ_D]); else P.kol(30, -186, h2[0], h2[1], C.TURQ, C.TURQ_D, 36, 22); });
      // avuç (yanağı tutan el biraz büyük)
      if (W.h1w && W.fist1 < .5 && W.h2w) { const wp = P.dunya(o, h1[0], h1[1] + 5); P.el(wp[0], wp[1], 1.35); }
      // yumruklar
      if (W.fist1 > .5) { const wp = P.dunya(o, h1[0], h1[1] + 4); yumruk(wp[0], wp[1], sc * 1.05, .2 * (o.dir)); }
      if (W.fist2 > .5 && h2) { const wp = P.dunya(o, h2[0], h2[1]); yumruk(wp[0], wp[1], sc * 1.05, .2 * (o.dir)); }
      yuzEk(o, hy, { kulak: true, sw: W.sw, lit: W.lit, flash: W.flash, pembe: W.pembe, dis: W.dis });
      W.ear = P.dunya(o, -6, hy + 29); W.o = o;
    }

    // =====================================================================
    // IŞIK HÜZMESİ, HALKALAR, KAPANIŞ GÜNEŞİ (bahçe üstü)
    // =====================================================================
    const isiklar = (W, tt) => {
      const bk = prog(tt, T.yerim - .15, .35) * (1 - .45 * prog(tt, T.yerim + 1.5, 1.0));
      if (bk > 0 && W.ear) {
        const [ex, ey] = W.ear;
        g.save(); g.globalCompositeOperation = 'screen';
        const gr = g.createLinearGradient(330, 700, ex, ey);
        gr.addColorStop(0, `rgba(255,236,170,${.55 * bk})`); gr.addColorStop(1, `rgba(255,214,120,${.25 * bk})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(320, 690); g.lineTo(362, 684); g.lineTo(ex + 22, ey + 6); g.lineTo(ex - 22, ey - 4); g.closePath(); g.fill();
        g.restore();
        g.save(); g.globalAlpha = bk; g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(341, 688, 26, 10, .1, 0, TAU); g.fill(); g.restore();   // yaprak aralığındaki boşluk
        M.rings(g, ex, ey, sat(tt, T.yerim, 1.3), 18, 84);
        M.rings(g, ex, ey, sat(tt, T.sik + .05, 1.0), 14, 56);
      }
      // kapanış: güneş tacın içinden kilime yayılır
      const gs = prog(tt, c(16) - .3, 2.2);
      if (gs > 0) {
        g.save(); g.globalCompositeOperation = 'screen';
        for (let i = 0; i < 3; i++) {
          const x0 = 250 + i * 110, grd = g.createLinearGradient(x0, 640, x0 + 300, 1450);
          grd.addColorStop(0, `rgba(255,236,170,${.22 * gs})`); grd.addColorStop(1, `rgba(255,220,130,${.08 * gs})`);
          g.fillStyle = grd; g.beginPath(); g.moveTo(x0, 640); g.lineTo(x0 + 70, 640); g.lineTo(x0 + 420, 1480); g.lineTo(x0 + 250, 1480); g.closePath(); g.fill();
        }
        M.glow(g, 540, 1300, 430, .22 * gs);
        g.restore();
      }
    };

    const bahce = (g2, tt, cam) => {
      M.camera(g, { x: cam[0], y: cam[1], zoom: cam[2] });
      bahceDunya(tt);
      const W = bahcePlan(tt);
      isiklar(W, tt);
    };

    // =====================================================================
    // AVLU (B) — bebek ve yavru kedi
    // =====================================================================
    const avluCam = (tt) => tr([
      [B.k3, [735, 1560, 1.8]], [B.k3 + 1.0, [735, 1565, 1.85]],
      [16.45, [735, 1565, 1.85]], [16.95, [372, 1620, 2.2]], [17.75, [372, 1620, 2.25]],
      [B.k4 - .7, [540, 1100, 1.2]], [99, [540, 1100, 1.2]]], tt);
    const KAPI = [330, 420, 560, 1300];   // kemer: x, genişlik, tepe, taban (dünya)

    const kedi = (cx, cy, tt) => {
      const up = prog(tt, T.yavru - .05, .55), look = prog(tt, T.yavru + .35, .4);
      const u = .5 + .5 * Math.sin((tt - T.yavru) * 5.5), tailOn = sat(tt, T.yavru + .15, .3);
      g.save(); g.translate(cx, cy);
      const FUR = '#b9b1a5', FUR_D = '#8c8579';
      // kuyruk
      const tx = lerp(-92, -34, u * tailOn), ty = lerp(-66, -58, u * tailOn);
      g.lineCap = 'round';
      g.strokeStyle = C.INK; g.lineWidth = 12 * M.lwK + 3; g.beginPath(); g.moveTo(-40, -30); g.quadraticCurveTo(-96, -26, tx, ty); g.stroke();
      g.strokeStyle = FUR; g.lineWidth = 10 * M.lwK + 1; g.stroke();
      // gövde
      M.shape(g, M.P(p => p.ellipse(0, -30, 47, 29, 0, 0, TAU)), FUR, FUR_D, 2.6, 8);
      M.hiLine(g, q => { for (const x of [-22, -4, 14]) { q.moveTo(x, -52); q.lineTo(x + 3, -38); } }, 2, .6);
      // ön pati (kuyruğu yakalarken uzanır)
      const pawX = lerp(30, tx + 4, u * tailOn), pawY = lerp(-12, ty + 10, u * tailOn);
      M.shape(g, M.P(p => p.ellipse(pawX, pawY, 11, 8, 0, 0, TAU)), FUR, FUR_D, 2, 4);
      // baş
      const hx = 50, hy = -38 - 20 * up;
      M.shape(g, M.poly([[hx - 20, hy - 14], [hx - 12, hy - 40], [hx - 2, hy - 20]]), FUR, FUR_D, 2.2, 4);
      M.shape(g, M.poly([[hx + 2, hy - 20], [hx + 14, hy - 40], [hx + 20, hy - 12]]), FUR, FUR_D, 2.2, 4);
      M.shape(g, M.P(p => p.arc(hx, hy, 26, 0, TAU)), FUR, FUR_D, 2.6, 8);
      g.strokeStyle = C.INK; g.lineWidth = 2.2 * M.lwK; g.beginPath();
      if (up < .5) { g.moveTo(hx + 1, hy - 3); g.quadraticCurveTo(hx + 8, hy + 3, hx + 15, hy - 3); }
      else { g.fillStyle = C.INK; g.beginPath(); g.arc(hx + 9 + 3 * look, hy - 3, 2.8, 0, TAU); g.fill(); g.beginPath(); g.arc(hx - 4 + 3 * look, hy - 3, 2.6, 0, TAU); g.fill(); }
      g.fillStyle = '#d98a86'; g.beginPath(); g.moveTo(hx + 16 + 2 * look, hy + 4); g.lineTo(hx + 22 + 2 * look, hy + 6); g.lineTo(hx + 16 + 2 * look, hy + 10); g.closePath(); g.fill();
      g.strokeStyle = C.INK; g.lineWidth = 1.4; for (const dy of [-1, 3]) { g.beginPath(); g.moveTo(hx + 17, hy + dy + 6); g.lineTo(hx + 34, hy + dy + 6 - 3 + dy); g.stroke(); }
      g.restore();
    };
    const sepetOn = (cx, cy) => {
      const wall = M.P(p => { p.moveTo(cx - 128, cy - 6); p.quadraticCurveTo(cx - 118, cy + 42, cx - 78, cy + 50); p.lineTo(cx + 78, cy + 50); p.quadraticCurveTo(cx + 118, cy + 42, cx + 128, cy - 6); p.ellipse(cx, cy - 6, 128, 34, 0, 0, PI, false); p.closePath(); });
      M.shape(g, wall, '#c9a05a', '#8c6a2e', 3, 12);
      g.save(); g.clip(wall); g.strokeStyle = 'rgba(100,70,25,.55)'; g.lineWidth = 2 * M.lwK;
      for (let y = cy + 8; y < cy + 52; y += 11) { g.beginPath(); g.moveTo(cx - 130, y); g.lineTo(cx + 130, y); g.stroke(); }
      for (let x = cx - 120; x < cx + 125; x += 20) { g.beginPath(); g.moveTo(x, cy); g.lineTo(x + 6, cy + 52); g.stroke(); }
      g.restore();
      M.shape(g, M.P(p => p.ellipse(cx, cy - 6, 130, 34, 0, PI, TAU)), '#d9b66d', '#8c6a2e', 3, 8);   // ön kenar halkası (alt yarı, ön)
    };
    const avlu = (g2, tt) => {
      const cam = avluCam(tt);
      M.camera(g, { x: cam[0], y: cam[1], zoom: cam[2] });
      // duvar, kuşak
      g.fillStyle = M.PAT.ROSE; g.fillRect(-900, -600, 2900, 1960);
      M.shape(g, M.P(p => p.rect(-900, 400, 2900, 44)), C.TURQ, C.TURQ_D, 2.6, 6);
      for (let x = -880; x < 1900; x += 60) M.triad(g, x, 422, 3);
      // zemin (üstübeç karo)
      g.fillStyle = '#ddd2bb'; g.fillRect(-900, 1300, 2900, 1100);
      g.strokeStyle = 'rgba(120,100,78,.55)'; g.lineWidth = 2 * M.lwK; g.beginPath();
      for (let x = -900; x < 1900; x += 130) { g.moveTo(x, 1300); g.lineTo(x, 2400); }
      for (let y = 1300; y < 2400; y += 100) { g.moveTo(-900, y); g.lineTo(1900, y); }
      g.stroke();
      g.strokeStyle = C.INK; g.lineWidth = 3 * M.lwK; g.beginPath(); g.moveTo(-900, 1300); g.lineTo(1900, 1300); g.stroke();
      // kemerli kapı (A'ya açılan)
      M.shape(g, M.arch(KAPI[0] - 40, KAPI[1] + 80, KAPI[2] - 40, KAPI[3]), C.ROSE_D, null, 3);
      M.shape(g, M.arch(KAPI[0], KAPI[1], KAPI[2], KAPI[3]), '#3f5a46', '#2c4231', 3, 16);
      g.save(); g.clip(M.arch(KAPI[0], KAPI[1], KAPI[2], KAPI[3])); g.fillStyle = '#b4dcd6'; g.fillRect(KAPI[0], KAPI[2], KAPI[1], 330); g.fillStyle = C.SAGE; g.fillRect(KAPI[0], 1000, KAPI[1], 400); g.restore();
      M.shape(g, M.arch(KAPI[0], KAPI[1], KAPI[2], KAPI[3]), 'rgba(0,0,0,0)', null, 3.4);
      // sedir
      M.shape(g, M.P(p => p.rect(-120, 1190, 340, 110)), C.WOOD, C.WOOD_D, 3, 10);
      M.shape(g, M.P(p => p.rect(-130, 1160, 360, 40)), C.LAPIS, C.LAPIS_D, 2.6, 8);
      // oyun minderi
      M.shape(g, M.P(p => p.ellipse(640, 1612, 190, 46, 0, 0, TAU)), C.VERM, C.VERM_D, 3, 10);
      M.shape(g, M.P(p => p.ellipse(640, 1612, 128, 30, 0, 0, TAU)), C.SAFFRON, C.SAFFRON_D, 2.4, 6);
      M.pearls(g, 520, 1612, 760, 1612, 8, 2.4);
      // kedi sepeti + kedi
      const bx = 372, by = 1600;
      M.shape(g, M.P(p => p.ellipse(bx, by - 6, 130, 34, 0, 0, TAU)), '#8c6a2e', null, 3);   // sepet içi
      kedi(bx, by - 4, tt);
      sepetOn(bx, by);
      // bebek
      const bs = prog(tt, T.bebek - .1, .5);
      P.bebek({ x: 640, y: 1604, dir: 1, scale: 1.5, oturur: 1, kol: lerp(.3, 1, bs) + .08 * Math.sin(tt * 6) * bs, sway: .05 * Math.sin(tt * 4.2), tilt: .1 * bs, agiz: bs * (.5 + .5 * Math.sin(tt * 9)) });
      // kadın (eşikte çömelmiş)
      const sm = prog(tt, T.yavru + .3, .5);
      const wo = { x: 866, y: 1650, dir: -1, scale: .95, coat: C.TURQ, coatD: C.TURQ_D, sash: C.SAFFRON, longHair: HAIR_W, lean: .1 + .03 * Math.sin(tt * 2), tilt: .06,
        hand: [92, -34], gulus: .35 + .45 * sm, gulusAc: 0 };
      P.oturan(wo);
      P.ek(wo, () => P.kol(30, -186, 56, -30, C.TURQ, C.TURQ_D, 36, 22));
      for (const [lx, ly] of [[92, -29], [56, -30]]) { const wp = P.dunya(wo, lx, ly); yumruk(wp[0], wp[1], .9, -.2); }
      yuzEk(wo, -262, { kulak: true, sw: .07 * Math.sin(tt * 3), lit: 0, pembe: .8 });
    };

    // =====================================================================
    // KAMERALAR
    // =====================================================================
    const K1cam = (tt) => tr([
      [0, [558, 1172, 1.9]], [T.isir - .4, [558, 1172, 1.88]], [c(2) + .2, [540, 1175, 1.65]],
      [T.kyut - .6, [540, 1190, 1.4]], [c(3) - .3, [540, 1140, 1.15]], [B.k2 - .45, [540, 1100, 1.0]], [99, [540, 1100, 1.0]]], tt);
    // Ç3: madalyonun ekran yeri (540,1200) → sevgilinin yanağı aynı yerde, aynı büyüklükte
    const onS = (wx, wy, z, sx = 540, sy = 960) => [wx - (sx - 540) / z, wy - (sy - 960) / z, z];
    const K2cam = (tt) => tr([
      [B.k2, onS(HM[0], HM[1], 1.8, 540, 1200)], [B.k2 + .9, onS(HM[0], HM[1], 2.5, 540, 1010)], [T.kenet - .6, onS(HM[0], HM[1], 2.5, 540, 1010)],
      [T.kenet + .2, onS(420, 1152, 2.35, 540, 850)], [c(6) + 1.2, onS(430, 1152, 2.3, 540, 850)], [B.k3 + .5, onS(470, 1190, 1.5, 540, 920)], [99, onS(470, 1190, 1.5, 540, 920)]], tt);
    const K4cam = (tt) => tr([
      [B.k4 - .1, [540, 1232, 1.55]], [19.9, [560, 1220, 1.7]], [T.birak - .3, [575, 1215, 1.9]], [T.birak + .5, [600, 1195, 2.45]], [B.k5, [605, 1195, 2.5]]], tt);
    const K5cam = (tt) => tr([
      [B.k5, [495, 1150, 1.55]], [T.yuz + .8, [515, 1100, 1.5]], [T.sig - .3, [520, 1000, 1.5]], [T.sig + .5, [520, 920, 1.55]], [T.agz + .5, [520, 920, 1.55]],
      [T.agz + 2.2, [545, 1130, 1.6]], [c(12) - .2, [615, 1190, 2.1]], [T.yerim + .3, [630, 1195, 2.5]], [99, [632, 1197, 2.5]]], tt);
    const K6cam = (tt) => tr([
      [B.k6, [632, 1197, 2.45]], [T.yemek + .3, [630, 1195, 2.4]], [T.isirm, [628, 1195, 2.35]], [T.yanagi - .3, [626, 1200, 2.0]],
      [T.sik + .6, [626, 1210, 2.35]], [c(16) - .2, [620, 1200, 2.0]], [c(16) + 1.3, [570, 1150, 1.4]], [c(16) + 3.0, [540, 1040, 1.05]], [99, [540, 980, .98]]], tt);

    // dal silmesi (nar dalı soldan sağa yerine motorun yönüyle: sağdan sola geçer)
    const dalOn = (gg, x0, w) => {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); M.lwK = 1;
      g.fillStyle = C.LEAF; g.fillRect(x0 + 150, 0, w - 300, 1920);
      for (let y = -100; y < 2100; y += 210) { M.crown(g, x0 + 80, y, 150, 11 + y); M.crown(g, x0 + w - 80, y + 100, 150, 13 + y); }
      for (let i = 0; i < 6; i++) { const nx = x0 + 120 + (w - 240) * ((i * .37) % 1), ny = 300 + i * 280; M.shape(g, M.P(p => p.arc(nx, ny, 30, 0, TAU)), C.VERM, C.VERM_D, 2.6, 6); }
      g.restore();
    };

    // çerçeve: avlu kemeri (kamera son kadrajında)
    const kc = avluCam(99), z = kc[2];
    const sx = (x) => (x - kc[0]) * z + 540, sy = (y) => (y - kc[1]) * z + 960;
    const delik = M.arch(sx(KAPI[0]), KAPI[1] * z, sy(KAPI[2]), sy(KAPI[3]));
    const kutu = [sx(KAPI[0]), sy(KAPI[2]), KAPI[1] * z, sy(KAPI[3]) - sy(KAPI[2])];

    M.cekimler(g, t, [
      { a: 0, b: B.k2, ciz: (g, t) => bahce(g, t, K1cam(t)), gecis: { tur: 'esles' } },
      { a: B.k2, b: B.k3, ciz: (g, t) => bahce(g, t, K2cam(t)), gecis: { tur: 'silme', d: .9, on: dalOn } },
      { a: B.k3, b: B.k4, ciz: avlu, gecis: { tur: 'cerceve', d: .7, delik, kutu } },
      { a: B.k4, b: B.k5, ciz: (g, t) => bahce(g, t, K4cam(t)), gecis: { tur: 'kesme' } },
      { a: B.k5, b: B.k6, ciz: (g, t) => bahce(g, t, K5cam(t)), gecis: { tur: 'silme', d: .9, on: 'bulut' } },
      { a: B.k6, b: 99, ciz: (g, t) => bahce(g, t, K6cam(t)) },
    ]);
  },

  overlay(g, t, M) {
    // kartuş: "cute aggression" denince kalemle açılır, c4'ün sonunda kapanır (~5.5 sn)
    const a = M.k(2, 'kyut') - .2, b = M.c(4).son + .1;
    if (t >= a && t < b + .4) {
      const p = M.clamp((t - a) / .8), fade = 1 - M.clamp((t - b) / .4);
      g.save(); g.globalAlpha = fade;
      M.cartouche(g, [{ text: 'cute aggression', size: 64 }, { text: 'sevimli saldırganlık', italic: true, size: 38 }], p, 300, 170);
      g.restore();
    }
  },
};
