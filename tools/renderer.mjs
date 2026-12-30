// Says which browser and renderer the phone tests get, and stops when it is the slow one. Used on GitHub before each phone test.
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), p = await b.newPage();
const r = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return g ? g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : 'no 3D'; });
console.log(b.version(), r); await b.close(); if (!/llvmpipe/.test(r)) { console.log('::error title=Slow renderer::The phone tests need lavapipe, see tools/chrome.sh. Got: ' + r); process.exit(1); }
