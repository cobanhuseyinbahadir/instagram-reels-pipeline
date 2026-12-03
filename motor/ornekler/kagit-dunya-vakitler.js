// Kâğıt Dünyası arka plan vakitleri: t'nin tam kısmı 0 gün, 1 akşam, 2 gece. Aynı sahne: ağaç, A ve B, kedi, köpek, kuş, kalp.
window.FILM = {
  style: 'minyatur', cerceve: false, duration: 3, fps: 30, seed: 5, subs: [],
  render(g, t, M) {
    const KD = window.KD, i = Math.floor(t), v = ['gun', 'aksam', 'gece'][i], tt = t;
    KD.arka(g, { vakit: v, t: tt }); KD.patika(g, { x: 540, sal: 70, renk: v === 'gece' ? '#B9AE8E' : v === 'aksam' ? '#E3C7A3' : '#EBDDB9' });
    [[110, 1230, 22], [985, 1215, 20], [175, 1660, 30], [930, 1680, 28]].forEach(([x, y, s], k) => KD.cicek(g, x, y, s, { seed: k }));
    const ag = KD.agac(g, 170, 1380, { s: 1.0, t: tt });
    KD.kus(g, ag.dal[0] - 36, ag.dal[1], { s: .85, t: tt });
    KD.yetiskin(g, 470, 1470, { kim: 'A', s: .9, dir: 1, don: .4, elR: 'serce', kolR: [62, -262], t: tt, seed: 1 });
    KD.yetiskin(g, 640, 1470, { kim: 'B', s: .9, dir: -1, don: .4, elL: 'serce', kolL: [62, -262], t: tt, seed: 2 });
    KD.kedi(g, 820, 1560, { s: .9, t: tt, dir: -1 });
    KD.kopek(g, 330, 1650, { s: .9, t: tt });
    KD.kalp(g, 555, 760, 30, { rot: .1 });
    KD.tonla(g, v, 1, tt);
  },
};
