/* ============================================================
   The 3D character beside the Log in and Sign up forms (Three.js).

   - Idle: looks at the pointer and blinks now and then.
   - Typing a name, username or email: turns to the form, and its eyes
     follow the text cursor along the box.
   - In a password box: closes its eyes and looks away, and keeps them
     closed even when the password is shown (then it also covers its eyes
     with its hands). Leaving the password box opens its eyes again.

   Fields say what they are with data-character="watch" or "secret".
   The stage element gets data-mode (idle | watch | secret | cover) and
   data-eyes (open | closed) for tests.
   ============================================================ */
import * as THREE from '../login/lib/three.module.min.js';

const stage = document.getElementById('login-character');
const canvas = document.getElementById('login-character-canvas');
const caption = document.getElementById('login-character-caption');
const CAPTIONS = {
  idle: 'Hi! Log in or sign up.',
  watch: 'I’m watching you type…',
  secret: 'Eyes closed. I’m not looking!',
  cover: 'Password shown? Covering my eyes!',
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    stage.dataset.fallback = 'on';
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, -0.05, 9.2);
  camera.lookAt(0, -0.45, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f78, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(2.5, 4, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe0d6, 0.55); fill.position.set(-4, 1, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(0, 3, -5); scene.add(rim);

  const mat = (color, roughness = 0.55) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  const SKIN = mat('#f1c3a0'), LID = mat('#e8b28e'), HAIR = mat('#2a1d1a', 0.7), SHIRT = mat('#24323d', 0.8);
  const ACCENT = mat('#e8251a', 0.6), WHITE = mat('#ffffff', 0.25), IRIS = mat('#4a2c1d', 0.3), PUPIL = mat('#111111', 0.2);
  const LIP = mat('#9c4335', 0.5), NOSE = mat('#eaae89');
  const CHEEK = new THREE.MeshStandardMaterial({ color: '#f2998c', roughness: 0.8, transparent: true, opacity: 0.5 });
  const SHINE = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const ball = (r, m, seg = 32) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.66)), m);
  const put = (obj, x, y, z, parent) => { obj.position.set(x, y, z); parent.add(obj); return obj; };

  const root = new THREE.Group(); scene.add(root);

  // Body
  const body = new THREE.Group(); root.add(body);
  const torso = put(ball(1, SHIRT, 48), 0, -2.05, 0, body); torso.scale.set(1.55, 1.25, 0.95);
  const collar = put(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 12, 40), ACCENT), 0, -0.86, 0.02, body); collar.rotation.x = Math.PI / 2;
  const badgeTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 80;
    const g = c.getContext('2d');
    g.fillStyle = '#e8251a'; g.beginPath(); g.roundRect(4, 4, 120, 72, 16); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 46px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('QA', 64, 43);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const badge = put(new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.6, transparent: true })), 0.66, -1.42, 0.86, body);
  badge.rotation.set(-0.12, 0.42, 0);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.6, 24), SKIN), 0, -0.6, 0, body);

  // Head (turns around the neck)
  const headPivot = new THREE.Group(); headPivot.position.set(0, -0.62, 0); root.add(headPivot);
  const C = new THREE.Vector3(0, 0.95, 0);
  const head = put(ball(1, SKIN, 56), C.x, C.y, C.z, headPivot); head.scale.set(0.93, 1, 0.92);
  const hairCap = put(new THREE.Mesh(new THREE.SphereGeometry(1.03, 56, 28, 0, Math.PI * 2, 0, Math.PI * 0.56), HAIR), C.x, C.y + 0.02, C.z - 0.04, headPivot);
  hairCap.scale.set(0.96, 1, 0.96); hairCap.rotation.x = -0.46;
  // A soft, uneven fringe so the hairline isn't one straight cut
  for (const [x, y, z, sx, sy, sz, rx, rz] of [
    [0.16, 0.78, 0.44, 1.5, 0.46, 0.78, 0.45, -0.28], [-0.4, 0.72, 0.4, 1.05, 0.44, 0.72, 0.4, 0.4],
    [0.64, 0.56, 0.34, 0.6, 0.6, 0.6, 0.2, -0.6], [-0.7, 0.5, 0.3, 0.52, 0.6, 0.58, 0.2, 0.6]]) {
    const tuft = put(ball(0.5, HAIR), C.x + x, C.y + y, C.z + z, headPivot); tuft.scale.set(sx, sy, sz); tuft.rotation.set(rx, 0, rz);
  }
  for (const s of [-1, 1]) { const ear = put(ball(0.2, SKIN), C.x + s * 0.9, C.y - 0.02, C.z, headPivot); ear.scale.set(0.55, 1, 0.7); }
  const nose = put(ball(0.1, NOSE), C.x, C.y - 0.1, C.z + 0.9, headPivot); nose.scale.set(0.9, 1, 1.15);
  const mouth = put(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 12, 32, Math.PI), LIP), C.x, C.y - 0.38, C.z + 0.82, headPivot);
  mouth.rotation.set(-0.25, 0, Math.PI);
  for (const s of [-1, 1]) { const ck = put(ball(0.13, CHEEK), C.x + s * 0.55, C.y - 0.2, C.z + 0.72, headPivot); ck.scale.set(1, 0.6, 0.3); }

  // Eyes, lids and brows
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const eye = put(new THREE.Group(), C.x + s * 0.32, C.y + 0.08, C.z + 0.78, headPivot);
    eye.add(ball(0.155, WHITE));
    const look = new THREE.Group(); eye.add(look);
    put(ball(0.085, IRIS), 0, 0, 0.074, look);          // kept inside the lid's reach, so closed eyes hide it all
    put(ball(0.046, PUPIL), 0, 0, 0.114, look);
    put(ball(0.019, SHINE, 12), 0.03, 0.035, 0.142, look);
    const lid = new THREE.Group(); eye.add(lid);
    lid.add(new THREE.Mesh(new THREE.SphereGeometry(0.174, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), LID));
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.174, 0.012, 8, 28, Math.PI), PUPIL); lash.rotation.x = Math.PI / 2; lid.add(lash);
    // Closed, the eye shows a soft curved line of lashes
    const shut = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 8, 24, Math.PI), PUPIL);
    shut.position.set(0, 0.01, 0.168); shut.rotation.z = Math.PI; shut.visible = false; eye.add(shut);
    eyes.push({ look, lid, shut });
    const brow = put(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.24, 4, 8), HAIR), C.x + s * 0.32, C.y + 0.33, C.z + 0.84, headPivot);
    brow.rotation.z = Math.PI / 2 + s * 0.12;
    brows.push({ mesh: brow, s, y: brow.position.y });
  }

  // Hands that come up to cover the eyes
  const hands = [];
  for (const s of [-1, 1]) {
    const hand = new THREE.Group(); headPivot.add(hand);
    const palm = put(ball(0.25, SKIN), 0, 0, 0, hand); palm.scale.set(0.95, 1.2, 0.6);
    put(ball(0.1, SKIN), s * 0.21, -0.1, 0.04, hand);                    // thumb, on the outer side
    const armPivot = put(new THREE.Group(), 0, -0.2, -0.05, hand);
    put(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.7, 6, 16), SHIRT), 0, -1.0, 0, armPivot);
    hands.push({ hand, armPivot, s });
  }

  /* ---------- State ---------- */
  const now = () => performance.now() / 1000;
  const v = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0, lids: 0, cover: 0, brow: 0 };
  const target = { ...v };
  let mode = 'idle', blinkUntil = 0, nextBlink = now() + 2 + Math.random() * 2;
  const pointer = { x: 0, y: 0 };

  const setMode = m => {
    if (m === mode) return;
    mode = m;
    stage.dataset.mode = m;
    if (caption) caption.textContent = CAPTIONS[m];
  };
  stage.dataset.mode = 'idle';
  stage.dataset.eyes = 'open';

  const fieldOf = el => {
    if (!el) return null;
    if (el.matches?.('.pwshow')) return document.getElementById(el.getAttribute('aria-controls'));
    return el.matches?.('[data-character]') ? el : null;
  };
  const textWidth = (() => {
    const g = document.createElement('canvas').getContext('2d');
    return (input, text) => { const cs = getComputedStyle(input); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return g.measureText(text).width; };
  })();
  const aimAt = (x, y) => {  // a point on the page, in px → where the head and eyes turn
    const r = canvas.getBoundingClientRect();
    const hx = r.left + r.width / 2, hy = r.top + r.height * 0.36;
    const dx = (x - hx) / Math.max(r.width, 1), dy = (y - hy) / Math.max(r.height, 1);
    return { dx, dy };
  };
  const update = () => {
    const field = fieldOf(document.activeElement);
    if (!field) {
      setMode('idle');
      const a = aimAt(pointer.x, pointer.y);
      target.yaw = THREE.MathUtils.clamp(a.dx * 0.9, -0.4, 0.4);
      target.pitch = THREE.MathUtils.clamp(a.dy * 0.5, -0.18, 0.22);
      target.eyeX = THREE.MathUtils.clamp(a.dx * 0.9, -0.4, 0.4);
      target.eyeY = THREE.MathUtils.clamp(-a.dy * 0.6, -0.3, 0.3);
      target.lids = 0; target.cover = 0; target.brow = 0;
      return;
    }
    if (field.dataset.character === 'secret') {
      const shown = field.type === 'text';
      setMode(shown ? 'cover' : 'secret');
      const r = field.getBoundingClientRect(), a = aimAt(r.left + r.width / 2, r.top + r.height / 2);
      target.yaw = THREE.MathUtils.clamp(-a.dx * 0.5, -0.32, 0.32);  // turns away from the box
      target.pitch = 0.14;
      target.eyeX = 0; target.eyeY = -0.1;
      target.lids = 1; target.cover = shown ? 1 : 0; target.brow = -0.5;
      return;
    }
    setMode('watch');
    const r = field.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(field).paddingLeft) || 12;
    const caret = field.selectionEnd ?? field.value.length;
    const w = textWidth(field, field.value.slice(0, caret)) - field.scrollLeft;
    const x = Math.min(r.left + pad + Math.max(w, 0), r.right - pad);
    const a = aimAt(x, r.top + r.height / 2);
    target.yaw = THREE.MathUtils.clamp(a.dx * 0.55, -0.5, 0.5);
    target.pitch = THREE.MathUtils.clamp(a.dy * 0.45, -0.15, 0.32);
    const across = (x - r.left) / Math.max(r.width, 1);               // 0 at the start of the box, 1 at its end
    target.eyeX = THREE.MathUtils.clamp(target.yaw * 0.7 + (across - 0.5) * 0.5, -0.45, 0.45);
    target.eyeY = THREE.MathUtils.clamp(-a.dy * 0.5, -0.3, 0.3);
    target.lids = 0; target.cover = 0; target.brow = 1;
  };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; if (mode === 'idle') update(); }, { passive: true });
  for (const ev of ['focusin', 'focusout', 'input', 'keyup', 'click', 'selectionchange']) document.addEventListener(ev, () => setTimeout(update, 0), true);
  document.querySelectorAll('.pwshow').forEach(b => b.addEventListener('pointerdown', () => {
    // Pressing Show must never let the character peek, even for a moment.
    const f = fieldOf(b); if (f) { target.lids = 1; v.lids = Math.max(v.lids, target.lids); }
  }));
  { const r = canvas.getBoundingClientRect(); pointer.x = r.left + r.width / 2; pointer.y = r.top + r.height * 0.4; }
  update();

  /* ---------- Size ---------- */
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole head and shoulders in view on narrow stages
    camera.position.z = w / h < 0.9 ? 9.2 / Math.max(w / h, 0.55) * 0.9 : 9.2;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---------- Animation ---------- */
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  let last = now();
  const ease = (cur, to, dt, speed) => cur + (to - cur) * (1 - Math.exp(-dt * speed));
  const LID_OPEN = -0.55, LID_SHUT = Math.PI / 2;
  const frame = () => {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(t - last, 0.1); last = t;
    if (!visible) return;
    const calm = reduceMotion.matches;
    // Blink now and then, but only with eyes open
    let lidsTo = target.lids;
    if (target.lids === 0) {
      if (t > nextBlink) { blinkUntil = t + 0.14; nextBlink = t + 2.4 + Math.random() * 3; }
      if (t < blinkUntil && !calm) lidsTo = 1;
    }
    const fast = calm ? 60 : 1;
    v.lids = ease(v.lids, lidsTo, dt, (lidsTo > v.lids ? 26 : 12) * fast);
    v.cover = ease(v.cover, target.cover, dt, 9 * fast);
    v.yaw = ease(v.yaw, target.yaw, dt, 6 * fast);
    v.pitch = ease(v.pitch, target.pitch, dt, 6 * fast);
    v.eyeX = ease(v.eyeX, target.eyeX, dt, 14 * fast);
    v.eyeY = ease(v.eyeY, target.eyeY, dt, 14 * fast);
    v.brow = ease(v.brow, target.brow, dt, 8 * fast);

    const sway = calm ? 0 : Math.sin(t * 0.9) * 0.025;
    headPivot.rotation.set(v.pitch + (calm ? 0 : Math.sin(t * 1.3) * 0.012), v.yaw + sway, sway * 0.6);
    torso.scale.y = 1.25 * (1 + (calm ? 0 : Math.sin(t * 1.6) * 0.012));
    body.rotation.y = v.yaw * 0.18;
    for (const e of eyes) {
      e.look.rotation.set(-v.eyeY, v.eyeX, 0);
      e.lid.rotation.x = LID_OPEN + (LID_SHUT - LID_OPEN) * v.lids;
      e.shut.visible = v.lids > 0.85;
    }
    for (const b of brows) b.mesh.position.y = b.y + v.brow * 0.045;
    mouth.scale.set(1 - v.lids * 0.25, 1 - v.lids * 0.35, 1);
    const k = v.cover * v.cover * (3 - 2 * v.cover);  // smooth step
    for (const { hand, armPivot, s } of hands) {
      hand.position.set(C.x + s * (1.0 - 0.66 * k), C.y - 3.6 + 3.68 * k, C.z + 1.12);
      hand.rotation.set(-0.12 * k, 0, -s * 0.12 * k);
      armPivot.rotation.z = s * (0.15 + 0.4 * k);                       // forearms reach down and outwards
      hand.visible = v.cover > 0.01;
    }
    stage.dataset.eyes = target.lids === 1 ? (v.lids > 0.9 ? 'closed' : 'closing')
      : t < blinkUntil + 0.2 || v.lids < 0.1 ? 'open' : 'opening';  // a blink still counts as open
    renderer.render(scene, camera);
  };
  frame();
  return { state: () => ({ mode, ...v }) };
}

const api = start();
if (api) window.loginCharacter = api;
