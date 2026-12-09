// The real Pofuduk panda on the page: the app's own model (panda.glb), loaded and shaded the way
// the app does it (src/renderer/pet/model.js), with a small slice of its animator
// (src/renderer/pet/main.js): sitting on a window's top edge with the legs swinging, breathing,
// blinking, looking at the cursor, waving, dancing, holding up the "done" sign.
// The arm and sign code is copied from the app as is: arm poses are absolute angles in a frame
// calibrated from the model, so they only look right through calibrate() + applyArm().
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

// what the canvas shows, in world units; y = 0 is the edge the panda sits on
export const VIEW = { bottom: -0.55, height: 2.3, fov: 22 };

// ---- model (from the app's model.js) ----------------------------------------------------------
const UNLIT = new Set(['Eye_Highlight', 'Laptop_Screen', 'Sign_Face']);
const NO_OUTLINE = new Set(['Eye', 'Eye_Highlight', 'Blush', 'Pad', 'Mouth', 'Nose', 'Sign_Face', 'Laptop_Screen', 'Bamboo_Dark', 'Leaf']);
const NODES = ['Panda', 'Body', 'Head', 'Ear_L', 'Ear_R', 'Eyes_Open', 'Eyes_Closed', 'Eyes_Happy', 'Eyes_Dizzy',
  'Mouth_Smile', 'Mouth_Open', 'Blush_L', 'Blush_R', 'NightCap', 'Arm_L', 'Arm_R', 'Hand_R_Socket', 'Leg_L', 'Leg_R', 'Tail',
  'Props', 'Sign', 'Sign_Face', 'Bamboo', 'Laptop'];

function gradientMap() {
  const data = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
}

function outlineMaterial(thickness) {
  const m = new THREE.MeshBasicMaterial({ color: 0x2b2228, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.thickness = { value: thickness };
    sh.vertexShader = 'uniform float thickness;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(normal) * thickness;');
  };
  m.userData.isOutline = true;
  return m;
}

async function loadPanda(url) {
  const root = (await new GLTFLoader().loadAsync(url)).scene;
  if (!root.getObjectByName('Panda') || !root.getObjectByName('Head')) throw new Error('panda model does not match the contract');
  const grad = gradientMap();
  const toonCache = new Map();
  const outlineMat = outlineMaterial(0.0065);
  const outlines = [];
  root.traverse((o) => {
    if (o.userData?.hidden) o.visible = false;
    if (!o.isMesh) return;
    const src = Array.isArray(o.material) ? o.material[0] : o.material;
    const name = src?.name || '';
    if (!toonCache.has(name)) {
      let m;
      if (UNLIT.has(name)) m = new THREE.MeshBasicMaterial({ color: src.color?.clone() ?? new THREE.Color(1, 1, 1), map: src.map || null });
      else m = new THREE.MeshToonMaterial({ color: src.color?.clone() ?? new THREE.Color(1, 1, 1), gradientMap: grad, map: src.map || null });
      m.name = name;
      if (name === 'Blush') { m.transparent = true; m.opacity = 0.85; m.depthWrite = false; }
      toonCache.set(name, m);
    }
    o.material = toonCache.get(name);
    if (name === 'Blush') o.renderOrder = 2;
    if (!NO_OUTLINE.has(name) && o.geometry?.attributes?.normal) outlines.push(o);
  });
  for (const o of outlines) {
    const hull = new THREE.Mesh(o.geometry, outlineMat);
    hull.name = `${o.name}__outline`; hull.userData.isOutline = true; hull.raycast = () => {};
    o.add(hull);
  }
  const n = {};
  for (const name of NODES) n[name] = root.getObjectByName(name) || null;
  let faceMesh = n.Sign_Face;
  if (faceMesh && !faceMesh.isMesh) faceMesh.traverse(o => { if (o.isMesh && !o.userData.isOutline && !faceMesh.isMesh) faceMesh = o; });
  n.Sign_FaceMesh = faceMesh?.isMesh ? faceMesh : null;
  for (const key of Object.keys(n)) {
    const o = n[key]; if (!o) continue;
    o.userData.rest = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() };
  }
  return { root, N: n, outlineMat };
}

