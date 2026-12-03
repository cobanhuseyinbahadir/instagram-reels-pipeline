// Kâğıt Dünyası: ağaç, kedi, köpek, kuş denetimi. t'nin tam kısmı: 0 ağaç, 1 kedi, 2 köpek, 3 kuş, 4 hepsi bir arada.
window.FILM = {
  style: 'minyatur', cerceve: false, duration: 5, fps: 30, seed: 5, subs: [],
  render(g, t, M) {
    const KD = window.KD, W = 1080, i = Math.floor(t), tt = t;
    const bos = () => { g.fillStyle = '#CFC6B2'; g.fillRect(0, 0, W, 1920); KD.zemin(g, 40, 120, 1000, 1700, '#E3D9C2', { seed: 9, amp: 2 }); };
    if (i < 4) bos();
    if (i === 0) { KD.agac(g, 380, 1650, { s: 1.4, t: tt }); KD.agac(g, 830, 1650, { s: .9, tur: 'cam' }); }
    if (i === 1) { KD.kedi(g, 420, 1650, { s: 2.6, t: tt }); }
    if (i === 2) { KD.kopek(g, 330, 1600, { s: 2.4, t: tt }); }
    if (i === 3) { KD.kus(g, 380, 700, { s: 3.2, t: tt }); KD.kus(g, 720, 1250, { s: 3.2, t: tt, ucus: true }); }
    if (i === 4) {
      KD.arka(g); KD.patika(g, { x: 560, sal: 70 });
      [[110, 1230, 22], [985, 1215, 20], [60, 1350, 18], [1020, 1370, 19], [175, 1660, 30], [930, 1680, 28]].forEach(([x, y, s], k) => KD.cicek(g, x, y, s, { seed: k }));
      const ag = KD.agac(g, 200, 1380, { s: 1.1, t: tt });
      KD.agac(g, 960, 1330, { s: .7, tur: 'cam' });
      KD.kus(g, ag.dal[0] - 40, ag.dal[1], { s: .9, t: tt, dir: 1 });
      KD.kedi(g, 430, 1470, { s: 1.2, t: tt });
      KD.kopek(g, 790, 1570, { s: 1.1, dir: -1, t: tt });
      KD.kus(g, 640, 640 + Math.sin(tt * 2) * 14, { s: 1.0, t: tt, ucus: true, dir: -1, renk: '#E3B98A' });
    }
  },
};
