// The trophy's diagonal sheen: two hard-edged lighter bands that sweep across the model every few seconds.
// It's a material animation, which glTF can't store, so it's rebuilt here as a small shader patch on the model's own
// unlit materials. Every number (band widths, colours, timing) comes from the GLB itself: the root node's extras
// (`userData.sheen` in three.js), written by the Blender build, so the web version always matches the .blend.
//
//   import { applySheen } from './sheen.js';
//   const sheen = applySheen(gltf.scene, THREE);
//   // every frame, after the AnimationMixer update and before render:
//   sheen.update(seconds);   // seconds since the intro clip started (the sheen loops on its own period)

export function applySheen(scene, THREE) {
  let info = null, rootNode = null;
  scene.traverse(o => { if (!info && o.userData && o.userData.sheen) { rootNode = o; info = o.userData.sheen; } });
  if (!info) return { update() {} };
  if (typeof info === 'string') info = JSON.parse(info);

  // the bands are measured in the model's own space (`trophy_solid`), so they turn and wobble with it
  const space = scene.getObjectByName(info.space) || rootNode;
  const solidInv = { value: new THREE.Matrix4() };
  const pos = { value: info.pos_from };

  const patched = new Set();
  scene.traverse(o => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const c = info.colors[m.name];
      if (!c || patched.has(m)) continue;
      patched.add(m);
      // Added to the delivered file: a colour entry can give `lighten` (0–1, towards white) instead of `hi`. The
      // wreath's leaves use it: their colour comes from vertex colours, so the band is applied after those.
      const lighten = c.hi ? null : c.lighten;
      const hi = { value: c.hi ? new THREE.Color(c.hi[0], c.hi[1], c.hi[2]) : new THREE.Color() };   // linear, like material.color
      m.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, {
          uSolidInv: solidInv, uPos: pos, uHi: hi,
          uW1: { value: info.w1 }, uW2: { value: info.w2 }, uGap: { value: info.gap },
        });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform mat4 uSolidInv;\nvarying float vSheenS;')
          .replace('#include <begin_vertex>',
            '#include <begin_vertex>\nvec4 sheenP = uSolidInv * modelMatrix * vec4(transformed, 1.0);\nvSheenS = sheenP.x - sheenP.y;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>',
            '#include <common>\nuniform float uPos, uW1, uW2, uGap;\nuniform vec3 uHi;\nvarying float vSheenS;')
          .replace('vec4 diffuseColor = vec4( diffuse, opacity );',
            `vec4 diffuseColor = vec4( diffuse, opacity );
            float sheenRel = vSheenS - uPos;
            float sheenBand = max(step(abs(sheenRel), uW1 * .5),
                                  step(abs(sheenRel + uW1 * .5 + uGap + uW2 * .5), uW2 * .5));
            ${lighten == null ? 'diffuseColor.rgb = mix(diffuseColor.rgb, uHi, sheenBand);' : ''}`);
        if (lighten != null) shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>',
          `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), ${lighten.toFixed(4)} * sheenBand);`);
      };
      m.customProgramCacheKey = () => (lighten == null ? 'trophy-sheen' : 'trophy-sheen-lighten-' + lighten);
      m.needsUpdate = true;
    }
  });

  const ease = x => .5 - .5 * Math.cos(Math.PI * x);   // sine in-out, as keyed in Blender
  return {
    period: info.period,   // added to the delivered file: the embed spaces the sweeps out itself
    update(seconds) {
      const t = ((seconds % info.period) + info.period) % info.period;
      const k = t < info.start ? 0 : t < info.start + info.dur ? ease((t - info.start) / info.dur) : 1;
      pos.value = info.pos_from + (info.pos_to - info.pos_from) * k;
      space.updateWorldMatrix(true, false);
      solidInv.value.copy(space.matrixWorld).invert();
    },
  };
}