/** Canvas texture for the sign (the app's SignTexture, trimmed). */
class SignTexture {
  constructor(mesh) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512; this.canvas.height = 280;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const pos = mesh.geometry.attributes.position, uv = mesh.geometry.attributes.uv;
    if (uv) { let top = 0; for (let i = 1; i < pos.count; i++) if (pos.getY(i) > pos.getY(top)) top = i; this.tex.flipY = uv.getY(top) > 0.5; }
    mesh.material = new THREE.MeshBasicMaterial({ map: this.tex });
  }
  draw({ text = 'Bitti!', sub = '', color = '#4a9b51' }) {
    const c = this.canvas.getContext('2d'), W = c.canvas.width, H = c.canvas.height;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#fff5e1'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#e7d3b0';
    for (const [x, y] of [[18, 18], [W - 18, 18], [18, H - 18], [W - 18, H - 18]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = 130;
    c.font = `900 ${size}px Nunito, sans-serif`;
    while (c.measureText(text).width > W - 50 && size > 40) { size -= 6; c.font = `900 ${size}px Nunito, sans-serif`; }
    c.fillStyle = color;
    c.fillText(text, W / 2, sub ? H * 0.32 : H / 2 + 4);
    if (sub) {
      // the paws cover the lower corners of the board, so the text stays in the middle
      const maxW = W - 150;
      let fs = 60; c.font = `800 ${fs}px Nunito, sans-serif`;
      while (c.measureText(sub).width > maxW && fs > 40) { fs -= 2; c.font = `800 ${fs}px Nunito, sans-serif`; }
      let line = sub;
      while (line.length > 1 && c.measureText(line).width > maxW) line = line.slice(0, -2) + '…';
      c.fillStyle = '#6b5a48';
      c.fillText(line, W / 2, H * 0.72);
    }
    this.tex.needsUpdate = true;
  }
}

// ---- arms and sign (from the app's main.js) ---------------------------------------------------
const DOWN = new THREE.Vector3(0, -1, 0);
const SIGN_ARM = { x: 0.15, y: 0, z: -2.4 };
const _e = new THREE.Euler();
function mixPose(a, b, w) { if (w <= 0.001) return; a.x += (b.x - a.x) * w; a.y += (b.y - a.y) * w; a.z += (b.z - a.z) * w; }
function applyArm(arm, info, e) { if (!arm) return; _e.set(e.x, e.y, e.z, 'XYZ'); arm.quaternion.setFromEuler(_e).multiply(info.align); }

function calibrateArms(N) {
  const arms = { L: { rest: { x: 0, y: 0, z: 0 }, align: new THREE.Quaternion() }, R: { rest: { x: 0, y: 0, z: 0 }, align: new THREE.Quaternion() } };
  const sock = N.Hand_R_Socket?.userData.rest.p;
  for (const side of ['L', 'R']) {
    const arm = N[`Arm_${side}`]; if (!arm) continue;
    const local = sock ? new THREE.Vector3(side === 'R' ? sock.x : -sock.x, sock.y, sock.z) : DOWN.clone();
    local.normalize();
    arms[side].align.setFromUnitVectors(local, DOWN);
    const dirParent = local.clone().applyQuaternion(new THREE.Quaternion().setFromEuler(arm.userData.rest.r));
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(DOWN, dirParent), 'XYZ');
    arms[side].rest = { x: e.x, y: e.y, z: e.z };
  }
  return arms;
}

