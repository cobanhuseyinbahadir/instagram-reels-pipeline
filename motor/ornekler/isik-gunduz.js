// Hemdem Işık — gündüz örneği (1 Aralık 2026). Tek kare, sessiz: sabah mutfağı, baba portakalın en güzel dilimini kızına uzatır.
// Gece zorunlu değil: vakit sahnenin duygusuna göre (IS.VAKIT). Bu kare Perşembe konusunun ("En güzel lokma senin") ilk görünüm denemesidir.
//   node render.js ornekler/isik-gunduz.js --still 2 --out kare.png
window.FILM = {
  style: 'isik', duration: 4, fps: 24, seed: 5,
  subs: [{ a: .5, b: 4, text: 'Portakalın en tatlı dilimini hep kızıma ayırıyorum.' }],

  render(g, t, M, IS) {
    const { P, C, sh, glow, kisi, yumruk } = IS, V = IS.VAKIT.sabah, TAU = M.TAU;
    const S = (...a) => sh(g, ...a);
    IS.cekimler(g, t, [{ a: 0, b: 4, odak: [540, 1050], ciz: (g, u) => {
      // duvar, yer
      S(P(p => p.rect(0, 0, 1080, 1330)), V.duvar, .14, 0, 0);
      S(P(p => p.rect(0, 1330, 1080, 600)), V.yer, .24, .06, 0);
      for (let x = -40; x < 1080; x += 130) { g.strokeStyle = 'rgba(60,40,25,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 1330); g.lineTo(x - 120, 1920); g.stroke(); }
      g.strokeStyle = IS.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1330); g.lineTo(1080, 1330); g.stroke();
      // pencere: sabah göğü, güneş, bulutlar
      IS.pencere(g, 120, 360, 420, 520, { vakit: 'sabah', cisim: [440, 470, 34], bulut: [[240, 560, .7], [420, 660, .5]], kayit: true });
      // raf: saksı ve kavanozlar
      S(P(p => p.rect(660, 560, 300, 14)), C.AHSAP, .25);
      S(P(p => { p.moveTo(690, 560); p.lineTo(750, 560); p.lineTo(742, 516); p.lineTo(698, 516); p.closePath(); }), '#B5603F', .2);
      for (const a of [-.8, -.3, .2, .7]) S(P(p => p.ellipse(720 + Math.sin(a) * 30, 490 - Math.cos(a) * 16, 11, 28, a, 0, TAU)), '#6E8B57', .2, 0, 2);
      [[800, 500, '#E3B65A'], [860, 510, '#C7654A'], [910, 495, '#8FA89A']].forEach(([x, y, c]) => { S(P(p => p.roundRect(x, y, 40, 560 - y, 6)), c, .2); S(P(p => p.rect(x - 2, y - 8, 44, 10)), '#7A6A58', .2, 0, 2); });
      // pencereden yere ve masaya düşen gün ışığı
      IS.gunIsigi(g, [[160, 1330], [520, 1330], [700, 1700], [300, 1700]], .55);
      IS.gunIsigi(g, [[560, 640], [700, 600], [700, 1000], [560, 1040]], .25);
      // sandalyeler (sade, yandan)
      const sandalye = (x, dir) => { g.save(); g.translate(x, 1150); g.scale(dir * 1.4, 1.4); const lw = 3 / 1.4;
        sh(g, P(p => p.rect(-64, -170, 14, 210)), '#8A5A3A', .25, 0, lw); sh(g, P(p => p.rect(-64, 0, 150, 16)), '#9C6A45', .25, 0, lw);
        sh(g, P(p => p.rect(-60, 16, 10, 120)), '#7A4E32', .2, 0, lw); sh(g, P(p => p.rect(72, 16, 10, 120)), '#7A4E32', .2, 0, lw); g.restore(); };
      sandalye(300, 1); sandalye(780, -1);
      // baba (58): kısa kır saç, bıyık yerine sade; elinde portakal dilimi, uzatıyor
      kisi(g, 300, 1150, 1.4, 1, {
        ten: '#C98E6A', sac: '#A7A39C', sacOn: 'kisa', ust: '#56708A', alt: '#4A4038', gozAcik: true, egim: .05 + Math.sin(t * 1.6) * .02,
        kol: [[10, -112], [48, -70], [118, -96]],
        elde(g, s) { yumruk(g, 122, -96, 12, '#C98E6A', s); },
      });
      // kız (yetişkin, ~28): uzun açık saç, kollar masada
      kisi(g, 780, 1150, 1.4, -1, {
        ten: '#E2AE8A', sac: '#4A2E22', sacOn: 'uzun', ust: '#C86B4A', alt: '#3E4A5A', egim: -.06,
        kol: [[10, -112], [34, -62], [92, -78]],
        elde(g, s) { yumruk(g, 96, -78, 12, '#E2AE8A', s); },
      });
      // masa (figürlerin önünde): üstte iki tabak, kabuklar
      S(P(p => p.rect(400, 1040, 280, 26)), '#B98457', .2);
      S(P(p => p.rect(420, 1066, 16, 264)), '#8A5A3A', .25); S(P(p => p.rect(644, 1066, 16, 264)), '#8A5A3A', .25);
      S(P(p => p.ellipse(470, 1036, 48, 9, 0, 0, TAU)), '#F2EEE4', .08, 0, 2);
      S(P(p => p.ellipse(612, 1036, 48, 9, 0, 0, TAU)), '#F2EEE4', .08, 0, 2);
      for (const [x, a] of [[455, -.4], [478, .3]]) S(P(p => p.ellipse(x, 1028, 12, 5, a, 0, TAU)), '#E8892C', .15, 0, 2);
      // portakal dilimi babanın elinde, ışık saçar
      const dx = 300 + 128 * 1.4, dy = 1150 - 112 * 1.4;
      const isik = .6 + .4 * IS.ramp(u, .6, 1.4);
      glow(g, dx + 14, dy - 2, 160 * isik, '#FFC768', .55 * isik);
      g.save(); g.translate(dx, dy); g.scale(2, 2); g.translate(-dx - 4, -dy + 12);
      S(P(p => { p.moveTo(dx - 4, dy + 8); p.quadraticCurveTo(dx + 14, dy - 34, dx + 40, dy + 2); p.closePath(); }), '#F29A2E', .1, 0, 1.4);
      g.strokeStyle = '#FFE3B0'; g.lineWidth = 1.2; for (const k of [.3, .55, .8]) { g.beginPath(); g.moveTo(dx + 18, dy + 4); g.lineTo(dx - 4 + 44 * k, dy + 6 - 30 * Math.sin(Math.PI * k)); g.stroke(); }
      g.restore();
      // sabah: çok hafif kenar koyuluğu
      IS.dark(g, 540, 1000, 400, 1200, V.karanlik);
    } }], { acilisKarart: true, kapanisKarart: true });
  },
};
