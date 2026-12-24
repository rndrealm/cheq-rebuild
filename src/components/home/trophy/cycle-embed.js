// Several models in one canvas (one WebGL context), shown one at a time and swapped on a shared clock, so
// separate canvases can run in step: Section2's "versus" blocks each hold all five rival models and show a
// different one at each turn. Built on the designer's pieces (sheen.js, interact.js) and the same fit, intro
// and idle handling as trophy-embed.js.
//
//   const cycle = mountCycle(el, { srcs, group: 'versus', interval: 5, pick: turn => turn % srcs.length });
//   cycle.destroy();
//
// Options:
//   srcs      model URLs, all loaded into this canvas
//   group     canvases with the same group share a clock, so their turns line up
//   interval  seconds per turn
//   offset    seconds this canvas lags the group's turns (a small stagger reads as a reply)
//   pick      turn number -> index into srcs; give each canvas in a group a different one
//   padding   space around the model, 1 = touching. Unlike trophy-embed.js's bounding-sphere fit, this fits
//             the model's height and the width it sweeps spinning about its vertical axis, so models fill
//             the frame; default 1.1 leaves room for the interaction's tilt
//   label     the canvas's accessible name
//   onShow    called with the index of each model as it comes on screen
//
// With prefers-reduced-motion it shows pick(0) in its resting pose and doesn't swap.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { applySheen } from './sheen.js';
import { makeInteractive } from './interact.js';

const origins = {};               // when each group's clock started (seconds)
const OUT = 0.22, IN = 0.45;      // swap: the old model shrinks away, then the new one pops in

const easeIn = x => x * x * x;
const easeOutBack = x => { const c = 1.6; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

// The clips spin each model by rotating a node about its own origin. For most models that origin is the middle,
// but the ledger's is its swivel joint, 0.24 to one side of a 1.08-wide body, so it swung round like a door. This
// slides the content of every rotated node so its middle sits on the node's origin, horizontally only (x and z),
// keeping the designer's vertical pivot for the wobbles.
function centreSpin(model, clips) {
  const names = new Set(clips.flatMap(c => c.tracks.filter(t => t.name.endsWith('.quaternion')).map(t => t.name.split('.')[0])));
  for (const name of names) {
    const node = model.getObjectByName(name); if (!node) continue;
    const q = node.quaternion.clone(); node.quaternion.identity(); model.updateMatrixWorld(true);
    const centre = node.worldToLocal(new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()));
    centre.y = 0;
    for (const child of node.children) child.position.sub(centre);
    node.quaternion.copy(q); model.updateMatrixWorld(true);
  }
}

