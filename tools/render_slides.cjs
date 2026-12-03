// Renders revised slides: original image + text patches -> PNG (1920x1080).
// Usage: node tools/render_slides.cjs <spec.json> <outDir> [day:n ...]
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const [specFile, outDir, ...only] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
// IP deck faces: condensed display titles (Anton, League Gothic, Bebas Neue, Oswald) and Montserrat / Inter body text
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=League+Gothic&family=Oswald:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800;900&display=block" rel="stylesheet">';
const BASE = `*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;width:1920px;height:1080px}
.p{position:absolute;display:flex;flex-direction:column;justify-content:center;font-family:Inter,sans-serif;font-weight:700;color:#111;line-height:1.2}
.anton{font-family:Anton,sans-serif;font-weight:400;line-height:1.05}
.gothic{font-family:'League Gothic',sans-serif;font-weight:400;line-height:1}
.bebas{font-family:'Bebas Neue',sans-serif;font-weight:400;line-height:1}
.oswald{font-family:Oswald,sans-serif;line-height:1.1}
.mont{font-family:Montserrat,sans-serif}
.p ul{padding-left:1.1em}.p li{margin:.15em 0}
u{text-underline-offset:.12em;text-decoration-thickness:2px}`;
(async () => {
  fs.mkdirSync(outDir, {recursive: true});
  const b = await chromium.launch();
  const pg = await b.newPage({viewport: {width: 1920, height: 1080}});
  for (const s of spec.slides) {
    const id = `${s.day}:${s.n}`;
    if (only.length && !only.includes(id)) continue;
    const src = path.join(root, `assets/slides/original/day${s.day}/${s.n}.webp`);
    const img = 'data:image/webp;base64,' + fs.readFileSync(src).toString('base64');
    const patches = s.patches.map(p => `<div class="p ${p.cls || ''}" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;${p.bg ? 'background:' + p.bg + ';' : ''}${p.style || ''}">${p.html}</div>`).join('');
    await pg.setContent(`${FONTS}<style>${BASE}${spec.css || ''}</style><img class="bg" src="${img}">${patches}`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.waitForTimeout(150);
    await pg.screenshot({path: path.join(outDir, `day${s.day}-${s.n}.png`)});
    console.log('rendered', id);
  }
  await b.close();
})();
