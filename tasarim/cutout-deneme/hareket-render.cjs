// Kullanım: node hareket-render.cjs
// Ö videosunun ses.wav + hizalama.json'ından ilk 5 cümleyi alır (ses yalnızca zamanlama/ses örneği içindir),
// cümlelere konuşmacı atar (1-2 konuk, 3-5 danışman), kareleri çizer, ffmpeg ile birleştirir.
const { createRequire } = require('module');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const req = createRequire('C:/Users/Admin/Documents/Hemdem/motor/package.json');
const puppeteer = req('puppeteer-core');

const dir = __dirname;
const ses = 'C:/Users/Admin/Documents/Hemdem/gunluk/2026-11-23/04-video-Ö/ses.wav';
const hz = JSON.parse(fs.readFileSync('C:/Users/Admin/Documents/Hemdem/gunluk/2026-11-23/04-video-Ö/hizalama.json', 'utf8'));
const kimler = { 1: 'guest', 2: 'guest', 3: 'coun', 4: 'coun', 5: 'coun' };
const cumleler = hz.cumleler.filter(c => c.no <= 5).map(c => ({ bas: c.bas, son: c.son, kim: kimler[c.no], kelimeler: c.kelimeler }));
const SURE = cumleler[cumleler.length - 1].son + 0.5;
const c3 = cumleler.find(c => kimler[cumleler.indexOf(c) + 1] === 'coun');
const kesme = c3.bas - 0.12;
const sc = { cumleler, shots: [
  { kim: 'guest', bas: 0, son: kesme, giris: [0.35, 1.25] },
  { kim: 'coun', bas: kesme, son: SURE }
]};

(async () => {
  const fps = 24, n = Math.ceil(SURE * fps);
  const kareDir = path.join(dir, 'hareket-kareler'); fs.rmSync(kareDir, { recursive: true, force: true }); fs.mkdirSync(kareDir);
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--disable-gpu'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 540, height: 960 });
  await page.goto('file:///C:/Users/Admin/Documents/Hemdem/tasarim/cutout-deneme/oda-frontal.html');
  await page.addScriptTag({ content: fs.readFileSync(path.join(dir, 'hareket-sayfa.js'), 'utf8') });
  await page.evaluate(s => window.kur(s), sc);
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.setT(t), i / fps);
    await page.screenshot({ path: path.join(kareDir, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 });
  }
  await browser.close();
  const out = path.join(dir, 'hareket-deneme.mp4');
  cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(fps), '-i', path.join(kareDir, '%04d.jpg'),
    '-ss', '0', '-t', String(SURE), '-i', ses, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-c:a', 'aac', '-b:a', '128k', '-shortest', out]);
  console.log('hazır', out, SURE.toFixed(1) + ' sn, ' + n + ' kare');
})().catch(e => { console.error(e); process.exit(1); });
