// Virtual clock for an app page inside a film: performance.now, Date, timers, animation frames,
// Math.random and CSS animations all follow __tick(ms). Also the stand-in for the app's preload bridge.
(() => {
  const q = new URLSearchParams(location.search);
  let s = (+q.get('seed') || 7) >>> 0, vnow = 0, id = 1, frames = [];
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const RealDate = Date, EPOCH = RealDate.UTC(2026, 11, 24, 7, 30);        // 10.30 in Türkiye
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(EPOCH + vnow); } static now() { return EPOCH + vnow; } };
  performance.now = () => vnow;
  const timers = new Map();
  window.setTimeout = (fn, ms = 0, ...a) => { timers.set(id, { at: vnow + Math.max(0, +ms || 0), fn, a }); return id++; };
  window.setInterval = (fn, ms = 0, ...a) => { timers.set(id, { at: vnow + Math.max(1, +ms || 1), every: Math.max(1, +ms || 1), fn, a }); return id++; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.requestAnimationFrame = (fn) => { frames.push([id, fn]); return id++; };
  window.cancelAnimationFrame = (i) => { frames = frames.filter(([k]) => k !== i); };
  Object.defineProperty(window, 'devicePixelRatio', { get: () => +q.get('dpr') || 2 });
  document.documentElement.style.colorScheme = 'light';

  const seen = new Map();
  window.__tick = (to) => {
    for (let guard = 0; guard < 500; guard++) {
      let next = null;
      for (const [k, t] of timers) if (t.at <= to && (!next || t.at < next[1].at)) next = [k, t];
      if (!next) break;
      const [k, t] = next; vnow = Math.max(vnow, t.at);
      if (t.every) t.at += t.every; else timers.delete(k);
      t.fn(...t.a);
    }
    vnow = to;
    const run = frames; frames = [];
    for (const [, fn] of run) fn(vnow);
  };
  // CSS animations and transitions at the virtual time too
  window.__css = () => {
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) { seen.set(a, vnow); a.pause(); }
      a.currentTime = vnow - seen.get(a);
    }
  };

  // the bridge: nothing outside the page exists, the film sends the events
  const on = {}; window.__log = [];
  window.__emit = (ch, m) => { for (const f of on[ch] || []) f(m); };
  window.pofuduk = {
    on: (ch, f) => { (on[ch] ||= []).push(f); return () => {}; },
    invoke: async (ch, ...a) => {
      if (ch === 'app:state') return { settings: { ...(await (await fetch('/app/defaults.json')).json()) }, platform: 'win32', busy: false };
      if (ch === 'chat:transcript') return { messages: [], approvals: [], busy: false, tasks: [] };
      if (window.__invoke) return window.__invoke(ch, ...a);
      return null;
    },
  };
})();
