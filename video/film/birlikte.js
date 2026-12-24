// The site's film: both parts in one, 1:52. Pofuduk, then a look at the ring in its tray, which is
// AI Usage, then one end card that says they are two separate downloads.
import { Actor, Caption, el, show, seg, kf, ease, lerp, clamp } from './motor.js';
import pofuduk from './pofuduk.js';
import aiusage from './aiusage.js';

export const PART = 57.6, END = PART + 48;      // where AI Usage starts; where the end card does
const ZOOM = 3.2, PIVOT = [1790, 1080];         // the look at the tray
const P = (fn) => (w) => fn(w.__pofuduk, w);
const pet = (type, m = {}) => (w) => w.__emit('pet:event', { type, ...m });
const down = '<svg viewBox="0 0 20 20" width="30" height="30"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default {
  dur: 112.8, cls: '',
  build(root, o) {
    const { L } = o;
    const light = el('<div class="katman acik"></div>', root), dark = el('<div class="katman koyu"></div>', root);
    const words = el('<div class="katman acik bos"></div>', root), end = el('<div class="katman koyu bos"></div>', root);
    const bas = { x: 0, y: 0, s: 40 * ZOOM * .96 / 454 };
    const a = pofuduk.build(light, { ...o, ortak: true });
    const b = aiusage.build(dark, { ...o, ortak: { bas, son: { x: 1305, y: 292, s: .58 } } });
    for (const x of b.actors) x.off = PART;

    const bridge = new Caption({ parent: words, x: 120, y: 300, w: 900, size: 92, t0: 53.5, t1: 57.75, lines: L(['Köşedeki halka', 'ayrı bir uygulama:', '<em>AI Usage.</em>'], ['The ring in the corner', 'is a separate app:', '<em>AI Usage.</em>']) });

    // ---- the end: two cards, two downloads
    el(`<style>
      .uyg { top: 0; width: 630px; height: 292px; border-radius: 40px; padding: 40px 48px; }
      .uyg b { display: block; font: 600 84px/1 Outfit; letter-spacing: -.035em; } .uyg p { margin: 14px 0 26px; font: 400 31px/1.3 Inter; white-space: nowrap; }
      .uyg span { display: inline-flex; align-items: center; gap: 12px; font: 600 29px/1 Inter; padding: 16px 26px 16px 20px; border-radius: 16px; }
    </style>`, root);
    const card = (left, bg, ink, mut, name, text, col, on) => el(`<div class="uyg" style="left:${left}px;background:${bg};color:${ink};box-shadow:0 0 0 1.5px rgba(255,255,255,.12),0 40px 90px rgba(0,0,0,.5)"><b>${name}</b><p style="color:${mut}">${text}</p><span style="background:${col};color:${on}">${down}${L('İndir', 'Download')}</span></div>`, end);
    const cards = [
      card(300, 'linear-gradient(180deg,#fdfcf6,#dff0e2)', '#0c0d0b', '#4c5249', 'Pofuduk', L('Masaüstündeki panda asistan', 'A panda assistant for your desktop'), '#2fae63', '#08120c'),
      card(990, '#141617', '#f4f6f3', '#a3a8a2', 'AI Usage', L('Yapay zeka limitlerin tek halkada', 'Your AI limits in one ring'), '#ffc533', '#1a1303'),
    ];
    const TOP = 474;
    const panda = new Actor({ src: '/app/ui/pet/index.html?seed=8&dpr=4', w: 510, h: 450, t0: END, t1: 113, pre: 7, cues: [
      [END - 6, P((p) => { p.st.look = { x: 0, y: 0, z: 0 }; p.st.nextLook = 9e4; })],
      [END + .4, pet('leap', { on: true, dir: 1 })], [END + 1.2, pet('leap', { on: false })], [END + 1.2, pet('viewport', { l: 0, t: 0, r: 510, b: 450, ledge: true, seat: 'window' })], [END + 1.2, pet('land', { hard: true })],
      [END + 1.7, P((p) => p.sitOnLedge(60000))], [END + 2.6, (w) => w.__emit('pet:command', { type: 'action', action: 'wave' })], [END + 5.2, P((p) => { p.happy(1600, false); })],
    ] });
    end.append(panda.el);
    const last = new Caption({ parent: end, x: 160, y: 812, w: 1600, size: 68, align: 'center', t0: END + 1.5, t1: 200, lines: [L('İki ayrı uygulama, <em>ayrı ayrı indirilir.</em>', 'Two separate apps, <em>two separate downloads.</em>')] });
    const foot = el(`<div style="left:0;right:0;top:922px;text-align:center;font:400 33px/1.4 Inter;color:#a3a8a2">${L('İkisi de ücretsiz. Windows, macOS ve Linux için.', 'Both free. For Windows, macOS and Linux.')} <b style="font-weight:600;color:#f4f6f3;margin-left:14px">pofuduk.kshup.com</b></div>`, end);

    const sounds = [...a.sounds, ...b.sounds.map(([t, n]) => [t + PART, n])];
    return { actors: [...a.actors, ...b.actors, panda], sounds, async at(t) {
      const open = seg(t, PART, PART + 1.05, ease.io);
      show(light, open < 1); show(dark, t >= PART); show(words, t > 53 && t < 58); show(end, t >= END);
      if (open < 1) {
        a.at(t);
        if (!bas.x) { const k = light.style.transform; light.style.transform = 'none'; const r = a.mini.getBoundingClientRect(), f = root.getBoundingClientRect(); bas.x = PIVOT[0] + (r.x - f.x + r.width / 2 - PIVOT[0]) * ZOOM; bas.y = PIVOT[1] + (r.y - f.y + r.height / 2 - PIVOT[1]) * ZOOM; light.style.transform = k; }
        const z = kf(t, [[53.0, 1], [54.5, ZOOM, ease.io]]);
        light.style.transform = z === 1 ? 'none' : `translate(${PIVOT[0] * (1 - z)}px,${PIVOT[1] * (1 - z)}px) scale(${z})`;
        if (t > 54.6) a.mini.style.transform = `scale(${1 + .1 * Math.max(0, Math.sin((t - 54.6) * Math.PI / .6)) * (1 - seg(t, 56.9, 57.4))})`;
        bridge.at(t);
      }
      if (t >= PART) {
        dark.style.clipPath = open < 1 ? `circle(${lerp(20 * ZOOM, 2000, open)}px at ${bas.x}px ${bas.y}px)` : 'none';
        await b.at(t - PART);
      }
      if (t >= END) {
        cards.forEach((c, i) => { const q = seg(t, END + .25 + i * .14, END + 1.0 + i * .14, ease.back); c.style.transform = `translateY(${TOP + (1 - q) * 640}px)`; });
        const h = clamp((t - END - .55) / .65); panda.put(752, lerp(-60, TOP, h * h), 1.17, 255, 404);
        last.at(t); foot.style.opacity = seg(t, END + 2.6, END + 3.2);
      }
    } };
  },
};