function calibrateSign(N, outlineMat) {
  // the app's board is 0.72; on a web page it is read from further away
  const SIGN = { ok: false, scale: 0.98, tilt: 0.45, x: 0, z: 0, r: 0.012, stubBottom: 0, top: 0.3, pole: 0.3, poleMesh: null };
  if (!N.Sign || !N.Hand_R_Socket || !N.Arm_R) return SIGN;
  N.Sign.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(N.Sign.matrixWorld).invert(), v = new THREE.Vector3();
  const verts = (o, fn) => { const m = inv.clone().multiply(o.matrixWorld), pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i++) fn(v.fromBufferAttribute(pos, i).applyMatrix4(m)); };
  const face = { x0: Infinity, x1: -Infinity, y0: Infinity };
  if (N.Sign_FaceMesh) verts(N.Sign_FaceMesh, (p) => { face.x0 = Math.min(face.x0, p.x); face.x1 = Math.max(face.x1, p.x); face.y0 = Math.min(face.y0, p.y); });
  const stub = { n: 0, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y0: Infinity };
  let top = -Infinity;
  N.Sign.traverse(o => {
    if (!o.isMesh || o.userData.isOutline || o === N.Sign_FaceMesh) return;
    verts(o, (p) => {
      top = Math.max(top, p.y);
      if (p.y < face.y0 - 0.02) { stub.n++; stub.x0 = Math.min(stub.x0, p.x); stub.x1 = Math.max(stub.x1, p.x); stub.z0 = Math.min(stub.z0, p.z); stub.z1 = Math.max(stub.z1, p.z); stub.y0 = Math.min(stub.y0, p.y); }
    });
  });
  if (!Number.isFinite(face.y0) || !Number.isFinite(top)) return SIGN;
  if (stub.n) Object.assign(SIGN, { x: (stub.x0 + stub.x1) / 2, z: (stub.z0 + stub.z1) / 2, r: clamp((stub.x1 - stub.x0) / 2, 0.006, 0.014), stubBottom: stub.y0 });
  else Object.assign(SIGN, { x: (face.x0 + face.x1) / 2, z: 0, stubBottom: face.y0 });
  SIGN.top = top; SIGN.ok = true;
  // a pole from the stub down to the paw
  let wood = null; N.Sign.traverse(o => { if (!wood && o.isMesh && !o.userData.isOutline && o !== N.Sign_FaceMesh) wood = o.material; });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(SIGN.r * 0.9, SIGN.r, 1, 10), wood);
  const hull = new THREE.Mesh(pole.geometry, outlineMat); hull.userData.isOutline = true; hull.raycast = () => {}; pole.add(hull);
  N.Sign.add(pole);
  SIGN.poleMesh = pole;
  return SIGN;
}

// ---- the panda --------------------------------------------------------------------------------
/**
 * Puts the panda on `canvas`. `calm` (prefers-reduced-motion) keeps it still apart from what the
 * visitor asks for. Returns controls: act(name, ms) for wave | dance | think, sign(opts, ms),
 * talk(ms), poke(), headPoint() (page coordinates above the head), and onPoke(fn).
 */
