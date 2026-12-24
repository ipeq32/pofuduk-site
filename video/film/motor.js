// The film engine: every frame is a function of its number. What moves on its own (the app's pages)
// runs on a virtual clock that is stepped frame by frame from its start; the rest is computed from t.
export const FPS = 60;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = {
  lin: (k) => k,
  out: (k) => 1 - (1 - k) ** 3,
  expo: (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)),
  in: (k) => k ** 3,
  io: (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  quint: (k) => (k < .5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2),
  back: (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
};
/** progress of t between a and b, eased */
export const seg = (t, a, b, e = ease.out) => e(clamp((t - a) / (b - a)));
/** keyframes: [[t, value, ease into it], ...]; values may be numbers or arrays */
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = ease.io] = keys[i], [t0, v0] = keys[i - 1];
    if (t < t1) { const k = e(clamp((t - t0) / (t1 - t0))); return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], k)) : lerp(v0, v1, k); }
  }
  return keys[keys.length - 1][1];
}
export function el(html, parent) {
  const d = document.createElement('template'); d.innerHTML = html.trim();
  const e = d.content.firstElementChild; parent?.append(e); return e;
}
export const show = (e, on) => { const d = on ? '' : 'none'; if (e.style.display !== d) e.style.display = d; };
const settle = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

/** An app page living in the film from second t0 to t1 on its own virtual clock.
 *  pre: seconds it has already lived when it appears. cues: [[film second, (window) => ...], ...]. */
export class Actor {
  constructor({ src, w, h, t0 = 0, t1 = 1e9, pre = 0, cues = [], cls = '', wait = (win) => win.__pofuduk }) {
    Object.assign(this, { src, w, h, t0, t1, pre, cls, wait, f: -1 });
    this.cues = cues.map(([t, fn]) => [t, fn]).sort((a, b) => a[0] - b[0]);
    this.el = el(`<iframe class="actor ${cls}" scrolling="no" style="width:${w}px;height:${h}px"></iframe>`);
    this.sounds = [];
  }
  get win() { return this.el.contentWindow; }
  async load() {
    const loaded = new Promise((r) => { this.el.onload = r; });
    this.el.src = this.src; await loaded;
    for (let i = 0; !this.wait(this.win); i++) { this.win.__tick(0); await new Promise((r) => setTimeout(r, 15)); if (i > 800) throw new Error(`açılmadı: ${this.src}`); }
    await this.win.document.fonts.ready;
    // what the app would play, with the film second it plays at
    const s = this.win.__pofuduk?.sounds;
    if (s) {
      s.play = (name) => { this.sounds.push([this.now, name]); };
      s.babble = (text) => { this.sounds.push([this.now, 'babble', text]); return Math.min(3000, text.length * 42); };
    }
    this.f = 0; this.c = 0; this.now = this.t0 - this.pre;
  }
  /** place it: its point (ax, ay) at x, y on the stage */
  put(x, y, scale, ax = 0, ay = 0, rot = 0) { this.el.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${scale}) translate(${-ax}px,${-ay}px)`; }
  async to(t) {
    const target = Math.round((t - this.t0 + this.pre) * FPS);
    while (this.f < target) {
      this.f++; this.now = this.t0 - this.pre + this.f / FPS;
      while (this.c < this.cues.length && this.cues[this.c][0] <= this.now + 1e-6) { this.cues[this.c][1](this.win, this); this.c++; await settle(); }
      this.win.__tick(this.f * 1000 / FPS);
      this.win.__css();
      if (this.f % 4 === 0 || this.f === target) await settle();
    }
  }
}

/** A take captured as numbered images, drawn on a canvas. */
export class Take {
  constructor(names, w, h, dir = '') { this.names = names; this.dir = dir; this.el = el(`<canvas class="take" width="${w}" height="${h}"></canvas>`); this.g = this.el.getContext('2d'); this.at = null; this.cache = new Map(); }
  async draw(name, i) {
    const [n] = this.names[name], url = `/kareler/${this.dir}${name}/${String(clamp(Math.round(i), 0, n - 1)).padStart(4, '0')}.png`;
    if (url === this.at) return;
    this.at = url;
    if (!this.cache.has(url)) { const img = new Image(); img.src = url; await img.decode(); if (this.cache.size > 6) this.cache.delete(this.cache.keys().next().value); this.cache.set(url, img); }
    this.g.drawImage(this.cache.get(url), 0, 0, this.el.width, this.el.height);
  }
}

/** Text that comes in word by word. lines: html strings; <em> marks the coloured part. */
export class Caption {
  constructor({ t0, t1, lines, sub, eyebrow, x, y, w = 800, size = 84, cls = '', align = 'left', parent }) {
    Object.assign(this, { t0, t1 });
    const wrap = (html) => html.replace(/(<[^>]+>)|([^\s<]+)/g, (m, tag, word) => tag || `<span class="w"><i>${word}</i></span>`);
    this.el = el(`<div class="cap ${cls}" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};--size:${size}px">
      ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2>${lines.map((l) => `<span class="line">${wrap(l)}</span>`).join('')}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`, parent);
    this.words = [...this.el.querySelectorAll('.w > i')]; this.sub = this.el.querySelector('.sub'); this.eye = this.el.querySelector('.eyebrow');
  }
  at(t) {
    const on = t >= this.t0 - .02 && t < this.t1; show(this.el, on); if (!on) return;
    const out = seg(t, this.t1 - .35, this.t1, ease.in);
    this.words.forEach((w, i) => { const k = seg(t, this.t0 + i * .055, this.t0 + i * .055 + .7, ease.expo); w.style.transform = `translateY(${(1 - k) * 105}%)`; w.style.opacity = k; });
    const d = this.t0 + this.words.length * .055 + .18;
    if (this.sub) { const k = seg(t, d, d + .6); this.sub.style.opacity = k; this.sub.style.transform = `translateY(${(1 - k) * 16}px)`; }
    if (this.eye) { const k = seg(t, this.t0 - .05, this.t0 + .5); this.eye.style.opacity = k; }
    this.el.style.opacity = 1 - out; this.el.style.transform = `translateY(${-24 * out}px)`;
  }
}

/** The pointer. keys: [[t, x, y], ...]; clicks: [t, ...] */
export class Pointer {
  constructor(parent, { t0, t1, keys, clicks }) {
    Object.assign(this, { t0, t1, keys: keys.map(([t, x, y]) => [t, [x, y], ease.io]), clicks });
    this.el = el(`<div class="pointer"><b></b><svg viewBox="0 0 28 34" width="42" height="51"><path d="M4 3v23.5l6.2-5.6 4.2 9.8 4.6-2-4.2-9.6 8.6-.6z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`, parent);
    this.ring = this.el.querySelector('b'); this.svg = this.el.querySelector('svg');
  }
  at(t) {
    const on = t >= this.t0 && t < this.t1; show(this.el, on); if (!on) return;
    const [x, y] = kf(t, this.keys);
    this.el.style.transform = `translate(${x}px,${y}px)`; this.el.style.opacity = Math.min(seg(t, this.t0, this.t0 + .25), 1 - seg(t, this.t1 - .25, this.t1));
    let press = 0, ring = 0, ro = 0;
    for (const c of this.clicks) { press = Math.max(press, t < c ? seg(t, c - .1, c) : 1 - seg(t, c, c + .16)); if (t >= c && t < c + .5) { ring = seg(t, c, c + .5); ro = 1 - ring; } }
    this.svg.style.transform = `scale(${1 - press * .16})`; this.ring.style.transform = `scale(${.3 + ring * 1.2})`; this.ring.style.opacity = ro * .55;
  }
}

