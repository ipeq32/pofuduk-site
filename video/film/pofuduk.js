// Pofuduk, 60 seconds. The panda and the chat are the app's own pages (../../pofuduk/src/renderer);
// what the main process would send them (settings, messages, notices) is sent by the cues here,
// in the app's own words (src/main/main.js, src/main/watch/index.js).
import { Actor, Caption, Pointer, el, show, seg, kf, ease, lerp, clamp } from './motor.js';
import { GROUND, panel, wallpaper, ring, icons } from './masaustu.js';

const PET = (seed, dpr = 5) => `/app/ui/pet/index.html?seed=${seed}&dpr=${dpr}`;
const emit = (ch, m) => (w) => w.__emit(ch, m);
const pet = (type, m = {}) => emit('pet:event', { type, ...m });
const cmd = (type, m = {}) => emit('pet:command', { type, ...m });
const P = (fn) => (w) => fn(w.__pofuduk, w);
const agent = (type, m = {}) => emit('agent:event', { type, ...m });

const TERM = 622;                              // top edge of the terminal
const stream = (t0, t1, text) => { const n = Math.ceil(text.length / 4); return Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * i / n, agent('text', { delta: text.slice(i * 4, i * 4 + 4) })]); };
const typing = (t0, t1, text) => [...text].map((_, i) => [t0 + (t1 - t0) * (i + .35 * Math.sin(i * 2.7)) / text.length, (w) => { const i2 = w.document.querySelector('#input'); i2.value = text.slice(0, i + 1); i2.dispatchEvent(new w.Event('input')); }]);

