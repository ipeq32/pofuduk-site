// The desktop both films play on: wallpaper, the bottom panel, its icons.
import { el, kf, clamp } from './motor.js';
export const GROUND = 1000;                    // top edge of the panel: what the panda stands on
const g = (d, extra = '') => `<svg viewBox="0 0 24 24" width="25" height="25"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${extra}</svg>`;
export const icons = {
  grid: g('M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z'), folder: g('M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z'),
  term: g('M6 8l4 4-4 4M12.5 16H18'), globe: g('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17'),
  wifi: g('M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M10 17a3 3 0 0 1 4 0'), sound: g('M5 10v4h3l4 3.5v-11L8 10zM16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10'),
};
/** AI Usage's tray icon (ring_icon in ai_usage/gui.py): what is left, as a number inside a ring */
export const ring = (v, { size = 40, ink = '#101113', track = 'rgba(0,0,0,.24)', tone } = {}) => {
  const w = 9, r = 50 - w / 2 - 2, c = 2 * Math.PI * r, col = tone || (v > 30 ? '#3fbf7f' : v > 10 ? '#f2a900' : '#ef5350');
  return `<svg class="ring" viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="${w}"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 50 50)"/><text x="50" y="52" dominant-baseline="central" text-anchor="middle" font-family="Inter" font-weight="700" font-size="44" fill="${ink}">${v}</text></svg>`;
};
export function panel(parent, { apps = ['grid', 'folder', 'globe', 'term'], tray = '', clock = '14:32' } = {}) {
  const e = el(`<div class="panel">${apps.map((a) => `<span class="app">${icons[a] || a}</span>`).join('')}<span class="grow"></span><span class="tray">${tray}${icons.wifi}${icons.sound}<span class="clock">${clock}</span></span></div>`, parent);
  return { el: e, clock: e.querySelector('.clock'), tray: e.querySelector('.tray') };
}
/** soft hills that shift a little when the desktop changes */
export function wallpaper(parent) {
  const e = el(`<svg viewBox="0 0 1920 1080" width="1920" height="1080" style="left:0;top:0"><defs>
    <linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf4"/><stop offset=".62" stop-color="#eaf5ea"/><stop offset="1" stop-color="#d9eedd"/></linearGradient>
    <linearGradient id="t1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3ebd8"/><stop offset="1" stop-color="#bfe0c7"/></linearGradient>
    <linearGradient id="t2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe1c8"/><stop offset="1" stop-color="#a5d1b1"/></linearGradient>
    <radialGradient id="gun"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs>
    <rect width="1920" height="1080" fill="url(#gok)"/><circle class="s" cx="1480" cy="260" r="520" fill="url(#gun)"/>
    <path class="a" d="M-700 860C-420 700-160 720 120 800S640 900 940 790s560-90 860 10 520 60 900-60v480H-700z" fill="url(#t1)"/>
    <path class="b" d="M-700 960c300-120 560-70 900-10s620 40 960-40 620-40 900 40 420 40 640 0v300H-700z" fill="url(#t2)"/></svg>`, parent);
  const [s, a, b] = ['.s', '.a', '.b'].map((c) => e.querySelector(c));
  return (x) => { s.setAttribute('transform', `translate(${-x * 30} 0)`); a.setAttribute('transform', `translate(${-x * 90} 0)`); b.setAttribute('transform', `translate(${-x * 170} 0)`); };
}
