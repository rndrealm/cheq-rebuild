"use client";
import { useEffect, useRef, useState } from "react";
import {
  Canvas,
  extend,
  useFrame,
  useThree,
  type ThreeElement,
} from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import {
  Color,
  DataTexture,
  FloatType,
  MathUtils,
  NearestFilter,
  RedFormat,
  Vector2,
} from "three";
import vertexShader from "@/shaders/hero-ink/vertex.glsl";
import fragmentShader from "@/shaders/hero-ink/fragment.glsl";

export type HeroDirection = "up" | "down";
// A point across the hero, 0..1 with y up
export type HeroPoint = { x: number; y: number };

// The hero's colours, as in hero.tsx and CircleArrowIcon
const PALETTE: Record<
  HeroDirection,
  { bg: string; disc: string; arrow: string }
> = {
  up: { bg: "#6DCB72", disc: "#7EEB84", arrow: "#6DCB72" },
  down: { bg: "#FF3C83", disc: "#FF2A6A", arrow: "#E51435" },
};
// Radians clockwise from pointing up
const ANGLE: Record<HeroDirection, number> = { up: 0, down: Math.PI };

const FLOOD_SECONDS = 1.2;
// How fast an arrow closes on its target angle, per second
const TURN_RATE = 9;
// How far the cursor's pull reaches, as a share of the hero's height
const REACH = 0.4;
// The shader's grid (see fragment.glsl), and the phone breakpoint (sm) where
// hero.tsx shrinks it to 80%
const GRID_COLS = 8;
const GRID_ROWS = 4;
const PAD = 24;
const ICON = 135;
const CELL = 159;
const ROW_SHIFT = 80;
const PHONE_SCALE = 0.8;
const SM = "(width >= 40rem)";

const HeroInkMaterial = shaderMaterial(
  {
    uResolution: new Vector2(1, 1),
    uScale: 1,
    uTime: 0,
    uOrigin: new Vector2(0.5, 0.5),
    uProgress: 1,
    uAngles: null as DataTexture | null,
    uFromBg: new Color(),
    uToBg: new Color(),
    uFromDisc: new Color(),
    uToDisc: new Color(),
    uFromArrow: new Color(),
    uToArrow: new Color(),
  },
  vertexShader,
  fragmentShader,
);
extend({ HeroInkMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    heroInkMaterial: ThreeElement<typeof HeroInkMaterial>;
  }
}