export default {
  dur: 60, cls: 'acik',
  /** ortak: as the first part of the combined film (birlikte.js), without its own end card */
  build(root, { L, ortak }) {
    const TASK = L('İndirilenler’deki ekran görüntülerini bir klasöre topla.', 'Put the screenshots in Downloads into one folder.');
    // the app's own words stay Turkish in the English film too: its interface has no English yet
    const DIR = L('~/İndirilenler', '~/Downloads'), SHOTS = L('Ekran görüntüleri', 'Screenshots');
    const MOVE = { title: 'Komut çalıştır', code: `mkdir -p "${SHOTS}" && mv Screenshot_*.png "${SHOTS}/"`, meta: `Klasör: ${DIR}` };
    const FOUND = L('7 ekran görüntüsü buldum. Hepsini **İndirilenler/Ekran görüntüleri** klasörüne taşıyacağım.', 'I found 7 screenshots. I’ll move them all to **Downloads/Screenshots**.');
    const DONE = L('Tamam, 7 dosya taşındı.', 'Done, 7 files moved.');
    const sky = wallpaper(root);
    const base = el('<div class="stage"></div>', root), stage = el('<div class="stage"></div>', root), over = el('<div class="stage"></div>', root);
    const sounds = [];

    // ---- the terminal the agent works in
    const term = el(`<div class="term"><div class="bar"><i></i><i></i><i></i><span>~/web-shop</span><u></u></div><pre></pre></div>`, stage);
    const LINES = [[27.7, '<span class="dim">$</span> claude'], [28.1, `<span class="you">› ${L('Giriş sayfasını yeni tasarıma geçir.', 'Move the sign-in page to the new design.')}</span>`], [28.9, L('● giris.html okunuyor', '● Reading login.html')], [29.9, L('● Bileşenler yazılıyor', '● Writing components')], [31.0, L('● Testler çalışıyor', '● Running tests')], [32.9, `<span class="ok">${L('✓ Bitti · 12 dk 4 sn', '✓ Done · 12m 4s')}</span>`]];
    const termText = term.querySelector('pre'), termTime = term.querySelector('u');

    const dock = panel(base, { tray: ring(20) });
    const mini = dock.tray.querySelector('.ring');

    // ---- the panda
    const panda = new Actor({ src: PET(3), w: 510, h: 450, t0: 0, t1: 46.4, pre: 6, cues: [
      [-1, P((p) => { p.st.look = { x: 0, y: 0, z: 0 }; p.st.nextLook = 9e4; })],
      [-.3, pet('leap', { on: true, dir: -1 })],
      [.62, pet('leap', { on: false })], [.62, pet('land', { hard: true })],
      [1.15, cmd('action', { action: 'wave' })], [1.3, P((p) => p.say('Merhaba! Ben Pofuduk 🐼', 3000))],
      [3.6, pet('viewport', { l: 0, t: 0, r: 510, b: 450, ledge: true, seat: 'panel' })], [3.7, P((p) => p.sitOnLedge(60000))],
      // over to the chat
      [6.0, pet('walk', { walking: true, dir: -1 })], [7.15, pet('walk', { walking: false })],
      [7.6, P((p) => { p.happy(900); })],
      [8.4, P((p) => { p.st.look = { x: .02, y: .45, z: 0 }; p.st.nextLook = 3e4; })],
      [10.95, cmd('status', { status: 'working' })],
      [13.45, cmd('status', { status: 'waiting' })],
      [16.0, cmd('status', { status: 'working' })],
      [17.75, cmd('celebrate', { kind: 'done', text: 'Bitti!', title: L('ekran görüntüleri', 'screenshots'), say: DONE, sound: true })],
      [21.0, P((p, w) => { p.dismissSign(false); w.document.querySelector('#bubble').hidden = true; })],
      [22.4, P((p) => { p.st.look = { x: .04, y: .5, z: .06 }; p.st.nextLook = 3e5; })],
      // up onto the terminal
      [26.95, P((p) => { p.st.look = { x: 0, y: .2, z: 0 }; })],
      [27.0, pet('leap', { on: true, dir: 1 })],
      [27.72, pet('leap', { on: false })], [27.72, pet('viewport', { l: 0, t: 0, r: 510, b: 450, ledge: true, seat: 'window' })], [27.72, pet('land', { hard: true })],
      [28.25, P((p) => { p.sitOnLedge(60000); p.st.nextLook = 0; })],
      [33.1, cmd('notice', { level: 'done', kind: 'agent', text: `Claude Code "web-shop" projesinde işini bitirdi (12 dk sürdü). ${L('Giriş sayfası yeni tasarıma geçti.', 'The sign-in page uses the new design.')}`, sign: { kind: 'done', text: 'Claude bitti!', sub: L('giriş sayfası', 'sign-in page') }, sound: 'taskDone' })],
      // back down for the warnings
      [38.3, P((p, w) => { p.dismissSign(false); w.document.querySelector('#bubble').hidden = true; })],
      [38.5, pet('leap', { on: true, dir: -1 })],
      [39.12, pet('leap', { on: false })], [39.12, pet('viewport', { l: 0, t: 0, r: 510, b: 450, ledge: false, seat: null })], [39.12, pet('land', { hard: true })],
      [39.9, cmd('notice', { level: 'warn', text: 'Bu hızla Claude haftalık limitin yarın 14:00 civarı dolacak, sıfırlanmadan önce (şu an %80). Biraz yavaşlayalım mı?', sound: 'reminder' })],
      [42.75, cmd('notice', { level: 'warn', text: 'İşlemci 92°C’ye çıktı, epey ısındı! 🔥 En çok node çalışıyor.', sound: 'reminder' })],
    ] });
    stage.append(panda.el);

    // ---- the chat window
    const chat = new Actor({ src: '/app/ui/chat/index.html?seed=5', w: 430, h: 580, t0: 7.0, t1: 27.3, pre: 1, wait: (w) => w.document?.querySelector('#chips')?.children.length > 0 && w.document.querySelector('#avatarImg')?.hidden === false, cues: [
      [6.02, (w) => { w.document.head.append(Object.assign(w.document.createElement('style'), { textContent: '.window-shell { box-shadow: none !important; }' })); }],
      [6.04, (w) => { w.document.querySelector('#chips').lastElementChild.remove(); }],
      [6.05, (w) => {                                             // the app scrolls smoothly: do that on the film's clock
        const m = w.document.querySelector('#scroll'); m.style.scrollBehavior = 'auto';
        const d = Object.getOwnPropertyDescriptor(w.Element.prototype, 'scrollTop'); let want = 0;
        Object.defineProperty(m, 'scrollTop', { get: () => d.get.call(m), set: (v) => { want = Math.min(v, m.scrollHeight - m.clientHeight); } });
        const css = w.__css; w.__css = () => { const c = d.get.call(m); want = Math.min(want, m.scrollHeight - m.clientHeight); if (Math.abs(want - c) > .5) d.set.call(m, Math.abs(want - c) < 2 ? want : c + Math.max(1, Math.abs(want - c) * .16) * Math.sign(want - c)); css(); };
      }],
      ...typing(8.7, 10.5, TASK),
      [10.85, (w) => w.document.querySelector('#sendBtn').click()],
      [10.9, agent('task-start', { task: { id: 't', title: TASK } })],
      [11.5, agent('assistant-end', { text: '', toolCalls: [{ id: 'a', name: 'find_files' }] })],
      [11.5, agent('tool-start', { id: 'a', name: 'find_files', desc: { title: 'Dosya ara', code: `${DIR}  ←  "Screenshot"` }, status: 'running' })],
      [12.0, agent('tool-end', { id: 'a', name: 'find_files', ok: true, output: '7 dosya' })],
      ...stream(12.15, 13.1, FOUND),
      [13.4, agent('assistant-end', { text: FOUND, toolCalls: [{ id: 'b', name: 'run_command' }] })],
      [13.4, agent('tool-start', { id: 'b', name: 'run_command', desc: MOVE, status: 'waiting' })],
      [13.45, agent('approval', { approval: { id: 'ok', tool: 'run_command', desc: MOVE } })],
      [15.98, agent('approval-resolved', { id: 'ok', decision: 'allow' })],
      [16.0, agent('tool-start', { id: 'b', name: 'run_command', desc: MOVE, status: 'running' })],
      [16.7, agent('tool-end', { id: 'b', name: 'run_command', ok: true, output: '' })],
      ...stream(17.0, 17.5, DONE),
      [17.6, agent('assistant-end', { text: DONE, toolCalls: [] })],
      [17.7, agent('task-end', { task: { id: 't', status: 'done', title: TASK } })],
      [21.75, (w) => w.document.querySelector('#modelChip').click()],
    ] });
    stage.append(chat.el); chat.el.style.filter = 'drop-shadow(0 18px 26px rgba(20, 60, 35, .20))';

    // ---- its own life: four at once
    const LIFE = [
      [L('Bambu yer', 'Eats bamboo'), '#e3f3e2', 11, [[-.4, 'eat']], 1.55], [L('Çay içer', 'Sips tea'), '#fdeedd', 21, [[-.7, 'tea']], 1.55],
      [L('Dans eder', 'Dances'), '#fde6ee', 31, [[.5, 'dance'], [4.75, 'dance']], 1.45], [L('Uyur', 'Sleeps'), '#26324d', 41, [[-3.2, 'sleep']], 1.55],
    ].map(([name, bg, seed, acts, k], i) => {
      const card = el(`<div class="hayat" style="background:${bg};left:${896 + (i % 2) * 478}px;top:${74 + (i >> 1) * 452}px"><span${i === 3 ? ' style="color:#dfe7fb"' : ''}>${name}</span></div>`, over);
      const a = new Actor({ src: PET(seed, 4), w: 510, h: 450, t0: 45.6, t1: 53.4, pre: 8, cues: [[37.7, P((p, w) => { w.document.querySelector('#bubble').style.display = 'none'; })], ...acts.map(([t, x]) => [45.6 + t, cmd('action', { action: x })])] });
      card.prepend(a.el); a.put(225, 392, k * 1.03, 255, 404); a.quiet = i !== 0; a.mute = true;      // their bubbles are hidden, so no voice either
      return { card, a };
    });
    const style = el('<style>.hayat{width:450px;height:424px;border-radius:40px;overflow:hidden;box-shadow:0 24px 60px rgba(20,60,35,.16)}.hayat span{position:absolute;left:32px;top:26px;font:600 30px/1 Inter;color:#22301f}.son .kart{position:absolute;left:380px;top:520px;width:1160px;height:448px;border-radius:44px;background:#fff;box-shadow:0 0 0 1px rgba(20,40,25,.08),0 40px 90px rgba(20,60,35,.2);padding:112px 0 0}</style>', root);

    // ---- end card
    const son = el(`<div class="son" style="position:absolute"><div class="kart"><div class="ad" style="font-size:142px">Pofuduk</div><div class="soz" style="margin-top:12px">${L('Ücretsiz. Windows, macOS ve Linux için.', 'Free. For Windows, macOS and Linux.')}</div><div class="url" style="margin-top:28px;color:#167a3c">pofuduk.kshup.com</div></div></div>`, over);
    const kart = son.querySelector('.kart');
    const bye = new Actor({ src: PET(8), w: 510, h: 450, t0: 53.0, t1: 60.1, pre: 7, cues: [
      [47, P((p) => { p.st.look = { x: 0, y: 0, z: 0 }; p.st.nextLook = 9e4; })],
      [52.9, pet('leap', { on: true, dir: 1 })], [54.05, pet('leap', { on: false })], [54.05, pet('viewport', { l: 0, t: 0, r: 510, b: 450, ledge: true, seat: 'window' })], [54.05, pet('land', { hard: true })],
      [54.5, P((p) => p.sitOnLedge(60000))], [55.2, cmd('action', { action: 'wave' })], [57.7, P((p) => { p.happy(1600, false); })],
    ] });
    over.append(bye.el);

    // ---- words
    const cap = (o) => new Caption({ parent: over, x: 120, ...o });
    const caps = [
      cap({ t0: .35, t1: 5.9, y: 250, w: 900, size: 104, eyebrow: '<span class="marka"><img src="/app/assets/icons/icon-256.png" width="64" height="64">Pofuduk</span>', lines: L(['Masaüstünde', 'yaşayan <em>bir panda', 'asistan.</em>'], ['A panda assistant', '<em>that lives on', 'your desktop.</em>']) }),
      cap({ t0: 7.1, t1: 13.1, y: 200, w: 700, lines: L(['Bir iş ver,', '<em>gerisini o yapsın.</em>'], ['Give it a job,', '<em>it does the rest.</em>']), sub: L('Pandaya çift tıkla, sohbet açılsın.', 'Double-click the panda to open the chat.') }),
      cap({ t0: 13.35, t1: 17.5, y: 200, w: 720, lines: L(['Dosya yazmadan,', 'komut çalıştırmadan', '<em>önce sana sorar.</em>'], ['Before it writes a file', 'or runs a command,', '<em>it asks you.</em>']), size: 76 }),
      cap({ t0: 17.75, t1: 20.5, y: 200, w: 720, lines: L(['Sen kendi işine dön,', '<em>bitince haber verir.</em>'], ['Get back to yours,', '<em>it tells you', 'when it’s done.</em>']), size: 76 }),
      cap({ t0: 20.8, t1: 26.3, y: 130, w: 720, size: 80, lines: L(['Zaten ödediğin', '<em>aboneliği kullanır.</em>'], ['Uses the subscription', '<em>you already pay for.</em>']), sub: L('Claude Code, Codex ya da deneysel Gemini CLI. Ollama seçersen her şey bilgisayarında kalır.', 'Claude Code, Codex or Gemini CLI (experimental). Pick Ollama and everything stays on your computer.') }),
      cap({ t0: 27.6, t1: 32.8, y: 260, w: 780, lines: L(['Kodlama ajanın', 'çalışırken', '<em>başında bekleme.</em>'], ['While your coding', 'agent works,', '<em>do something else.</em>']) }),
      cap({ t0: 33.2, t1: 38.2, y: 220, w: 780, lines: L(['İşi bitince', '<em>tabela kaldırır.</em>'], ['When it’s done,', '<em>up goes a sign.</em>']) }),
      cap({ t0: 39.2, t1: 45.4, y: 260, w: 820, lines: L(['Limitin dolmadan,', 'bilgisayarın ısınmadan', '<em>söyler.</em>'], ['Speaks up before', 'a limit runs out', '<em>or your PC overheats.</em>']), size: 78 }),
      cap({ t0: 45.9, t1: 52.7, y: 300, w: 720, lines: L(['Boş kalınca', '<em>kendi hayatını', 'yaşar.</em>'], ['Left alone,', '<em>it lives', 'its own life.</em>']), sub: L('Pencerelere tırmanır, kuş kovalar, seninle oyun oynar.', 'It climbs windows, chases birds and plays games with you.') }),
    ];
    caps[4].el.querySelector('.sub').style.width = '600px';
    el('<style>.marka{display:inline-flex;align-items:center;gap:18px;font:600 44px/1 Outfit;color:#0c0d0b}</style>', root);
    const chips = el(`<div class="chips" style="position:absolute;left:120px;top:470px;width:740px">${['Claude Code', 'Codex', 'Cursor', 'Antigravity', 'Gemini CLI', 'Copilot CLI', 'OpenCode', 'Zed'].map((c) => `<span>${c}</span>`).join('')}<span class="more">${L('+13 araç daha', '+13 more tools')}</span></div>`, over);
    const chip = [...chips.children];

    const turkish = L(false, true) && el('<div style="left:120px;top:884px;font:500 24px Inter;color:#5b6157">Pofuduk’s interface is in Turkish for now; it chats in English.</div>', over);

    const mouse = [
      new Pointer(over, { t0: 6.5, t1: 8.5, keys: [[6.5, 1600, 640], [7.35, 955, 800], [7.9, 955, 800], [8.5, 1090, 900]], clicks: [7.5, 7.7] }),
      new Pointer(over, { t0: 14.2, t1: 16.7, keys: [[14.2, 1130, 960], [15.3, 1312, 752], [16.1, 1312, 752], [16.7, 1400, 860]], clicks: [15.9] }),
      new Pointer(over, { t0: 20.9, t1: 23.0, keys: [[20.9, 1700, 760], [21.6, 1330, 905], [22.2, 1330, 905], [23.0, 1130, 860]], clicks: [21.75] }),
    ];
    for (const m of mouse) for (const c of m.clicks) sounds.push([c, 'tik']);
    for (let i = 0; i < TASK.length; i++) if (TASK[i] !== ' ') sounds.push([8.7 + 1.8 * i / TASK.length, 'tus']);
    for (const t of [26.35, 38.45, 45.5, 52.75]) sounds.push([t, 'gecis']);
    for (const [t] of LINES.slice(2)) sounds.push([t, 'satir']);

    if (ortak) { son.remove(); bye.el.remove(); }
    const actors = [panda, chat, ...LIFE.map((l) => l.a), ...(ortak ? [] : [bye])];
    return { actors, sounds, mini, at(t) {
      const desk = kf(t, [[0, 0], [26.2, 0], [27.1, 1], [38.3, 1], [39.1, 2], [45.4, 2], [46.3, 3], [52.6, 3], [53.5, 4]]);
      sky(desk);
      // camera: a little closer on the model picker
      const z = kf(t, [[20.3, 1], [21.5, 1.2, ease.io], [26.0, 1.2], [27.0, 1, ease.io]]);
      stage.style.transform = `translate(${1545 * (1 - z)}px,${1000 * (1 - z)}px) scale(${z})`;

      // panda: where, how big
      let x = kf(t, [[0, 1400], [6.0, 1400], [7.15, 950, ease.lin]]), y = kf(t, [[0, -120], [.62, GROUND, (k) => k * k]]), k = kf(t, [[0, 2.35], [6.0, 2.35], [7.2, 1.72]]);
      if (t >= 27.0) { const h = clamp((t - 27.0) / .72); x = lerp(950, 1400, h); y = lerp(GROUND, TERM, h) - 4 * 190 * h * (1 - h); k = lerp(1.72, 2, h); }
      if (t >= 38.5) { const h = clamp((t - 38.5) / .62); x = lerp(1400, 1370, h); y = lerp(TERM, GROUND, h * h) - 4 * 60 * h * (1 - h); k = lerp(2, 2.35, ease.io(h)); }
      if (t >= 45.4) x -= 1900 * seg(t, 45.4, 46.3, ease.io);
      panda.put(x, y, k, 255, 404);

      // chat: opens beside the panda, leaves with its desktop
      const o = seg(t, 7.85, 8.25, ease.back), leave = seg(t, 26.2, 27.1, ease.io);
      chat.put(1188 - 1900 * leave + 340 * (1 - o) * .12, 58 + (1 - o) * 60, 1.58 * lerp(.88, 1, o)); chat.el.style.opacity = seg(t, 7.85, 8.05); if (t < 7.85) show(chat.el, false);

      // terminal
      const on = t > 26.2 && t < 39.3; show(term, on);
      if (on) {
        term.style.transform = `translate(${980 + 1900 * (1 - seg(t, 26.2, 27.1, ease.io)) - 1900 * seg(t, 38.3, 39.1, ease.io)}px,${TERM}px)`;
        const html = LINES.filter(([a]) => t >= a).map(([, h]) => h).join('\n') + (t > 28.9 && t < 32.9 ? `\n<span class="dim">${'⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[Math.floor(t * 12) % 10]} ${L('çalışıyor…', 'working…')}</span>` : '');
        if (termText.innerHTML !== html) termText.innerHTML = html;
        const min = kf(t, [[28.6, 0], [32.9, 12, ease.io]]); termTime.textContent = t < 28.6 ? '' : `${Math.floor(min)} ${L('dk', 'min')}`;
        dock.clock.textContent = `14:${32 + Math.floor(min)}`;
      } else dock.clock.textContent = t < 30 ? '14:32' : '14:44';
      const p2 = t > 39.9 && t < 42.6 ? .5 - .5 * Math.cos((t - 39.9) * 2 * Math.PI / .9) : 0; mini.style.transform = `scale(${1 + .28 * p2})`;

      show(chips, t > 34 && t < 38.2);
      if (t > 34) { chip.forEach((c, i) => { const q = seg(t, 34.1 + i * .09, 34.6 + i * .09, ease.back); c.style.opacity = clamp(q * 1.6); c.style.transform = `translateY(${(1 - q) * 22}px)`; }); chips.style.opacity = 1 - seg(t, 37.85, 38.2); }

      LIFE.forEach(({ card }, i) => { const q = seg(t, 45.9 + i * .15, 46.6 + i * .15, ease.back), off = seg(t, 52.5 + i * .05, 53.1 + i * .05, ease.in); show(card, t > 45.85 && off < 1); card.style.opacity = clamp(q * 2); card.style.transform = `translateY(${(1 - q) * 90 - off * 1100}px) scale(${lerp(.9, 1, q)})`; });

      if (turkish) { show(turkish, t > 8.6 && t < 13.1); turkish.style.opacity = Math.min(seg(t, 8.8, 9.3), 1 - seg(t, 12.8, 13.1)); }
      show(son, t > 52.9); const q = seg(t, 53.0, 53.75, ease.back); kart.style.transform = `translateY(${(1 - q) * 560}px)`;
      const h = clamp((t - 53.45) / .6); bye.put(960, lerp(-80, 520, h * h), 1.95, 255, 404);

      for (const c of caps) c.at(t); for (const m of mouse) m.at(t);
    } };
  },
};
