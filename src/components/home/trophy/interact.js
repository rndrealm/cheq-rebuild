// Makes the trophy respond to the pointer, on top of its own intro/idle animation:
//   hover        the trophy leans toward the cursor
//   drag         spins it (horizontal) and tips it (vertical); let go and it keeps turning with momentum, then
//                springs back to face front
//   click / tap  a quick spin, a squash-and-stretch bounce, and the logo winks
// Everything is springs, so input can interrupt anything at any time. Honours prefers-reduced-motion.
//
//   import { makeInteractive } from './interact.js';
//   const ia = makeInteractive({ THREE, scene, model: gltf.scene, canvas: renderer.domElement, hoverTarget: cardElement });
//   // each frame, AFTER mixer.update(dt):
//   ia.update(dt);

const WINK = [[0, 1, 1], [.09, .9, 1.14], [.17, 1.42, .12], [.29, 1.38, .14], [.37, .86, 1.22], [.47, 1.06, .93], [.58, 1, 1]];
const TAU = Math.PI * 2;

export function makeInteractive({ THREE, scene, model, canvas, hoverTarget = canvas }) {
  const ac = new AbortController(), on = { signal: ac.signal };   // every listener goes on destroy()
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // a pivot at the model's centre carries the user's rotation; the clips keep animating the model inside it
  const box = new THREE.Box3().setFromObject(model), centre = box.getCenter(new THREE.Vector3());
  const pivot = new THREE.Group(); pivot.position.copy(centre);
  model.parent ? model.parent.add(pivot) : scene.add(pivot);
  pivot.add(model); model.position.sub(centre);
  const eye = model.getObjectByName('eye_r');

  // spring state
  const yaw = { x: 0, v: 0 }, pitch = { x: 0, v: 0 }, squash = { x: 1, v: 0 };
  const hover = { yaw: 0, pitch: 0 };
  let dragging = false, moved = 0, lastX = 0, lastY = 0, lastT = 0, winkT = -1;

  const spring = (s, target, k, z, dt) => {            // critically-ish damped spring (z = damping ratio)
    const c = 2 * Math.sqrt(k) * z;
    s.v += (-(s.x - target) * k - s.v * c) * dt; s.x += s.v * dt;
  };

  // ---- input ----
  const ndc = e => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]; };
  hoverTarget.addEventListener('pointermove', e => {          // hover: only while the pointer is over the card
    if (!reduce && e.pointerType === 'mouse' && !dragging) { const [x, y] = ndc(e); hover.yaw = Math.max(-1, Math.min(1, x)) * .45; hover.pitch = Math.max(-1, Math.min(1, y)) * .22; }
  }, on);
  hoverTarget.addEventListener('pointerleave', () => { hover.yaw = hover.pitch = 0; }, on);
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(1, now - lastT) / 1000, dx = e.clientX - lastX, dy = e.clientY - lastY;
    const w = canvas.clientWidth || 1;
    yaw.x += dx / w * TAU * .9; yaw.v = dx / w * TAU * .9 / dt;          // the trophy follows the finger 1:1-ish
    pitch.x = Math.max(-.45, Math.min(.45, pitch.x + dy / w * 1.6)); pitch.v = 0;
    moved += Math.abs(dx) + Math.abs(dy); lastX = e.clientX; lastY = e.clientY; lastT = now;
  }, on);
  canvas.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
    canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
  }, on);
  const end = e => {
    if (!dragging) return; dragging = false; canvas.style.cursor = 'grab';
    if (moved < 6) poke();                                                // a click, not a drag
    if (performance.now() - lastT > 80) yaw.v = 0;                        // held still before letting go: no fling
  };
  canvas.addEventListener('pointerup', end, on); canvas.addEventListener('pointercancel', end, on);
  addEventListener('blur', () => { hover.yaw = hover.pitch = 0; }, on);
  canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';      // vertical swipes still scroll the page

  function poke() {
    if (!reduce) yaw.v += 15;                                              // about one turn, then it springs home
    squash.v -= reduce ? 1.5 : 4.5;                                        // squash down, rebound, settle
    winkT = 0;
  }

  // ---- per frame ----
  function update(dt) {
    dt = Math.min(dt, 1 / 30);
    if (!dragging) {
      const home = Math.round(yaw.x / TAU) * TAU;                          // nearest full turn: never unwinds backwards
      spring(yaw, home + hover.yaw, 22, .62, dt);
      spring(pitch, hover.pitch, 30, .8, dt);
    }
    spring(squash, 1, 260, .32, dt);
    pivot.rotation.set(pitch.x, yaw.x, 0, 'YXZ');
    const s = Math.max(.6, squash.x); pivot.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));   // volume-preserving

    if (eye && winkT >= 0) {                                               // the same squash-and-stretch wink as the clips
      winkT += dt; const t = winkT;
      let k = WINK.length - 1; while (k > 0 && WINK[k][0] > t) k--;
      const a = WINK[k], b = WINK[Math.min(k + 1, WINK.length - 1)], f = b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 1;
      eye.scale.x *= a[1] + (b[1] - a[1]) * f; eye.scale.y *= a[2] + (b[2] - a[2]) * f;
      if (t > WINK[WINK.length - 1][0]) winkT = -1;
    }
  }
  return { pivot, update, poke, destroy: () => ac.abort() };
}