function makeAngleTexture() {
  const texture = new DataTexture(
    new Float32Array(GRID_COLS * GRID_ROWS),
    GRID_COLS,
    GRID_ROWS,
    RedFormat,
    FloatType,
  );
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

// The signed turn from a to b the shortest way round, in (-PI, PI]
const shortest = (a: number, b: number) => {
  const d = (b - a) % (Math.PI * 2);
  return d > Math.PI ? d - Math.PI * 2 : d <= -Math.PI ? d + Math.PI * 2 : d;
};

const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  return 1 + (c1 + 1) * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

/**
 * Moves every arrow a step towards its target angle, the shortest way round,
 * and returns how far the furthest still has to go. The target is the flood's
 * angle at that arrow (it turns a beat after the front passes it), bent
 * towards the cursor when the cursor is near. The front here skips the
 * shader's wobble, which only nudges the timing.
 */
function stepAngles(
  angles: Float32Array,
  o: {
    width: number;
    height: number;
    scale: number;
    origin: Vector2;
    progress: number;
    from: number;
    to: number;
    // In px from the bottom left, like the shader
    pointer: Vector2;
    hover: number;
    ease: number;
  },
) {
  const cell = CELL * o.scale;
  const radius = (ICON / 2) * o.scale;
  const reach = Math.hypot(o.width, o.height) / o.height + 0.3;
  const flooded = (1 - (1 - o.progress) ** 3) * reach;
  let furthest = 0;

  for (let row = 0; row < GRID_ROWS; row++) {
    const shift = row % 2 ? -ROW_SHIFT * o.scale : 0;
    for (let col = 0; col < GRID_COLS; col++) {
      const cx = PAD + col * cell + shift + radius;
      const cy = o.height - (PAD + row * cell + radius);

      const front =
        Math.hypot(
          (cx - o.origin.x * o.width) / o.height,
          (cy - o.origin.y * o.height) / o.height,
        ) - flooded;
      const t = 1 - MathUtils.smoothstep(front, -0.3, 0);
      const base = MathUtils.lerp(o.from, o.to, easeOutBack(t));

      const dx = o.pointer.x - cx;
      const dy = o.pointer.y - cy;
      const near = Math.hypot(dx, dy) / o.height;
      const pull = o.hover * (1 - MathUtils.smoothstep(near, 0, REACH));
      const target = base + shortest(base, Math.atan2(dx, dy)) * pull;

      const i = row * GRID_COLS + col;
      const gap = shortest(angles[i], target);
      angles[i] += gap * o.ease;
      furthest = Math.max(furthest, Math.abs(gap * (1 - o.ease)));
    }
  }
  return furthest;
}

function Background({
  direction,
  origin,
  active,
  reducedMotion,
  onReady,
}: {
  direction: HeroDirection;
  origin: React.RefObject<HeroPoint>;
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}) {
  const materialRef = useRef<InstanceType<typeof HeroInkMaterial>>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [angles] = useState(makeAngleTexture);
  useEffect(() => () => angles.dispose(), [angles]);

  // The direction last flooded to; when the prop moves on, the next frame
  // starts a flood from it
  const shownRef = useRef<HeroDirection | null>(null);
  // The flip being played: the angles every arrow turns from and to
  const flipRef = useRef({ from: ANGLE[direction], to: ANGLE[direction] });
  // The cursor in client px, and how strongly it's turning the arrows (0..1)
  const pointerRef = useRef({ x: -1e4, y: -1e4 });
  const hoverRef = useRef(0);
  const pointer = useRef(new Vector2());

  // The canvas renders on demand; kick it when something changes
  useEffect(() => {
    invalidate();
  }, [direction, invalidate]);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const move = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      invalidate();
    };
    const leave = () => {
      pointerRef.current = { x: -1e4, y: -1e4 };
      invalidate();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [active, reducedMotion, invalidate]);

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (!material) return;
    const { width, height } = state.size;
    material.uResolution.set(width, height);
    material.uScale = window.matchMedia(SM).matches ? 1 : PHONE_SCALE;
    // In demand mode the first frame after idling sees the whole idle time
    const dt = Math.min(delta, 1 / 30);

    const first = shownRef.current === null;
    if (shownRef.current !== direction) {
      const from = PALETTE[shownRef.current ?? direction];
      const to = PALETTE[direction];
      material.uFromBg.set(from.bg);
      material.uFromDisc.set(from.disc);
      material.uFromArrow.set(from.arrow);
      material.uToBg.set(to.bg);
      material.uToDisc.set(to.disc);
      material.uToArrow.set(to.arrow);
      material.uOrigin.set(origin.current.x, origin.current.y);
      // The first frame starts settled on the current direction
      material.uProgress = first || reducedMotion ? 1 : 0;
      flipRef.current = {
        from: ANGLE[shownRef.current ?? direction],
        to: ANGLE[direction],
      };
      shownRef.current = direction;
    }

    const flooding = material.uProgress < 1;
    if (flooding) {
      material.uTime += dt;
      material.uProgress = Math.min(1, material.uProgress + dt / FLOOD_SECONDS);
    }

    // The cursor, in px from the hero's bottom left
    const rect = state.gl.domElement.getBoundingClientRect();
    const { x, y } = pointerRef.current;
    pointer.current.set(x - rect.left, rect.bottom - y);
    const inside =
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    const hoverTarget = inside && !reducedMotion ? 1 : 0;
    hoverRef.current = MathUtils.damp(hoverRef.current, hoverTarget, 6, dt);
    if (Math.abs(hoverRef.current - hoverTarget) < 1e-3)
      hoverRef.current = hoverTarget;

    const texture = material.uAngles;
    if (!texture) return;
    const remaining = stepAngles(texture.image.data as Float32Array, {
      width,
      height,
      scale: material.uScale,
      origin: material.uOrigin,
      progress: material.uProgress,
      ...flipRef.current,
      pointer: pointer.current,
      hover: hoverRef.current,
      // The first frame, and reduced motion, go straight to the targets
      ease: first || reducedMotion ? 1 : 1 - Math.exp(-TURN_RATE * dt),
    });
    texture.needsUpdate = true;

    if (first) onReady();
    // Keep rendering until everything has settled
    if (
      flooding ||
      remaining > 1e-3 ||
      hoverRef.current !== hoverTarget
    ) {
      state.invalidate();
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <heroInkMaterial ref={materialRef} uAngles={angles} depthWrite={false} />
    </mesh>
  );
}

/**
 * The hero's background in WebGL: the up/down colour and its arrow grid. A
 * direction change floods the new colour out from `origin` and flips each
 * arrow as the front reaches it; arrows near the cursor turn to face it.
 * `onReady` fires once the first frame is drawn.
 */
export default function HeroInkScene({
  direction,
  origin,
  active,
  reducedMotion,
  onReady,
}: {
  direction: HeroDirection;
  // Where the last press landed, 0..1 across the hero with y up
  origin: React.RefObject<HeroPoint>;
  // On screen; off it, the cursor is ignored
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      // Flat colours, shown as authored: no tone mapping
      flat
      dpr={[1, 2]}
      frameloop="demand"
      gl={{ antialias: false }}
      aria-hidden
      // Decorative; the card above it takes the clicks
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <Background
        direction={direction}
        origin={origin}
        active={active}
        reducedMotion={reducedMotion}
        onReady={onReady}
      />
    </Canvas>
  );
}
