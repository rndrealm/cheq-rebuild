"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Box3, MathUtils, Vector3, type Group, type Object3D } from "three";

// Blender bakes with the lighting painted into unlit textures, compressed with
// meshopt + WebP (22 MB -> 1.6 MB for the basketball), which useGLTF decodes:
//
//   pnpm dlx @gltf-transform/cli@4.5.1 optimize in.glb out.glb \
//     --compress meshopt --texture-compress webp
export const MODELS = [
  "arrow-up",
  "logo",
  "basketball",
  "token",
] as const;

// Each model fills one slot; the canvas is the row of slots.
export const SLOT = 48;
export const GAP = 8;

const SWAY = 0.35; // radians either side
const SWAY_SPEED = 0.6;

// Hover and drag: the model eases down a little, like a pressed button.
const HOVER_SCALE = 0.9;
const SCALE_EASE = 14; // per second, for MathUtils.damp

// Drag: radians per pixel dragged. Let go and it keeps turning at the drag's
// speed, slowed by friction, then springs to the nearest full turn so it
// ends facing front.
const RAD_PER_PX = 0.02;
// The coins and logo turn at this fraction of the ball's rate: a flat thing
// turning edge-on looks like far more movement than a ball turning as much.
const FLAT_RATE = 0.5;
const FRICTION = 2.5; // per second
const SETTLE_SPEED = 2; // rad/s: below this the spring takes over
const SPRING = 60;
const DAMPING = 2 * Math.sqrt(SPRING); // critically damped: no overshoot

// The coins and logo turn left and right; the ball rolls diagonally, about an
// axis pointing up-right, so a drag towards the bottom right rolls it that way.
const Y_AXIS = new Vector3(0, 1, 0);
const DIAGONAL_AXIS = new Vector3(1, 1, 0).normalize();

type Name = (typeof MODELS)[number];

// On the page, not the canvas, so "grabbing" stays while a drag leaves it.
function setCursor(cursor: string) {
  document.body.style.cursor = cursor;
}

function Model({
  name,
  index,
  animate,
}: {
  name: Name;
  index: number;
  animate: boolean;
}) {
  const { scene } = useGLTF(`/models/footer/${name}.glb`);
  // A drag ending in another component leaves no cursor behind.
  useEffect(() => () => setCursor(""), []);
  const ball = name === "basketball";
  const axis = ball ? DIAGONAL_AXIS : Y_AXIS;

  const root = useRef<Group>(null);
  const press = useRef<Group>(null);
  const sway = useRef<Group>(null);
  const spinner = useRef<Group>(null);
  const hovered = useRef(false);
  const drag = useRef<{ x: number; y: number; t: number } | null>(null);
  const angle = useRef(0);
  const velocity = useRef(0); // rad/s
  const settling = useRef<number | null>(null); // target angle

  // Centred and scaled so its larger side fills the slot.
  const fit = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const scale = 1 / Math.max(size.x, size.y);
    return { scale, offset: centre.multiplyScalar(-1) };
  }, [scene]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 30);

    if (press.current) {
      const target = hovered.current || drag.current ? HOVER_SCALE : 1;
      const scale = MathUtils.damp(press.current.scale.x, target, SCALE_EASE, dt);
      press.current.scale.setScalar(scale);
    }

    if (sway.current && !ball) {
      sway.current.rotation.y = animate
        ? Math.sin(clock.elapsedTime * SWAY_SPEED + index * 1.3) * SWAY
        : 0;
    }

    // Free spin after a drag: friction, then the spring to a full turn.
    if (!drag.current && animate) {
      if (settling.current === null) {
        velocity.current *= Math.exp(-FRICTION * dt);
        if (Math.abs(velocity.current) < SETTLE_SPEED) {
          const turn = Math.PI * 2;
          settling.current = Math.round(angle.current / turn) * turn;
        }
      }
      if (settling.current !== null) {
        const offset = angle.current - settling.current;
        velocity.current += (-SPRING * offset - DAMPING * velocity.current) * dt;
      }
      angle.current += velocity.current * dt;
    }

    spinner.current?.quaternion.setFromAxisAngle(axis, angle.current);
  });

  const x = (index - (MODELS.length - 1) / 2) * (1 + GAP / SLOT);

  return (
    <group
      ref={root}
      position={[x, 0, 0]}
      onPointerEnter={() => {
        hovered.current = true;
        if (!drag.current) setCursor("grab");
      }}
      onPointerLeave={() => {
        hovered.current = false;
        if (!drag.current) setCursor("");
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        // Keeps the moves coming when the pointer leaves the model or canvas.
        (e.target as Element).setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
        velocity.current = 0;
        settling.current = null;
        setCursor("grabbing");
      }}
      onPointerMove={(e) => {
        const last = drag.current;
        if (!last) return;
        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        // The ball rolls along the down-right diagonal (screen y points down),
        // so a sideways drag turns it by dx / √2. The others are scaled from
        // that, so all four feel equally weighty.
        const px = ball
          ? (dx + dy) / Math.SQRT2
          : (dx / Math.SQRT2) * FLAT_RATE;
        const step = px * RAD_PER_PX;
        angle.current += step;
        const seconds = Math.max((e.timeStamp - last.t) / 1000, 1 / 240);
        // Smoothed, so one jittery move doesn't decide the throw.
        velocity.current = velocity.current * 0.6 + (step / seconds) * 0.4;
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      }}
      onPointerUp={(e) => {
        if (!drag.current) return;
        (e.target as Element).releasePointerCapture(e.pointerId);
        // Held still before letting go: no throw.
        if (e.timeStamp - drag.current.t > 80) velocity.current = 0;
        drag.current = null;
        // No leave event fires while the drag holds the pointer, so check
        // what's under it now.
        hovered.current = e.intersections.some((hit) => {
          let object: Object3D | null = hit.object;
          while (object && object !== root.current) object = object.parent;
          return object !== null;
        });
        setCursor(hovered.current ? "grab" : "");
      }}
    >
      {/* An invisible hit area filling the slot, so the whole slot responds,
          the logo's hole included: pointer events only hit real surfaces. */}
      <mesh>
        {name === "logo" ? (
          <planeGeometry args={[1, 1]} />
        ) : (
          <circleGeometry args={[0.5, 48]} />
        )}
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group ref={press}>
        <group ref={sway}>
          <group ref={spinner}>
            <group scale={fit.scale}>
              <primitive object={scene} position={fit.offset} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function FooterModelsScene({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const animate = !reducedMotion;
  return (
    <Canvas
      orthographic
      // One world unit is one slot.
      camera={{ position: [0, 0, 10], zoom: SLOT }}
      dpr={[1, 2]}
      // Runs while on screen, reduced motion included: dragging needs frames.
      frameloop={active ? "always" : "demand"}
      // Fills the wrapper, which sets the row's size. Vertical swipes still
      // scroll the page on touch screens; sideways ones turn the models.
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
    >
      {MODELS.map((name, i) => (
        <Model key={name} name={name} index={i} animate={animate} />
      ))}
    </Canvas>
  );
}
