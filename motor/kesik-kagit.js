// Hemdem v2 — Kesik Kâğıt (cut-out collage) stili. (24 Kasım 2026)
// Film dosyasında `style: 'kesik-kagit'`. Sabit terapi odası + sabit kadın danışman + her videoda yeni (parametreli) konuk.
// Çizim yolu: oda, koltuklar, gövdeler ve kafalar SVG olarak (yırtık kenar + gölge filtreleriyle) bir kez büyük çözünürlükte
// tuvale çevrilir (setup); her karede yalnızca kamera, kafa/ağız/göz/kol parçaları çizilir. Böylece kâğıt görünümü kareler arası sabit,
// kare başı maliyeti düşük kalır. Altyazı bandı, kartuş ve Instagram maskesi minyatür motoruyla ortaktır (M.drawSubs vb.).
// Referans: tasarim/cutout-deneme/oda-frontal.html (renk ve ölçüler oradan taşındı). Kılavuz: motor/README.md → "Kesik Kâğıt (v2)".
(function () {
  const M = window.M, W = 1080, H = 1920;
  const KK = window.KK = {};
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const easeOut = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  // ---------- renkler ----------
  const COL = {
    siyah: '#1E1612', 'koyu-kahve': '#3B2416', kahve: '#5A3A22', kestane: '#7A4A2A', sari: '#D9B26A', kizil: '#B5532F', gri: '#9A9A98', beyaz: '#E6E1D6',
    bordo: '#6B1F2E', 'koyu-bordo': '#5A1A28', 'koyu-gri': '#3C3F46', 'acik-gri': '#B9B7B0', lacivert: '#2F4F6B', 'koyu-mavi': '#2B3F5C', yesil: '#3E8E6B', 'koyu-yesil': '#2F6B4E',
    krem: '#F1E6C8', 'tisort-beyaz': '#F5EEDC', hardal: '#D9A441', turuncu: '#C2603A', pembe: '#D98A8A', mor: '#6B4A7A', bej: '#CDB48C', siyahlik: '#25232A', erik: '#5E2A47', 'acik-gri-keten': '#BDBAB0', 'zeytin-keten': '#626B3C', gumus: '#DAD8D3', kehribar: '#C98A2E', 'canta-kahve': '#6B4226', 'toz-pembe': '#CB949A', 'kargo-siyah': '#27242B', 'spor-beyaz': '#F4F1EA',
  };
  const col = (c, d) => (c == null ? d : (COL[c] || c));
  const TEN = { acik: '#F0C4A0', bugday: '#E8B48C', esmer: '#C98E64', koyu: '#9A6444' };
  const shade = (hex, k = .85) => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  };

  // ---------- SVG ortak ----------
  const DEFS = `<defs>
  <filter id="paper" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="1" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feDropShadow in="d" dx="5" dy="8" stdDeviation="5" flood-color="#2a1408" flood-opacity="0.38"/>
  </filter>
  <filter id="flat" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="8" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0 0.08  0 0 0 0.55 -0.18"/>
  </filter>
  <radialGradient id="glow"><stop offset="0" stop-color="#FFE9A6" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A6" stop-opacity="0"/></radialGradient>
</defs>`;
  const PG = (inner) => `<g filter="url(#paper)">${inner}</g>`;
  const svgOf = (inner, box, S) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(box[2] * S)}" height="${Math.ceil(box[3] * S)}" viewBox="${box.join(' ')}">${DEFS}${inner}</svg>`;
  const raster = (inner, box, S) => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.ceil(box[2] * S); c.height = Math.ceil(box[3] * S);
      const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, 0, 0, c.width, c.height);
      res({ c, x: box[0], y: box[1], w: box[2], h: box[3] });
    };
    img.onerror = () => rej(new Error('Kesik kâğıt katmanı çizilemedi'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(inner, box, S));
  });

  // ---------- eller (el kuralı: açık elde 5 parmak; kapalı elde başparmak çizilmez; daire el yok) ----------
  // (x,y) = bileğin merkezi; parmaklar -y yönünde; rot derece; mirror aynalar
  function hand5(x, y, rot, mirror, s, SK, SL) {
    const fing = [[-13.5, -8, 26], [-4.5, -3, 31], [4.5, 3, 28], [13.5, 8, 22]].map(f =>
      `<rect x="${f[0] - 4.5}" y="${-34 - f[2]}" width="9" height="${f[2] + 8}" rx="4.5" fill="${SK}" stroke="${SL}" stroke-width="1.3" transform="rotate(${f[1]} ${f[0]} -30)"/>`).join('');
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${mirror ? -s : s} ${s})">
      <rect x="-8" y="-24" width="16" height="32" rx="8" fill="${SK}" stroke="${SL}" stroke-width="1.5" transform="translate(-19 -12) rotate(-42 0 0)"/>
      <rect x="-19" y="-42" width="38" height="44" rx="15" fill="${SK}"/>${fing}
      <rect x="-17" y="-42" width="34" height="14" rx="7" fill="${SK}"/></g>`;
  }
  // kapalı / tutan el: dört parmak çizgisi (üç ince ayırıcı), başparmak yok
  function fist5(x, y, rot, mirror, s, SK, SL) {
    const lines = [-11, 0, 11].map(lx => `<path d="M${lx} -13 v18" stroke="${SL}" stroke-width="2" stroke-linecap="round" fill="none"/>`).join('');
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${mirror ? -s : s} ${s})"><rect x="-22" y="-15" width="44" height="32" rx="14" fill="${SK}"/>${lines}</g>`;
  }
  const arm = (pts, c, w = 44) => `<path d="M${pts.map(p => p.join(' ')).join(' L')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // kısa kollu: ten renkli ön kol + kısa kol ağzı
  function armKol(pts, kol, c, ten) {
    if (kol !== 'kisa') return arm(pts, c);
    const [a, b] = pts, m = [a[0] + (b[0] - a[0]) * .62, a[1] + (b[1] - a[1]) * .62];
    return arm(pts, ten, 36) + arm([a, m], c, 46);
  }

  // ---------- sabit oda ----------
  function roomSVG() {
    let s = 7; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const cols = ['#3B6E85', '#C2603A', '#EBD9B0', '#4A7F94', '#B5532F', '#3E8E6B', '#F1E3C0', '#2F4F6B', '#D9A441'];
    let books = '';
    [[490, 170], [680, 160], [866, 170]].forEach(([base, h]) => {
      let x = 58;
      while (x < 406) {
        const w = 22 + Math.floor(r() * 24), hh = h * .6 + r() * h * .34;
        if (x + w > 412) break;
        books += `<rect x="${x}" y="${base - hh}" width="${w}" height="${hh}" fill="${cols[Math.floor(r() * cols.length)]}"/><rect x="${x + 4}" y="${base - hh + 14}" width="${w - 8}" height="5" fill="#F5EBD0" opacity=".6"/>`;
        x += w + 2;
      }
    });
    return `
