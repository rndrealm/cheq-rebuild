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
export const MODELS = ["arrow-up", "logo", "basketball", "token"] as const;

// Each model fills one slot; the canvas is the row of slots.
export const SLOT = 48;
export const GAP = 8;

const SWAY = 0.35; // radians either side
const SWAY_SPEED = 0.6;

// Hover and drag: the model eases down a little, like a pressed button.
const HOVER_SCALE = 0.9;
const SCALE_EASE = 14; // per second, for MathUtils.damp

// Drag: radians per pixel dragged. Let go and it carries on at the drag's
// speed and comes to rest facing front. Where it stops is decided at release
// (the full turn nearest where friction alone would leave it), then a curve
// takes it there over a set time: starting at the release speed and, for a
// throw, slowing at a steady rate like friction, so it lands on time instead
// of crawling the last few degrees.
const RAD_PER_PX = 0.02;
// The coins and logo turn at this fraction of the ball's rate: a flat thing
// turning edge-on looks like far more movement than a ball turning as much.
const FLAT_RATE = 0.5;
// How far a throw carries: friction alone would stop it velocity / FRICTION
// radians on
const FRICTION = 2.5; // per second
// How long the landing takes, in seconds. A throw stopping sooner than
// MIN_LAND would brake hard, so it goes on to the next turn; slow throws far
// from front are pulled home within MAX_LAND.
const MIN_LAND = 0.35;
const MAX_LAND = 1.1;
const TURN = Math.PI * 2;
// At rest, each model turns slowly on its own: about 16s a turn for the
// first, a little slower for each after it. It eases in some seconds after
// the last hover, drag or landing; the flat ones start at different times
// (REST_DELAY, by name), so they never turn in step.
const REST_SPIN = 0.4; // radians per second
const REST_SPREAD = 0.12; // each model this much slower than the one before
const REST_DELAY: Record<(typeof MODELS)[number], number> = {
  "arrow-up": 1.2,
  logo: 3.5,
  basketball: 1.2,
  token: 6,
};
const REST_EASE = 1.5; // per second, for MathUtils.damp

// The throw's speed is the fastest the drag moved in its last SAMPLE_WINDOW
// ms. A hand slows down just before letting go, so the last move alone (or
// an average) reads a normal flick at half its speed or less; a whip let go
// mid-swing reads the same either way.
const SAMPLE_WINDOW = 100;
function throwSpeed(samples: { t: number; angle: number }[]) {
  let speed = 0;
  for (let i = 1; i < samples.length; i++) {
    const seconds = Math.max((samples[i].t - samples[i - 1].t) / 1000, 1 / 240);
    const v = (samples[i].angle - samples[i - 1].angle) / seconds;
    if (Math.abs(v) > Math.abs(speed)) speed = v;
  }
  return speed;
}

type Landing = {
  from: number;
  distance: number;
  // Release speed, in radians per landing (velocity × duration)
  push: number;
  duration: number;
  elapsed: number;
};

// From the angle and velocity at release to the front-facing turn it lands on
function planLanding(from: number, velocity: number): Landing {
  let target = Math.round((from + velocity / FRICTION) / TURN) * TURN;
  let distance = target - from;
  // Heading there, steady braking takes 2 × distance / velocity
  const heading = distance * velocity > 0;
  if (heading && (2 * distance) / velocity < MIN_LAND) {
    target += Math.sign(velocity) * TURN;
    distance = target - from;
  }
  const duration = heading
    ? Math.min(MAX_LAND, (2 * distance) / velocity)
    : // No throw, or a weak one away from it: back over a short time
      0.3 + (0.3 * Math.abs(distance)) / Math.PI;
  return { from, distance, push: velocity * duration, duration, elapsed: 0 };
}

// Where the landing is at u (0 to 1) of its time: a cubic that leaves at the
// release speed and stops dead on the target. With duration 2d / v it is
// exactly steady braking.
function landingAt({ distance: d, push: m }: Landing, u: number) {
  return (-2 * d + m) * u ** 3 + (3 * d - 2 * m) * u ** 2 + m * u;
}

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
  // The drag's recent angles, to read the throw's speed from at release
  const samples = useRef<{ t: number; angle: number }[]>([]);
  const landing = useRef<Landing | null>(null);
  // The rest spin's current speed, and how long the model has been left alone
  const spin = useRef(0);
  const quiet = useRef(0);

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
      const scale = MathUtils.damp(
        press.current.scale.x,
        target,
        SCALE_EASE,
        dt,
      );
      press.current.scale.setScalar(scale);
    }

    if (sway.current && !ball) {
      sway.current.rotation.y = animate
        ? Math.sin(clock.elapsedTime * SWAY_SPEED + index * 1.3) * SWAY
        : 0;
    }

    // After a drag: the landing chosen at release
    const land = landing.current;
    if (!drag.current && animate && land) {
      land.elapsed = Math.min(land.duration, land.elapsed + dt);
      angle.current = land.from + landingAt(land, land.elapsed / land.duration);
      if (land.elapsed === land.duration) landing.current = null;
    }

    // Left alone: the slow rest spin eases in; a hover eases it out
    const resting =
      animate && !drag.current && !landing.current && !hovered.current;
    quiet.current = resting ? quiet.current + dt : 0;
    const restSpeed = REST_SPIN / (1 + index * REST_SPREAD);
    spin.current = MathUtils.damp(
      spin.current,
      quiet.current > REST_DELAY[name] ? restSpeed : 0,
      REST_EASE,
      dt,
    );
    if (!drag.current && !landing.current) angle.current += spin.current * dt;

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
        samples.current = [{ t: e.timeStamp, angle: angle.current }];
        landing.current = null;
        // A grab stops the rest spin at once
        spin.current = 0;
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
        angle.current += px * RAD_PER_PX;
        drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
        const recent = samples.current.filter(
          (s) => s.t > e.timeStamp - SAMPLE_WINDOW,
        );
        recent.push({ t: e.timeStamp, angle: angle.current });
        samples.current = recent;
      }}
      onPointerUp={(e) => {
        if (!drag.current) return;
        (e.target as Element).releasePointerCapture(e.pointerId);
        // Held still before letting go: no throw.
        const held = e.timeStamp - drag.current.t > 80;
        drag.current = null;
        landing.current = planLanding(
          angle.current,
          held ? 0 : throwSpeed(samples.current),
        );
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
