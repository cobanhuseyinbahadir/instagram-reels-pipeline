// Kâğıt Dünyası parça denetimi: t'nin tam kısmı parçayı seçer (--still 0.5, 1.5, ...). Boş (nötr kâğıt) zeminde büyük ölçek.
//   0 A  1 B  2 A+B silüet  3 çocuk B  4 eller  5 ip  6 fotoğraf  7 okul yolu  8 telefon  9 entegre sahne (masa)
// Kare: node render.js ornekler/kagit-dunya-parcalar.js --still 0.5 --out ornekler/parca-denetimi/kd-0-A.png
window.FILM = {
  style: 'minyatur', cerceve: false, duration: 10, fps: 30, seed: 5, subs: [],
  render(g, t, M) {
    const KD = window.KD, W = 1080, H = 1920, i = Math.floor(t), tt = t % 1;
    const bg = () => { g.fillStyle = '#CFC6B2'; g.fillRect(0, 0, W, H); KD.zemin(g, 40, 120, 1000, 1700, '#E3D9C2', { seed: 9, amp: 2 }); };
    if (i === 9) {
      KD.masa(g); KD.lamba(g);
      const A = KD.yetiskin(g, 250, 1500, { kim: 'A', s: 1.05, dir: 1, bas: .05, don: -.3, elR: 'serce', kolR: [70, -240], seed: 1, t: 1 });
      const B = KD.yetiskin(g, 800, 1500, { kim: 'B', s: 1.05, dir: -1, don: -.2, elL: 'serce', kolL: [70, -240], seed: 2, t: 1 });
      KD.ip(g, A.serceR, B.serceL, { gevsek: 70, seed: 4 });
      KD.telefon(g, 560, 1000, { w: 190, h: 380, rot: -.1, ses: 1, t: 2.2 });
      KD.fotograf(g, 640, 440, { w: 400, h: 320, rot: .05 });
      KD.vinyet(g, 0);
      return;
    }
    bg();
    if (i === 0) KD.yetiskin(g, 540, 1750, { kim: 'A', s: 2.35, t: 1.2, bas: .12, don: .2, seed: 1 });
    if (i === 1) KD.yetiskin(g, 540, 1750, { kim: 'B', s: 2.4, t: 1.2, don: .2, seed: 2 });
    if (i === 2) {
      KD.yetiskin(g, 300, 1600, { kim: 'A', s: 1.75, t: 1.2, seed: 1, don: .3 });
      KD.yetiskin(g, 770, 1600, { kim: 'B', s: 1.75, t: 1.2, seed: 2, dir: -1, don: .3 });
      g.fillStyle = '#000'; g.globalAlpha = .001; g.fillRect(0, 0, 1, 1);
    }
    if (i === 3) {
      KD.yetiskin(g, 330, 1500, { kim: 'cocuk', s: 2.7, t: 1.2, seed: 3 });
      KD.yetiskin(g, 780, 1500, { kim: 'cocuk', s: 2.7, yur: 1.1, seed: 3, kolR: [60, -300], elR: 'kapali' });
    }
    if (i === 4) {
      KD.el(g, 200, 220, { ang: Math.PI / 2, tip: 'ac', s: 4, seed: 5 });
      KD.el(g, 540, 220, { ang: Math.PI / 2, tip: 'kapali', s: 4, seed: 6 });
      KD.el(g, 880, 220, { ang: Math.PI / 2, tip: 'serce', s: 4, seed: 7 });
      KD.ustEl(g, 420, 1050, { tip: 'ac', seed: 20 });
      KD.ustEl(g, 840, 1500, { tip: 'kapali', seed: 30 });
    }
    if (i === 5) {
      g.fillStyle = '#7B5337'; g.fillRect(40, 120, 1000, 1700);
      KD.ip(g, [150, 300], [930, 360], { gevsek: 0, w: 14, seed: 2 });
      KD.ip(g, [150, 620], [930, 700], { gevsek: 90, w: 14, seed: 3 });
      KD.ip(g, [150, 1000], [930, 1000], { gevsek: 0, w: 14, p: .45 });
      const kose = KD.ipKose(560, 1360, 70, -Math.PI * .5, Math.PI * .5, 8);
      KD.zemin(g, 480, 1290, 160, 140, '#EADFC4', { seed: 4 });
      KD.ip(g, [150, 1290], [930, 1430], { via: [[420, 1290], ...kose, [800, 1430]], gevsek: 22, w: 14, seed: 6 });
    }
    if (i === 6) {
      KD.fotograf(g, 540, 600, { w: 760, h: 620, rot: -.03, kam: 0, cocuk: { wx: 360, ph: .9 } });
      KD.fotograf(g, 540, 1400, { w: 520, h: 420, rot: .03 });
    }
    if (i === 7) KD.okulYol(g, 0, 0, { kam: tt < .5 ? 0 : 900, kivrim: 1700, ev: 1500, cocuk: { wx: tt < .5 ? 330 : 1250, ph: tt * 12 } });
    if (i === 8) { KD.telefon(g, 330, 700, { ses: 0 }); KD.telefon(g, 760, 1180, { w: 300, h: 600, rot: .1, ses: 1, t: 1.3 }); }
  },
};
