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
  // Parametreler (film.konuk):
  //  cinsiyet: 'erkek'|'kadin'   ten: 'acik'|'bugday'|'esmer'|'koyu' ya da #hex
  //  sac: { stil: 'kisa'|'kisa-dagin'|'kare'|'uzun'|'kivircik'|'topuz'|'kel', renk }   (kadın varsayılan: 'uzun' açık saç; başörtüsü yok)
  //  ust: { tur: 'tisort'|'kazak'|'kapusonlu'|'bomber'|'gomlek'|'bluz'|'elbise', renk, ic (bomber altı), kol: 'uzun'|'kisa' }
  //  alt: { tur: 'pantolon'|'etek', renk, corap }   ayakkabi: renk   corapAlt: renk (isteğe bağlı; bacağın alt ucunu boyar, ayakkabi ile birlikte çorap görünümü)
  //  aksesuar: ['kulaklik-boyun','telefon-diz','gozluk','kupe','atki']   (atki rengi: atkiRenk)
  //  poz: 'rahat' | 'one-egik' (öne eğik, dirsekler dizde)   kas: 'duz'|'kaygili'   agiz: 'duz'|'dusuk'|'gulumse' (dinlenme ağzı)
  function konukNormalize(k = {}) {
    const kadin = k.cinsiyet === 'kadin';
    const ten = TEN[k.ten] || k.ten || TEN.bugday;
    const sac = Object.assign({ stil: kadin ? 'uzun' : 'kisa', renk: 'koyu-kahve' }, k.sac || {});
    const ust = Object.assign({ tur: 'tisort', renk: kadin ? 'yesil' : 'koyu-yesil', kol: 'uzun', ic: 'tisort-beyaz' }, k.ust || {});
    const alt = Object.assign({ tur: kadin ? 'pantolon' : 'pantolon', renk: 'lacivert' }, k.alt || {});
    return {
      ad: k.ad || 'Konuk', kadin, ten, tenGolge: shade(ten, .82),
      sac: { stil: sac.stil, renk: col(sac.renk) }, ust: { tur: ust.tur, renk: col(ust.renk), kol: ust.kol, ic: col(ust.ic) },
      alt: { tur: alt.tur, renk: col(alt.renk), corap: col(alt.corap, shade(col(alt.renk), .9)) }, ayakkabi: col(k.ayakkabi, '#E8DCC0'), corapAlt: k.corapAlt ? col(k.corapAlt) : null,
      aks: k.aksesuar || [], atkiRenk: col(k.atkiRenk, '#C2603A'), tokaRenk: col(k.tokaRenk, '#F1E6C8'), poz: k.poz || 'rahat', elAcik: !!k.elAcik, kas: k.kas || 'duz', agiz: k.agiz || 'dusuk', gozluk: k.gozlukTur || 'yuvarlak', basEgim: k.basEgim == null ? -4 : k.basEgim,
    };
  }

  // kafa (yerel koordinat: yüz merkezi 0,0, yüz yarıçapı 58)
  function sacArka(s, c) {
    switch (s) {
      case 'kel': return '';
      case 'kare': return `<path d="M-74 -16 q0 -100 74 -100 q74 0 74 100 v66 q0 20 -20 20 h-108 q-20 0 -20 -20z" fill="${c}"/>`;
      case 'uzun': return `<path d="M-82 -16 q0 -104 82 -104 q82 0 82 104 l20 196 q0 14 -14 14 h-176 q-14 0 -14 -14z" fill="${c}"/>`;
      case 'kivircik': return [[-62, -66, 40], [-40, -111, 40], [0, -126, 42], [40, -111, 40], [62, -66, 40], [-68, -6, 38], [68, -6, 38], [-62, 52, 36], [62, 52, 36]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}"/>`).join('');
      case 'kivircik-uzun': return [[-70, -66, 42], [-44, -102, 40], [0, -114, 42], [44, -102, 40], [70, -66, 42], [-80, -8, 42], [80, -8, 42], [-84, 52, 40], [84, 52, 40], [-80, 108, 38], [80, 108, 38], [-60, 140, 30], [60, 140, 30]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}"/>`).join('') + `<rect x="-76" y="-10" width="152" height="130" fill="${c}"/>`;   // omuz altına inen kıvırcık açık saç
      case 'topuz': return `<circle cx="0" cy="-100" r="30" fill="${c}"/><circle cx="0" cy="-12" r="70" fill="${c}"/>`;
      case 'kisa-dagin': return `<circle cx="0" cy="-12" r="66" fill="${c}"/>`;
      case 'dalgali': return `<path d="M-76 -10 q0 -104 76 -104 q76 0 76 104 v26 h-152z" fill="${c}"/>` + [[-70, 22], [-62, 40], [70, 22], [62, 40]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="17" fill="${c}"/>`).join('');   // kulak altına inen dalgalı kısa kesim
      default: return `<circle cx="0" cy="-14" r="68" fill="${c}"/>`;
    }
  }
  function sacOn(s, c) {
    const kaka = `<path d="M-68 -14 q10 -66 68 -66 q58 0 68 66 q-40 -34 -68 -30 q-34 4 -68 30z" fill="${c}"/>`;
    switch (s) {
      case 'kel': return `<path d="M-60 -6 q-4 -30 8 -44 q-14 4 -18 24z M60 -6 q4 -30 -8 -44 q14 4 18 24z" fill="${c}"/>`;
      case 'kisa-dagin': return `<path d="M-66 -14 q-6 -50 20 -66 l8 12 l12 -26 l12 22 l14 -26 l10 24 l14 -14 q26 24 22 60 q-24 -30 -60 -26 q-38 -2 -52 40z" fill="${c}"/><path d="M-30 -52 l-12 -18 M26 -56 l10 -16" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
      case 'kivircik-uzun': return `<path d="M-62 -20 q8 -58 62 -58 q54 0 62 58 q-30 -22 -62 -20 q-34 -2 -62 20z" fill="${c}"/>` + [[-52, -52, 15], [-26, -72, 16], [2, -78, 16], [30, -72, 16], [54, -52, 15], [-66, -24, 13], [66, -24, 13]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${c}" stroke="${shade(c, .72)}" stroke-width="2"/>`).join('') + `<path d="M-58 -8 q-18 24 -8 54 q12 20 20 -6 q4 -26 -2 -48z M58 -8 q18 24 8 54 q-12 20 -20 -6 q-4 -26 2 -48z" fill="${c}"/><circle cx="-70" cy="30" r="14" fill="${c}"/><circle cx="70" cy="30" r="14" fill="${c}"/>`;
      case 'kivircik': return `<path d="M-60 -18 q10 -56 60 -56 q50 0 60 56 q-30 -22 -60 -20 q-32 -2 -60 20z" fill="${c}"/>`;
      case 'topuz': return kaka;
      case 'dalgali': return `<path d="M-68 -8 q-6 -78 68 -78 q74 0 68 78 q-8 -10 -14 -22 q-22 -26 -54 -34 q-26 8 -40 26 q-14 14 -28 30z" fill="${c}"/>` +
        `<path d="M-68 -6 q-14 24 -2 46 q10 14 16 -8 q4 -26 -2 -52z M68 -6 q14 24 2 46 q-10 14 -16 -8 q-4 -26 2 -52z" fill="${c}"/>` +
        `<path d="M-40 -46 q14 -12 30 -2 M6 -58 q18 -4 32 8" stroke="${shade(c, .82)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;   // dalgalı perçem ve yan tutamlar (kulak hizası)
      default: return `<path d="M-66 -16 q8 -68 66 -68 q64 0 70 68 q-22 -30 -70 -24 q-48 -2 -66 24z" fill="${c}"/>`;
    }
  }
  function kasSVG(k) {
    const c = '#2B1A12';
    if (k.kas === 'kaygili') return `<path d="M-38 -2 L-10 -12 M10 -12 L38 -2" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
    return `<path d="M-36 -8 L-8 -12 M8 -12 L36 -8" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  }
  function headSVG(P) { // konuk
    const skin = P.ten, c = P.sac.renk;
    const arka = sacArka(P.sac.stil, c);
    let s = '';
    s += `<circle cx="-58" cy="10" r="11" fill="${P.tenGolge}"/><circle cx="58" cy="10" r="11" fill="${P.tenGolge}"/>`;
    if (P.aks.includes('kupe')) s += `<circle cx="-58" cy="26" r="6" fill="#D9A441"/><circle cx="58" cy="26" r="6" fill="#D9A441"/>`;
    s += `<circle cx="0" cy="0" r="58" fill="${skin}"/>`;
    s += sacOn(P.sac.stil, c);
    if (P.aks.includes('toka')) s += `<g transform="rotate(-28 -50 -30)"><rect x="-66" y="-38" width="34" height="12" rx="6" fill="${P.tokaRenk}" stroke="#9A7A4A" stroke-width="2"/><path d="M-58 -36 v8 M-49 -36 v8 M-40 -36 v8" stroke="#9A7A4A" stroke-width="1.6"/></g>`;
    s += kasSVG(P);
    s += `<circle cx="-38" cy="32" r="9" fill="#E07A6A" opacity=".4"/><circle cx="38" cy="32" r="9" fill="#E07A6A" opacity=".4"/>`;
    if (P.aks.includes('gozluk')) {
      s += P.gozluk === 'kare'
        ? `<rect x="-42" y="-8" width="34" height="30" rx="7" fill="none" stroke="#3A2A20" stroke-width="5"/><rect x="8" y="-8" width="34" height="30" rx="7" fill="none" stroke="#3A2A20" stroke-width="5"/><path d="M-8 6 h16" stroke="#3A2A20" stroke-width="5"/>`
        : `<circle cx="-23" cy="9" r="19" fill="none" stroke="#3A2A20" stroke-width="5"/><circle cx="23" cy="9" r="19" fill="none" stroke="#3A2A20" stroke-width="5"/><path d="M-4 8 h8" stroke="#3A2A20" stroke-width="5"/>`;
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
  function konukGovde(P) {
    const dy = P.poz === 'one-egik' ? 26 : 0, hy = 1056 + (P.poz === 'one-egik' ? 66 : P.poz === 'cokuk' ? 40 : 0), cok = P.poz === 'cokuk';
    const u = P.ust, SK = P.ten, SL = P.tenGolge, dark = shade(u.renk, .78), light = shade(u.renk, 1.18);
    let body = '';
    // boyun
    body += `<rect x="250" y="${hy + 36}" width="40" height="${1176 + dy - hy - 36}" fill="${SK}"/>`;
    // kapüşon arka
    if (u.tur === 'kapusonlu') body += `<ellipse cx="270" cy="${1166 + dy}" rx="70" ry="28" fill="${dark}"/>`;
    // bacaklar (uyluk) gövdeden önce
    const alt = P.alt;
    const legs = alt.tur === 'etek' || u.tur === 'elbise'
      ? `<path d="M170 1385 h200 l44 190 h-288z" fill="${u.tur === 'elbise' ? u.renk : alt.renk}"/>`
      : alt.tur === 'kargo' ? `<path d="M166 1385 h208 l50 175 h-308z" fill="${alt.renk}"/>`
      : `<path d="M176 1385 h188 l40 175 h-268z" fill="${alt.renk}"/>`;
    body += legs;
    // gövde
    let torso = '', bodyShape = `M192 1160 q78 -34 156 0 l22 238 h-200z`;
    if (u.tur === 'bluz') bodyShape = `M186 1160 q84 -34 168 0 l30 244 q-114 18 -228 0z`;   // bol kesim
    if (u.tur === 'sweatshirt') bodyShape = `M176 1166 q94 -40 188 0 l38 262 q-132 14 -264 0z`;   // oversize, düşük omuz
    if (u.tur === 'elbise') bodyShape = `M192 1160 q78 -34 156 0 l34 250 h-224z`;
    torso += `<path d="${bodyShape}" fill="${u.renk}"/>`;
    if (u.tur === 'bomber') {
      torso += `<path d="M252 1160 q18 -10 36 0 L270 1306z" fill="${u.ic}"/>`;                                   // V açıklığı: iç tişört
      torso += `<path d="M250 1160 q20 16 40 0" stroke="${shade(u.ic, .8)}" stroke-width="5" fill="none" stroke-linecap="round"/>`; // yuvarlak yaka
      torso += `<path d="M238 1164 L270 1306 L302 1164" stroke="${dark}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; // rib yaka
      torso += `<path d="M270 1306 L270 1398" stroke="${dark}" stroke-width="4"/><rect x="264" y="1300" width="12" height="18" rx="4" fill="#CFC8B8"/>`; // fermuar
      torso += `<path d="M170 1376 h200 l1 22 h-202z" fill="${dark}"/><path d="M178 1384 h184 M176 1391 h188" stroke="${shade(u.renk, .62)}" stroke-width="2"/>`; // etek rib
    } else if (u.tur === 'tisort') {
      torso += `<path d="M246 1158 q24 22 48 0" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    } else if (u.tur === 'kapusonlu') {
      torso += `<rect x="215" y="${1290}" width="110" height="64" rx="16" fill="${dark}"/><path d="M254 1166 l-2 70 M286 1166 l2 70" stroke="#F1E3C0" stroke-width="5" stroke-linecap="round"/>`;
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
    const kolL = egik ? [[208, sy], [182, 1372], [252, 1398]] : [[208 + sx, sy], [184 + sx, 1322], [248, 1394]];
    const kolR = egik ? [[332, sy], [358, 1372], [288, 1398]] : [[332 - sx, sy], [354 - sx, 1322], [292, 1394]];
    const el = (x, y, r, m) => fist5(x, y, r, m, .9, SK, SL);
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
    const bandRenk = ['#E5584B', '#F2C14E', '#4DA6A8', '#8F6FC0', '#F08CB4', '#5DB85F'];
    const bilek = (pts) => {   // üst üste arkadaşlık bileklikleri (bilek ile kol ağzı arası)
      const [, b, c2] = pts, d = [c2[0] - b[0], c2[1] - b[1]], L = Math.hypot(d[0], d[1]), u1 = [d[0] / L, d[1] / L], n = [-u1[1], u1[0]];
      return bandRenk.map((cl, i) => { const q = lp(b, c2, .5 + i * .075); return `<path d="M${q[0] - n[0] * 19} ${q[1] - n[1] * 19} L${q[0] + n[0] * 19} ${q[1] + n[1] * 19}" stroke="${cl}" stroke-width="6.5" stroke-linecap="round"/>`; }).join('');
    };
    const bil = P.aks.includes('bileklik');
    body += sw ? kolSw(kolL, false) : armKol(kolL, u.kol, u.renk, SK);
    const kolRest = (sw ? (bil ? kolSiv(kolR) + bilek(kolR) : kolSw(kolR, false)) : armKol(kolR, u.kol, u.renk, SK)) +
      (sw ? `<path d="M270 1396 q22 -16 44 -2 l-4 30 q-22 8 -42 -2z" fill="${u.renk}"/><path d="M268 1420 q22 10 44 2 l1 -10 q-22 8 -45 0z" fill="${dark}"/>` : '');   // ucu kıvrılan sweatshirt kenarı
    // telefon (iki elle tutulur)
    let telefon = '';
    if (P.aks.includes('telefon-diz')) telefon = `<g transform="rotate(-5 270 1376)"><rect x="248" y="1344" width="44" height="76" rx="9" fill="#1D1D22"/><rect x="253" y="1350" width="34" height="64" rx="5" fill="#2C2C33"/><path d="M258 1356 l20 0" stroke="#3A3A44" stroke-width="3" stroke-linecap="round"/></g>`;
    if (P.aks.includes('canta')) telefon += `<g><path d="M244 1376 q26 -44 52 0" stroke="#4A2C16" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="214" y="1368" width="112" height="70" rx="14" fill="${col('canta-kahve')}"/><rect x="214" y="1368" width="112" height="24" rx="12" fill="${shade(col('canta-kahve'), .82)}"/><rect x="262" y="1384" width="16" height="16" rx="4" fill="#D9B26A"/><path d="M222 1426 h96" stroke="${shade(col('canta-kahve'), .75)}" stroke-width="2.5" stroke-dasharray="6 5"/></g>`;
    body += telefon + (P.elAcik ? hand5(244, 1398, 168, false, .9, SK, SL) : el(254, 1400, 10, false));
    const restArm = kolRest + el(286, 1398, -12, true);
    // el göğüste jesti (sağ kol)
    const jestArm = armKol([[332, sy], [366, 1310], [324, 1250]], u.kol, u.renk, SK) + hand5(332, 1260, -65, false, .85, SK, SL);
    return { body, restArm, jestArm, hy, dy, sy };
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
    KK.kol = {
      konuk: { dinlen: await raster(PG(gG.restArm), [100, 1100, 340, 400], S), jest: await raster(PG(gG.jestArm), [100, 1100, 340, 400], S), omuz: [332, gG.sy] },
      danisman: { dinlen: await raster(gD.restArm, [680, 1060, 340, 420], S), jest: await raster(gD.jestArm, [680, 1060, 340, 420], S), omuz: [875, 1145] },
    };
    const hb = [-130, -160, 260, 400];
    const hK = headSVG(P), hD = headDanisman();
    KK.arka = { konuk: await raster(PG(hK.arka), hb, S), danisman: await raster(PG(hD.arka), hb, S) };
    KK.kafa = {
      konuk: Object.assign(await raster(PG(hK.on), hb, S), { x0: 270, y0: gG.hy, egim: P.basEgim * Math.PI / 180 }),
      danisman: Object.assign(await raster(PG(hD.on), hb, S), { x0: 810, y0: 1024, egim: 0 }),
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
    const gx = kim === 'konuk' ? 20 : 23, gy = kim === 'konuk' ? 10 : 12;
    g.fillStyle = '#2B1A12';
    for (const sx of [-1, 1]) {
      g.beginPath();
      if (durum.goz) { g.fillStyle = kim === 'konuk' ? P.ten : DSK; g.ellipse(sx * gx, gy, 8, 8, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2B1A12'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx * gx - 7, gy + 1); g.quadraticCurveTo(sx * gx, gy + 5, sx * gx + 7, gy + 1); g.stroke(); g.fillStyle = '#2B1A12'; }
      else { g.ellipse(sx * gx, gy, 5, 6.5, 0, 0, Math.PI * 2); g.fill(); }
    }
    // ağız (ayrı parça): kapalı / yarı / açık (+ gülümseme tepkisi)
    const my = kim === 'konuk' ? 46 : 41;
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
      g.fill();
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
    // kollar: danışman/konuk jesti (ara sıra), yoksa dinlenme kolu
    for (const kim of ['konuk', 'danisman']) {
      const K = KK.kol[kim], j = aralikta(KK.jest, kim, t), konusuyor = sp.kim === kim;
      // jest kolu dinlenme kolunun yerine geçer (aynı omuz): ikisi birden çizilirse 3 kol görünür
      const aj = j ? Math.min(ease((t - j.t0) / .35), ease((j.t1 - t) / .35)) : 0;
      if (aj < 1) { g.save(); g.globalAlpha = 1 - aj; drawL(g, K.dinlen); g.restore(); }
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