<rect width="1080" height="1300" fill="#D9A441"/>
<rect y="1262" width="1080" height="46" fill="#5E2F17"/>
<rect y="1300" width="1080" height="620" fill="#7B3F1E"/>
<rect y="1300" width="1080" height="26" fill="#6A3418"/>
${PG(`<ellipse cx="540" cy="1650" rx="520" ry="135" fill="#3F6E78"/><ellipse cx="540" cy="1650" rx="470" ry="110" fill="none" stroke="#EBD9B0" stroke-width="6" stroke-dasharray="22 14"/>`)}
${PG(`<rect x="630" y="210" width="360" height="440" fill="#F1E3C0"/><rect x="654" y="234" width="312" height="392" fill="#29476B"/><circle cx="850" cy="370" r="74" fill="#F0D98C"/>
<rect x="654" y="424" width="312" height="22" fill="#F1E3C0"/><rect x="799" y="234" width="22" height="392" fill="#F1E3C0"/><rect x="610" y="650" width="400" height="28" fill="#E8D6A8"/>`)}
${PG(`<rect x="470" y="400" width="120" height="150" fill="#F1E3C0"/><rect x="484" y="414" width="92" height="122" fill="#4A7F94"/><circle cx="530" cy="470" r="26" fill="#C2603A"/><rect x="500" y="505" width="60" height="18" fill="#EBD9B0"/>`)}
${PG(`<rect x="30" y="280" width="410" height="1010" fill="#7A4423"/><rect x="52" y="302" width="366" height="570" fill="#4E2A14"/>
<rect x="44" y="490" width="382" height="18" fill="#8B5129"/><rect x="44" y="680" width="382" height="18" fill="#8B5129"/><rect x="44" y="866" width="382" height="22" fill="#8B5129"/>${books}
<path d="M356 680 q-22 -10 -16 -50 q2 -22 16 -30 q14 8 16 30 q6 40 -16 50z" fill="#EBD9B0"/>
<rect x="52" y="888" width="178" height="388" fill="#8B5129"/><rect x="240" y="888" width="178" height="388" fill="#8B5129"/>
<rect x="68" y="906" width="146" height="352" fill="#7A4423"/><rect x="256" y="906" width="146" height="352" fill="#7A4423"/>
<circle cx="200" cy="1080" r="9" fill="#EBD9B0"/><circle cx="270" cy="1080" r="9" fill="#EBD9B0"/>`)}
${PG(`<path d="M150 280 q-6 -70 -50 -110 q50 10 60 70 q10 -60 60 -90 q-30 60 -30 130z" fill="#3E8E6B"/><path d="M100 280 h80 l-8 -40 h-64z" fill="#C46A3C"/>`)}
<circle cx="1010" cy="860" r="260" fill="url(#glow)"/>
${PG(`<rect x="1004" y="900" width="14" height="760" fill="#5E2F17"/><ellipse cx="1011" cy="1665" rx="52" ry="12" fill="#5E2F17"/><path d="M950 900 L972 780 L1050 780 L1072 900z" fill="#F3DFA3"/>`)}
${PG(`<ellipse cx="540" cy="1510" rx="50" ry="14" fill="#8B5129"/><rect x="532" y="1510" width="16" height="140" fill="#5E2F17"/><ellipse cx="540" cy="1655" rx="38" ry="10" fill="#5E2F17"/>
<rect x="500" y="1456" width="50" height="46" rx="8" fill="#EBD9B0"/><path d="M514 1456 q6 -30 16 -4 q4 -14 10 4z" fill="#FFF8E5"/><rect x="558" y="1460" width="28" height="42" rx="6" fill="#C2603A"/>
<path d="M566 1450 q-8 -18 2 -28 M578 1450 q-8 -18 2 -28" stroke="#F1E3C0" stroke-width="6" fill="none" stroke-linecap="round"/>`)}`;
  }

  // ---------- konuk ----------
  const mix = (a, b, t) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), f = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t); return '#' + [16, 8, 0].map(s => f(s).toString(16).padStart(2, '0')).join(''); };
  // yüz şekilleri (yerel koordinat: kafa merkezi 0,0). el(attr) = yüz silüeti elemanı; gx/gy = göz x/y; my = ağız y;
  // ear = kulak merkezi; ck = yanak allığı; fw = alın hizasında (y≈-20) yarı genişlik; ty = tepe y (saç stilleri buna göre oturur)
  const YUZ = {
    'yuvarlak': { el: (a) => `<circle cx="0" cy="0" r="58" ${a}/>`, gx: 20, gy: 10, my: 46, ear: [58, 10], ck: [38, 32], fw: 54, ty: -58, cy: 58 },
    'oval-uzun': { el: (a) => `<ellipse cx="0" cy="5" rx="51" ry="65" ${a}/>`, gx: 18, gy: 10, my: 53, ear: [51, 11], ck: [34, 38], fw: 47, ty: -60, cy: 70 },
    'kare-cene': { el: (a) => `<path d="M-58 -6 C-58 -44 -34 -58 0 -58 C34 -58 58 -44 58 -6 L58 34 Q58 62 30 62 L-30 62 Q-58 62 -58 34z" ${a}/>`, gx: 21, gy: 9, my: 47, ear: [58, 12], ck: [41, 30], fw: 57, ty: -58, cy: 62 },
    'ucgen-cene': { el: (a) => `<path d="M-58 -8 C-58 -44 -34 -58 0 -58 C34 -58 58 -44 58 -8 C58 20 34 52 12 64 Q0 68 -12 64 C-34 52 -58 20 -58 -8z" ${a}/>`, gx: 21, gy: 8, my: 46, ear: [58, 6], ck: [40, 27], fw: 55, ty: -58, cy: 66 },
    'genis-yanak': { el: (a) => `<ellipse cx="0" cy="4" rx="65" ry="55" ${a}/>`, gx: 24, gy: 8, my: 44, ear: [65, 10], ck: [46, 29], fw: 59, ty: -52, cy: 59 },
  };
  // Parametreler (film.konuk):
  //  cinsiyet: 'erkek'|'kadin'   ten: 'acik'|'bugday'|'esmer'|'koyu' ya da #hex
  //  yuz: 'yuvarlak' (varsayılan, eski kafa) | 'oval-uzun' | 'kare-cene' | 'ucgen-cene' | 'genis-yanak'   (kafa/çene silüeti; göz, kaş, ağız, kulak şekle göre yerleşir)
  //  sac: { stil: 'kisa'|'kisa-dagin'|'kisa-duzgun-dagin'|'kisa-kivircik'|'kisa-yan-kisa'|'yandan-ayrik'|'arkaya-tarali'|'kare'|'uzun'|'kivircik'|'topuz'|'kel', renk }   (kadın varsayılan: 'uzun' açık saç; başörtüsü yok)
  //  ust: { tur: 'tisort'|'kazak'|'kapusonlu'|'bomber'|'gomlek'|'bluz'|'elbise'|'tulum', renk, ic (bomber altı / tulum altındaki tişört), kol: 'uzun'|'kisa', dugme (tulum askı düğmesi) }
  //  30 Kasım: ust.desen 'kareli' + ust.desenRenk (isteğe bağlı; ekose, renk = zemin, desenRenk = bantlar; yalnız gömlek/tişört gibi düz gövdelerde denendi)
  //  yüz kılı: aksesuar 'biyik' | 'sakal-kisa' (renk: kilRenk, varsayılan saç rengi)
  //  alt: { tur: 'pantolon'|'etek', renk, corap, bacak: 'ayri'|'eski' }  (erkekte pantolon = iki ayrı bacak; kadın pantolonu için bacak:'ayri' isteğe bağlı)
//  bacakSallan: true (sağ baldır hafifçe sallanır; yalnızca ayrı bacakta)   ayakkabi: renk   corapAlt: renk (isteğe bağlı; bacağın alt ucunu boyar, ayakkabi ile birlikte çorap görünümü)
  //  28 Kasım (hepsi isteğe bağlı): sac.stil 'geri-dalgali', sac.beyaz 'sakak'|'yaygin', yasCizgi 'hafif'|'orta'|'belirgin', burun, kas 'kalin'|'ince-kavis'|'yay'|'dusuk-dis' (+kasRenk), aksesuar 'sakal-dolgun'|'keci'|'biyik-kalin', gozlukTur 'yarim'|'oval'|'ince'|'kalin-kare'|'ince-kare' (+gozlukRenk), alt.kesim 'duz'|'dar'|'bol'|'klasik' (yeni pantolon; verilmezse eski)
  //  aksesuar: ['kulaklik-boyun','kulaklik-kulak','telefon-diz','okul-cantasi-yer','gozluk','kupe','atki']   (atki rengi: atkiRenk)
  //  poz: 'rahat' | 'one-egik' (öne eğik, dirsekler dizde) | 'cokuk' | 'cepte' (çökük + eller ön cepte, kollar gövdeye yakın, el çizilmez)   kas: 'duz'|'kaygili'   agiz: 'duz'|'dusuk'|'gulumse' (dinlenme ağzı)
  function konukNormalize(k = {}) {
    const kadin = k.cinsiyet === 'kadin';
    const ten = TEN[k.ten] || k.ten || TEN.bugday;
    const sac = Object.assign({ stil: kadin ? 'uzun' : 'kisa', renk: 'koyu-kahve' }, k.sac || {});
    const ust = Object.assign({ tur: 'tisort', renk: kadin ? 'yesil' : 'koyu-yesil', kol: 'uzun', ic: 'tisort-beyaz' }, k.ust || {});
    const alt = Object.assign({ tur: kadin ? 'pantolon' : 'pantolon', renk: 'lacivert' }, k.alt || {});
    if (ust.tur === 'tulum') { alt.tur = 'pantolon'; alt.renk = ust.renk; alt.bacak = 'ayri'; }   // tulum: bacaklar tulum renginde, iki ayrı bacak
    if (alt.kesim && !['duz', 'dar', 'bol', 'klasik'].includes(alt.kesim)) throw new Error(`kesik-kagit: bilinmeyen alt.kesim '${alt.kesim}' (duz, dar, bol, klasik)`);
    const yuz = k.yuz || 'yuvarlak';
    if (!YUZ[yuz]) throw new Error(`kesik-kagit: bilinmeyen yuz '${yuz}' (${Object.keys(YUZ).join(', ')})`);
    const sacRenk = col(sac.renk);
    return {
      ad: k.ad || 'Konuk', kadin, ten, tenGolge: shade(ten, .82), yuz, F: YUZ[yuz], kilRenk: col(k.kilRenk, sac.stil === 'kel' ? '#3B2416' : sacRenk),
      sac: { stil: sac.stil, renk: sacRenk, beyaz: sac.beyaz || null, beyazRenk: col(sac.beyazRenk, '#ECE9E2') }, yasCizgi: ({ hafif: 1, orta: 2, belirgin: 3 })[k.yasCizgi] || (typeof k.yasCizgi === 'number' ? k.yasCizgi : 0), burun: k.burun || 'yok', kasRenk: col(k.kasRenk, '#2B1A12'), gozlukRenk: col(k.gozlukRenk, '#3A2A20'), ust: { tur: ust.tur, renk: col(ust.renk), desen: ust.desen || null, desenRenk: col(ust.desenRenk, '#1E1612'), kol: ust.kol, ic: col(ust.ic), dugme: col(ust.dugme, '#B87333') },
      alt: { tur: alt.tur, renk: col(alt.renk), corap: col(alt.corap, shade(col(alt.renk), .9)), kesim: alt.kesim || null, ayri: alt.bacak ? alt.bacak === 'ayri' : ((!kadin || !!alt.kesim) && alt.tur === 'pantolon') }, bacakSallan: !!k.bacakSallan, ayakkabi: col(k.ayakkabi, '#E8DCC0'), corapAlt: k.corapAlt ? col(k.corapAlt) : null,
      aks: k.aksesuar || [], atkiRenk: col(k.atkiRenk, '#C2603A'), tokaRenk: col(k.tokaRenk, '#F1E6C8'), poz: k.poz || 'rahat', elAcik: !!k.elAcik, kas: k.kas || 'duz', agiz: k.agiz || 'dusuk', gozluk: k.gozlukTur || 'yuvarlak', basEgim: k.basEgim == null ? -4 : k.basEgim,
    };
  }

  // kafa (yerel koordinat: yüz merkezi 0,0, yüz yarıçapı 58)
  // kafaya oturan kapak (yan ve tepe): yeni erkek saç stillerinin arka katmanı
  const kapak = (w, ty, c) => `<path d="M${-w} 14 C${-w - 2} ${ty - 6} ${-w + 14} ${ty - 12} 0 ${ty - 12} C${w - 14} ${ty - 12} ${w + 2} ${ty - 6} ${w} 14z" fill="${c}"/>`;
  function sacArka(s, c, F = YUZ.yuvarlak, skin = '#F0C4A0') {
    switch (s) {
      case 'kel': return '';
      case 'kisa-yan-kisa': return kapak(F.fw + 5, F.ty, mix(c, skin, .55));   // tıraşlı yanlar: saç ile ten arası soluk ton
      case 'yandan-ayrik': return kapak(F.fw + 6, F.ty, c);
      case 'arkaya-tarali': return kapak(F.fw + 6, F.ty, c);
      case 'kare': return `<path d="M-74 -16 q0 -100 74 -100 q74 0 74 100 v66 q0 20 -20 20 h-108 q-20 0 -20 -20z" fill="${c}"/>`;
      case 'uzun': return `<path d="M-82 -16 q0 -104 82 -104 q82 0 82 104 l20 196 q0 14 -14 14 h-176 q-14 0 -14 -14z" fill="${c}"/>`;
      case 'kivircik': return [[-62, -66, 40], [-40, -111, 40], [0, -126, 42], [40, -111, 40], [62, -66, 40], [-68, -6, 38], [68, -6, 38], [-62, 52, 36], [62, 52, 36]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}"/>`).join('');
      case 'kivircik-uzun': return [[-54, -62, 34], [-30, -96, 32], [0, -104, 34], [30, -96, 32], [54, -62, 34], [-62, -4, 32], [62, -4, 32], [-64, 50, 30], [64, 50, 30], [-60, 100, 28], [60, 100, 28], [-44, 128, 24], [44, 128, 24]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}"/>`).join('') + `<rect x="-62" y="-10" width="124" height="120" fill="${c}"/>`;   // V14b: daha dar
      case 'topuz': return `<circle cx="0" cy="-100" r="30" fill="${c}"/><circle cx="0" cy="-12" r="70" fill="${c}"/>`;
      case 'kisa-kivircik': {   // kısa kıvırcık erkek saçı: kafaya yakın, tepe ve yanlar tombul bukleler; kulak altına inmez
        const pts = []; for (let a = 195; a <= 345; a += 15) { const r = a * Math.PI / 180; pts.push([Math.cos(r) * 62, -16 + Math.sin(r) * 64, 20]); }
        pts.push([-66, 8, 15], [66, 8, 15]);
        return `<circle cx="0" cy="-14" r="62" fill="${c}"/>` + pts.map(a => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${a[2]}" fill="${c}"/>`).join('');
      }
      case 'kisa-dagin': case 'kisa-duzgun-dagin': return `<circle cx="0" cy="-12" r="66" fill="${c}"/>`;
      case 'geri-dalgali': {   // orta uzun, dalgalı, geriye taranmış: kafaya yakın kütle, yanlarda kulak hizasında dalgalı uç (kule/kask gibi yükselmez)
        const w = F.fw + 6, n = 4, wb = w - 6, dx = -2 * wb / n, t = F.ty - 16;
        let d = `M${-w} 4 C${-w - 2} ${t + 6} ${-w + 14} ${t} 0 ${t} C${w - 14} ${t} ${w + 2} ${t + 6} ${w} 4 Q${w + 1} 18 ${wb} 30`;
        for (let i = 0; i < n; i++) d += ` q${dx / 2} 14 ${dx} 0`;
        return `<path d="${d}z" fill="${c}"/>`;
      }
      case 'dalgali': return `<path d="M-76 -10 q0 -104 76 -104 q76 0 76 104 v26 h-152z" fill="${c}"/>` + [[-70, 22], [-62, 40], [70, 22], [62, 40]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="17" fill="${c}"/>`).join('');   // kulak altına inen dalgalı kısa kesim
      default: return `<circle cx="0" cy="-14" r="68" fill="${c}"/>`;
    }
  }
  function sacOn(s, c, F = YUZ.yuvarlak, skin = '#F0C4A0') {
    const kaka = `<path d="M-68 -14 q10 -66 68 -66 q58 0 68 66 q-40 -34 -68 -30 q-34 4 -68 30z" fill="${c}"/>`;
    switch (s) {
      case 'kel': return `<path d="M-60 -6 q-4 -30 8 -44 q-14 4 -18 24z M60 -6 q4 -30 -8 -44 q14 4 18 24z" fill="${c}"/>`;
      case 'kisa-duzgun-dagin': return `<path d="M-66 -14 q-4 -44 18 -60 q10 -8 20 -4 q10 -16 24 -4 q12 -14 24 0 q12 -8 20 6 q18 14 22 62 q-24 -30 -60 -26 q-30 -4 -64 26z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`;
      case 'kisa-dagin': return `<path d="M-66 -14 q-6 -50 20 -66 l8 12 l12 -26 l12 22 l14 -26 l10 24 l14 -14 q26 24 22 60 q-24 -30 -60 -26 q-38 -2 -52 40z" fill="${c}"/><path d="M-30 -52 l-12 -18 M26 -56 l10 -16" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      case 'kivircik-uzun': return `<path d="M-60 -20 q8 -54 60 -54 q52 0 60 54 q-30 -22 -60 -20 q-34 -2 -60 20z" fill="${c}"/>` + [[-44, -52, 14], [-16, -68, 15], [14, -68, 15], [42, -52, 14], [-62, -24, 12], [62, -24, 12]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}" stroke="${shade(c, .72)}" stroke-width="2"/>`).join('') + `<path d="M-58 -8 q-14 24 -6 52 q10 18 18 -6 q4 -26 -2 -46z M58 -8 q14 24 6 52 q-10 18 -18 -6 q-4 -26 2 -46z" fill="${c}"/>`;
      case 'kivircik': return `<path d="M-60 -18 q10 -56 60 -56 q50 0 60 56 q-30 -22 -60 -20 q-32 -2 -60 20z" fill="${c}"/>`;
      case 'kisa-kivircik': {   // alın hattında düzensiz buklelerin dizisi; yanlarda kulağın üstünde biter
        const ln = shade(c, 1.9), top = [[-52, -32, 15], [-36, -46, 16], [-17, -53, 16], [3, -55, 16], [22, -52, 16], [40, -44, 15], [54, -30, 14]], fr = [[-40, -30, 11], [-22, -36, 11], [-2, -33, 12], [18, -37, 11], [36, -30, 10]];
        return `<path d="M-62 -14 q4 -56 62 -56 q58 0 62 56 q-34 -26 -62 -24 q-30 -2 -62 24z" fill="${c}"/>` +
          [...top, ...fr].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}" stroke="${ln}" stroke-width="1.8"/>`).join('') +
          `<path d="M-58 -12 q-8 10 -6 20 q8 6 12 -6 q0 -10 -6 -14z M58 -12 q8 10 6 20 q-8 6 -12 -6 q0 -10 6 -14z" fill="${c}"/>`;
      }
      case 'kisa-yan-kisa': {   // yanlar çok kısa (tıraşlı, soluk ton), üstü kısa ve dik duran saç bloğu
        const fz = mix(c, skin, .55), a = F.fw - 7, ft = F.ty - 17, fy = F.fw;
        const yan = (m) => `<path d="M${m * (a - 2)} -28 Q${m * (fy + 2)} -22 ${m * (fy + 3)} 8 L${m * (fy - 7)} 8 Q${m * (fy - 6)} -10 ${m * (a - 8)} -22z" fill="${fz}"/>`;
        return yan(-1) + yan(1) +
          `<path d="M${-a} -26 L${-a - 3} ${F.ty - 6} Q${-a} ${ft + 8} ${-a + 12} ${ft + 3} L-16 ${ft - 4} L-7 ${ft + 4} L4 ${ft - 6} L15 ${ft + 3} L${a - 12} ${ft + 3} Q${a} ${ft + 8} ${a + 3} ${F.ty - 6} L${a} -26 Q${a * .5} -37 0 -31 Q${-a * .5} -37 ${-a} -26z" fill="${c}"/>` +
          `<path d="M-22 ${ft + 16} L-20 ${F.ty - 10} M2 ${ft + 14} L3 ${F.ty - 12} M24 ${ft + 16} L22 ${F.ty - 10}" stroke="${shade(c, .8)}" stroke-width="3" stroke-linecap="round"/>`;
      }
      case 'yandan-ayrik': {   // sol tarafta ayrık, saç sağa taranmış; perçem sağ şakağa sarkar
        const fw = F.fw, ty = F.ty;
        return `<path d="M${-fw - 3} -8 C${-fw - 8} ${ty - 6} ${-fw + 16} ${ty - 18} -2 ${ty - 18} C${fw - 16} ${ty - 18} ${fw + 8} ${ty - 6} ${fw + 3} -8 C${fw + 1} -22 ${fw - 8} -32 ${fw - 22} -36 C14 -42 -8 -46 -24 -50 C${-fw + 4} -44 ${-fw - 4} -24 ${-fw - 3} -8z" fill="${c}"/>` +
          `<path d="M-24 -50 C-21 ${ty - 4} -14 ${ty - 12} -9 ${ty - 17}" stroke="${shade(c, .62)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
          `<path d="M-2 ${ty - 6} C20 ${ty - 4} ${fw - 14} -52 ${fw - 8} -34 M-14 ${ty - 4} C-2 ${ty + 6} 30 -62 36 -40" stroke="${shade(c, .8)}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
          `<path d="M${-fw - 3} -8 q-2 14 4 24 q6 -2 8 -10 q-2 -8 -2 -14z M${fw + 3} -8 q2 14 -4 24 q-6 -2 -8 -10 q2 -8 2 -14z" fill="${c}"/>`;
      }
      case 'arkaya-tarali': {   // alından arkaya taranmış: yüksek saç çizgisi, tepeden arkaya akan tarak izleri
        const fw = F.fw, ty = F.ty;
        return `<path d="M${-fw - 3} -8 C${-fw - 8} ${ty - 8} ${-fw + 14} ${ty - 22} 0 ${ty - 22} C${fw - 14} ${ty - 22} ${fw + 8} ${ty - 8} ${fw + 3} -8 C${fw + 2} -22 ${fw - 6} -34 ${fw - 14} -40 Q20 -53 0 -47 Q-20 -53 ${-fw + 14} -40 C${-fw + 6} -34 ${-fw - 2} -22 ${-fw - 3} -8z" fill="${c}"/>` +
          `<path d="M-34 -42 C-38 ${ty + 4} -26 ${ty - 8} -14 ${ty - 16} M-14 -47 C-18 ${ty + 2} -6 ${ty - 8} 2 ${ty - 18} M10 -48 C8 ${ty + 2} 18 ${ty - 8} 22 ${ty - 16} M32 -42 C32 ${ty + 6} 38 ${ty - 4} 40 ${ty - 12}" stroke="${shade(c, .78)}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
          `<path d="M-22 ${ty - 12} Q0 ${ty - 20} 22 ${ty - 12}" stroke="${shade(c, 1.35)}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>`;
      }
      case 'geri-dalgali': {   // arkaya-tarali tabanı + geriye akan hafif dalgalı tarak izleri (hacim kafaya yakın)
        const fw = F.fw, ty = F.ty, sd = shade(c, .74), hl = shade(c, 1.25);
        const dalga = (x0, x1) => `M${x0} -44 C${x0 - 6} -52 ${x0 + 4} ${(ty - 20)} ${x1} ${ty - 12}`;
        return sacOn('arkaya-tarali', c, F, skin) +
          [[-34, -30], [-14, -8], [8, 12], [28, 32]].map(a => `<path d="${dalga(a[0], a[1])}" stroke="${a[0] % 2 ? sd : hl}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".75"/>`).join('') +
          `<path d="M${-fw + 2} -24 q-5 6 -1 14 M${fw - 2} -24 q5 6 1 14" stroke="${sd}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }
      case 'topuz': return kaka;
      case 'dalgali': return `<path d="M-68 -8 q-6 -78 68 -78 q74 0 68 78 q-8 -10 -14 -22 q-22 -26 -54 -34 q-26 8 -40 26 q-14 14 -28 30z" fill="${c}"/>` +
        `<path d="M-68 -6 q-14 24 -2 46 q10 14 16 -8 q4 -26 -2 -52z M68 -6 q14 24 2 46 q-10 14 -16 -8 q-4 -26 2 -52z" fill="${c}"/>` +
        `<path d="M-40 -46 q14 -12 30 -2 M6 -58 q18 -4 32 8" stroke="${shade(c, .82)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;   // dalgalı perçem ve yan tutamlar (kulak hizası)
      default: return `<path d="M-66 -16 q8 -68 66 -68 q64 0 70 68 q-22 -30 -70 -24 q-48 -2 -66 24z" fill="${c}"/>`;
    }
  }
  function kasSVG(k) {
    const c = k.kasRenk, F = k.F, r = F.gx / 20, dy = F.gy - 10;
    // yeni kaş türleri (isteğe bağlı): kalin | ince-kavis | yay | dusuk-dis
    if (k.kas === 'kalin') return `<path d="M${-38 * r} ${-9 + dy} L${-8 * r} ${-13 + dy} M${8 * r} ${-13 + dy} L${38 * r} ${-9 + dy}" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    if (k.kas === 'ince-kavis') return `<path d="M${-37 * r} ${-4 + dy} Q${-22 * r} ${-17 + dy} ${-8 * r} ${-9 + dy} M${8 * r} ${-9 + dy} Q${22 * r} ${-17 + dy} ${37 * r} ${-4 + dy}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    if (k.kas === 'yay') return `<path d="M${-38 * r} ${-6 + dy} Q${-22 * r} ${-15 + dy} ${-7 * r} ${-10 + dy} M${7 * r} ${-10 + dy} Q${22 * r} ${-15 + dy} ${38 * r} ${-6 + dy}" stroke="${c}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
    if (k.kas === 'dusuk-dis') return `<path d="M${-38 * r} ${-1 + dy} L${-8 * r} ${-10 + dy} M${8 * r} ${-10 + dy} L${38 * r} ${-1 + dy}" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    if (k.kas === 'kaygili') return `<path d="M${-38 * r} ${-2 + dy} L${-10 * r} ${-12 + dy} M${10 * r} ${-12 + dy} L${38 * r} ${-2 + dy}" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
    return `<path d="M${-36 * r} ${-8 + dy} L${-8 * r} ${-12 + dy} M${8 * r} ${-12 + dy} L${36 * r} ${-8 + dy}" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  }
  // yüz kılı: bıyık (ince, ağızın üstünde) ve kısa sakal (çene hattı boyunca, ağız çevresi ten); renk P.kilRenk
  function yuzKili(P) {
    const F = P.F, my = F.my, kc = P.kilRenk;
    let s = '';
    if (P.aks.includes('sakal-kisa')) {
      const ex = F.ear[0] + 12;
      s += `<clipPath id="yuzKlip">${F.el('')}</clipPath><g clip-path="url(#yuzKlip)"><path fill-rule="evenodd" fill="${kc}" d="M${-ex} ${F.ear[1] - 6} L${-ex + 8} ${F.ear[1] + 2} Q${-F.ck[0]} ${my - 26} -20 ${my - 22} Q0 ${my - 28} 20 ${my - 22} Q${F.ck[0]} ${my - 26} ${ex - 8} ${F.ear[1] + 2} L${ex} ${F.ear[1] - 6} L${ex} 90 L${-ex} 90z M-21 ${my - 1} a21 13 0 1 0 42 0 a21 13 0 1 0 -42 0z"/></g>`;
    }
    if (P.aks.includes('sakal-dolgun')) {   // çene altına uzanan dolgun sakal (yan favoriler kulaktan, ağız çevresi ten)
      const ex = F.ear[0] + 4, ey = F.ear[1], cy = F.cy;
      s += `<path fill-rule="evenodd" fill="${kc}" d="M${-ex} ${ey - 8} L${-ex + 6} ${ey + 6} Q${-ex + 2} ${cy + 6} -28 ${cy + 16} Q0 ${cy + 26} 28 ${cy + 16} Q${ex - 2} ${cy + 6} ${ex - 6} ${ey + 6} L${ex} ${ey - 8} L${ex - 8} ${ey + 2} Q${F.ck[0]} ${my - 26} 20 ${my - 22} Q0 ${my - 28} -20 ${my - 22} Q${-F.ck[0]} ${my - 26} ${-ex + 8} ${ey + 2}z M-22 ${my - 1} a22 14 0 1 0 44 0 a22 14 0 1 0 -44 0z"/>`;
    }
    if (P.aks.includes('keci')) {   // keçi sakal: çene ve ağız altı
      const cy = F.cy;
      s += `<path d="M-19 ${my + 8} Q-24 ${cy} -10 ${cy + 10} Q0 ${cy + 14} 10 ${cy + 10} Q24 ${cy} 19 ${my + 8} Q0 ${my + 14} -19 ${my + 8}z" fill="${kc}"/>`;
    }
    if (P.aks.includes('biyik-kalin')) {   // dolgun, uçları aşağı sarkan bıyık
      s += `<path d="M-34 ${my - 4} Q-30 ${my - 22} -10 ${my - 22} Q0 ${my - 17} 10 ${my - 22} Q30 ${my - 22} 34 ${my - 4} Q26 ${my - 12} 8 ${my - 11} Q0 ${my - 9} -8 ${my - 11} Q-26 ${my - 12} -34 ${my - 4}z" fill="${kc}" stroke="${kc}" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    if (P.aks.includes('biyik')) {
      s += `<path d="M-26 ${my - 14} Q-13 ${my - 24} 0 ${my - 19} Q13 ${my - 24} 26 ${my - 14} Q14 ${my - 20} 0 ${my - 15} Q-14 ${my - 20} -26 ${my - 14}z" fill="${kc}" stroke="${kc}" stroke-width="1.2" stroke-linejoin="round"/>`;
    }
    return s;
  }
  // yaş çizgileri (yasCizgi 1–3): göz kenarı, burun-ağız, göz altı, alın (alın çizgisi saçın altında kalır; saçtan ÖNCE çizilir)
  function yasAlin(P) {
    if (P.yasCizgi < 2) return '';
    const c = shade(P.ten, .66), n = P.yasCizgi >= 3 ? 3 : 2, ys = [-30, -23, -16].slice(0, n), w = P.yasCizgi >= 3 ? 3 : 2.4;
    return ys.map((y, i) => `<path d="M${-30 + i * 3} ${y} Q0 ${y - 5} ${30 - i * 3} ${y}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${.5 + P.yasCizgi * .1}"/>`).join('');
  }
  function yasYuz(P) {
    const L = P.yasCizgi; if (!L) return '';
    const F = P.F, c = shade(P.ten, .66), gx = F.gx, gy = F.gy, my = F.my, op = .45 + L * .12, w = L >= 3 ? 3 : 2.4;
    let s = '';
    for (const sx of [-1, 1]) {
      const ex = sx * (gx + 14), fan = [[10, -5], [11, 2], [9, 9]].slice(0, L >= 2 ? 3 : 2);
      s += fan.map(f => `<path d="M${ex} ${gy + 1} L${ex + sx * f[0]} ${gy + 1 + f[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`).join('');
      if (L >= 2) s += `<path d="M${sx * (gx - 9)} ${gy + 14} Q${sx * gx} ${gy + 19} ${sx * (gx + 9)} ${gy + 14}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".38"/>`;   // göz altı torbası
      if (L >= 2) s += `<path d="M${sx * 17} ${my - 20} Q${sx * (L >= 3 ? 30 : 26)} ${my - 11} ${sx * (L >= 3 ? 27 : 24)} ${my + 1}" stroke="${c}" stroke-width="${L >= 3 ? 3.4 : 2.6}" fill="none" stroke-linecap="round" opacity="${op}"/>`;
      else s += `<path d="M${sx * 24} ${my - 12} Q${sx * 26} ${my - 6} ${sx * 24} ${my + 1}" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".4"/>`;   // burun-ağız çizgisi
      if (L >= 3) s += `<path d="M${sx * 20} ${my + 8} Q${sx * 22} ${my + 20} ${sx * 12} ${my + 26}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/>`;   // ağız köşesi
    }
    return s;
  }
  // burun (isteğe bağlı; varsayılan yok): küçük gölge biçimleri, ışık sağdan → gölge sol yanda
  function burunSVG(P) {
    if (P.burun === 'yok') return '';
    const F = P.F, my = F.my, ny = my - 24, c = shade(P.ten, .74), c2 = shade(P.ten, .86), t = F.gy + 4;
    switch (P.burun) {
      case 'kucuk': return `<path d="M-6 ${ny} Q0 ${ny + 7} 6 ${ny}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      case 'iri': return `<path d="M-9 ${t + 2} L-12 ${ny - 2}" stroke="${c2}" stroke-width="3.5" stroke-linecap="round"/><path d="M-13 ${ny + 1} Q-9 ${ny + 8} 0 ${ny + 7} Q9 ${ny + 8} 13 ${ny + 1}" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="${ny - 3}" rx="10" ry="6" fill="${c2}" opacity=".55"/>`;
      case 'kemerli': return `<path d="M-3 ${t} Q-8 ${t + 6} -5 ${ny - 5} Q-9 ${ny} -3 ${ny + 4}" stroke="${c2}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-9 ${ny + 1} Q0 ${ny + 9} 9 ${ny + 1}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      case 'sivri': return `<path d="M-4 ${t} L-7 ${ny}" stroke="${c2}" stroke-width="3" stroke-linecap="round"/><path d="M-7 ${ny + 2} Q0 ${ny + 6} 7 ${ny + 2}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      default: return `<path d="M-5 ${t} L-8 ${ny - 2}" stroke="${c2}" stroke-width="3.5" stroke-linecap="round"/><path d="M-10 ${ny + 1} Q0 ${ny + 9} 10 ${ny + 1}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;   // orta
    }
  }
  // şakaklarda ('sakak') ya da dağınık ('yaygin') beyaz saç teli; yalnız saç şeklinin içinde kalır
  function beyazSac(P, onSvg) {
    const z = P.sac.beyaz; if (!z) return '';
    const F = P.F, fw = F.fw, bc = P.sac.beyazRenk, c = P.sac.renk;
    let g = '';
    for (const sx of [-1, 1]) {
      g += `<path d="M${sx * (fw - 14)} -52 Q${sx * (fw + 4)} -40 ${sx * (fw + 8)} -4 L${sx * (fw - 2)} -2 Q${sx * (fw - 8)} -22 ${sx * (fw - 14)} -52z" fill="${bc}"/>` +
        `<path d="M${sx * (fw - 6)} -44 Q${sx * (fw - 1)} -30 ${sx * (fw - 4)} -12" stroke="${shade(bc, .8)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    if (z === 'yaygin') g += [[-30, -46], [-14, -52], [4, -54], [20, -50], [34, -44], [-42, -34], [44, -32], [-8, -40], [12, -42], [28, -52], [-22, -55]].map(a => `<path d="M${a[0]} ${a[1]} l${a[0] < 0 ? 5 : -5} -10" stroke="${bc}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`).join('');
    return `<clipPath id="sacKlip">${onSvg}</clipPath><g clip-path="url(#sacKlip)">${g}</g>`;
  }
  function headSVG(P) { // konuk
    const skin = P.ten, c = P.sac.renk, F = P.F;
    const arka = sacArka(P.sac.stil, c, F, skin);
    const ex = F.ear[0], ey = F.ear[1], oy = ey - 10, ox = ex - 58, kay = (g) => (ox || oy ? `<g transform="translate(${ox} ${oy})">${g}</g>` : g);
    let s = '';
    s += `<circle cx="${-ex}" cy="${ey}" r="11" fill="${P.tenGolge}"/><circle cx="${ex}" cy="${ey}" r="11" fill="${P.tenGolge}"/>`;
    if (P.aks.includes('kupe')) s += `<circle cx="${-ex}" cy="${ey + 16}" r="6" fill="#D9A441"/><circle cx="${ex}" cy="${ey + 16}" r="6" fill="#D9A441"/>`;
    s += F.el(`fill="${skin}"`);
    if (P.yasCizgi >= 2) s += `<clipPath id="yuzKlipY">${F.el('')}</clipPath><g clip-path="url(#yuzKlipY)">${yasAlin(P)}</g>`;
    const onSac = sacOn(P.sac.stil, c, F, skin);
    s += onSac + beyazSac(P, onSac);
    if (P.aks.includes('toka')) s += `<g transform="rotate(-28 -50 -30)"><rect x="-66" y="-38" width="34" height="12" rx="6" fill="${P.tokaRenk}" stroke="#9A7A4A" stroke-width="2"/><path d="M-58 -36 v8 M-49 -36 v8 M-40 -36 v8" stroke="#9A7A4A" stroke-width="1.6"/></g>`;
    if (P.aks.includes('kulaklik-kulak')) s += kay(`<rect x="60" y="12" width="5" height="17" rx="2.5" fill="#F4F4F2" stroke="#C4C4C0" stroke-width="1.2"/><ellipse cx="62" cy="10" rx="6.5" ry="7.5" fill="#F8F8F6" stroke="#C4C4C0" stroke-width="1.3"/>`);   // tek kablosuz kapsül, sağ kulakta
    s += kasSVG(P) + yasYuz(P) + burunSVG(P);
    s += `<circle cx="${-F.ck[0]}" cy="${F.ck[1]}" r="9" fill="#E07A6A" opacity=".4"/><circle cx="${F.ck[0]}" cy="${F.ck[1]}" r="9" fill="#E07A6A" opacity=".4"/>`;
    s += yuzKili(P);
    if (P.aks.includes('gozluk')) {
      const gy = F.gy - 10, gr = P.gozlukRenk, g = P.gozluk === 'yarim'
        ? `<path d="M-42 7 Q-42 -9 -24 -9 Q-5 -9 -5 7" fill="none" stroke="${gr}" stroke-width="5"/><path d="M5 7 Q5 -9 24 -9 Q42 -9 42 7" fill="none" stroke="${gr}" stroke-width="5"/><ellipse cx="-23" cy="9" rx="17" ry="14" fill="none" stroke="${gr}" stroke-width="1.6" opacity=".7"/><ellipse cx="23" cy="9" rx="17" ry="14" fill="none" stroke="${gr}" stroke-width="1.6" opacity=".7"/><path d="M-5 -2 h10" stroke="${gr}" stroke-width="4"/>`
        : P.gozluk === 'oval'
        ? `<ellipse cx="-23" cy="9" rx="20" ry="15" fill="none" stroke="${gr}" stroke-width="4"/><ellipse cx="23" cy="9" rx="20" ry="15" fill="none" stroke="${gr}" stroke-width="4"/><path d="M-3 6 h6" stroke="${gr}" stroke-width="4"/>`
        : P.gozluk === 'ince'
        ? `<circle cx="-23" cy="9" r="19" fill="none" stroke="${gr}" stroke-width="2.4"/><circle cx="23" cy="9" r="19" fill="none" stroke="${gr}" stroke-width="2.4"/><path d="M-4 8 h8" stroke="${gr}" stroke-width="2.4"/>`
        : P.gozluk === 'kalin-kare'
        ? `<rect x="-44" y="-7" width="38" height="29" rx="5" fill="none" stroke="${gr}" stroke-width="8"/><rect x="6" y="-7" width="38" height="29" rx="5" fill="none" stroke="${gr}" stroke-width="8"/><path d="M-6 5 h12" stroke="${gr}" stroke-width="7"/>`
        : P.gozluk === 'ince-kare'
        ? `<rect x="-44" y="-3" width="38" height="26" rx="7" fill="none" stroke="${gr}" stroke-width="2.6"/><rect x="6" y="-3" width="38" height="26" rx="7" fill="none" stroke="${gr}" stroke-width="2.6"/><path d="M-6 6 h12" stroke="${gr}" stroke-width="2.6"/>`
        : P.gozluk === 'kare'
        ? `<rect x="-42" y="-8" width="34" height="30" rx="7" fill="none" stroke="#3A2A20" stroke-width="5"/><rect x="8" y="-8" width="34" height="30" rx="7" fill="none" stroke="#3A2A20" stroke-width="5"/><path d="M-8 6 h16" stroke="#3A2A20" stroke-width="5"/>`
        : `<circle cx="-23" cy="9" r="19" fill="none" stroke="#3A2A20" stroke-width="5"/><circle cx="23" cy="9" r="19" fill="none" stroke="#3A2A20" stroke-width="5"/><path d="M-4 8 h8" stroke="#3A2A20" stroke-width="5"/>`;
      s += gy ? `<g transform="translate(0 ${gy})">${g}</g>` : g;
    }
    return { arka, on: s };
  }
  function headDanisman() {
    const c = '#3A2418';
    return { arka: `<circle cx="0" cy="-100" r="30" fill="${c}"/><circle cx="0" cy="-12" r="70" fill="${c}"/>`, on: `
      <circle cx="0" cy="0" r="58" fill="#E8B48C"/>
      <path d="M-68 -14 q10 -66 68 -66 q58 0 68 66 q-40 -34 -68 -30 q-34 4 -68 30z" fill="${c}"/>
      <circle cx="-23" cy="10" r="19" fill="none" stroke="#5A3A22" stroke-width="5"/><circle cx="23" cy="10" r="19" fill="none" stroke="#5A3A22" stroke-width="5"/><path d="M-4 9 h8" stroke="#5A3A22" stroke-width="5"/>
      <circle cx="-42" cy="34" r="9" fill="#E07A6A" opacity=".45"/><circle cx="42" cy="34" r="9" fill="#E07A6A" opacity=".45"/>` };
  }

  // gövde + kollar + koltuk parçaları (dünya koordinatı, kafa hariç)
  function koltukArka(x0, c1, c2) { return PG(`<rect x="${x0}" y="1000" width="320" height="520" rx="60" fill="${c1}"/><rect x="${x0 + 30}" y="1030" width="260" height="450" rx="40" fill="${c2}"/>`); }
  // erkek (ya da bacak:'ayri') pantolon: koltukta oturan iki ayrı bacak (uyluk, diz, baldır, paça, ayakkabı); etek/çan yok
  // ust: gövde katmanında (gövdenin arkasında kalan uyluk üstü); on: koltuk önü katmanı (diz, baldır, ayakkabı); sallan: sağ baldır+ayakkabı (ayrı katman)
  function bacakAyri(P) {
    const c = P.alt.renk, koyu = (parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16)) / 3 < 70, ln = koyu ? '#4A403A' : shade(c, 1.9), dk = koyu ? '#4A403A' : shade(c, .72), hi = koyu ? '#3C322D' : shade(c, 1.22), m = (x) => 540 - x, sh = P.ayakkabi, cr = P.corapAlt;
    // oturuş: uyluk öne doğru kısaltılmış geniş blok (açık ton), diz kapağı belirgin, baldır dizden aşağı biraz dışa, ayaklar açık
    const tek = (sag) => {   // sağ bacak soldakinin aynası (x → 540-x)
      const X = (x) => sag ? m(x) : x, pt = (...a) => a.map((v, i) => i % 2 === 0 ? X(v) : v).join(' '), d = sag ? -1 : 1;
      const thigh = `<path d="M${pt(176, 1384)} L${pt(266, 1384)} L${pt(264, 1560)} L${pt(158, 1560)}z" fill="${hi}"/>`;
      const knee = `<path d="M${pt(160, 1452)} L${pt(264, 1452)} L${pt(264, 1556)} Q${pt(264, 1590, 236, 1590)} L${pt(186, 1590)} Q${pt(154, 1590, 156, 1552)}z" fill="${hi}"/>` +
        `<ellipse cx="${X(212)}" cy="1556" rx="40" ry="24" fill="${c}"/><ellipse cx="${X(206)}" cy="1550" rx="26" ry="12" fill="${hi}" opacity=".9"/>` +
        `<path d="M${pt(264, 1458)} L${pt(264, 1556)}" stroke="${ln}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M${pt(178, 1494)} q${22 * d} -10 ${58 * d} -2" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
      const shin = `<path d="M${pt(190, 1572)} L${pt(242, 1572)} L${pt(232, 1690)} L${pt(184, 1690)}z" fill="${c}"/>` + (cr ? `<rect x="${Math.min(X(184), X(232))}" y="1650" width="50" height="40" fill="${cr}"/>` : '') +
        `<path d="M${pt(184, 1672)} L${pt(232, 1672)}" stroke="${dk}" stroke-width="4"/>`;
      const shoe = `<path d="M${pt(176, 1686)} h${58 * d} q${12 * d} 22 ${-10 * d} 32 h${-60 * d} q${-14 * d} -22 ${12 * d} -32z" fill="${sh}"/>` +
        `<path d="M${pt(182, 1704)} h${40 * d}" stroke="${shade(sh, .8)}" stroke-width="3" stroke-linecap="round"/>`;
      return { thigh, knee, shin: shin + shoe };
    };
    const L = tek(false), R = tek(true), sal = !!P.bacakSallan;
    return { ust: L.thigh + R.thigh, on: L.knee + R.knee + L.shin + (sal ? '' : R.shin), sallan: sal ? R.shin : '' };
  }
  // YENİ pantolon (alt.kesim: 'duz' | 'dar' | 'bol' | 'klasik'; 28 Kasım 2026): koltukta oturan iki ayrı bacak, kâğıt kesim katmanlarıyla.
  // uyluk (gövde arkası) → diz kapağı + diz katı (kıvrım kamaları) → baldır (kesime göre ince/bol, dışa hafif açık) → paça → ayakkabı (burun kapağı, taban).
  // Her parça kendi kâğıt gölgesini taşır (nested PG). Eski bacakAyri ile aynı dönüş şekli: { ust, on, sallan }.
  function bacakYeni(P) {
    const c = P.alt.renk, ks = P.alt.kesim, sh = P.ayakkabi, cr = P.corapAlt, m = (x) => 540 - x;
    const hi = mix(c, '#FFF1D6', .16), hi2 = mix(c, '#FFF1D6', .08), dk = mix(c, '#150E0A', .38), dk2 = mix(c, '#150E0A', .2), dk3 = mix(c, '#150E0A', .3);
    // baldır ölçüleri [üst sol, üst sağ, alt sol, alt sağ] (sol bacak, dünya x); paça: bol'da geniş ve ayakkabıya biner
    const G = {
      duz: { sh: [186, 244, 186, 232], cuff: 11, fold: 0 },
      klasik: { sh: [186, 244, 184, 233], cuff: 14, fold: 1 },
      dar: { sh: [194, 238, 192, 226], cuff: 0, fold: 0 },
      bol: { sh: [176, 252, 166, 246], cuff: 12, fold: 2 },
    }[ks];
    const shoeColorDk = shade(sh, .55), shoeHi = mix(sh, '#FFFFFF', .22);
    const tek = (sag) => {
      const X = (x) => sag ? m(x) : x, pt = (...a) => a.map((v, i) => i % 2 === 0 ? X(v) : v).join(' ');
      // uyluk (arka katman): kalçadan dize hafif daralır; iç kenarda koyu, dış üstte açık şerit
      const thigh = `<path d="M${pt(176, 1384)} L${pt(266, 1384)} L${pt(262, 1570)} L${pt(168, 1570)}z" fill="${c}"/>` +
        `<path d="M${pt(252, 1384)} L${pt(266, 1384)} L${pt(262, 1570)} L${pt(248, 1570)}z" fill="${dk2}"/>` +
        `<path d="M${pt(176, 1384)} L${pt(194, 1384)} L${pt(184, 1570)} L${pt(168, 1570)}z" fill="${hi2}"/>`;
      // diz kapağı (ön katman): yuvarlak diz, üstünde kıvrım kamaları (düz renk, kâğıt gibi) ve diz katı hilali
      const kneeFold = `<path d="M${pt(170, 1500)} Q${pt(198, 1506, 214, 1528)} Q${pt(190, 1522, 170, 1518)}z" fill="${dk3}"/>` +
        `<path d="M${pt(260, 1496)} Q${pt(238, 1506, 228, 1528)} Q${pt(246, 1524, 260, 1514)}z" fill="${dk3}"/>` +
        (ks === 'bol' ? `<path d="M${pt(172, 1530)} Q${pt(198, 1538, 208, 1560)} Q${pt(188, 1556, 172, 1550)}z" fill="${dk3}"/>` : '');
      const kneeCap = `<path d="M${pt(168, 1568)} Q${pt(166, 1530, 198, 1522)} Q${pt(236, 1516, 258, 1536)} L${pt(260, 1580)} Q${pt(236, 1598, 210, 1598)} Q${pt(176, 1596, 168, 1568)}z" fill="${c}"/>` +
        `<path d="M${pt(178, 1544)} Q${pt(208, 1530, 248, 1542)} Q${pt(214, 1538, 180, 1556)}z" fill="${hi}"/>` +
        kneeFold +
        `<path d="M${pt(178, 1578)} Q${pt(214, 1598, 252, 1578)} Q${pt(214, 1588, 178, 1578)}z" fill="${dk}"/>`;
      // baldır
      const g = G.sh, w0 = (g[0] + g[1]) / 2, w1 = (g[2] + g[3]) / 2;
      const shin = `<path d="M${pt(g[0], 1586)} L${pt(g[1], 1586)} L${pt(g[3], 1684)} L${pt(g[2], 1684)}z" fill="${c}"/>` +
        `<path d="M${pt(g[1] - 8, 1590)} L${pt(g[1], 1586)} L${pt(g[3], 1684)} L${pt(g[3] - 8, 1684)}z" fill="${dk2}"/>` +
        `<path d="M${pt(g[0], 1586)} L${pt(g[0] + 7, 1592)} L${pt(g[2] + 6, 1684)} L${pt(g[2], 1684)}z" fill="${hi2}"/>` +
        (ks === 'duz' || ks === 'klasik' ? `<path d="M${pt(w0 + 1, 1604)} L${pt(w1 + 1, 1676)}" stroke="${hi}" stroke-width="3" stroke-linecap="round"/>` : '') +
        (cr && ks === 'dar' ? `<path d="M${pt(g[2] + 2, 1664)} L${pt(g[3] - 2, 1664)} L${pt(g[3], 1690)} L${pt(g[2], 1690)}z" fill="${cr}"/>` : '') +
        (G.cuff ? `<path d="M${pt(g[2] - 2, 1684 - G.cuff)} L${pt(g[3] + 2, 1684 - G.cuff)} L${pt(g[3] + 2, 1688)} L${pt(g[2] - 2, 1688)}z" fill="${dk2}"/>` : '') +
        (G.fold ? `<path d="M${pt(g[2] + 2, 1658)} Q${pt(w1, 1670, g[3] - 2, 1656)} Q${pt(w1, 1662, g[2] + 2, 1658)}z" fill="${dk3}"/>` : '') +
        (G.fold === 2 ? `<path d="M${pt(g[2] + 6, 1636)} Q${pt(w1, 1648, g[3] - 4, 1634)} Q${pt(w1, 1642, g[2] + 6, 1636)}z" fill="${dk3}"/>` : '');
      // ayakkabı: yuvarlak burun kapağı, koyu taban, iki bağ izi
      const sx0 = w1 - 30, shoe = `<path d="M${pt(sx0 - 6, 1706)} Q${pt(sx0 - 8, 1682, sx0 + 18, 1680)} L${pt(sx0 + 44, 1680)} Q${pt(sx0 + 62, 1694, sx0 + 58, 1712)} Q${pt(sx0 + 48, 1726, sx0 + 22, 1726)} Q${pt(sx0 - 2, 1724, sx0 - 6, 1706)}z" fill="${sh}"/>` +
        `<path d="M${pt(sx0 - 6, 1708)} Q${pt(sx0 + 22, 1734, sx0 + 58, 1714)} L${pt(sx0 + 57, 1724)} Q${pt(sx0 + 24, 1742, sx0 - 4, 1720)}z" fill="${shoeColorDk}"/>` +
        `<ellipse cx="${X(sx0 + 22)}" cy="1708" rx="17" ry="8" fill="${shoeHi}" opacity=".55"/>` +
        `<path d="M${pt(sx0 + 14, 1690)} L${pt(sx0 + 34, 1690)} M${pt(sx0 + 12, 1697)} L${pt(sx0 + 36, 1697)}" stroke="${shade(sh, .72)}" stroke-width="2.6" stroke-linecap="round"/>`;
      return { thigh, knee: kneeCap, shin: PG(shin) + PG(shoe) };
    };
    const A = tek(false), B = tek(true), sal = !!P.bacakSallan;
    return { ust: A.thigh + B.thigh, on: PG(A.knee) + PG(B.knee) + A.shin + (sal ? '' : B.shin), sallan: sal ? B.shin : '' };
  }
  const bacak = (P) => P.alt.kesim ? bacakYeni(P) : bacakAyri(P);
  function okulCantasiYer() {   // ayak dibinde, koltuk yanında yerde duran kömür siyahı okul sırt çantası
    const c = '#2C2B30', c2 = '#3A393F', c3 = '#1E1D22';
    return `<g transform="rotate(-3 150 1736)"><path d="M126 1646 q24 -34 48 0" stroke="${c3}" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `<rect x="104" y="1646" width="92" height="96" rx="24" fill="${c}"/><rect x="104" y="1646" width="92" height="30" rx="15" fill="${c3}"/>` +
      `<rect x="114" y="1688" width="72" height="44" rx="12" fill="${c2}"/><path d="M118 1700 h64" stroke="${c3}" stroke-width="3"/><rect x="144" y="1692" width="14" height="14" rx="4" fill="#8A8A90"/>` +
      `<path d="M104 1690 q-16 6 -14 30 q4 14 16 8" fill="${c3}"/><path d="M118 1663 h64" stroke="#55545B" stroke-width="2.5" stroke-dasharray="7 5"/></g>`;
  }
  function konukGovde(P) {
    const dy = P.poz === 'one-egik' ? 26 : 0, hy = 1056 + (P.poz === 'one-egik' ? 66 : (P.poz === 'cokuk' || P.poz === 'cepte') ? 40 : 0), cok = P.poz === 'cokuk' || P.poz === 'cepte', cepte = P.poz === 'cepte';
    const u = P.ust, SK = P.ten, SL = P.tenGolge, dark = shade(u.renk, .78), light = shade(u.renk, 1.18);
    let body = '';
    // isteğe bağlı desen (ust.desen:'kareli', ust.desenRenk): gövde dolgusu ve kol çizgisi ekose deseniyle boyanır
    const ekDefs = u.desen === 'kareli' ? `<defs><pattern id="kkEkose" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="${u.renk}"/><rect width="28" height="56" fill="${u.desenRenk}" opacity=".5"/><rect width="56" height="28" fill="${u.desenRenk}" opacity=".5"/></pattern></defs>` : '';
    const ustDolgu = ekDefs ? 'url(#kkEkose)' : u.renk;
    if (ekDefs) body += ekDefs;
    // boyun
    body += `<rect x="250" y="${hy + 36}" width="40" height="${1176 + dy - hy - 36}" fill="${SK}"/>`;
    // kapüşon arka
    if (u.tur === 'kapusonlu') body += `<ellipse cx="270" cy="${1166 + dy}" rx="74" ry="30" fill="${shade(u.renk, .66)}"/>`;   // omuzlara düşmüş kapüşonun arka içi
    // bacaklar (uyluk) gövdeden önce
    const alt = P.alt;
    const AY = bacak(P);
    const legs = P.alt.ayri && alt.tur !== 'etek' && u.tur !== 'elbise' ? AY.ust
      : alt.tur === 'etek' || u.tur === 'elbise'
      ? `<path d="M170 1385 h200 l44 190 h-288z" fill="${u.tur === 'elbise' ? u.renk : alt.renk}"/>`
      : alt.tur === 'kargo' ? `<path d="M166 1385 h208 l50 175 h-308z" fill="${alt.renk}"/>`
      : `<path d="M176 1385 h188 l40 175 h-268z" fill="${alt.renk}"/>`;
    body += legs;
    // gövde
    let torso = '', bodyShape = `M192 1160 q78 -34 156 0 l22 238 h-200z`;
    if (u.tur === 'bluz') bodyShape = `M186 1160 q84 -34 168 0 l30 244 q-114 18 -228 0z`;   // bol kesim
    if (u.tur === 'sweatshirt') bodyShape = `M176 1166 q94 -40 188 0 l38 262 q-132 14 -264 0z`;   // oversize, düşük omuz
    if (u.tur === 'elbise') bodyShape = `M192 1160 q78 -34 156 0 l34 250 h-224z`;
    torso += `<path d="${bodyShape}" fill="${u.tur === 'tulum' ? u.ic : ustDolgu}"/>`;
    if (u.tur === 'tulum') {
      // iş tulumu: altta tişört (yaka + kollar), üstünde göğüs önlüğü, iki omuz askısı, sol askıda tek düğme; belden aşağısı bacaklarla aynı renk
      const tc = u.renk, st = shade(tc, 1.75), dg = u.dugme, icd = shade(u.ic, .8);
      torso += `<path d="M246 1158 q24 22 48 0" stroke="${icd}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      torso += `<path d="M216 1264 Q216 1250 230 1250 H310 Q324 1250 324 1264 L328 1298 L363 1326 L370 1398 H170 L177 1326 L212 1298z" fill="${tc}"/>`;
      torso += `<path d="M237 1147 L230 1262 M303 1147 L310 1262" stroke="${tc}" stroke-width="22" fill="none"/>`;
      torso += `<path d="M238 1160 L232 1250 M302 1160 L308 1250" stroke="${st}" stroke-width="1.8" stroke-dasharray="6 4" fill="none" opacity=".75"/>`;
      torso += `<rect x="243" y="1284" width="54" height="40" rx="5" fill="${shade(tc, 1.12)}" stroke="${st}" stroke-width="2" stroke-dasharray="6 4"/>`;
      torso += `<circle cx="228" cy="1262" r="9.5" fill="${dg}" stroke="${shade(dg, .66)}" stroke-width="2"/><circle cx="228" cy="1262" r="5.4" fill="none" stroke="${shade(dg, 1.3)}" stroke-width="1.8"/>`;
    }
    if (u.tur === 'bomber') {
      torso += `<path d="M252 1160 q18 -10 36 0 L270 1306z" fill="${u.ic}"/>`;                                   // V açıklığı: iç tişört
      torso += `<path d="M250 1160 q20 16 40 0" stroke="${shade(u.ic, .8)}" stroke-width="5" fill="none" stroke-linecap="round"/>`; // yuvarlak yaka
      torso += `<path d="M238 1164 L270 1306 L302 1164" stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; // rib yaka
      torso += `<path d="M270 1306 L270 1398" stroke="${dark}" stroke-width="4"/><rect x="264" y="1300" width="12" height="18" rx="4" fill="#CFC8B8"/>`; // fermuar
      torso += `<path d="M170 1376 h200 l1 22 h-202z" fill="${dark}"/><path d="M178 1384 h184 M176 1391 h188" stroke="${shade(u.renk, .62)}" stroke-width="2"/>`; // etek rib
    } else if (u.tur === 'tisort') {
      torso += `<path d="M246 1158 q24 22 48 0" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    } else if (u.tur === 'kapusonlu') {
      // omuzda düşük kapüşon: boyun çevresinde kalın kumaş halkası; iplik uçları halkanın altından ayrı ayrı sarkar (boyun bandıyla M oluşturmaz)
      torso += `<rect x="215" y="${1290}" width="110" height="64" rx="16" fill="${dark}"/>` +
        `<path d="M206 1166 q64 62 128 0" stroke="${shade(u.renk, .86)}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M212 1178 q58 40 116 0" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M240 1196 q-10 40 -6 70 M300 1196 q10 40 6 70" stroke="#F1E3C0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="234" cy="1269" r="4.5" fill="#E2D2A2"/><circle cx="306" cy="1269" r="4.5" fill="#E2D2A2"/>`;
    } else if (u.tur === 'sweatshirt') {
      torso += `<path d="M232 1164 q38 36 76 0" stroke="${dark}" stroke-width="15" fill="none" stroke-linecap="round"/>` +
        `<path d="M138 1428 q132 14 264 0 l-4 -34 q-128 14 -256 0z" fill="${dark}"/><path d="M150 1408 q120 12 240 0 M148 1418 q122 12 244 0" stroke="${shade(u.renk, .6)}" stroke-width="2" fill="none"/>` +
        `<path d="M206 1222 q12 40 6 86 M334 1222 q-12 40 -6 86" stroke="${shade(u.renk, .88)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (u.tur === 'kazak') {
      torso += `<path d="M240 1160 q30 24 60 0" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M190 1376 h160 l22 22 h-204z" fill="${dark}"/>`;
    } else if (u.tur === 'gomlek') {
      torso += `<path d="M246 1160 L270 1196 L294 1160 L282 1156 L270 1172 L258 1156z" fill="${light}"/><path d="M270 1196 V1398" stroke="${dark}" stroke-width="3"/>` +
        [1224, 1262, 1300, 1338, 1372].map(y => `<circle cx="270" cy="${y}" r="3.5" fill="${light}"/>`).join('');
    } else if (u.tur === 'bluz' || u.tur === 'elbise') {
      if (u.tur === 'bluz') torso += `<path d="M196 1172 q74 -22 148 0" stroke="${dark}" stroke-width="3" fill="none"/><path d="M270 1198 V1396" stroke="${dark}" stroke-width="3"/>` + [1240, 1290, 1340].map(y => `<circle cx="270" cy="${y}" r="3.5" fill="${light}"/>`).join('') + `<path d="M206 1300 q40 14 70 6 M334 1300 q-40 14 -70 6" stroke="${shade(u.renk, .88)}" stroke-width="3" fill="none"/>`;
      torso += `<path d="M246 1158 L270 1198 L294 1158z" fill="${SK}"/><path d="M246 1158 L270 1198 L294 1158" stroke="${dark}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
    }
    if (P.aks.includes('kolye')) {   // iri yuvarlak kehribar boncuklu kolye (boyundan göğse sarkar)
      const pts = [], fy = (u) => 1166 + 46 * (1 - u * u); let L = 0; const us = [], ls = []; for (let k = 0; k <= 200; k++) { const u = -1 + k / 100; if (k) L += Math.hypot(36 * .01, fy(u) - fy(u - .01)); us.push(u); ls.push(L); }
      for (let i = 0; i <= 6; i++) { const k = ls.findIndex(v => v >= L * i / 6); pts.push([270 + 36 * us[k], fy(us[k])]); }
      torso += `<path d="M${pts.map(p => p.join(' ')).join(' L')}" stroke="#7A4A18" stroke-width="2.5" fill="none"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#C98A2E" stroke="#8A5516" stroke-width="2"/><circle cx="${p[0] - 3}" cy="${p[1] - 3}" r="3" fill="#F0C46E"/>`).join('');
    }
    if (P.aks.includes('atki')) torso += `<path d="M232 1160 q38 28 76 0 l6 22 q-44 30 -88 0z" fill="${P.atkiRenk}"/><path d="M286 1176 l18 62 h-24z" fill="${shade(P.atkiRenk, .85)}"/>`;
    if (P.aks.includes('kulaklik-boyun')) {   // boyun çevresinde, omuz çizgisinin içinde (omuzluk gibi durmasın)
      torso += `<path d="M248 1160 q22 70 44 0" stroke="#1C1C20" stroke-width="8" fill="none" stroke-linecap="round"/>` +
        `<rect x="232" y="1170" width="22" height="34" rx="9" fill="#26262B"/><rect x="286" y="1170" width="22" height="34" rx="9" fill="#26262B"/>` +
        `<rect x="237" y="1177" width="10" height="20" rx="5" fill="#3A3A42"/><rect x="293" y="1177" width="10" height="20" rx="5" fill="#3A3A42"/>`;
    }
    body += cok ? `<g transform="translate(270 1398) scale(.9 .95) translate(-270 -1398)">${torso}</g>` : P.poz === 'one-egik' ? `<g transform="translate(270 1398) translate(0 ${dy}) scale(1 .9) translate(-270 -1398)">${torso}</g>` : torso;
    // kollar
    const egik = P.poz === 'one-egik';
    const sy = egik ? 1232 : cok ? 1190 : 1176, sx = cok ? 16 : 0;   // omuz noktası: gövde üst kenarının hemen altı (omuz gövdeden yukarıda kalmasın)
    const kolL = cepte ? [[208 + sx, sy], [182, 1300], [234, 1348]] : egik ? [[208, sy], [182, 1372], [252, 1398]] : [[208 + sx, sy], [184 + sx, 1322], [248, 1394]];
    const kolR = cepte ? [[332 - sx, sy], [358, 1300], [306, 1348]] : egik ? [[332, sy], [358, 1372], [288, 1398]] : [[332 - sx, sy], [354 - sx, 1322], [292, 1394]];
    const el = (x, y, r, m) => fist5(x, y, r, m, .9, SK, SL);
    const slv = u.tur === 'tulum' ? u.ic : ustDolgu;   // kol rengi (tulumda iç tişört)
    const sw = u.tur === 'sweatshirt', lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // sweatshirt kolu: bol (54), manşet rib; bileklik varsa kol bilekten yukarı sıyrılır, ten görünür
    const kolSw = (pts, sivri) => {
      const [a, b, c2] = pts, e = lp(b, c2, sivri ? .5 : 1), m = lp(b, c2, sivri ? .5 : .8), sl = shade(u.renk, .92), cuff = (p, q) => `<path d="M${p.join(' ')} L${q.join(' ')}" stroke="${dark}" stroke-width="52" fill="none" stroke-linecap="butt"/>`;
      return arm([a, b, e], sl, 52) + cuff(m, e);
    };
    const kolSiv = (pts) => {   // bileklik kolu: ön kol ten, kol ağzı rib ile yukarıda biter
      const [a, b, c2] = pts, e = lp(b, c2, .42);
      return arm([b, c2], SK, 36) + arm([a, b, e], shade(u.renk, .92), 52) + `<path d="M${lp(b, c2, .3).join(' ')} L${e.join(' ')}" stroke="${dark}" stroke-width="52" fill="none" stroke-linecap="butt"/>`;
    };
    const bandRenk = ['#8E2F3A', '#C9962E', '#EADFC4'];
    const bilek = (pts) => {   // üst üste arkadaşlık bileklikleri (bilek ile kol ağzı arası)
      const [, b, c2] = pts, d = [c2[0] - b[0], c2[1] - b[1]], L = Math.hypot(d[0], d[1]), u1 = [d[0] / L, d[1] / L], n = [-u1[1], u1[0]];
      return bandRenk.map((cl, i) => { const q = lp(b, c2, .5 + i * .09); return `<path d="M${q[0] - n[0] * 19} ${q[1] - n[1] * 19} L${q[0] + n[0] * 19} ${q[1] + n[1] * 19}" stroke="${cl}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
    };
    const bil = P.aks.includes('bileklik');
    // cepte: bol kol gövdeye yakın iner, ucu cebin içinde biter (manşet ve el görünmez)
    const kolCep = (pts) => { const [a, b, c2] = pts, sl = shade(u.renk, .92); return arm([a, b, c2], sl, 46) + `<path d="M${lp(b, c2, .35).join(' ')} L${lp(b, c2, .7).join(' ')}" stroke="${shade(u.renk, .8)}" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(${b[0] < 270 ? 8 : -8} 0)"/>`; };
    const swK = (sw || (u.tur === 'kapusonlu' && cok)) && !cepte;
    body += cepte ? kolCep(kolL) : swK ? kolSw(kolL, false) : armKol(kolL, u.kol, slv, SK);
    const kolRest = (cepte ? kolCep(kolR) : swK ? (bil ? kolSiv(kolR) + bilek(kolR) : kolSw(kolR, false)) : armKol(kolR, u.kol, slv, SK)) +
      (sw && !cepte ? `<path d="M270 1396 q22 -16 44 -2 l-4 30 q-22 8 -42 -2z" fill="${u.renk}"/><path d="M268 1420 q22 10 44 2 l1 -10 q-22 8 -45 0z" fill="${dark}"/>` : '');   // ucu kıvrılan sweatshirt kenarı
    // telefon (iki elle tutulur)
    let telefon = '';
    if (P.aks.includes('telefon-diz')) telefon = `<g transform="rotate(-5 270 1376)"><rect x="248" y="1344" width="44" height="76" rx="9" fill="#1D1D22"/><rect x="253" y="1350" width="34" height="64" rx="5" fill="#2C2C33"/><path d="M258 1356 l20 0" stroke="#3A3A44" stroke-width="3" stroke-linecap="round"/></g>`;
    if (P.aks.includes('canta')) telefon += `<g><path d="M244 1376 q26 -44 52 0" stroke="#4A2C16" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="214" y="1368" width="112" height="70" rx="14" fill="${col('canta-kahve')}"/><rect x="214" y="1368" width="112" height="24" rx="12" fill="${shade(col('canta-kahve'), .82)}"/><rect x="262" y="1384" width="16" height="16" rx="4" fill="#D9B26A"/><path d="M222 1426 h96" stroke="${shade(col('canta-kahve'), .75)}" stroke-width="2.5" stroke-dasharray="6 5"/></g>`;
    body += telefon + (cepte ? '' : P.elAcik ? hand5(244, 1398, 168, false, .9, SK, SL) : el(254, 1400, 10, false));
    const restArm = kolRest + (cepte ? '' : el(286, 1398, -12, true));
    // el göğüste jesti (sağ kol)
    const jestArm = armKol([[332, sy], [366, 1310], [324, 1250]], u.kol, slv, SK) + hand5(332, 1260, -65, false, .85, SK, SL);
    return { body, restArm: ekDefs + restArm, jestArm: ekDefs + jestArm, hy, dy, sy };
  }
  // kargo pantolon: dizde yan cepler ve paça bağı (açık tonda dikiş)
  function kargoCep(c) {
    const l = shade(c, 1.6), d = shade(c, 1.3);
    return `<rect x="162" y="1506" width="50" height="46" rx="5" fill="${d}" stroke="${l}" stroke-width="2.2" stroke-dasharray="6 4"/><rect x="162" y="1506" width="50" height="14" rx="5" fill="${shade(c, 1.45)}"/>` +
      `<rect x="328" y="1506" width="50" height="46" rx="5" fill="${d}" stroke="${l}" stroke-width="2.2" stroke-dasharray="6 4"/><rect x="328" y="1506" width="50" height="14" rx="5" fill="${shade(c, 1.45)}"/>` +
      `<path d="M270 1504 v64" stroke="${l}" stroke-width="2" stroke-dasharray="6 4"/>` +
      `<path d="M194 1680 h68 M268 1680 h68" stroke="${l}" stroke-width="3"/>`;
  }
  function konukOn(P) {
    if (P.alt.ayri && P.alt.tur !== 'etek' && P.ust.tur !== 'elbise') {
      const AY = bacak(P);
      return PG(`<rect x="110" y="1552" width="320" height="76" rx="22" fill="#34627A"/>${AY.on}
        <rect x="84" y="1370" width="62" height="230" rx="26" fill="#3B6E85"/><rect x="394" y="1370" width="62" height="230" rx="26" fill="#3B6E85"/>
        <rect x="110" y="1600" width="24" height="70" fill="#5E2F17"/><rect x="406" y="1600" width="24" height="70" fill="#5E2F17"/>${P.aks.includes('okul-cantasi-yer') ? okulCantasiYer() : ''}`);
    }
    const a = P.alt, x0 = 110, leg = a.tur === 'etek' || P.ust.tur === 'elbise' ? a.corap : a.renk, knee = a.tur === 'etek' ? a.renk : a.renk;
    return PG(`<rect x="${x0}" y="1552" width="320" height="76" rx="22" fill="#34627A"/>
      ${a.tur === 'kargo' ? `<rect x="194" y="1520" width="68" height="176" fill="${leg}"/><rect x="268" y="1520" width="68" height="176" fill="${leg}"/>` : `<rect x="206" y="1520" width="44" height="166" fill="${leg}"/><rect x="276" y="1520" width="44" height="166" fill="${leg}"/>`}${P.corapAlt ? `<rect x="206" y="1636" width="44" height="52" fill="${P.corapAlt}"/><rect x="276" y="1636" width="44" height="52" fill="${P.corapAlt}"/>` : ''}
      <path d="M155 1500 h230 l18 70 h-266z" fill="${knee}"/>
      ${a.tur === 'kargo' ? kargoCep(knee) : ''}
      <path d="M200 1686 h56 q8 22 -14 30 h-52 q-10 -22 10 -30z" fill="${P.ayakkabi}"/><path d="M270 1686 h56 q8 22 -14 30 h-52 q-10 -22 10 -30z" fill="${P.ayakkabi}"/>
      <rect x="84" y="1370" width="62" height="230" rx="26" fill="#3B6E85"/><rect x="394" y="1370" width="62" height="230" rx="26" fill="#3B6E85"/>
      <rect x="110" y="1600" width="24" height="70" fill="#5E2F17"/><rect x="406" y="1600" width="24" height="70" fill="#5E2F17"/>`);
  }

  // ---------- danışman (sabit) ----------
  const DSK = '#E8B48C', DSL = '#CB9570';
  function danismanGovde() {
    const body = `<rect x="790" y="1068" width="40" height="52" fill="#D9A07A"/>
      <path d="M728 1125 q82 -28 164 0 l18 262 h-200z" fill="#4A7F94"/>
      <path d="M728 1125 q24 -10 50 -14 l22 276 h-60z" fill="#EBD9B0"/><path d="M892 1125 q-24 -10 -50 -14 l-22 276 h60z" fill="#EBD9B0"/>
      <path d="M706 1380 h208 l40 190 h-288z" fill="#2F4F6B"/>
      <path d="M748 1152 L714 1322 L776 1396" stroke="#EBD9B0" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="750" y="1380" width="120" height="86" rx="6" fill="#F5EBD0" transform="rotate(-4 810 1420)"/>
      <path d="M762 1400 h96 M762 1420 h96 M762 1440 h70" stroke="#C9B98E" stroke-width="4" transform="rotate(-4 810 1420)"/>
      ${fist5(780, 1396, 6, false, .95, DSK, DSL)}`;
    const restArm = `<path d="M872 1152 L906 1322 L844 1396" stroke="#EBD9B0" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${fist5(842, 1396, -6, true, .95, DSK, DSL)}`;
    const jestArm = `<path d="M872 1152 L906 1268 L872 1198" stroke="#EBD9B0" stroke-width="44" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hand5(868, 1228, 4, false, .88, DSK, DSL)}`;
    return { body: PG(body), restArm: PG(restArm), jestArm: PG(jestArm) };
  }
  function danismanOn() {
    return PG(`<rect x="650" y="1552" width="320" height="76" rx="22" fill="#A34A2A"/>
      <rect x="726" y="1520" width="44" height="166" fill="#2B2320"/><rect x="796" y="1520" width="44" height="166" fill="#2B2320"/>
      <path d="M681 1500 h258 l15 70 h-288z" fill="#2F4F6B"/>
      <path d="M726 1686 h-40 q-26 6 -14 26 h84 v-26z" fill="#3A2418"/><path d="M796 1686 h-40 q-26 6 -14 26 h84 v-26z" fill="#3A2418"/>
      <rect x="624" y="1370" width="62" height="230" rx="26" fill="#B5532F"/><rect x="938" y="1370" width="62" height="230" rx="26" fill="#B5532F"/>
      <rect x="650" y="1600" width="24" height="70" fill="#5E2F17"/><rect x="946" y="1600" width="24" height="70" fill="#5E2F17"/>`);
  }

  // ---------- kadrajlar ----------
  // Kutular 9:16 (360×640). Danışman kadrajın sağında, konuk solunda kalır (sahne yönü).
  const SAHNE = [0, 0, W, H];
  const KADRAJ = {
    genis: { kutu: SAHNE, odak: [540, 960] },
    danisman: { kutu: [597, 838, 360, 640], odak: [810, 1024] },
    konuk: { kutu: [133, 864, 360, 640], odak: [270, 1056] },
    // ara kadraj: danışman yakın-orta planda, konuk solda kenarda yüzü okunur (dinleme)
    'danisman-konuk-arka': { kutu: [200, 560, 700, 1244], odak: [810, 1024] },
  };
  function kadrajCoz(ad) {
    // 'danisman', 'konuk-yakin' (kutu .82 küçülür), 'danisman-genis' (kutu 1.25 büyür)
    if (KADRAJ[ad] && ad === 'danisman-konuk-arka') { const k = KADRAJ[ad]; return { kutu: k.kutu, odak: k.odak.slice(), olcek: 1, kim: 'danisman' }; }
    const m = /^(genis|danisman|konuk)(?:-(yakin|genis))?$/.exec(ad);
    if (!m) throw new Error('Bilinmeyen kadraj: ' + ad);
    const k = KADRAJ[m[1]];
    const o = m[2] === 'yakin' ? .82 : (m[2] === 'genis' && m[1] !== 'genis' ? 1.25 : 1);
    return { kutu: k.kutu, odak: k.odak.slice(), olcek: o, kim: m[1] };
  }
  const olcekle = (kutu, s, [ax, ay]) => [ax + (kutu[0] - ax) * s, ay + (kutu[1] - ay) * s, kutu[2] * s, kutu[3] * s];
  const sinirla = (b) => { let [x, y, w, h] = b; if (w > W) { h *= W / w; w = W; } x = clamp(x, 0, W - w); y = clamp(y, 0, H - h); return [x, y, w, h]; };
  const karisim = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  // ---------- konuşmacı ve ağız ----------
  const normKim = (k) => {
    k = String(k || '').toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ü/g, 'u');
    if (k.startsWith('dan') || k === 'counselor') return 'danisman';
    if (k.startsWith('kon') || k === 'guest') return 'konuk';
    return null;
  };
  function cumleleriKur(film) {
    const ses = M.ses, yon = window.YONERGE;
    const src = ses ? ses.cumleler : (film.cumleler || []);
    if (!src.length) throw new Error('kesik-kagit: hizalama.json (ya da film.cumleler) gerekli: konuşmacı ve ağız zamanları sesten gelir');
    return src.map((c, i) => {
      const kim = normKim(c.konusmaci) || normKim(yon && yon.cumleler && yon.cumleler[(c.no || i + 1) - 1] && yon.cumleler[(c.no || i + 1) - 1].konusmaci) || normKim(film.konusmaci && film.konusmaci[i]);
      if (!kim) throw new Error(`kesik-kagit: ${c.no || i + 1}. cümlenin konuşmacısı yok (hizalama.json'da "konusmaci", yonerge.json'da "konusmaci" ya da film.konusmaci[] gerekli)`);
      const kel = (c.kelimeler || []).map(k => ({ bas: k.bas, son: k.son, kim: normKim(k.konusmaci) || kim }));
      return { no: c.no || i + 1, bas: c.bas, son: c.son, kim, kel };
    });
  }
  // t anında konuşan: { kim, kelime (içindeyse), kelimeNo, cumle }
  function konusan(t) {
    for (const c of KK.cs) {
      if (t >= c.bas - .05 && t <= c.son + .06) {
        for (let i = 0; i < c.kel.length; i++) { const k = c.kel[i]; if (t >= k.bas - .03 && t <= k.son + .05) return { kim: c.kim, k, i, c }; }
        return { kim: c.kim, k: null, c };
      }
    }
    return { kim: null, k: null };
  }

  // ---------- otomatik plan ----------
  function otoPlan(film, sure) {
    const cs = KK.cs, gruplar = [];
    for (const c of cs) { const g = gruplar[gruplar.length - 1]; if (g && g.kim === c.kim) { g.cs.push(c); g.son = c.son; } else gruplar.push({ kim: c.kim, bas: c.bas, son: c.son, cs: [c] }); }
    const plan = [], MAXU = film.planUzunluk ?? 9;
    gruplar.forEach((g, gi) => {
      // uzun tek konuşmacı bloğu: cümle sınırlarında bölünür, kadraj normal/yakın döner (kısa zoom-kesme)
      const parcalar = []; let cur = [];
      for (const c of g.cs) { if (cur.length && c.son - cur[0].bas > MAXU) { parcalar.push(cur); cur = []; } cur.push(c); }
      if (cur.length) parcalar.push(cur);
      parcalar.forEach((p, pi) => {
        const t0 = (gi === 0 && pi === 0) ? 0 : Math.max(0, p[0].bas - .12);
        plan.push({ t0, kadraj: g.kim + (pi % 2 ? '-yakin' : ''), gecis: (gi === 0 && pi === 0) ? 'kesme' : 'zoom-kesme' });
      });
    });
    if (film.acilis !== 'dogrudan' && plan.length) plan[0].giris = [.3, 1.2];   // geniş plandan konuğa itme
    const son = cs[cs.length - 1].son;
    if (film.kapanisGenis !== false && sure - son > .8) plan.push({ t0: son + .35, kadraj: 'genis', gecis: 'kesme', yaklas: .04 });
    plan.forEach((p, i) => { p.t1 = i + 1 < plan.length ? plan[i + 1].t0 : sure; });
    return plan;
  }

  // ---------- kurulum ----------
  KK.setup = async function (g, film) {
    const S = film.cozunurluk || 4;   // 1 dünya birimi = S piksel; en yakın zoom ~3,9× olduğundan S=4 (ön izlemede de keskin; tuval her zaman 1080 geniş)
    const P = KK.P = konukNormalize(film.konuk);
    const gG = konukGovde(P), gD = danismanGovde();
    // taban: oda + iki koltuk + iki gövde (kafa ve oynayan kollar hariç)
    // iki katman: taban0 (oda + koltuk arkaları), sonra saç arkası (boynun arkasında), sonra taban1 (gövdeler + koltuk önleri)
    KK.taban0 = await raster(roomSVG() + koltukArka(110, '#3B6E85', '#4A7F94') + koltukArka(650, '#B5532F', '#C2603A'), SAHNE, S);
    KK.taban1 = await raster(PG(gG.body) + konukOn(P) + gD.body + danismanOn(), SAHNE, S);
    if (P.bacakSallan && P.alt.ayri) KK.sallan = await raster(PG(bacak(P).sallan), [270, 1540, 130, 210], S); else KK.sallan = null;
    KK.kol = {
      konuk: { dinlen: await raster(PG(gG.restArm), [100, 1100, 340, 400], S), jest: await raster(PG(gG.jestArm), [100, 1100, 340, 400], S), omuz: [332, gG.sy] },
      danisman: { dinlen: await raster(gD.restArm, [680, 1060, 340, 420], S), jest: await raster(gD.jestArm, [680, 1060, 340, 420], S), omuz: [875, 1145] },
    };
    const hb = [-130, -160, 260, 400];
    const hK = headSVG(P), hD = headDanisman();
    KK.arka = { konuk: await raster(PG(hK.arka), hb, S), danisman: await raster(PG(hD.arka), hb, S) };
    KK.kafa = {
      konuk: Object.assign(await raster(PG(hK.on), hb, S), { x0: 270, y0: gG.hy, egim: P.basEgim * Math.PI / 180, F: P.F }),
      danisman: Object.assign(await raster(PG(hD.on), hb, S), { x0: 810, y0: 1024, egim: 0, F: null }),
    };
    KK.hy = gG.hy;
    KK.kadin = P.kadin;
    // kâğıt greni (ekran sabit, çarpma)
    KK.gren = (await raster(`<rect width="${W}" height="${H}" filter="url(#grain)"/>`, SAHNE, 1)).c;
    KK.cs = cumleleriKur(film);
    KK.sure = film.duration || (M.sesSure ? M.sesSure + (film.kapanis ?? 2.5) : KK.cs[KK.cs.length - 1].son + 2.5);
    let plan = film.plan;
    if (!plan || plan === 'oto') plan = otoPlan(film, KK.sure);
    KK.plan = plan.map((p, i, a) => Object.assign({ gecis: 'zoom-kesme', yaklas: .07 }, p, { t1: p.t1 != null ? p.t1 : (a[i + 1] ? a[i + 1].t0 : KK.sure) }));
    // konuk odak noktası: öne eğik pozda baş aşağıda
    KADRAJ.konuk.odak = [270, KK.hy];
    // el jestleri: varsayılan KAPALI; yalnızca film.el ([{ kim, t0, t1 }]) ile bilinçli ve az
    KK.jest = film.el || [];
    KK.tepki = film.tepki || [];
    KK.danismanAgiz = film.danismanAgiz || 'duz';
    if (KK.hayalKur) KK.hayalKur(film);   // hayal bulutları (kesik-kagit-hayal.js)
  };

  // ---------- kare ----------
  // akıcı geçiş (gecis: 'zoom-out' | 'zoom-in'): önceki planın son kadrajından bu planın kadrajına, yavaş ease ile kamera akar.
  // Genişlik/yükseklik geometrik (algısal olarak düzgün zoom), köşe konumu aynı oranda; gecisSure varsayılan 1,5 sn.
  const yavas = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const AKICI = { 'zoom-out': 1, 'zoom-in': 1 };
  function akiciKutu(b0, b1, q) {
    const w = b0[2] * Math.pow(b1[2] / b0[2], q), h = b0[3] * Math.pow(b1[3] / b0[3], q);
    const qp = Math.abs(b1[2] - b0[2]) < 1e-6 ? q : (w - b0[2]) / (b1[2] - b0[2]);
    return [b0[0] + (b1[0] - b0[0]) * qp, b0[1] + (b1[1] - b0[1]) * qp, w, h];
  }
  function planKutu(i, t) {
    const sh = KK.plan[i], k = kadrajCoz(sh.kadraj), akici = !!AKICI[sh.gecis];
    const u = clamp((t - sh.t0) / Math.max(.001, sh.t1 - sh.t0));
    const odak = k.kim === 'konuk' ? [270, KK.hy] : k.odak;
    let s = k.olcek * (1 - sh.yaklas * ease(u));
    if (sh.gecis === 'zoom-kesme' && k.kim !== 'genis') s *= 1 + .07 * (1 - easeOut((t - sh.t0) / .22));   // kısa zoom-kesme: biraz geniş başlar, hızla oturur
    let b = sinirla(olcekle(k.kutu, s, odak));
    if (sh.giris) { const q = ease((t - sh.giris[0]) / (sh.giris[1] - sh.giris[0])); b = karisim(SAHNE, b, q); }
    if (akici && i > 0) {
      const q = yavas((t - sh.t0) / (sh.gecisSure || 1.5));
      if (q < 1) b = akiciKutu(planKutu(i - 1, KK.plan[i - 1].t1), b, q);
    }
    return b;
  }
  KK.planNo = function (t) { let n = 0; KK.plan.forEach((p, i) => { if (t >= p.t0) n = i; }); return n; };
  KK.kutu = function (t) { return planKutu(KK.planNo(t), t); };
  const drawL = (g, L) => g.drawImage(L.c, L.x, L.y, L.w, L.h);
  const aralikta = (liste, kim, t) => liste.find(j => j.kim === kim && t >= j.t0 && t <= j.t1);

  // saç arkası: gövdenin gerisinde (uzun saç omuzda gövdenin arkasına girer)
  function cizArka(g, kim, durum) {
    const K = KK.kafa[kim];
    g.save(); g.translate(K.x0, K.y0 + 60 + durum.bob); g.rotate(K.egim + durum.egim); g.translate(0, -60);
    drawL(g, KK.arka[kim]); g.restore();
  }
  function ciz(g, t, kim, durum, P) {
    const K = KK.kafa[kim], bob = durum.bob, egim = K.egim + durum.egim;
    const dinlenAgiz = kim === 'konuk' ? P.agiz : (KK.danismanAgiz || 'duz');   // boşta yüz düz; gülümseme yalnızca film.tepki ile (bilinçli, seyrek)
    // kafa: boyun hizasında döner
    g.save(); g.translate(K.x0, K.y0 + 60 + bob); g.rotate(egim); g.translate(0, -60);
    g.drawImage(K.c, K.x, K.y, K.w, K.h);
    // gözler
    const F = K.F, gx = kim === 'konuk' ? F.gx : 23, gy = kim === 'konuk' ? F.gy : 12;
    g.fillStyle = '#2B1A12';
    for (const sx of [-1, 1]) {
      g.beginPath();
      if (durum.goz) { g.fillStyle = kim === 'konuk' ? P.ten : DSK; g.ellipse(sx * gx, gy, 8, 8, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2B1A12'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx * gx - 7, gy + 1); g.quadraticCurveTo(sx * gx, gy + 5, sx * gx + 7, gy + 1); g.stroke(); g.fillStyle = '#2B1A12'; }
      else { g.ellipse(sx * gx, gy, 5, 6.5, 0, 0, Math.PI * 2); g.fill(); }
    }
    // ağız (ayrı parça): kapalı / yarı / açık (+ gülümseme tepkisi)
    const my = kim === 'konuk' ? F.my : 41;
    g.lineCap = 'round';
    const kapali = (ad) => {
      g.strokeStyle = '#A8453A'; g.lineWidth = 5; g.beginPath();
      if (ad === 'gulumse') { g.moveTo(-16, my - 6); g.quadraticCurveTo(0, my + 8, 16, my - 6); }
      else if (ad === 'uzgun') { g.moveTo(-14, my + 2); g.quadraticCurveTo(0, my - 11, 14, my + 2); }
      else if (ad === 'dusuk') { g.moveTo(-12, my); g.quadraticCurveTo(0, my - 8, 12, my); }
      else { g.moveTo(-12, my - 2); g.lineTo(12, my - 2); }
      g.stroke();
    };
    const durumAgiz = durum.agiz;
    if (durumAgiz === 'acik' || durumAgiz === 'yari') {
      g.fillStyle = '#7A2E2A'; g.beginPath();
      if (durumAgiz === 'acik') g.ellipse(0, my + 3, kim === 'konuk' ? 12 : 16, 8.5, 0, 0, Math.PI * 2); else g.ellipse(0, my, kim === 'konuk' ? 11 : 14, 4.2, 0, 0, Math.PI * 2);
      if (!durum.gulumse) g.fill();
      if (durum.gulumse) {   // açık ağızda gülümseme: D biçimi (düz üst, yuvarlak alt) + yanak köşeleri
        g.fillStyle = '#7A2E2A'; g.beginPath(); const wd = kim === 'konuk' ? 15 : 18, dp = durumAgiz === 'acik' ? 12 : 7; g.moveTo(-wd, my - 3); g.lineTo(wd, my - 3); g.quadraticCurveTo(wd - 2, my + dp, 0, my + dp); g.quadraticCurveTo(-wd + 2, my + dp, -wd, my - 3); g.fill();
        g.strokeStyle = '#A8453A'; g.lineWidth = 3; g.beginPath(); g.moveTo(-wd - 5, my - 9); g.quadraticCurveTo(-wd - 8, my - 3, -wd - 3, my + 2); g.moveTo(wd + 5, my - 9); g.quadraticCurveTo(wd + 8, my - 3, wd + 3, my + 2); g.stroke();
      }
    } else kapali(durum.gulumse ? 'gulumse' : (durum.uzgun ? 'uzgun' : dinlenAgiz));
    g.restore();
  }

  KK.render = function (g, t, film) {
    const P = KK.P, kutu = KK.kutu(t), sc = W / kutu[2];
    g.save();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.setTransform(sc, 0, 0, sc, -kutu[0] * sc, -kutu[1] * sc);
    const sp = konusan(t);
    // kafa durumu (ağız, göz, baş sallanması)
    const kod = (kim) => {
      const konusuyor = sp.kim === kim, dinliyor = sp.kim && sp.kim !== kim;
      let bob = Math.sin(t * 1.7 + (kim === 'konuk' ? 0 : 1.9)) * 1.6, egim = Math.sin(t * .9 + (kim === 'konuk' ? 1 : 0)) * .006, agiz = 'kapali';
      if (konusuyor && sp.k) {
        const k = sp.k, ph = Math.floor((t - k.bas) * 11 + sp.i * .37), kisa = (k.son - k.bas) < .16, son = t > k.son - .07;
        agiz = (kisa || son) ? 'yari' : (ph % 4 === 0 || ph % 4 === 2 ? 'acik' : 'yari');
        bob += Math.sin((t - k.bas) * 9) * 2.4; egim += Math.sin((t - k.bas) * 5.5) * .012;
      } else if (konusuyor) agiz = 'kapali';
      // dinleyen küçük tepki: konuşan cümle bittiğinde kısa baş eğme
      let gulumse = false, uzgun = false;
      if (dinliyor && sp.c) { const e = t - sp.c.son; if (e > -.5) bob += 5 * Math.sin(clamp((t - (sp.c.son - .5)) / .5) * Math.PI); }
      if (!sp.kim) for (const c of KK.cs) { const e = t - c.son; if (c.kim !== kim && e >= 0 && e < .45) bob += 5 * Math.sin(e / .45 * Math.PI); }
      for (const r of KK.tepki) if (r.kim === kim && t >= r.t0 && t <= r.t1) { if (r.agiz === 'gulumse') gulumse = true; if (r.agiz === 'uzgun') { uzgun = true; bob += 3 * Math.sin(clamp((t - r.t0) / (r.t1 - r.t0)) * Math.PI); } if (r.tur === 'ege') bob += 6 * Math.sin(clamp((t - r.t0) / (r.t1 - r.t0)) * Math.PI); }
      const per = kim === 'konuk' ? 4.3 : 3.7, ph0 = kim === 'konuk' ? 2.1 : .8, goz = ((t + ph0) % per) < .13 || (dinliyor && ((t + ph0 * 2) % (per * .62)) < .11);
      return { bob, egim, agiz, goz, gulumse, uzgun };
    };
    const dK = kod('konuk'), dD = kod('danisman');
    drawL(g, KK.taban0);
    cizArka(g, 'konuk', dK); cizArka(g, 'danisman', dD);
    drawL(g, KK.taban1);
    if (KK.sallan) { const a = Math.sin(t * 1.9) * .055 + Math.sin(t * .7) * .02; g.save(); g.translate(322, 1572); g.rotate(a); g.translate(-322, -1572); drawL(g, KK.sallan); g.restore(); }   // sağ baldır/ayakkabı hafif sallanır
    // kollar: danışman/konuk jesti (ara sıra), yoksa dinlenme kolu
    for (const kim of ['konuk', 'danisman']) {
      const K = KK.kol[kim], j = aralikta(KK.jest, kim, t), konusuyor = sp.kim === kim;
      // jest kolu dinlenme kolunun yerine geçer (aynı omuz): ikisi birden çizilirse 3 kol görünür
      const gs = (j && j.gecis) || .35;   // film.el[].gecis (sn); j.opak: dinlenme kolu tam opak (saydamlık yok)
      const aj = j ? Math.min(ease((t - j.t0) / gs), ease((j.t1 - t) / gs)) : 0;
      if (aj < 1) { g.save(); g.globalAlpha = (j && j.opak) ? 1 : 1 - aj; drawL(g, K.dinlen); g.restore(); }
      if (j) {   // yumuşak geçiş: kalkış/iniş .35 sn'de çapraz solma
        const a = aj;
        const [ox, oy] = K.omuz, sal = Math.sin(t * 2) * .01 * (konusuyor ? 1 : .4);
        g.save(); g.globalAlpha = a; g.translate(ox, oy); g.rotate(sal); g.translate(-ox, -oy); drawL(g, K.jest); g.restore();
      }
    }
    ciz(g, t, 'konuk', dK, P);
    ciz(g, t, 'danisman', dD, P);
    if (KK.hayalCiz) KK.hayalCiz(g, t, kutu, sc);   // hayal bulutu: dünya koordinatında, kafaların üstünde
    g.restore();
    // kâğıt grenini ekrana çarp
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(KK.gren, 0, 0); g.restore();
  };

  // kapak kartuşu: güvenli alan y ≈ 300–470 (MARKA.md 8, ortak kurallar)
  KK.kartus = function (g, lines, p = 1) { M.cartouche(g, lines, p, 300, 170); };
})();
