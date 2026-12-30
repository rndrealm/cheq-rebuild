"use client";

import { useCallback, useMemo, useState } from "react";
import {
  CHART_POINTS,
  type ChartPoint as Candle,
} from "../../convex/lib/chart";
import { toChartData, type ChartData } from "@/lib/helpers/chart";

// Made-up price history for the landing page's demo card, so it never touches
// the market: no queries, no fetches. Each range is drawn to look good at the
// card's size, the same on every load, ending on DEMO_PRICE "now".

// AAVE's demo price; the lines all end on it
const DEMO_PRICE = 284.62;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// Each range tells a small market story: `points` are its turning points, as
// [time 0..1, price as a share of the end price], so the last is always
// [1, 1] and the first sets the range's change. The line runs smoothly through
// them, then gets jagged market noise on top (`noise`, as a share of the
// price) that never moves the first or last point. `seed` picks the noise.
type RangeShape = {
  span: number; // 0: since 1 January
  points: [number, number][];
  noise: number;
  seed: number;
};
const RANGES: Record<string, RangeShape> = {
  // Early dip, rally, a pullback, then a push into the close
  "1D": {
    span: DAY,
    points: [
      [0, 0.9748],
      [0.18, 0.958],
      [0.42, 0.993],
      [0.58, 0.976],
      [0.84, 1.008],
      [1, 1],
    ],
    noise: 0.011,
    seed: 11,
  },
  // A bad week: a pop, a sharp drop, a dead-cat bounce, a bit of recovery
  "1W": {
    span: 7 * DAY,
    points: [
      [0, 1.0583],
      [0.14, 1.094],
      [0.33, 1.012],
      [0.47, 1.041],
      [0.68, 0.962],
      [0.86, 0.987],
      [1, 1],
    ],
    noise: 0.02,
    seed: 8,
  },
  // Choppy climb with two shakeouts and a breakout
  "1M": {
    span: 30 * DAY,
    points: [
      [0, 0.8214],
      [0.17, 0.902],
      [0.29, 0.851],
      [0.48, 0.951],
      [0.58, 0.879],
      [0.79, 1.046],
      [0.9, 0.968],
      [1, 1],
    ],
    noise: 0.034,
    seed: 23,
  },
  // Rally, crash, long base, then a run to new highs that cools off a little
  "1Y": {
    span: 365 * DAY,
    points: [
      [0, 0.5126],
      [0.14, 0.694],
      [0.27, 0.531],
      [0.43, 0.594],
      [0.55, 0.828],
      [0.64, 0.712],
      [0.8, 0.957],
      [0.9, 1.094],
      [1, 1],
    ],
    noise: 0.075,
    seed: 3,
  },
  // Slow start, a leg up, a flush, and a strong finish
  YTD: {
    span: 0,
    points: [
      [0, 0.7167],
      [0.2, 0.628],
      [0.38, 0.812],
      [0.5, 0.736],
      [0.7, 0.913],
      [0.84, 0.846],
      [1, 1],
    ],
    noise: 0.06,
    seed: 17,
  },
  // The whole cycle: a bull run to a blow-off top, a long bear market,
  // a base, and the climb back
  All: {
    span: 5 * 365 * DAY,
    points: [
      [0, 0.1227],
      [0.12, 0.214],
      [0.24, 1.38],
      [0.3, 2.21],
      [0.36, 1.12],
      [0.42, 1.64],
      [0.55, 0.27],
      [0.68, 0.33],
      [0.76, 0.24],
      [0.88, 0.61],
      [0.94, 0.83],
      [1, 1],
    ],
    noise: 0.13,
    seed: 29,
  },
};

// Small seeded random (mulberry32), so each range's line never changes
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A smooth line through the turning points that never overshoots them
// (monotone cubic), so the tops and bottoms land where they're set
function throughPoints(points: [number, number][]) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => Math.log(p[1]));
  const k = points.length;
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const tangents = ys.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === k - 1) return slopes[k - 2];
    const a = slopes[i - 1];
    const b = slopes[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (t: number) => {
    let i = 0;
    while (i < k - 2 && t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const u = (t - xs[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;
    return (
      (2 * u3 - 3 * u2 + 1) * ys[i] +
      (u3 - 2 * u2 + u) * h * tangents[i] +
      (-2 * u3 + 3 * u2) * ys[i + 1] +
      (u3 - u2) * h * tangents[i + 1]
    );
  };
}

function demoCandles(interval: string, now: number): Candle[] {
  const shape = RANGES[interval] ?? RANGES["1D"];
  const span =
    shape.span || now - new Date(new Date(now).getFullYear(), 0, 1).getTime();
  const rand = random(shape.seed);
  const n = CHART_POINTS;
  const story = throughPoints(shape.points);

  // Market noise: a random walk with the odd bigger candle, pinned to zero at
  // both ends so the line still starts and ends where the story says
  const step = (shape.noise * 2) / Math.sqrt(n);
  let walk = 0;
  const walks = Array.from({ length: n }, () => {
    const big = rand() < 0.12 ? 2.4 : 1;
    walk += (rand() - 0.5) * 2 * step * big;
    return walk;
  });
  const drift = walks[n - 1];
  // Plus a little tick-to-tick jitter, so it never reads as a smooth curve
  const jitter = walks.map(() => (rand() - 0.5) * step * 2.6);

  return walks.map((w, i) => {
    const t = i / (n - 1);
    const edge = i === 0 || i === n - 1;
    const log =
      story(t) + w - walks[0] * (1 - t) - drift * t + (edge ? 0 : jitter[i]);
    return {
      time: Math.round(now - span + span * t),
      price: Number((DEMO_PRICE * Math.exp(log)).toFixed(2)),
    };
  });
}

/**
 * useTokenChart's stand-in for the demo card: the same shape (charts by
 * range, and a fetchInterval to ask for one), all made up locally.
 */
export function useDemoTokenChart(enabled = true) {
  // "Now" for the demo, fixed when the card mounts
  const [now] = useState(() => Date.now());
  const data = useMemo(() => {
    if (!enabled) return {};
    const charts: Record<string, ChartData> = {};
    for (const interval of Object.keys(RANGES)) {
      const chart = toChartData(demoCandles(interval, now));
      if (chart) charts[interval] = chart;
    }
    return charts;
  }, [enabled, now]);
  // Every range is ready from the start; nothing to fetch
  const fetchInterval = useCallback(async () => {}, []);
  return { data, fetchInterval };
}