export function mountCycle(el, opts) {
  const { srcs, group = 'cycle', interval = 5, offset = 0, pick = t => t % srcs.length, padding = 1.1, label = '', onShow } = opts;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = () => performance.now() / 1000;

  const canvas = document.createElement('canvas');
  // positioned, so it paints over anything absolutely positioned before it in the element (Section2's stickers)
  canvas.style.cssText = 'position:relative;display:block;width:100%;height:100%;outline:none';
  canvas.setAttribute('role', 'img'); if (label) canvas.setAttribute('aria-label', label);
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, .01, 100);
  const clock = new THREE.Clock();

  const entries = new Array(srcs.length);   // filled as each model loads
  let current = null, next = null, phase = 'idle', phaseT = 0, shownTurn = null;
  let visible = false, destroyed = false;
  let sheenT = -Math.random() * 3, sheenCycle = 0;

  function fit() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (!current) return;
    const { halfHeight, sweep, centre } = current;
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
    // far enough that the height fits vertically and the spin's sweep horizontally, measured at the front of
    // the sweep (its nearest point to the camera)
    const d = sweep + padding * Math.max(halfHeight / Math.tan(vf), sweep / Math.tan(hf));
    camera.position.set(centre.x, centre.y, centre.z + d); camera.lookAt(centre);
    camera.near = d / 50; camera.far = d * 4; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(fit); ro.observe(el);

  function turnNow() {
    origins[group] ??= now();
    return Math.max(0, Math.floor((now() - origins[group] - offset) / interval));
  }

  // Make an entry the one on screen and start its spin-in (or, with reduced motion, its resting pose)
  function show(entry) {
    for (const e of entries) if (e) e.holder.visible = false;
    current = entry; entry.holder.visible = true; fit();
    onShow?.(entries.indexOf(entry));
    entry.mixer.stopAllAction();
    if (reduce || !entry.intro) { entry.idle.reset().play(); if (reduce) entry.idle.paused = true; }
    else entry.intro.reset().play();
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 20);
    if (!reduce) {
      // time for a new turn? (only once its model has loaded; until then the current one stays)
      const turn = turnNow(), want = entries[pick(turn)];
      if (turn !== shownTurn && want && phase === 'idle') {
        shownTurn = turn;
        if (!current) { show(want); phase = 'in'; phaseT = 0; }
        else if (want !== current) { next = want; phase = 'out'; phaseT = 0; }
      }
      if (phase === 'out') {
        phaseT += dt; current.holder.scale.setScalar(1 - easeIn(Math.min(1, phaseT / OUT)));
        if (phaseT >= OUT) { show(next); next = null; phase = 'in'; phaseT = 0; }
      }
      if (phase === 'in') {
        phaseT += dt; current.holder.scale.setScalar(Math.max(0.001, easeOutBack(Math.min(1, phaseT / IN))));
        if (phaseT >= IN) { current.holder.scale.setScalar(1); phase = 'idle'; }
      }
    }
    if (current) {
      if (!reduce) current.mixer.update(dt);
      // every model's springs, so input while one is hidden has settled by the time it's shown
      for (const e of entries) if (e) e.ia.update(dt);
      const sheen = current.sheen;
      if (sheen.period && !reduce) {
        sheenT += dt;
        if (!sheenCycle) sheenCycle = sheen.period;
        if (sheenT >= sheenCycle) { sheenT -= sheenCycle; sheenCycle = sheen.period * (1 + Math.random() * 1.2); }
        sheen.update(Math.min(Math.max(sheenT, 0), sheen.period - 1e-3));
      } else sheen.update(0);
    }
    renderer.render(scene, camera);
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { clock.getDelta(); renderer.setAnimationLoop(frame); }
    else renderer.setAnimationLoop(null);
  }, { threshold: .3 });
  io.observe(el);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const ready = Promise.all(srcs.map((src, i) => loader.loadAsync(src).then(gltf => {
    if (destroyed) return;
    const model = gltf.scene;
    centreSpin(model, gltf.animations);
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    // holder carries the swap's scale. interact.js wraps the model in its own pivot (drag, squash) at the
    // model's centre, inside the holder; moving that offset up to the holder makes it scale about the centre.
    const holder = new THREE.Group(); holder.visible = false;
    holder.add(model); scene.add(holder);
    const mixer = new THREE.AnimationMixer(model);
    const clip = n => THREE.AnimationClip.findByName(gltf.animations, n);
    const intro = clip('intro') ? mixer.clipAction(clip('intro')) : null;
    if (intro) { intro.setLoop(THREE.LoopOnce); intro.clampWhenFinished = true; }
    const idle = mixer.clipAction(clip('idle')); idle.setLoop(THREE.LoopRepeat);
    mixer.addEventListener('finished', e => { if (e.action === intro) { intro.stop(); idle.reset().play(); } });
    const ia = makeInteractive({ THREE, scene, model, canvas, hoverTarget: el });
    holder.position.copy(ia.pivot.position); ia.pivot.position.set(0, 0, 0);
    entries[i] = {
      holder, mixer, intro, idle, ia, sheen: applySheen(model, THREE),
      halfHeight: size.y / 2, sweep: Math.hypot(size.x, size.z) / 2, centre: box.getCenter(new THREE.Vector3()),
    };
    // reduced motion: show the first pick as soon as it's here
    if (reduce && i === pick(0)) show(entries[i]);
  })));

  return {
    ready,
    destroy() {
      destroyed = true; renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect();
      for (const e of entries) if (e) e.ia.destroy();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }
      });
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
