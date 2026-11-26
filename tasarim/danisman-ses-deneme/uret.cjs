// Danışman sesi denemesi: üç kütüphane sesini hesaba ekler, aynı metni okutur, aynı ses seviyesine (-16 LUFS) getirir.
// Kullanım: node uret.cjs   (ELEVENLABS_API_KEY ortam değişkeninden okunur, yazdırılmaz)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error('ELEVENLABS_API_KEY yok'); process.exit(1); }
const dir = __dirname;
const H = { 'xi-api-key': key, 'content-type': 'application/json' };
const hedef = { 'PdYVUd1CAGSXsTvZZTNn': 'Mia', 'Hvrobr8BhLPfiaSv2cHi': 'Gamze', '5RqXmIU9ikjifeWoXHMG': 'Ayca' };
const METIN = '[warm, calm] Kendini yalnız hissetmen, bir şeylerin yanlış olduğu anlamına gelmiyor. Çoğu zaman bu, birinin seni gerçekten dinlemesine ihtiyaç duyduğunun işareti. Bunu birlikte konuşabiliriz.';

(async () => {
  // public_owner_id'leri bul
  const sahip = {};
  for (let p = 0; p < 4 && Object.keys(sahip).length < 3; p++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/shared-voices?language=tr&gender=female&page_size=100&page=${p}&sort=usage_character_count_1y`, { headers: H });
    const j = await r.json();
    (j.voices || []).forEach(v => { if (hedef[v.voice_id]) sahip[v.voice_id] = v.public_owner_id; });
  }
  console.log('bulunan:', Object.keys(sahip).map(k => hedef[k]).join(', '));
  for (const id of Object.keys(hedef)) {
    const ad = hedef[id];
    if (!sahip[id]) { console.log(ad, 'listede yok, atlandı'); continue; }
    // hesaba ekle
    let vid = id;
    const a = await fetch(`https://api.elevenlabs.io/v1/voices/add/${sahip[id]}/${id}`, { method: 'POST', headers: H, body: JSON.stringify({ new_name: 'Hemdem Danışman deneme - ' + ad }) });
    const at = await a.text();
    if (!a.ok) { console.log(ad, 'eklenemedi (' + a.status + '), doğrudan kütüphane kimliğiyle deneniyor'); }
    else { try { vid = JSON.parse(at).voice_id || id; } catch (e) {} console.log(ad, 'eklendi'); }
    // üret
    const t = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}?output_format=mp3_44100_128`, {
      method: 'POST', headers: H,
      body: JSON.stringify({ text: METIN, model_id: 'eleven_v4', voice_settings: { stability: 0.5, similarity_boost: 0.75 } })
    });
    if (!t.ok) { console.log(ad, 'üretilemedi:', t.status, (await t.text()).slice(0, 200)); continue; }
    const ham = path.join(dir, ad.toLowerCase() + '-ham.mp3');
    fs.writeFileSync(ham, Buffer.from(await t.arrayBuffer()));
    const out = path.join(dir, ad.toLowerCase() + '.mp3');
    cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', ham, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', out]);
    console.log(ad, 'hazır', out);
  }
})().catch(e => { console.error(e); process.exit(1); });
