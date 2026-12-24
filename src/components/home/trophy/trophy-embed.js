// Drop the 3D trophy into any element (a card, a grid cell). It fills the element, refits when the element resizes,
// plays its intro when scrolled into view, pauses rendering while off screen, and is interactive inside the element.
//
//   import { mountTrophy } from './trophy-embed.js';
//   const trophy = mountTrophy(document.querySelector('#credits-card'));
//   // later (route change / unmount):
//   trophy.destroy();
//
// Options (all optional):
//   src          URL of trophy.glb                       default: next to this file
//   interactive  hover lean, drag to spin, click to poke  default: true
//   playOnView   wait until the element is on screen     default: true (false = play immediately)
//   padding      space around the model, 1 = touching    default: 1.0
//   onReady      called once the model is loaded
//
// Returns { ready: Promise, replay(), poke(), destroy() }.
// Needs three (npm i three, or an import map). The element should have a size; the canvas fills it.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { applySheen } from './sheen.js';
import { makeInteractive } from './interact.js';

// When each `sequence` group's clock started (seconds, performance.now()), shared by every model on the page
const sequenceOrigins = {};

export function mountTrophy(el, opts = {}) {
  const {
    // Changed from the delivered `new URL('./trophy.glb', import.meta.url)`, which
    // the bundler tries to resolve at build time; the model is served from public/
    src = '/models/trophy/trophy.glb',
    interactive = true, playOnView = true, padding = 1.0, onReady,
    // Added to the delivered file, so several models on one screen don't move in step:
    // `delay` (ms) holds the intro's first pose before it plays, `speed` scales the idle loop
    delay = Math.random() * 900, speed = 1,
    // Also added: `sequence: { group, offset, cycle }` takes a model with no intro off its own loop and plays its
    // idle clip once every `cycle` seconds, `offset` seconds after the group's clock started, holding the clip's
    // last frame in between. Models sharing a group take turns (the Credits money and USDC). `stillAt` is the
    // clip time to show with reduced motion, for clips whose first frame is empty.
    sequence, stillAt = 0,
  } = opts;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%;outline:none';
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'A green trophy covered in Cheq stickers');
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;               // unlit materials: no lights, no tone mapping
  renderer.setClearColor(0x000000, 0);                             // transparent: the card shows through
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, .01, 100);

  let mixer, intro, idle, sheen, ia, model, radius = 1, centre = new THREE.Vector3();
  let started = false, visible = !playOnView, elapsed = 0, destroyed = false, holdTimer;
  // Each idle loop runs at a slightly different pace, so the wobble never settles into a beat
  const jitter = () => speed * (0.85 + Math.random() * 0.3);
  // The sheen gets its own clock: a sweep, then a random rest of 1-2.2 periods before the next one
  let sheenT = -Math.random() * 3, sheenCycle = 0;
  const clock = new THREE.Clock();

  function fit() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // fit the model's bounding sphere inside both the vertical and horizontal field of view
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
    const d = radius * padding / Math.sin(Math.min(vf, hf));
    camera.position.set(centre.x, centre.y, centre.z + d); camera.lookAt(centre);
    camera.near = d / 50; camera.far = d * 4; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(fit); ro.observe(el);

  function start() {
    if (started || !mixer) return; started = true; elapsed = 0;
    if (reduce) { idle.play(); idle.time = stillAt; idle.paused = true; return; }   // reduced motion: a still pose, no spin-in
    if (sequence && !intro) {                                          // driven by the group's clock in frame()
      sequenceOrigins[sequence.group] ??= performance.now() / 1000;
      idle.reset(); idle.timeScale = 0; idle.play(); return;
    }
    // Added to the delivered file: a model with no intro clip (the wreath) starts on its idle loop
    if (!intro) { idle.reset(); idle.time = Math.random() * idle.getClip().duration; idle.timeScale = jitter(); idle.play(); return; }
    intro.reset().play(); intro.paused = true;                         // holds the first pose, so there's no jump
    holdTimer = setTimeout(() => { intro.paused = false; }, delay);
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { clock.getDelta(); start(); renderer.setAnimationLoop(frame); }
    else renderer.setAnimationLoop(null);                              // nothing to draw off screen
  }, { threshold: .3 });
  if (playOnView) io.observe(el);

  function frame() {
    const dt = clock.getDelta();
    if (sequence && idle && started && !reduce && idle.timeScale === 0) {
      const dur = idle.getClip().duration;
      const t = performance.now() / 1000 - sequenceOrigins[sequence.group] - sequence.offset;
      // before its first turn, and after each play until the next, the clip rests on its last frame
      idle.time = t < 0 ? dur - 1e-4 : Math.min(t % sequence.cycle, dur - 1e-4);
    }
    if (mixer && !reduce) { mixer.update(dt); elapsed += dt; }
    if (ia) ia.update(dt);
    if (sheen && sheen.period && !reduce) {
      sheenT += dt;
      if (!sheenCycle) sheenCycle = sheen.period;
      if (sheenT >= sheenCycle) { sheenT -= sheenCycle; sheenCycle = sheen.period * (1 + Math.random() * 1.2); }
      sheen.update(Math.min(Math.max(sheenT, 0), sheen.period - 1e-3));   // past one period: the band stays off the model
    } else if (sheen) sheen.update(0);
    renderer.render(scene, camera);
  }

  const ready = new Promise((resolve, reject) => {
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(src, gltf => {
      if (destroyed) return;
      model = gltf.scene; scene.add(model);
      const sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());
      radius = sphere.radius; centre.copy(sphere.center); fit();

      mixer = new THREE.AnimationMixer(model);
      const clip = n => THREE.AnimationClip.findByName(gltf.animations, n);
      if (clip('intro')) { intro = mixer.clipAction(clip('intro')); intro.setLoop(THREE.LoopOnce); intro.clampWhenFinished = true; }
      idle = mixer.clipAction(clip('idle')); idle.setLoop(THREE.LoopRepeat);
      mixer.addEventListener('finished', e => { if (e.action === intro) { intro.stop(); idle.timeScale = jitter(); idle.play(); } });
      mixer.addEventListener('loop', e => { if (e.action === idle) idle.timeScale = jitter(); });
      sheen = applySheen(model, THREE);
      if (interactive) ia = makeInteractive({ THREE, scene, model, canvas, hoverTarget: el });
      if (!playOnView) { start(); renderer.setAnimationLoop(frame); }
      else if (visible) start();
      onReady && onReady(); resolve();
    }, undefined, reject);
  });

  return {
    ready,
    replay() { if (!mixer) return; idle.stop(); started = false; start(); },
    poke() { ia && ia.poke(); },
    destroy() {
      destroyed = true; clearTimeout(holdTimer); renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect(); ia && ia.destroy();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }
      });
      // Added to the delivered file: frees the WebGL context now rather than at garbage collection, so remounts
      // (and dev reloads) don't pile up contexts until the browser runs out
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
