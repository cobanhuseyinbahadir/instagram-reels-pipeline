// V14 Defne konuk sesi adayları: kütüphane kimliğiyle (hesaba eklemeden) aynı metni okutur, -16 LUFS'a getirir.
// Kullanım: node uret.cjs   (ELEVENLABS_API_KEY ortam değişkeninden okunur, yazdırılmaz)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error('ELEVENLABS_API_KEY yok'); process.exit(1); }
const dir = __dirname;
const H = { 'xi-api-key': key, 'content-type': 'application/json' };
const hedef = { 'oPC5I9GKjMReiaM29gjY': 'Gokce', 'aEJD8mYP0nuof1XHShVY': 'Gozde', 'MzfWWOj9g3sIKex1YFMV': 'Duygu', 'FDs1ZX5J4e4f2c2erxtW': 'Fili' };
const METIN = "[cheerful, a little rushed] En son ne zaman 'ben şunu istiyorum' dedim, hatırlamıyorum. [bright, smiling] Arkadaşlarım 'Şu kafeye gidelim mi?' diyor, 'Bana uyar' diyorum. [flat, a little tired] Dün istemediğim bir plana yine evet dedim. [deflated, a little sad] Eve dönünce de kendime kızdım.";
(async () => {
  for (const id of Object.keys(hedef)) {
    const ad = hedef[id];
    const t = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
      method: 'POST', headers: H,
      body: JSON.stringify({ text: METIN, model_id: 'eleven_v4', voice_settings: { stability: 0.5, similarity_boost: 0.75 } })
    });
    if (!t.ok) { console.log(ad, 'üretilemedi:', t.status, (await t.text()).slice(0, 200)); continue; }
    const ham = path.join(dir, ad.toLowerCase() + '-ham.mp3');
    fs.writeFileSync(ham, Buffer.from(await t.arrayBuffer()));
    const out = path.join(dir, ad.toLowerCase() + '.mp3');
    cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', ham, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', out]);
    const d = cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString().trim();
    console.log(ad, 'hazır', out, d + ' sn');
  }
})().catch(e => { console.error(e); process.exit(1); });