export async function createPanda(canvas, { model, calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', premultipliedAlpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(VIEW.fov, 1, 0.1, 50);
  const cy = VIEW.bottom + VIEW.height / 2;
  camera.position.set(0, cy, (VIEW.height / 2) / Math.tan(THREE.MathUtils.degToRad(VIEW.fov / 2)));
  camera.lookAt(0, cy, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cbb8, 1.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-1.5, 2.5, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff1e0, 0.6); rim.position.set(2, 1, -2); scene.add(rim);

  const { root, N, outlineMat } = await loadPanda(model);
  scene.add(root);
  root.updateMatrixWorld(true);
  const arms = calibrateArms(N);
  const SIGN = calibrateSign(N, outlineMat);
  const signTex = N.Sign_FaceMesh ? new SignTexture(N.Sign_FaceMesh) : null;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const st = {
    action: null, sign: null, talkUntil: 0, happyUntil: 0, dizzyUntil: 0, earWiggleUntil: 0, pokes: [],
    blinkUntil: 0, nextBlink: 0, nextLook: 0, look: { x: 0, y: 0, z: 0 }, pointer: null,
    ledge: { ph: 0, rate: 0.9, amp: 0.25, rateT: 0.9, ampT: 0.25, nextMood: 0 },
  };
  const W = { ledge: 1, wave: 0, dance: 0, sign: 0, happy: 0, think: 0, dizzy: 0 };
  const lookCur = { x: 0, y: 0, z: 0 };
  const hop = { y: 0, v: 0 };
  const earSpring = { x: 0, v: 0 };
  const setRot = (o, dx = 0, dy = 0, dz = 0) => { if (!o) return; const r = o.userData.rest.r; o.rotation.set(r.x + dx, r.y + dy, r.z + dz); };
  const setVis = (name, on) => { if (N[name] && N[name].visible !== on) N[name].visible = on; };
  const _w = new THREE.Vector3(), _sv = new THREE.Vector3(), _h = new THREE.Vector3();
  let pokeFn = null;

  function headPoint() {
    N.Head.getWorldPosition(_h); _h.y += 0.45; _h.project(camera);   // top of the head
    const r = canvas.getBoundingClientRect();
    return { x: r.left + window.scrollX + (_h.x + 1) / 2 * r.width, y: r.top + window.scrollY + (1 - _h.y) / 2 * r.height };
  }

  function animate(dt) {
    const ms = performance.now(), t = ms / 1000;
    if (st.action && ms > st.action.until) st.action = null;
    const act = st.action?.name;
    const signOn = !!st.sign && ms < st.sign.until;
    const target = { ledge: 1, wave: act === 'wave' ? 1 : 0, dance: act === 'dance' ? 1 : 0, sign: signOn ? 1 : 0,
      happy: ms < st.happyUntil ? 1 : 0, think: act === 'think' ? 1 : 0, dizzy: ms < st.dizzyUntil ? 1 : 0 };
    for (const k of Object.keys(W)) W[k] = damp(W[k], target[k], k === 'sign' ? 5 : 7, dt);

    if (hop.y > 0 || hop.v > 0) { hop.v -= 9.8 * dt; hop.y += hop.v * dt; if (hop.y <= 0) { hop.y = 0; hop.v = 0; } }

    // blink; look at the cursor when it moved lately, otherwise glance around now and then
    if (ms > st.nextBlink) { st.blinkUntil = ms + 130; st.nextBlink = ms + rand(2200, 5500) * (Math.random() < 0.15 ? 0.1 : 1); }
    const p0 = st.pointer;
    if (p0 && ms - p0.at < 3500 && !calm) {
      const hp = headPoint();
      const dx = (p0.x - hp.x) / 700, dy = (p0.y - hp.y) / 700;
      st.look = { y: clamp(dx, -0.5, 0.5), x: clamp(dy * 0.5, -0.2, 0.22), z: clamp(-dx * 0.1, -0.08, 0.08) };
      st.nextLook = ms + rand(1500, 3500);
    } else if (ms > st.nextLook && !calm) {
      st.look = Math.random() < 0.35 ? { y: 0, z: 0, x: 0 } : { y: rand(-0.4, 0.4), z: rand(-0.14, 0.14), x: rand(-0.08, 0.1) };
      st.nextLook = ms + rand(2500, 7000);
    }
    for (const k of ['y', 'z', 'x']) lookCur[k] = damp(lookCur[k], st.look[k], 4, dt);

    const breath = calm ? 0 : Math.sin(t * TAU * 0.45), breathA = 0.012;
    const p = { lift: hop.y, bodyRx: 0, bodyRy: lookCur.y * 0.2, bodyRz: 0, headRx: lookCur.x, headRy: lookCur.y * 0.8, headRz: lookCur.z,
      armLx: 0, armLz: 0, armRx: 0, armRz: 0, legLx: 0, legRx: 0, earL: 0, earR: 0 };

    // on the window's edge: legs hang over it and swing, lazily or in happy kicks
    const lg = st.ledge;
    if (ms > lg.nextMood) {
      lg.nextMood = ms + rand(2500, 6500);
      const r = Math.random();
      [lg.rateT, lg.ampT] = r < 0.2 ? [0, 0.04] : r < 0.75 ? [rand(0.7, 1.1), rand(0.2, 0.3)] : [rand(1.6, 2.1), rand(0.28, 0.36)];
    }
    lg.rate = damp(lg.rate, calm ? 0 : lg.rateT, 1.5, dt);
    lg.amp = damp(lg.amp, calm ? 0.02 : lg.ampT, 1.5, dt);
    lg.ph += dt * TAU * lg.rate;
    const sw = Math.sin(lg.ph);
    p.legLx += W.ledge * (1.0 + lg.amp * sw); p.legRx += W.ledge * (1.0 - lg.amp * sw);
    p.bodyRx += W.ledge * (0.05 + 0.015 * Math.sin(lg.ph * 2));
    p.bodyRz += W.ledge * 0.02 * sw;
    p.headRx += W.ledge * 0.06; p.headRz += W.ledge * 0.03 * Math.sin(lg.ph * 0.5);
    p.armLz += W.ledge * 0.22; p.armRz -= W.ledge * 0.22;
    p.armLx -= W.ledge * 0.08; p.armRx -= W.ledge * 0.08;

    const signBob = Math.sin(t * TAU * 0.9);
    const waveOsc = Math.sin(t * TAU * 2.1);
    p.headRz += W.wave * 0.1 * waveOsc + W.sign * 0.05 * Math.sin(t * TAU * 0.5);
    const dph = t * TAU * 1.6;
    p.bodyRz += W.dance * 0.16 * Math.sin(dph); p.bodyRy += W.dance * 0.35 * Math.sin(dph / 2);
    p.lift += W.dance * 0.05 * Math.abs(Math.sin(dph));
    p.headRz -= W.dance * 0.18 * Math.sin(dph);
    p.headRz += W.think * 0.2; p.headRx -= W.think * 0.12;
    p.headRz += W.dizzy * 0.24 * Math.sin(t * TAU * 1.3); p.headRx += W.dizzy * 0.12 * Math.cos(t * TAU * 1.3); p.bodyRz += W.dizzy * 0.08 * Math.sin(t * TAU * 1.3 + 1);
    p.armLz += W.happy * 0.55; p.armRz -= W.happy * 0.55; p.headRz += W.happy * 0.08 * Math.sin(t * TAU);
    if (ms < st.earWiggleUntil) { p.earL = 0.35 * Math.sin(t * 30); p.earR = 0.35 * Math.sin(t * 30 + 1); }

    N.Panda.position.y = N.Panda.userData.rest.p.y + p.lift;
    N.Panda.scale.set(1, 1 + breath * breathA * 0.3, 1);
    setRot(N.Body, p.bodyRx, p.bodyRy, p.bodyRz);
    N.Body.scale.set(1, 1 + breath * breathA, 1);
    setRot(N.Head, p.headRx, p.headRy, p.headRz);
    const R = { x: arms.R.rest.x + p.armRx, y: arms.R.rest.y, z: arms.R.rest.z + p.armRz };
    const L = { x: arms.L.rest.x + p.armLx, y: arms.L.rest.y, z: arms.L.rest.z + p.armLz };
    mixPose(R, { x: -1.75, y: 0, z: 0.75 }, W.think);
    mixPose(R, { x: 0.2, y: 0, z: -(1.5 + 0.6 * Math.sin(dph + Math.PI)) }, W.dance); mixPose(L, { x: 0.2, y: 0, z: 1.5 + 0.6 * Math.sin(dph) }, W.dance);
    mixPose(L, { x: 0.25, y: 0, z: 2.3 + 0.38 * waveOsc }, W.wave);
    mixPose(R, { x: SIGN_ARM.x, y: SIGN_ARM.y, z: SIGN_ARM.z + 0.06 * signBob }, W.sign);
    applyArm(N.Arm_R, arms.R, R); applyArm(N.Arm_L, arms.L, L);
    setRot(N.Leg_L, p.legLx, 0, 0); setRot(N.Leg_R, p.legRx, 0, 0);
    const earT = clamp(hop.v * 0.09, -0.3, 0.3);
    earSpring.v += ((earT - earSpring.x) * 140 - earSpring.v * 10) * dt; earSpring.x += earSpring.v * dt;
    setRot(N.Ear_L, earSpring.x, 0, p.earL); setRot(N.Ear_R, earSpring.x, 0, p.earR);
    if (N.Tail) setRot(N.Tail, 0, 0, calm ? 0 : 0.25 * Math.sin(t * 2));

    // face
    const dizzy = W.dizzy > 0.5;
    const happyEyes = W.happy > 0.5 || (signOn && ms - st.sign.since < 2500) || W.dance > 0.5;
    const closed = !dizzy && ms < st.blinkUntil;
    setVis('Eyes_Dizzy', dizzy);
    setVis('Eyes_Closed', closed);
    setVis('Eyes_Happy', !dizzy && !closed && happyEyes);
    setVis('Eyes_Open', !dizzy && !closed && !happyEyes);
    const talking = ms < st.talkUntil && Math.sin(t * TAU * 6) > -0.1;
    const mouthOpen = talking || W.dance > 0.5 || (W.happy > 0.5 && ms < st.happyUntil - 500);
    setVis('Mouth_Open', mouthOpen); setVis('Mouth_Smile', !mouthOpen);
    if (N.Mouth_Open && mouthOpen) N.Mouth_Open.scale.set(1, talking ? 0.7 + 0.4 * Math.abs(Math.sin(t * TAU * 6)) : 1, 1);
    if (N.Blush_L) { const b = 1 + 0.25 * W.happy; N.Blush_L.scale.setScalar(b); N.Blush_R?.scale.setScalar(b); }

    // the sign: its pole's grip in the right paw, the board leaning out beside the head
    N.Panda.updateMatrixWorld(true);
    setVis('Sign', SIGN.ok && W.sign > 0.3);
    if (N.Sign?.visible) {
      const k = Math.min(1, W.sign * 1.3) * SIGN.scale;
      N.Sign.rotation.set(0, 0, SIGN.tilt + 0.03 * Math.sin(t * TAU * 0.5));
      N.Sign.scale.setScalar(k);
      const grip = SIGN.stubBottom - SIGN.pole / k;
      if (SIGN.poleMesh) {
        const top = SIGN.stubBottom + 0.02, bottom = grip - 0.05 / k;
        SIGN.poleMesh.scale.set(1, top - bottom, 1); SIGN.poleMesh.position.set(SIGN.x, (top + bottom) / 2, SIGN.z);
      }
      N.Hand_R_Socket.getWorldPosition(_w); N.Props.worldToLocal(_w);
      _sv.set(SIGN.x, grip, SIGN.z).multiplyScalar(k).applyEuler(N.Sign.rotation);
      N.Sign.position.copy(_w).sub(_sv);
    }
  }

  // ---- loop: ~40 fps, nothing while the canvas is off screen or the tab is hidden
  let onScreen = true, last = performance.now(), acc = 0;
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(canvas);
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!onScreen || document.hidden) return;
    acc += dt; if (acc < 1 / 40) return;
    animate(Math.min(acc, 0.1)); acc = 0;
    renderer.render(scene, camera);
  };
  animate(0.016); renderer.render(scene, camera);
  requestAnimationFrame(frame);

  // ---- pointer: look at it; a click on the panda is a poke
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hits = (ev) => {
    const r = canvas.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return false;
    ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(N.Panda, true).length > 0;
  };
  window.addEventListener('pointermove', (ev) => {
    st.pointer = { x: ev.pageX, y: ev.pageY, at: performance.now() };
    if (ev.pointerType === 'mouse') canvas.style.cursor = hits(ev) ? 'pointer' : '';
  }, { passive: true });
  canvas.addEventListener('click', (ev) => { if (hits(ev)) api.poke(); });

  const api = {
    act(name, ms = 2200) { st.action = { name, until: performance.now() + ms }; },
    sign(opts, ms = 6000) {
      if (!signTex || !SIGN.ok) return;
      signTex.draw(opts);
      const now = performance.now(); st.sign = { since: now, until: now + ms };
    },
    talk(ms = 1200) { st.talkUntil = performance.now() + ms; },
    poke() {
      const now = performance.now();
      st.pokes = st.pokes.filter(x => now - x < 2500); st.pokes.push(now);
      if (st.pokes.length >= 5) { st.pokes = []; st.dizzyUntil = now + 2200; pokeFn?.('dizzy'); return; }
      st.happyUntil = now + 1400; st.earWiggleUntil = now + 500;
      if (hop.y === 0) hop.v = calm ? 0.9 : 1.5;
      pokeFn?.('poke');
    },
    onPoke(fn) { pokeFn = fn; },
    headPoint,
    debug: { N, scene, camera, W, st },
  };
  return api;
}
