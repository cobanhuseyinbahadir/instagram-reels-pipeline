// konuk çeşitliliği denemesi (yasli) — yalnızca görünüm, sentetik tek cümle.
window.FILM = {
  style: 'kesik-kagit', kapanis: 2.5, seed: 27, duration: 15,
  cumleler: [{ no: 1, konusmaci: 'danisman', bas: 20, son: 21, kelimeler: [] }],
  konuk: { ad: 'Nuri', cinsiyet: 'erkek', ten: 'acik', yuz: 'kare-cene',
    sac: { stil: 'kisa', renk: '#8A8A88', beyaz: 'yaygin', beyazRenk: '#F2F0EA' }, yasCizgi: 'belirgin', burun: 'kemerli', kas: 'kalin', kasRenk: '#6A6A68',
    ust: { tur: 'gomlek', renk: '#6E8B9A', kol: 'uzun' }, alt: { tur: 'pantolon', renk: '#8B7A5E', kesim: 'bol' }, ayakkabi: '#4A3020',
    aksesuar: ['gozluk', 'sakal-dolgun'], gozlukTur: 'yarim', kilRenk: '#CFCDC6', poz: 'rahat', agiz: 'duz' },
  plan: [
    { t0: 0, kadraj: 'genis', gecis: 'kesme', yaklas: .02 },
    { t0: 1.2, kadraj: 'konuk-yakin', gecis: 'kesme' },
  ],
};