/** dil: 'tr' or 'en'; a film gets L('Türkçe', 'English') */
export function open(film, root, dil = 'tr') {
  root.className = film.cls || '';
  const ctx = film.build(root, { dil, L: (tr, en) => (dil === 'en' ? en : tr) });
  const actors = ctx.actors || [];
  let chain = Promise.resolve();
  const api = {
    frames: Math.round(film.dur * FPS), dur: film.dur, ctx, actors,
    ready: (async () => {
      await Promise.all(actors.map((a) => a.load()));
      await Promise.all(['500 80px Outfit', '600 80px Outfit', '400 30px Inter', '500 30px Inter', '600 30px Inter', '400 20px "Plex Mono"', '500 20px "Plex Mono"'].map((f) => document.fonts.load(f, 'Aığşç')));
      await document.fonts.ready;
    })(),
    seek: (f) => (chain = chain.then(async () => {
      const t = f / FPS;       // off: the second at which the film an actor belongs to starts in this one
      for (const a of actors) { const s = t - (a.off || 0), on = s >= a.t0 && s < a.t1; show(a.el, on); if (on) await a.to(s); }
      await ctx.at(t);
      return true;
    })),
    sounds: () => [...actors.flatMap((a) => (a.quiet ? [] : a.sounds.filter(([t, n]) => !(a.mute && n === 'babble') && t >= a.t0 - .1 && t < a.t1 - .3).map(([t, ...x]) => [t + (a.off || 0), ...x]))), ...(ctx.sounds || [])].filter(([t]) => t >= 0).sort((a, b) => a[0] - b[0]),
  };
  return api;
}
