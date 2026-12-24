// AI Usage, 54 seconds. The panel and the window are the app's own QML drawn with its sample data
// (qt/cek.py → kareler/); the panda is Pofuduk's own page. Notification texts: ai_usage/i18n.py.
import { Actor, Caption, Pointer, Take, el, show, seg, kf, ease, lerp, clamp } from './motor.js';
import { GROUND, panel, ring } from './masaustu.js';

const P = (fn) => (w) => fn(w.__pofuduk, w);
const pet = (type, m = {}) => (w) => w.__emit('pet:event', { type, ...m });
const cmd = (type, m = {}) => (w) => w.__emit('pet:command', { type, ...m });
const LEFT = 14, AMBER = '#ffc533';
const COUNT = { panel: [75], 'panel-in': [72], pencere: [75], 'pencere-in': [72] };

export default {
  dur: 54, cls: 'koyu',
  /** ortak: as the second part of the combined film: { bas: where the ring comes from, son: where it goes } */
  build(root, { L, dil, ortak }) {
    const sky = el(`<svg viewBox="0 0 1920 1080" width="1920" height="1080" style="left:0;top:0"><defs>
      <radialGradient id="g1"><stop offset="0" stop-color="#2b2413"/><stop offset="1" stop-color="#2b2413" stop-opacity="0"/></radialGradient>
      <radialGradient id="g2"><stop offset="0" stop-color="#12233a"/><stop offset="1" stop-color="#12233a" stop-opacity="0"/></radialGradient>
      <radialGradient id="g3"><stop offset="0" stop-color="#12291f"/><stop offset="1" stop-color="#12291f" stop-opacity="0"/></radialGradient></defs>
      <rect width="1920" height="1080" fill="#07080a"/><circle class="a" cx="1420" cy="430" r="760" fill="url(#g1)"/><circle class="b" cx="260" cy="1000" r="720" fill="url(#g2)"/><circle class="c" cx="1700" cy="1150" r="620" fill="url(#g3)"/></svg>`, root);
    const [ga, gb, gc] = ['.a', '.b', '.c'].map((c) => sky.querySelector(c));
    const stage = el('<div class="stage"></div>', root), over = el('<div class="stage"></div>', root);
    el(`<style>
      .buyuk { left: 0; top: 0; transform-origin: 0 0; } .buyuk text { font-family: Inter; }
      .take { border-radius: 14px; } .cerceve { left: 0; top: 0; transform-origin: 0 0; border-radius: 12px; overflow: hidden; box-shadow: 0 0 0 1px #2b2f30, 0 40px 100px rgba(0,0,0,.65); background: #07080a; }
      .cerceve .take { position: absolute; border-radius: 0; }
      .baslik { position: absolute; left: 0; right: 0; top: 0; height: 40px; background: #101112; border-bottom: 1px solid #242728; font: 600 15px/40px Inter; color: #cdcdcd; text-align: center; }
      .baslik i { position: absolute; top: 14px; width: 12px; height: 12px; border-radius: 50%; background: #35393a; }
      .isaret { left: 0; top: 0; border-radius: 14px; border: 4px solid ${AMBER}; box-shadow: 0 0 0 8px rgba(255,197,51,.14); }
      .bildirim { left: 1130px; width: 690px; border-radius: 22px; background: #17191a; box-shadow: 0 0 0 1px #2b2f30, 0 30px 70px rgba(0,0,0,.55); padding: 26px 30px; display: flex; gap: 22px; align-items: center; }
      .bildirim b { display: block; font: 600 28px/1.2 Inter; margin-bottom: 8px; } .bildirim p { margin: 0; font: 400 26px/1.42 Inter; color: #cdcdcd; }
      .bildirim .simge { flex: none; }
      .kaynak { font: 500 40px/1 Inter; padding: 26px 36px; border-radius: 22px; background: #121314; box-shadow: inset 0 0 0 1.5px #2a2e2f; color: #f4f4f6; position: absolute; white-space: nowrap; }
      .kaynak.api { background: #f4f4f6; color: #07080a; }
      .not { position: absolute; left: 120px; top: 880px; font: 500 24px Inter; color: #80857f; }
    </style>`, root);

    const dock = panel(stage, { tray: `<span class="yer" style="width:44px;height:44px"></span>`, clock: '14:32' });

    // ---- the ring: big at first, then the tray icon
    const R = 206, C = 2 * Math.PI * R;
    const big = el(`<svg class="buyuk" viewBox="0 0 480 480" width="480" height="480"><circle cx="240" cy="240" r="${R}" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="42"/><circle class="yay" cx="240" cy="240" r="${R}" fill="none" stroke="${AMBER}" stroke-width="42" stroke-linecap="round" transform="rotate(-90 240 240)"/><text class="n" x="240" y="246" text-anchor="middle" dominant-baseline="central" font-weight="600" font-size="150" letter-spacing="-6" fill="#f4f4f6"></text></svg>`, over);
    const arc = big.querySelector('.yay'), num = big.querySelector('.n');
    const setRing = (v, pct = true) => { arc.setAttribute('stroke-dasharray', `${C * v / 100} ${C * 2}`); const n = Math.round(v); num.textContent = pct ? L(`%${n}`, `${n}%`) : n; };

    // ---- the panel and the window (real frames)
    const small = new Take(COUNT, 1760, 2640, dil === 'en' ? 'en/' : ''), frame = el('<div class="cerceve" style="width:440px;height:660px"></div>', over);
    small.el.style.cssText = 'width:440px;height:660px'; frame.append(small.el);
    const wide = new Take(COUNT, 1920, 1680, dil === 'en' ? 'en/' : ''), win = el('<div class="cerceve" style="width:640px;height:600px"><div class="baslik"><i style="right:16px"></i><i style="right:38px"></i><i style="right:60px"></i>AI Usage</div></div>', over);
    wide.el.style.cssText = 'width:640px;height:560px;top:40px'; win.append(wide.el);
    const mark = el('<div class="isaret"></div>', over);

    // ---- notifications: what notify.level and notify.exhausts say
    const notes = [[L('Codex · Haftalık: %80 kullanıldı, 1 g 20 sa sonra sıfırlanır', 'Codex · Weekly: 80% used, resets in 1 d 20 h'), 20, 32.1], [L('Codex · Haftalık bu hızla 12:01 dolacak', 'Codex · Weekly runs out 12:01 at this rate'), 14, 33.6]].map(([text, left, at], i) =>
      ({ at, e: el(`<div class="bildirim" style="top:${300 + i * 200}px"><span class="simge">${ring(left, { size: 84, ink: '#f4f4f6', track: 'rgba(255,255,255,.27)' })}</span><div><b>AI Usage</b><p>${text}</p></div></div>`, over) }));

    // ---- the panda says it
    const panda = new Actor({ src: '/app/ui/pet/index.html?seed=12&dpr=5', w: 510, h: 450, t0: 37.2, t1: 43.8, pre: 8, cues: [
      [30, P((p) => { p.st.look = { x: 0, y: 0, z: 0 }; p.st.nextLook = 9e4; })],
      [37.1, pet('leap', { on: true, dir: -1 })], [38.1, pet('leap', { on: false })], [38.1, pet('land', { hard: true })],
      [38.9, cmd('notice', { level: 'warn', text: 'Bu hızla Codex haftalık limitin yarın 12:01 civarı dolacak, sıfırlanmadan önce (şu an %86). Biraz yavaşlayalım mı?', sound: 'reminder' })],
    ] });
    over.append(panda.el);

    // ---- sources
    const names = [['Claude', 0], ['Codex', 0], ['OmniRoute', 0], ['Cursor', 1], ['Copilot', 1], ['Antigravity', 1], ['Gemini CLI', 1], ['Windsurf', 1], ['Kiro', 1], [L('37 API sağlayıcısı', '37 API providers'), 2]];
    const rows = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9]];
    const tags = names.map(([n, k]) => el(`<span class="kaynak${k === 2 ? ' api' : ''}">${n}</span>`, over));

    const son = el(`<div class="son" style="position:absolute"><div style="position:absolute;left:0;right:0;top:560px"><div class="ad" style="font-size:150px">AI Usage</div><div class="soz" style="margin-top:22px">${L('Ücretsiz. Windows, macOS ve Linux için.', 'Free. For Windows, macOS and Linux.')}</div><div class="url" style="margin-top:36px;color:${AMBER}">pofuduk.kshup.com</div></div></div>`, over);
    const credit = el(`<div class="not">${L('Görüntüler örnek veriyle çekildi.', 'Recorded with sample data.')}</div>`, over);

    const cap = (o) => new Caption({ parent: over, x: 120, ...o });
    const caps = [
      cap({ t0: ortak ? .9 : .2, t1: 5.7, y: 300, w: 900, size: 104, eyebrow: '<span style="font:600 44px/1 Outfit;color:#f4f6f3">AI Usage</span>', lines: L(['Yapay zeka', 'limitlerin,', '<em>tek halkada.</em>'], ['Your AI limits,', '<em>in one ring.</em>']) }),
      cap({ t0: 5.9, t1: 9.5, y: 300, w: 860, lines: L(['Panelinde ya da', 'tepside <em>hep göz', 'önünde.</em>'], ['In your panel', 'or tray, <em>always', 'in sight.</em>']), sub: L('En kısıtlı pencerede kalan yüzdeyi gösterir.', 'Shows what’s left in your tightest window.') }),
      cap({ t0: 9.9, t1: 14.3, y: 280, w: 880, lines: L(['Tıkla, <em>bütün', 'limitlerin açılsın.</em>'], ['Click it to see', '<em>every limit.</em>']), sub: L('5 saatlik ve haftalık pencereler, ne zaman sıfırlanacaklarıyla birlikte.', '5-hour and weekly windows, with the time each one resets.') }),
      cap({ t0: 14.5, t1: 17.9, y: 300, w: 760, size: 76, lines: L(['Beyaz çizgi,', 'eşit harcasan', '<em>nerede olacağını', 'gösterir.</em>'], ['The white line', 'marks where', '<em>an even pace', 'would be.</em>']) }),
      cap({ t0: 18.2, t1: 21.5, y: 300, w: 760, size: 76, lines: L(['Bu hızla erken', 'bitecekse, <em>ne zaman', 'biteceğini yazar.</em>'], ['On pace to', 'run out early?', '<em>It says when.</em>']) }),
      cap({ t0: 21.9, t1: 26.7, y: 250, w: 600, size: 68, lines: L(['Tokenlarını', '<em>gün gün sayar.</em>'], ['Counts tokens,', '<em>day by day.</em>']), sub: L('API fiyatlarıyla karşılığını da yazar.', 'With what they would cost at API prices.') }),
      cap({ t0: 26.9, t1: 31.0, y: 250, w: 600, size: 68, lines: L(['Hangi model,', 'hangi proje,', '<em>ne kadar?</em>'], ['Which model,', 'which project,', '<em>how much?</em>']), sub: L('Geçmiş bu cihazda saklanır.', 'History is kept on this device.') }),
      cap({ t0: 31.4, t1: 37.0, y: 270, w: 960, lines: L(['%80’de, %95’te', 've erken dolacaksa', '<em>haber verir.</em>'], ['Alerts at 80%, at 95%,', 'and when you’re about', '<em>to run out early.</em>']) }),
      cap({ t0: 37.5, t1: 43.0, y: 280, w: 860, lines: L(['AI Usage ölçer,', '<em>Pofuduk söyler.</em>'], ['AI Usage measures,', '<em>Pofuduk tells you.</em>']), sub: L('İkisi birlikte kuruluysa uyarıları masaüstündeki panda verir.', 'With both installed, the panda on your desktop delivers the alerts.') }),
      cap({ t0: 43.3, t1: 47.9, y: 290, w: 700, size: 76, lines: L(['Kullandığın', '<em>öteki araçları', 'da ekle.</em>'], ['Add the other', '<em>tools you use.</em>']), sub: L('Claude ve Codex hazır gelir, ötekiler ayarlardan açılır.', 'Claude and Codex are ready from the start; turn the rest on in Settings.') }),
    ];
    const yer = dock.tray.querySelector('.yer'), TRAY = { x: 0, y: 1032 };
    const mouse = [new Pointer(over, { t0: 7.6, t1: 10.4, keys: [[7.6, 1180, 560], [8.8, 1416, 950], [9.35, 1416, 950], [9.75, 1676, 1044, ease.io], [10.4, 1500, 1000]], clicks: [9.3] })];
    const sounds = [[9.3, 'tik'], [.25, 'dolum'], [9.75, 'dolum'], [22.0, 'dolum'], [32.1, 'bildirim'], [33.6, 'bildirim'], [5.0, 'gecis'], [21.5, 'gecis'], [31.1, 'gecis'], [43.0, 'gecis'], [47.8, 'gecis'], ...tags.map((_, i) => [43.7 + i * .13, 'satir'])];

    return { actors: [panda], sounds, async at(t) {
      if (!TRAY.x) { const k = stage.style.transform; stage.style.transform = 'none'; const r = yer.getBoundingClientRect(); TRAY.x = r.x + r.width / 2; stage.style.transform = k; }
      ga.setAttribute('transform', `translate(${Math.sin(t * .21) * 90} ${Math.cos(t * .17) * 50})`); gb.setAttribute('transform', `translate(${Math.cos(t * .19) * 110} 0)`); gc.setAttribute('transform', `translate(${Math.sin(t * .13) * 120} 0)`);
      // ring: fills, flies to the tray, comes back for the end
      const fill = seg(t, .25, 1.6, (k) => 1 - (1 - k) ** 4), fly = seg(t, 4.75, 5.75, ease.quint), end = seg(t, 48.0, 48.9, ease.quint);
      const come = ortak ? seg(t, .1, 1.2, ease.quint) : 1, pct = come > .5 && (fly < .5 || end > .5);
      setRing(ortak ? lerp(20, LEFT, seg(t, .7, 1.9)) : LEFT * fill, pct);
      num.setAttribute('font-size', pct ? 150 : 210);
      const from = ortak?.bas || { x: 1400, y: 500, s: 1.12 }, to = ortak?.son || { x: 960, y: 330, s: .86 };
      const s = lerp(lerp(lerp(from.s, 1.12, come), 44 / 480, fly), to.s, end), cx = lerp(lerp(lerp(from.x, 1400, come), TRAY.x, fly), to.x, end), cy = lerp(lerp(lerp(from.y, 500, come), TRAY.y, fly), to.y, end) - 4 * 60 * fly * (1 - fly);
      const zoom = kf(t, [[5.9, 1], [7.0, 3.2, ease.io], [9.35, 3.2], [9.75, 1, ease.io]]);      // a look at the tray
      const zx = (v) => 1790 + (v - 1790) * zoom, zy = (v) => 1080 + (v - 1080) * zoom;
      stage.style.transform = `translate(${1790 * (1 - zoom)}px,${1080 * (1 - zoom)}px) scale(${zoom})`;
      const pulse = t > 7 && t < 9 ? 1 + .1 * Math.max(0, Math.sin((t - 7) * Math.PI / .6)) : 1;
      big.style.transform = `translate(${zx(cx)}px,${zy(cy)}px) scale(${s * zoom * pulse}) translate(-240px,-240px)`;
      dock.clock.textContent = '14:32';

      // panel: grows out of the tray, then a closer look at the meters
      const op = seg(t, 9.6, 10.05, ease.expo), gone = seg(t, 21.3, 21.9, ease.in);
      show(frame, t >= 9.6 && gone < 1);
      if (t >= 9.6 && gone < 1) {
        const [px, py, pk] = kf(t, [[14.2, [1170, 20, 1.45]], [15.2, [985, -430, 2.12], ease.io], [30, [985, -430, 2.12]]]);
        frame.style.transform = `translate(${px}px,${py + (1 - op) * 80 + gone * 1300}px) scale(${pk * lerp(.94, 1, op)})`; frame.style.opacity = op;
        if (t < 17.8) await small.draw('panel', (t - 9.75) * 60); else await small.draw('panel-in', (t - 17.8) * 60);
      }
      // what the caption is about
      const b1 = t > 15.3 && t < 17.8, b2 = t > 19.3 && t < 21.3; show(mark, b1 || b2);
      if (b1 || b2) { const [x, y, w, h, a, z] = b1 ? [1010, 376, 884, 142, 15.4, 17.7] : [1010, 651, 884, 138, 19.3, 21.3]; const q = seg(t, a, a + .4, ease.back); mark.style.cssText += `;width:${w}px;height:${h}px;opacity:${Math.min(clamp(q * 2), 1 - seg(t, z - .25, z))};transform:translate(${x}px,${y}px) scale(${lerp(1.06, 1, q)})`; }

      // window
      const wi = seg(t, 21.8, 22.5, ease.expo), wo = seg(t, 31.0, 31.6, ease.in); show(win, t >= 21.8 && wo < 1);
      if (t >= 21.8 && wo < 1) {
        win.style.transform = `translate(${800 + 200 * (1 - wi)}px,${26 - 1200 * wo}px) scale(1.6)`; win.style.opacity = wi;
        if (t < 26.8) await wide.draw('pencere', (t - 22.05) * 60); else await wide.draw('pencere-in', (t - 26.8) * 60);
      }

      for (const { at, e } of notes) { const q = seg(t, at, at + .6, ease.back), off = seg(t, 36.7, 37.2, ease.in); show(e, t >= at && off < 1); e.style.opacity = clamp(q * 2); e.style.transform = `translateX(${(1 - q) * 260 + off * 800}px)`; }

      const h = clamp((t - 37.4) / .7), away = seg(t, 42.9, 43.6, ease.io); panda.put(1400 + 1000 * away, lerp(-100, GROUND, h * h), 2.35, 255, 404);

      tags.forEach((e, i) => {
        const r = rows.findIndex((x) => x.includes(i)), c = rows[r].indexOf(i), a = 43.55 + i * .11, q = seg(t, a, a + .55, ease.back), off = seg(t, 47.7 + i * .02, 48.1 + i * .02, ease.in);
        show(e, t >= a && off < 1); if (t < a || off >= 1) return;
        const x = 900 + rows[r].slice(0, c).reduce((n, j) => n + tags[j].offsetWidth + 24, 0);
        e.style.opacity = clamp(q * 2) * (1 - off); e.style.transform = `translate(${x}px,${270 + r * 122 + (1 - q) * 40}px)`;
      });

      if (ortak) dock.el.style.transform = `translateY(${120 * seg(t, 47.9, 48.7, ease.in)}px)`;
      show(son, !ortak && t > 48.4); const q = seg(t, 48.6, 49.4); son.style.opacity = q; son.style.transform = `translateY(${(1 - q) * 40}px)`;
      show(credit, t > 14.4 && t < 31.2); credit.style.opacity = Math.min(seg(t, 14.6, 15.1), 1 - seg(t, 30.8, 31.2));
      for (const c of caps) c.at(t); for (const m of mouse) m.at(t);
    } };
  },
};
