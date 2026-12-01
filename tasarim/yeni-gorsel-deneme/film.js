// Yeni görsel dil denemesi (1 Aralık 2026). Sessiz, 3 kare: t 0–1 oda (çerçeve), 1–2 benzetme, 2–3 kapanış/kapak.
// İlke (1 Soru 1 Cevap incelemesinden): duyguyu yüz değil görsel benzetme taşır; koyu zemin + tek sıcak ışık;
// gravür gibi tarama dokusu; her sahne ayrı bir dünya. Örnek konu (olumlu): kardeşle konuşmadan aynı odada oturmak.
//   node render.js ../tasarim/yeni-gorsel-deneme/film.js --still 0.5 --out ../tasarim/yeni-gorsel-deneme/kare-1.png
window.FILM = {
  // 1 Aralık (2. tur): 12 sn hareketli deneme. 0–4 oda, 4–8 benzetme, 8–12 kapanış. Kamera yavaşça yaklaşır,
  // ışık açılır, buhar kıvrılır; çekimler arası kısa karartmalı kesme.
  style: 'minyatur', cerceve: false, duration: 12, fps: 24, seed: 3, subs: [],

  setup() {
    const tile = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
    let s = 11; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    this.R = R;
    // tarama: ince, hafif titrek eğik çizgiler (gravür)
    const hatch = (ang) => tile(160, 160, (q, w, h) => {
      q.strokeStyle = '#000'; q.lineCap = 'round';
      for (let i = -h; i < w + h; i += 7) {
        q.lineWidth = 1.1 + R() * .9; q.globalAlpha = .55 + R() * .45;
        q.beginPath();
        for (let y = -10; y <= h + 10; y += 16) {
          const x = i + y * ang + (R() - .5) * 1.4;
          y === -10 ? q.moveTo(x, y) : q.lineTo(x, y);
        }
        q.stroke();
      }
    });
    this.tile = tile;
    this.hA = hatch(.85); this.hB = hatch(-.85);
    this.grain = tile(256, 256, (q, w, h) => {
      for (let i = 0; i < 5000; i++) { q.fillStyle = R() < .5 ? 'rgba(255,240,210,.07)' : 'rgba(0,0,0,.10)'; q.fillRect(R() * w, R() * h, 1 + R() * 1.6, 1 + R() * 1.6); }
      q.strokeStyle = 'rgba(255,240,210,.05)'; q.lineWidth = 1;
      for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 9, y - 7); q.stroke(); }
    });
  },

  render(g, t) {
    const F = this, TAU = Math.PI * 2;
    if (!F.pA) { F.pA = g.createPattern(F.hA, 'repeat'); F.pB = g.createPattern(F.hB, 'repeat'); F.pG = g.createPattern(F.grain, 'repeat'); }
    const P = (f) => { const p = new Path2D(); f(p); return p; };
    const INK = '#121419';
    // çekim, çekim içi zaman, yumuşak rampa, kamera (yavaş yaklaşma)
    const shot = t < 4 ? 0 : t < 8 ? 1 : 2, u = t - shot * 4;
    const ramp = (a, d) => { const x = Math.max(0, Math.min(1, (u - a) / d)); return x * x * (3 - 2 * x); };
    const odak = [[540, 1000], [540, 1000], [540, 1050]][shot], z = 1 + .07 * ramp(0, 4);
    g.translate(odak[0], odak[1]); g.scale(z, z); g.translate(-odak[0], -odak[1]);
    const nefes = Math.sin(t * 1.8) * .025;
    // çekim sonu karartması (bir sonraki çekimin başında açılır)
    const karart = () => {
      const a = Math.max(0, 1 - u / .35, 1 - (4 - u) / .3);
      if (a > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(6,7,10,${a})`; g.fillRect(0, 0, 1080, 1920); g.restore(); }
    };

    // şekil: düz renk + tarama gölgesi + mürekkep kontur
    const sh = (path, col, ha = .16, cross = 0, lw = 3) => {
      g.fillStyle = col; g.fill(path);
      g.save(); g.clip(path);
      g.globalAlpha = ha; g.fillStyle = F.pA; g.fill(path);
      if (cross) { g.globalAlpha = cross; g.fillStyle = F.pB; g.fill(path); }
      g.restore();
      if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(path); }
    };
    // sıcak ışık: ekran (screen) karışımıyla yumuşak hale
    const glow = (x, y, r, col, a) => {
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    };
    // karanlık: ışık merkezinden uzaklaştıkça kararır
    const dark = (x, y, r0, r1, a) => {
      const gr = g.createRadialGradient(x, y, r0, x, y, r1);
      gr.addColorStop(0, 'rgba(8,9,14,0)'); gr.addColorStop(1, `rgba(8,9,14,${a})`);
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
    };
    const finish = () => {
      g.save(); g.globalAlpha = .07; g.fillStyle = F.pA; g.fillRect(0, 0, 1080, 1920); g.restore();
      g.fillStyle = F.pG; g.fillRect(0, 0, 1080, 1920);
    };
    const sub = (lines, y = 1330, gel = []) => {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 54px 'Nunito'`;
      lines.forEach((L, i) => {
        const yy = y + i * 70;
        g.globalAlpha = ramp(gel[i] ?? .4, .25);
        g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineJoin = 'round'; g.strokeText(L, 540, yy);
        g.fillStyle = '#FBF6EC'; g.fillText(L, 540, yy);
      });
      g.restore();
    };

    // ---- oturan figür (yandan). Yerel: kalça (0,0), yüz +x yönüne. o.yer: yerde oturur (dizler yukarıda)
    const kisi = (x, y, s, dir, o) => {
      g.save(); g.translate(x, y); g.scale(dir * s, s);
      const lw = 3 / s;
      const S = (p, c, ha = .16, cr = 0) => sh(p, c, ha, cr, lw);
      if (o.sacArka) S(o.sacArka, o.sac, .3);
      // bacaklar
      if (o.yer) {
        S(P(p => { p.moveTo(70, -112); p.quadraticCurveTo(100, -118, 100, -92); p.lineTo(116, -10); p.lineTo(88, -8); p.lineTo(70, -90); p.closePath(); }), o.alt, .34, .12);
        S(P(p => p.ellipse(110, -6, 28, 9, 0, 0, TAU)), '#2a2622', .2);
        S(P(p => { p.moveTo(-22, 0); p.lineTo(-16, -36); p.lineTo(64, -124); p.quadraticCurveTo(100, -132, 98, -98); p.lineTo(26, 0); p.closePath(); }), o.alt, .26);
      } else {
        S(P(p => { p.moveTo(-24, -30); p.lineTo(104, -27); p.quadraticCurveTo(124, -14, 110, 4); p.lineTo(-28, 4); p.closePath(); }), o.alt, .28);
        S(P(p => { p.moveTo(88, -8); p.lineTo(118, -8); p.lineTo(116, 118); p.lineTo(92, 118); p.closePath(); }), o.alt, .34, .12);
        S(P(p => p.ellipse(112, 124, 26, 9, 0, 0, TAU)), '#2a2622', .2);
      }
      // gövde
      S(P(p => { p.moveTo(-28, -128); p.quadraticCurveTo(-46, -60, -34, 0); p.lineTo(38, 0); p.quadraticCurveTo(44, -70, 30, -124); p.quadraticCurveTo(0, -142, -28, -128); p.closePath(); }), o.ust, .2);
      // boyun + baş
      S(P(p => p.rect(-6, -152, 18, 26)), o.ten, .1);
      const hx = 8 + (o.basX || 0), hy = -184 + (o.basY || 0);
      g.save(); g.translate(hx, hy); g.rotate(o.egim || 0);
      S(P(p => p.ellipse(0, 0, 33, 37, 0, 0, TAU)), o.ten, .08);
      if (o.sacOn) S(o.sacOn, o.sac, .3);
      // yüz: kapalı, huzurlu göz (yay) + küçük gülümseme
      g.strokeStyle = INK; g.lineWidth = 2.6 / s; g.lineCap = 'round';
      g.beginPath(); g.arc(16, -2, 6, .15 * Math.PI, .85 * Math.PI); g.stroke();
      if (o.gulum) { g.beginPath(); g.arc(20, 16, 7, .1 * Math.PI, .6 * Math.PI); g.stroke(); }
      if (o.gozluk) { g.beginPath(); g.arc(17, -2, 10, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(7, -3); g.lineTo(-14, -6); g.stroke(); }
      g.fillStyle = 'rgba(214,120,96,.35)'; g.beginPath(); g.arc(10, 10, 7, 0, TAU); g.fill();
      g.restore();
      // kol: omuzdan dirseğe, dirsekten ele (kalın kol, kalın kontur)
      const kol = (pts, w) => {
        g.lineCap = 'round'; g.lineJoin = 'round';
        const ciz = () => { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.stroke(); };
        g.strokeStyle = INK; g.lineWidth = w + 2 * lw; ciz();
        g.strokeStyle = o.ust; g.lineWidth = w; ciz();
      };
      kol(o.kol, 24);
      if (o.elde) o.elde();
      g.restore();
    };
    // kapalı el (başparmak yok, dört parmak çizgisi)
    const yumruk = (x, y, r, ten, s) => {
      const p = P(q => q.ellipse(x, y, r, r * .8, 0, 0, TAU)); sh(p, ten, .08, 0, 2.6 / s);
      g.strokeStyle = INK; g.lineWidth = 1.6 / s;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + r * .2, y - r * .5 + i * r * .45); g.lineTo(x + r * .8, y - r * .5 + i * r * .45); g.stroke(); }
    };

    // ===================== KARE 1: oda (çerçeve) =====================
    if (shot === 0) {
      g.fillStyle = '#2C303B'; g.fillRect(0, 0, 1080, 1920);
      sh(P(p => p.rect(0, 0, 1080, 1250)), '#30353F', .22, .08, 0);                     // duvar
      sh(P(p => p.rect(0, 1250, 1080, 670)), '#3A3633', .3, 0, 0);                       // zemin
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1250); g.lineTo(1080, 1250); g.stroke();
      // pencere: gece
      sh(P(p => p.rect(96, 520, 250, 360)), '#5B4A3A', .3);
      sh(P(p => p.rect(114, 538, 214, 324)), '#1B2440', .25, .15);
      g.fillStyle = '#E9DDBF'; g.beginPath(); g.arc(270, 600, 22, 0, TAU); g.fill();
      g.fillStyle = '#1B2440'; g.beginPath(); g.arc(282, 592, 20, 0, TAU); g.fill();
      for (const [sx, sy] of [[150, 580], [200, 650], [300, 700], [160, 760]]) { g.fillStyle = '#E9DDBF'; g.fillRect(sx, sy, 3, 3); }
      sh(P(p => p.rect(219, 538, 6, 324)), '#5B4A3A', .2, 0, 2);
      sh(P(p => p.rect(114, 696, 214, 6)), '#5B4A3A', .2, 0, 2);
      // sağda kitaplık rafı ve saksı
      sh(P(p => p.rect(760, 600, 250, 16)), '#5B4A3A', .25);
      [[772, 520, 26, '#7A3B2E'], [800, 530, 22, '#3F5A6B'], [824, 512, 30, '#B08A3E'], [856, 534, 20, '#5E6B4A']].forEach(([bx, by, bw, c]) => sh(P(p => p.rect(bx, by, bw, 600 - by)), c, .25));
      sh(P(p => { p.moveTo(930, 600); p.lineTo(990, 600); p.lineTo(982, 560); p.lineTo(938, 560); p.closePath(); }), '#A0543C', .2);
      for (const a of [-.9, -.4, .1, .6]) sh(P(p => p.ellipse(960 + Math.sin(a) * 30, 530 - Math.cos(a) * 18, 12, 30, a, 0, TAU)), '#556B4E', .25, 0, 2);
      // halı (ışığın düştüğü yer)
      sh(P(p => p.ellipse(540, 1300, 390, 70, 0, 0, TAU)), '#7A3B30', .25, .08);
      sh(P(p => p.ellipse(540, 1300, 330, 52, 0, 0, TAU)), '#8E4A36', .2, 0, 2);
      // koltuklar (yandan) + kişiler
      const koltuk = (x, dir, c, cD) => {
        g.save(); g.translate(x, 1070); g.scale(dir * 1.4, 1.4);
        const lw = 3 / 1.4;
        sh(P(p => p.roundRect(-78, -200, 46, 250, 16)), cD, .3, .1, lw);
        sh(P(p => p.roundRect(-78, 0, 196, 42, 12)), c, .26, 0, lw);
        sh(P(p => p.rect(-66, 42, 10, 90)), '#3A2B22', .2, 0, lw);
        sh(P(p => p.rect(100, 42, 10, 90)), '#3A2B22', .2, 0, lw);
        g.restore();
      };
      koltuk(300, 1, '#4E6B6A', '#3C5554');
      koltuk(780, -1, '#9A5338', '#7B4130');
      // konuk: 30'lu yaşlar, kısa saç, hardal kazak, elinde çay bardağı
      const konukSac = P(p => { p.moveTo(-34, -6); p.quadraticCurveTo(-40, -44, 0, -42); p.quadraticCurveTo(34, -44, 34, -14); p.quadraticCurveTo(10, -26, -8, -16); p.quadraticCurveTo(-20, -8, -34, -6); p.closePath(); });
      kisi(300, 1070, 1.4, 1, {
        ten: '#D9A27E', sac: '#2A211C', sacOn: konukSac, ust: '#C9963A', alt: '#3D4250', gulum: true, egim: -.08 + nefes,
        kol: [[10, -112], [30, -54], [78, -60]],
        elde() {
          yumruk(84, -60, 13, '#D9A27E', 1.4);
          // ince belli çay bardağı
          sh(P(p => { p.moveTo(76, -104); p.lineTo(98, -104); p.quadraticCurveTo(88, -78, 96, -56); p.lineTo(78, -56); p.quadraticCurveTo(86, -78, 76, -104); p.closePath(); }), '#B5452A', .1, 0, 2);
          sh(P(p => p.ellipse(87, -54, 16, 4, 0, 0, TAU)), '#D8C9A8', .1, 0, 2);
        },
      });
      // danışman: topuz, gözlük, teal bluz, dizinde defter
      const topuz = P(p => { p.ellipse(-26, -30, 16, 14, 0, 0, TAU); });
      const dSac = P(p => { p.moveTo(-34, 4); p.quadraticCurveTo(-40, -42, 2, -40); p.quadraticCurveTo(30, -40, 32, -18); p.quadraticCurveTo(6, -30, -12, -18); p.quadraticCurveTo(-26, -8, -34, 4); p.closePath(); });
      kisi(780, 1070, 1.4, -1, {
        ten: '#E2B394', sac: '#3B2A22', sacArka: null, sacOn: dSac, ust: '#3F7C77', alt: '#2E3550', gozluk: true, gulum: true, egim: .05,
        kol: [[10, -112], [24, -52], [70, -40]],
        elde() {
          sh(P(p => { p.moveTo(40, -46); p.lineTo(104, -54); p.lineTo(108, -30); p.lineTo(44, -24); p.closePath(); }), '#E8DCC0', .1, 0, 2);
          sh(P(p => p.ellipse(-24, -214, 16, 14, 0, 0, TAU)), '#3B2A22', .3, 0, 2);   // topuz
        },
      });
      // tavandan sarkan lamba + ışık konisi
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(540, 0); g.lineTo(540, 470); g.stroke();
      sh(P(p => { p.moveTo(490, 530); p.lineTo(590, 530); p.lineTo(565, 470); p.lineTo(515, 470); p.closePath(); }), '#C98F3A', .2);
      dark(540, 1050, 260, 1050, .72);
      const L = ramp(.3, .9) * (.94 + .06 * Math.sin(t * 7) * Math.sin(t * 3.1));   // lamba yanar, hafif titrer
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = L;
      const kon = g.createLinearGradient(0, 530, 0, 1320); kon.addColorStop(0, 'rgba(255,205,120,.32)'); kon.addColorStop(1, 'rgba(255,205,120,.04)');
      g.fillStyle = kon; g.beginPath(); g.moveTo(495, 530); g.lineTo(585, 530); g.lineTo(930, 1310); g.lineTo(150, 1310); g.closePath(); g.fill(); g.restore();
      glow(540, 540, 120, '#FFD58A', .9 * L);
      glow(540, 1290, 420, '#F2B04E', .35 * L);
      finish();
      sub(['Kardeşimle hiç konuşmadan', 'saatlerce oturuyoruz.'], 1330, [.9, 1.9]);
      karart();
      return;
    }

    // ===================== KARE 2: benzetme — sırt sırta, aradaki ışık =====================
    if (shot === 1) {
      g.fillStyle = '#23262F'; g.fillRect(0, 0, 1080, 1920);
      sh(P(p => p.rect(0, 0, 1080, 1180)), '#272B35', .25, .1, 0);
      sh(P(p => p.rect(0, 1180, 1080, 740)), '#2F2D2C', .32, 0, 0);
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1180); g.lineTo(1080, 1180); g.stroke();
      // büyük yuvarlak pencere, ay
      sh(P(p => p.arc(540, 520, 250, 0, TAU)), '#4A3D33', .3);
      sh(P(p => p.arc(540, 520, 226, 0, TAU)), '#18213A', .22, .14);
      g.fillStyle = '#EDE2C6'; g.beginPath(); g.arc(640, 420, 46, 0, TAU); g.fill();
      g.fillStyle = '#18213A'; g.beginPath(); g.arc(664, 404, 42, 0, TAU); g.fill();
      for (const [sx, sy] of [[420, 400], [470, 600], [600, 640], [380, 520], [560, 340]]) { g.fillStyle = '#EDE2C6'; g.fillRect(sx, sy, 4, 4); }
      // yer minderi
      sh(P(p => p.ellipse(540, 1210, 330, 46, 0, 0, TAU)), '#5E4A6A', .25, .1);
      // iki kardeş, sırt sırta (A sola bakar, kitap okur; B sağa bakar, eskiz defteri)
      const s = 1.9, Ax = 540 - 36 * s, Bx = 540 + 36 * s, Y = 1215;
      const sacK = P(p => { p.moveTo(-34, -4); p.quadraticCurveTo(-40, -44, 0, -42); p.quadraticCurveTo(34, -44, 34, -14); p.quadraticCurveTo(10, -26, -8, -16); p.quadraticCurveTo(-20, -8, -34, -4); p.closePath(); });
      const sacU = P(p => { p.moveTo(-36, 60); p.quadraticCurveTo(-46, -46, 0, -42); p.quadraticCurveTo(34, -42, 34, -12); p.quadraticCurveTo(8, -28, -10, -12); p.quadraticCurveTo(-18, 20, -14, 60); p.closePath(); });
      kisi(Ax, Y, s, -1, {
        yer: true, ten: '#D59C78', sac: '#2B211B', sacOn: sacK, ust: '#4F6E8C', alt: '#56606F', egim: -.18 + nefes, basX: -4, gulum: true,
        kol: [[10, -112], [40, -78], [76, -126]],
        elde() {
          sh(P(p => { p.moveTo(52, -176); p.lineTo(82, -166); p.lineTo(86, -122); p.lineTo(58, -130); p.closePath(); }), '#A8483A', .14, 0, 2);
          sh(P(p => { p.moveTo(82, -166); p.lineTo(108, -174); p.lineTo(110, -128); p.lineTo(86, -122); p.closePath(); }), '#C55A45', .14, 0, 2);
          yumruk(80, -128, 12, '#D59C78', s);
        },
      });
      kisi(Bx, Y, s, 1, {
        yer: true, ten: '#E0AE8C', sac: '#5A3524', sacOn: sacU, ust: '#B8863A', alt: '#6A5874', egim: .2 - nefes * .8, basX: -4, gulum: true,
        kol: [[10, -112], [40, -76], [74, -128]],
        elde() {
          sh(P(p => { p.moveTo(40, -150); p.lineTo(104, -160); p.lineTo(110, -124); p.lineTo(46, -114); p.closePath(); }), '#EAE0C8', .1, 0, 2);
          g.strokeStyle = '#7A6A58'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(54, -140 + i * 8); g.quadraticCurveTo(76, -150 + i * 8, 98, -144 + i * 8); g.stroke(); }
          yumruk(76, -126, 12, '#E0AE8C', s);
        },
      });
      // aradaki ışık: sırtların değdiği yerden doğan sıcak ışık
      // ışık sırtların değdiği yerden doğar ve büyür
      const I = ramp(.8, 2.2), nab = 1 + .05 * Math.sin(t * 2.4);
      dark(540, 1000, 120 + 120 * I, 760 + 240 * I, .86 - .06 * I);
      glow(540, 990, 480 * I * nab, '#F4B24A', .5 * I);
      glow(540, 990, 150 * Math.max(.15, I) * nab, '#FFE2A0', .85 * Math.max(.2, I));
      finish();
      sub(['Konuşmuyoruz bile.', 'Ama yalnız da değiliz.'], 1330, [.5, 2.1]);
      karart();
      return;
    }

    // ===================== KARE 3: kapanış / kapak — iki bardak, birleşen buhar =====================
    g.fillStyle = '#1F232C'; g.fillRect(0, 0, 1080, 1920);
    // dışarısı: gece şehri (pencere camının ardı)
    sh(P(p => p.rect(0, 0, 1080, 1260)), '#1A2136', .2, .12, 0);
    g.fillStyle = '#EDE2C6'; g.beginPath(); g.arc(820, 640, 40, 0, TAU); g.fill();
    g.fillStyle = '#1A2136'; g.beginPath(); g.arc(840, 626, 36, 0, TAU); g.fill();
    const binalar = [[0, 860, 170], [150, 780, 140], [270, 900, 180], [430, 820, 130], [540, 760, 170], [700, 880, 160], [840, 800, 150], [970, 900, 120]];
    binalar.forEach(([bx, by, bw], i) => {
      sh(P(p => p.rect(bx, by, bw, 1260 - by)), i % 2 ? '#262B3A' : '#2B3040', .3, .12, 2);
      for (let wy = by + 30; wy < 1220; wy += 54) for (let wx = bx + 20; wx < bx + bw - 24; wx += 42) {
        const on = ((wx * 7 + wy * 13 + i * 31) % 100) < 14;   // sabit (karede titremesin)
        g.fillStyle = on ? '#E9B25A' : '#1C2130'; g.fillRect(wx, wy, 18, 26);
        if (on) glow(wx + 9, wy + 13, 40, '#E9B25A', .25);
      }
    });
    // pencere çerçevesi ve pervaz
    sh(P(p => { p.rect(0, 0, 1080, 1920); p.moveTo(60, 120); p.lineTo(60, 1260); p.lineTo(1020, 1260); p.lineTo(1020, 120); p.closePath(); }), '#3B3029', .3, .1);
    sh(P(p => p.rect(530, 120, 20, 1140)), '#4A3C32', .25);
    sh(P(p => p.rect(20, 1250, 1040, 60)), '#6A4E3A', .26);
    sh(P(p => p.rect(40, 1310, 1000, 26)), '#4E3A2C', .3);
    // iki ince belli çay bardağı
    const bardak = (cx, yb) => {
      sh(P(p => p.ellipse(cx, yb + 4, 70, 14, 0, 0, TAU)), '#D9CBAA', .12);
      sh(P(p => { p.moveTo(cx - 38, yb - 150); p.lineTo(cx + 38, yb - 150); p.quadraticCurveTo(cx + 12, yb - 80, cx + 32, yb); p.lineTo(cx - 32, yb); p.quadraticCurveTo(cx - 12, yb - 80, cx - 38, yb - 150); p.closePath(); }), 'rgba(220,230,235,.25)', 0, 0, 3);
      sh(P(p => { p.moveTo(cx - 34, yb - 128); p.lineTo(cx + 34, yb - 128); p.quadraticCurveTo(cx + 12, yb - 76, cx + 30, yb - 4); p.lineTo(cx - 30, yb - 4); p.quadraticCurveTo(cx - 12, yb - 76, cx - 34, yb - 128); p.closePath(); }), '#B4471F', .14, 0, 0);
      g.strokeStyle = 'rgba(255,240,220,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 22, yb - 120); g.quadraticCurveTo(cx - 8, yb - 80, cx - 20, yb - 20); g.stroke();
    };
    bardak(420, 1250); bardak(660, 1250);
    // buhar: iki iplik yükselir, sarmaşır, tek ipliğe döner
    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
    const buhar = (x0, faz) => {
      g.beginPath();
      for (let i = 0; i <= 60; i++) {
        const k = i / 60, y = 1090 - k * 560;
        const m = Math.min(1, k * 1.6), merk = x0 + (540 - x0) * (1 - (1 - m) * (1 - m));
        const x = merk + Math.sin(k * 9 + faz * (1 - m) - t * 2.2) * 34 * (1 - k * .4);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    };
    const B = ramp(.2, 1.6);
    for (const [w, a] of [[16, .12], [7, .35], [3, .7]]) { g.lineWidth = w; g.strokeStyle = `rgba(245,232,210,${a * B})`; buhar(420, 0); buhar(660, Math.PI); }
    g.restore();
    dark(540, 1150, 220, 1100, .55);
    glow(540, 1170, 380, '#F2A94A', .45);
    finish();
    // kapak yazısı (güvenli bant y 300–470)
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalAlpha = ramp(1.4, .8);
    g.font = `600 78px 'Fraunces Variable'`;
    for (const [L, yy] of [['Yanında susabildiğin', 330], ['biri var mı?', 430]]) {
      g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineJoin = 'round'; g.strokeText(L, 540, yy);
      g.fillStyle = '#FBF1DC'; g.fillText(L, 540, yy);
    }
    g.font = `italic 500 34px 'Fraunces Variable'`; g.fillStyle = 'rgba(251,241,220,.75)'; g.fillText('hemdem', 540, 1500);
    g.restore();
    karart();
  },
};
