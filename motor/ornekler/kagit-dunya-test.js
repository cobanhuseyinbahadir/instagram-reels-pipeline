// Kâğıt Dünyası kısa test videosu (6 sn): 0–3 sn çocuk okul çıkışında yürür, kamera paralaksla izler; 3–6 sn masada iki yetişkin ve ip çizilir, gevşek pay çözülür.
// Video: node render.js ornekler/kagit-dunya-test.js --scale 0.5 --fps 24 --out ornekler/parca-denetimi/kagit-dunya-test.mp4
window.FILM = {
  style: 'minyatur', cerceve: false, duration: 6, fps: 30, seed: 5, subs: [],
  render(g, t, M) {
    const KD = window.KD, W = 1080, H = 1920, ease = KD.ease, lerp = KD.lerp;
    if (t < 3) {
      const u = t / 3, wx = lerp(300, 1500, ease(u)), kam = wx - 380;
      KD.okulYol(g, 0, 0, { kam, kivrim: 1700, ev: 1500, cocuk: { wx, ph: t * 9.5, t, canta: 1 } });
      return;
    }
    const s = t - 3;
    KD.masa(g); KD.lamba(g);
    const mesafe = lerp(0, 90, ease((s - 1.6) / 1.2));
    const A = KD.yetiskin(g, 270 - mesafe * .5, 1500, { kim: 'A', s: 1.05, dir: 1, bas: .06, don: -.3, elR: 'serce', kolR: [64, -250], seed: 1, t });
    const B = KD.yetiskin(g, 810 + mesafe * .5, 1500, { kim: 'B', s: 1.05, dir: -1, don: -.2, elL: 'serce', kolL: [64, -250], egim: ease((s - 2.8) / 1) * -.04, seed: 2, t });
    KD.ip(g, A.serceR, B.serceL, { p: ease((s - .5) / 1.1), gevsek: lerp(110, 30, ease((s - 1.6) / 1.2)), seed: 4, gunes: ease((s - .8) / .8) });
    KD.telefon(g, 540, 900, { w: 190, h: 380, rot: -.1, ses: ease(s / .5), t });
    KD.vinyet(g, t);
  },
};
