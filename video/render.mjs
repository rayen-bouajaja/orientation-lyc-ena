// usage: node render.mjs <outdir> <fps> [onlyTimesCsv]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import { mkdirSync } from 'fs';
import path from 'path';

const [outDir, fpsArg, only] = process.argv.slice(2);
const fps = Number(fpsArg || 60), DUR = 15;
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('file://' + path.resolve('scene.html'));
await page.evaluate(() => window.ready);
const times = only ? only.split(',').map(Number) : Array.from({ length: fps * DUR }, (_, i) => i / fps);
for (let i = 0; i < times.length; i++) {
  await page.evaluate(t => window.renderAt(t), times[i]);
  const name = only ? `t_${times[i].toFixed(2)}.png` : `f_${String(i).padStart(4, '0')}.png`;
  await page.screenshot({ path: path.join(outDir, name), type: 'png' });
  if (i % 60 === 0) console.log('frame', i, '/', times.length);
}
await browser.close();
