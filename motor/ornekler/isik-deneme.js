// Hemdem Işık — örnek film (1 Aralık 2026). Sessiz, 12 sn, 3 çekim: oda (çerçeve) → benzetme → kapanış/kapak.
// Konu (örnek): kardeşle konuşmadan aynı odada oturmak. İlk el yapımı deneme: ../../tasarim/yeni-gorsel-deneme/film.js
//   node render.js ornekler/isik-deneme.js --still 2.5 --out kare.png
//   node render.js ornekler/isik-deneme.js --scale 0.5 --fps 24 --out onizleme.mp4
// Gerçek filmde altyazı `subs: 'ses'` ile sesten gelir; zamanlar M.c(n) / M.k(n, 'kelime') ile yazılır.
window.FILM = {
  style: 'isik', duration: 12, fps: 24, seed: 3,
  subs: [
    { a: .9, b: 3.7, text: 'Kardeşimle hiç konuşmadan saatlerce oturuyoruz.' },
    { a: 4.5, b: 5.9, text: 'Konuşmuyoruz bile.' },
    { a: 6.0, b: 7.7, text: 'Ama yalnız da değiliz.' },
  ],

  render(g, t, M, IS) {
    const { P, C, sh, glow, dark, koni, kisi, yumruk, ramp } = IS;
    const S = (...a) => sh(g, ...a);
    const nefes = Math.sin(t * 1.8) * .025;

    // ---------- 1. oda: danışman ve konuk, tavandan tek lamba ----------
    const oda = (g, u) => {
      S(P(p => p.rect(0, 0, 1080, 1250)), C.DUVAR, .22, .08, 0);
      S(P(p => p.rect(0, 1250, 1080, 670)), C.YER, .3, 0, 0);
      g.strokeStyle = IS.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1250); g.lineTo(1080, 1250); g.stroke();
      IS.pencere(g, 96, 520, 250, 360);
      S(P(p => p.rect(760, 600, 250, 16)), C.AHSAP, .25);
      [[772, 520, 26, '#7A3B2E'], [800, 530, 22, '#3F5A6B'], [824, 512, 30, '#B08A3E'], [856, 534, 20, '#5E6B4A']].forEach(([bx, by, bw, c]) => S(P(p => p.rect(bx, by, bw, 600 - by)), c, .25));
      S(P(p => p.ellipse(540, 1300, 390, 70, 0, 0, M.TAU)), '#7A3B30', .25, .08);
      S(P(p => p.ellipse(540, 1300, 330, 52, 0, 0, M.TAU)), '#8E4A36', .2, 0, 2);
      IS.koltuk(g, 300, 1070, 1.4, 1, '#4E6B6A', '#3C5554');
      kisi(g, 300, 1070, 1.4, 1, {
        ten: '#D9A27E', sac: '#2A211C', sacOn: 'kisa', ust: C.HARDAL, alt: '#3D4250', egim: -.08 + nefes,
        kol: [[10, -112], [30, -54], [78, -60]],
        elde(g, s) {
          yumruk(g, 84, -60, 13, '#D9A27E', s);
          sh(g, P(p => { p.moveTo(76, -104); p.lineTo(98, -104); p.quadraticCurveTo(88, -78, 96, -56); p.lineTo(78, -56); p.quadraticCurveTo(86, -78, 76, -104); p.closePath(); }), '#B5452A', .1, 0, 2);
          sh(g, P(p => p.ellipse(87, -54, 16, 4, 0, 0, M.TAU)), '#D8C9A8', .1, 0, 2);
        },
      });
      IS.danisman(g, 780, 1070);
      g.strokeStyle = IS.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(540, -200); g.lineTo(540, 470); g.stroke();
      S(P(p => { p.moveTo(490, 530); p.lineTo(590, 530); p.lineTo(565, 470); p.lineTo(515, 470); p.closePath(); }), '#C98F3A', .2);
      dark(g, 540, 1050, 260, 1050, .72);
      const L = ramp(u, .3, .9) * (.94 + .06 * Math.sin(t * 7) * Math.sin(t * 3.1));
      koni(g, 540, 530, 45, 540, 1310, 390, L);
      glow(g, 540, 540, 120, C.ISIK_A, .9 * L);
      glow(g, 540, 1290, 420, C.ISIK, .35 * L);
    };

    // ---------- 2. benzetme: sırt sırta, aradaki ışık ----------
    const sirt = (g, u) => {
      S(P(p => p.rect(0, 0, 1080, 1180)), C.DUVAR_K, .25, .1, 0);
      S(P(p => p.rect(0, 1180, 1080, 740)), C.YER_K, .32, 0, 0);
      g.strokeStyle = IS.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1180); g.lineTo(1080, 1180); g.stroke();
      IS.pencere(g, 290, 270, 500, 500, { yuvarlak: true, ay: [640, 420, 46] });
      S(P(p => p.ellipse(540, 1210, 330, 46, 0, 0, M.TAU)), '#5E4A6A', .25, .1);
      const s = 1.9, Y = 1215;
      kisi(g, 540 - 36 * s, Y, s, -1, {
        yer: true, ten: '#D59C78', sac: '#2B211B', sacOn: 'kisa', ust: C.MAVI, alt: '#56606F', egim: -.18 + nefes, basX: -4,
        kol: [[10, -112], [40, -78], [76, -126]],
        elde(g, s) {
          sh(g, P(p => { p.moveTo(52, -176); p.lineTo(82, -166); p.lineTo(86, -122); p.lineTo(58, -130); p.closePath(); }), C.KIRMIZI, .14, 0, 2);
          sh(g, P(p => { p.moveTo(82, -166); p.lineTo(108, -174); p.lineTo(110, -128); p.lineTo(86, -122); p.closePath(); }), '#C55A45', .14, 0, 2);
          yumruk(g, 80, -128, 12, '#D59C78', s);
        },
      });
      kisi(g, 540 + 36 * s, Y, s, 1, {
        yer: true, ten: '#E0AE8C', sac: '#5A3524', sacOn: 'uzun', ust: '#B8863A', alt: C.LILA, egim: .2 - nefes * .8, basX: -4,
        kol: [[10, -112], [40, -76], [74, -128]],
        elde(g, s) {
          sh(g, P(p => { p.moveTo(40, -150); p.lineTo(104, -160); p.lineTo(110, -124); p.lineTo(46, -114); p.closePath(); }), C.KREM, .1, 0, 2);
          g.strokeStyle = '#7A6A58'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(54, -140 + i * 8); g.quadraticCurveTo(76, -150 + i * 8, 98, -144 + i * 8); g.stroke(); }
          yumruk(g, 76, -126, 12, '#E0AE8C', s);
        },
      });
      const I = ramp(u, .8, 2.2), nab = 1 + .05 * Math.sin(t * 2.4);
      dark(g, 540, 1000, 120 + 120 * I, 760 + 240 * I, .86 - .06 * I);
      glow(g, 540, 990, 480 * I * nab, C.ISIK, .5 * I);
      glow(g, 540, 990, 150 * Math.max(.15, I) * nab, C.ISIK_C, .85 * Math.max(.2, I));
    };

    // ---------- 3. kapanış: iki bardak, birleşen buhar, kapak sorusu ----------
    const bardaklar = (g, u) => {
      S(P(p => p.rect(0, 0, 1080, 1260)), '#1A2136', .2, .12, 0);
      g.fillStyle = C.AY; g.beginPath(); g.arc(820, 640, 40, 0, M.TAU); g.fill();
      g.fillStyle = '#1A2136'; g.beginPath(); g.arc(840, 626, 36, 0, M.TAU); g.fill();
      [[0, 860, 170], [150, 780, 140], [270, 900, 180], [430, 820, 130], [540, 760, 170], [700, 880, 160], [840, 800, 150], [970, 900, 120]].forEach(([bx, by, bw], i) => {
        S(P(p => p.rect(bx, by, bw, 1260 - by)), i % 2 ? '#262B3A' : '#2B3040', .3, .12, 2);
        for (let wy = by + 30; wy < 1220; wy += 54) for (let wx = bx + 20; wx < bx + bw - 24; wx += 42) {
          const on = ((wx * 7 + wy * 13 + i * 31) % 100) < 14;
          g.fillStyle = on ? '#E9B25A' : '#1C2130'; g.fillRect(wx, wy, 18, 26);
          if (on) glow(g, wx + 9, wy + 13, 40, '#E9B25A', .25);
        }
      });
      S(P(p => { p.rect(0, -200, 1080, 2320); p.moveTo(60, 120); p.lineTo(60, 1260); p.lineTo(1020, 1260); p.lineTo(1020, 120); p.closePath(); }), '#3B3029', .3, .1);
      S(P(p => p.rect(530, 120, 20, 1140)), C.AHSAP_K, .25);
      S(P(p => p.rect(20, 1250, 1040, 60)), '#6A4E3A', .26);
      S(P(p => p.rect(40, 1310, 1000, 26)), '#4E3A2C', .3);
      const bardak = (cx, yb) => {
        S(P(p => p.ellipse(cx, yb + 4, 70, 14, 0, 0, M.TAU)), '#D9CBAA', .12);
        S(P(p => { p.moveTo(cx - 38, yb - 150); p.lineTo(cx + 38, yb - 150); p.quadraticCurveTo(cx + 12, yb - 80, cx + 32, yb); p.lineTo(cx - 32, yb); p.quadraticCurveTo(cx - 12, yb - 80, cx - 38, yb - 150); p.closePath(); }), 'rgba(220,230,235,.25)', 0, 0, 3);
        S(P(p => { p.moveTo(cx - 34, yb - 128); p.lineTo(cx + 34, yb - 128); p.quadraticCurveTo(cx + 12, yb - 76, cx + 30, yb - 4); p.lineTo(cx - 30, yb - 4); p.quadraticCurveTo(cx - 12, yb - 76, cx - 34, yb - 128); p.closePath(); }), C.CAY, .14, 0, 0);
        g.strokeStyle = 'rgba(255,240,220,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 22, yb - 120); g.quadraticCurveTo(cx - 8, yb - 80, cx - 20, yb - 20); g.stroke();
      };
      bardak(420, 1250); bardak(660, 1250);
      g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
      const buhar = (x0, faz) => {
        g.beginPath();
        for (let i = 0; i <= 60; i++) {
          const k = i / 60, y = 1090 - k * 560, m = Math.min(1, k * 1.6), merk = x0 + (540 - x0) * (1 - (1 - m) * (1 - m));
          const x = merk + Math.sin(k * 9 + faz * (1 - m) - t * 2.2) * 34 * (1 - k * .4);
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      };
      const B = ramp(u, .2, 1.6);
      for (const [w, a] of [[16, .12], [7, .35], [3, .7]]) { g.lineWidth = w; g.strokeStyle = `rgba(245,232,210,${a * B})`; buhar(420, 0); buhar(660, Math.PI); }
      g.restore();
      dark(g, 540, 1150, 220, 1100, .55);
      glow(g, 540, 1170, 380, '#F2A94A', .45);
    };

    IS.cekimler(g, t, [
      { a: 0, b: 4, ciz: oda, odak: [540, 1000] },
      { a: 4, b: 8, ciz: sirt, odak: [540, 1000] },
      { a: 8, b: 12, ciz: bardaklar, odak: [540, 1050] },
    ], { acilisKarart: true, kapanisKarart: true });
  },

  overlay(g, t, M, IS) {
    if (t >= 8) { IS.kapak(g, ['Yanında susabildiğin', 'biri var mı?'], IS.ramp(t, 9.4, .8)); IS.imza(g, .75 * IS.ramp(t, 9.4, .8)); }
  },
};
