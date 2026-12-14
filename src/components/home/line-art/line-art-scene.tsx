"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  AnimationClip,
  AnimationMixer,
  Box3,
  LoopOnce,
  LoopRepeat,
  Vector3,
  type AnimationAction,
} from "three";

// The assets come from rndr-realm-lab (public/lab/line-art-inflate/glb, see
// its README). They're meshopt-compressed (about 5x smaller) without
// touching the scene graph, which the per-mesh animation needs:
//
//   pnpm dlx @gltf-transform/cli@4.5.1 optimize in.glb out.glb \
//     --compress meshopt --flatten false --join false --instance false \
//     --simplify false --palette false
//
// useGLTF decodes meshopt itself.
export type LineArtName = "trophy" | "laurel" | "token" | "jf";

const url = (name: LineArtName) => `/models/line-art/${name}.glb`;

// Parts pop on and off by scaling between 0 and 1 (the fill hands over to the
// solid that way, and each line segment appears that way). Blender keys those
// as instant steps, but the exporter bakes them into per-frame linear keys, so
// for a frame drawn between two keys the part is half-size: a small trophy
// flashes where the fill swaps for the solid. This makes each such jump
// instant again, on the later key. It's idempotent, so it doesn't matter that
// useGLTF hands every mount the same cached clip.
const NEAR_ZERO = 1e-3;
function snapScalePops(clip: AnimationClip) {
  for (const track of clip.tracks) {
    if (!track.name.endsWith(".scale")) continue;
    const { times, values } = track;
    const size = values.length / times.length;
    const hidden = (k: number) => {
      for (let c = 0; c < size; c++)
        if (Math.abs(values[k * size + c]) > NEAR_ZERO) return false;
      return true;
    };
    for (let k = 0; k < times.length - 1; k++) {
      if (hidden(k) !== hidden(k + 1)) times[k] = times[k + 1] - 1e-4;
    }
  }
}

// A narrow field of view, as in the lab's viewer, so the object reads as
// nearly flat head-on and the depth shows only when it turns
const FOV = 6;
// Room around the finished object, as a multiple of its size
const PADDING = 1.25;

function Model({
  name,
  play,
  reducedMotion,
}: {
  name: LineArtName;
  play: boolean;
  reducedMotion: boolean;
}) {
  const { scene, animations } = useGLTF(url(name));
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  // With the loop on demand, a pose set outside a frame needs a render
  const invalidate = useThree((s) => s.invalidate);

  // Our own mixer rather than drei's useAnimations: the actions are set up
  // in an effect, and the React compiler won't let us mutate a hook's result
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  const introRef = useRef<AnimationAction | null>(null);
  // Capped: the first frame after the loop resumes from "demand" carries all
  // the time since the last render, which would skip the intro in one step
  useFrame((_, delta) => mixer.update(Math.min(delta, 1 / 30)));

  // Fit the camera to the finished object (the rest pose), the way the
  // viewer does, so the intro's spin and inflation stay in frame
  useEffect(() => {
    const { camera } = get();
    const box = new Box3().setFromObject(scene);
    const dims = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const aspect = width / Math.max(1, height);
    const frame = Math.max(dims.y, dims.x / aspect) * PADDING;
    const distance = frame / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
    camera.position.set(centre.x, centre.y, centre.z + distance);
    camera.near = Math.max(0.1, distance - 10);
    camera.far = distance + 10;
    camera.lookAt(centre);
    camera.updateProjectionMatrix();
    invalidate();
  }, [scene, get, width, height, invalidate]);

  // "intro" once, then "idle" on loop; idle starts on the pose intro ends on
  useEffect(() => {
    const introClip = AnimationClip.findByName(animations, "intro");
    const idleClip = AnimationClip.findByName(animations, "idle");
    if (!introClip || !idleClip) return;
    snapScalePops(introClip);
    const intro = mixer.clipAction(introClip);
    const idle = mixer.clipAction(idleClip);

    intro.setLoop(LoopOnce, 1);
    intro.clampWhenFinished = true;
    idle.setLoop(LoopRepeat, Infinity);

    if (reducedMotion) {
      // Hold the finished object, with no idle wobble
      intro.play();
      intro.time = introClip.duration;
      mixer.update(0);
      invalidate();
      return () => {
        intro.stop();
      };
    }

    const onFinished = (e: { action: AnimationAction }) => {
      if (e.action !== intro) return;
      intro.stop();
      idle.play();
    };
    mixer.addEventListener("finished", onFinished);
    // Held on frame 0 (nothing drawn yet) until the block is on screen
    intro.reset().play();
    intro.paused = true;
    introRef.current = intro;
    mixer.update(0);
    invalidate();
    return () => {
      mixer.removeEventListener("finished", onFinished);
      intro.stop();
      idle.stop();
      introRef.current = null;
    };
  }, [animations, mixer, reducedMotion, invalidate]);

  useEffect(() => {
    const intro = introRef.current;
    if (play && intro && !reducedMotion) intro.paused = false;
  }, [play, reducedMotion]);

  return <primitive object={scene} />;
}

export default function LineArtScene({
  name,
  active,
  reducedMotion,
}: {
  name: LineArtName;
  // On screen. The intro starts the first time this is true; off-screen,
  // the render loop stops (and so does the animation)
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      // The materials are unlit flat colours: no tone mapping, so they show
      // as authored
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV }}
      frameloop={active && !reducedMotion ? "always" : "demand"}
      gl={{ antialias: true, alpha: true }}
      // Decorative, and it shouldn't swallow the swipe rows' touches
      aria-hidden
      style={{ pointerEvents: "none" }}
    >
      <Model name={name} play={active} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
