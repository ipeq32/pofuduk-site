// The cover of the site's film: a light half for Pofuduk, a dark one for AI Usage. On the page the
// living panda sits on the window's top edge, right over its half, so that half has room for its legs.
import { el } from './motor.js';
import { wallpaper, ring } from './masaustu.js';

export default {
  dur: .1, cls: 'koyu',
  build(root) {
    el(`<style>.ad { font: 600 150px/1 Outfit; letter-spacing: -.04em; top: 792px; white-space: nowrap; }
      .kesik { width: 1920px; height: 1080px; overflow: hidden; clip-path: polygon(0 0, 1066px 0, 854px 1080px, 0 1080px); } .kesik > * { position: absolute; }</style>`, root);
    el('<div style="inset:0;background:radial-gradient(900px 760px at 1480px 420px,#2e2611,transparent),radial-gradient(760px 620px at 1800px 1080px,#12291f,transparent),#07080a"></div>', root);
    const light = el('<div class="kesik acik"></div>', root); wallpaper(light)(0);
    el('<div class="ad" style="left:120px">Pofuduk</div>', light);
    el(`<div style="left:1254px;top:176px">${ring(14, { size: 500, ink: '#f4f6f3', track: 'rgba(255,255,255,.13)', tone: '#ffc533' })}</div>`, root);
    el('<div class="ad" style="right:auto;left:1204px;width:600px;text-align:center">AI Usage</div>', root);
    return { at() {} };
  },
};
