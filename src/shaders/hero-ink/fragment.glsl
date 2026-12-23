// Landing hero background: the up/down colour, and its grid of arrow icons.
//
// A direction change floods the new colour out from where the visitor
// pressed, along a wobbly front; each icon takes the new colours a beat after
// the front passes it. The arrows' angles come from the CPU (one texel per
// icon), which eases them towards their targets.
//
// Geometry is in CSS px from the hero's top left and matches the SVG grid in
// hero.tsx exactly (135px icons, 24px gaps, odd rows 80px further left, the
// whole grid at 80% on phones), so the two can swap without a visible change.

precision highp float;

uniform vec2 uResolution; // the hero's size in CSS px
uniform float uScale; // 1, or 0.8 on phones
uniform float uTime; // seconds; only moves during a flood
uniform vec2 uOrigin; // where the flood starts, 0..1 with y up
uniform float uProgress; // 0 -> 1 through a flood
uniform sampler2D uAngles; // GRID_COLS x GRID_ROWS, radians clockwise from up
uniform vec3 uFromBg;
uniform vec3 uToBg;
uniform vec3 uFromDisc;
uniform vec3 uToDisc;
uniform vec3 uFromArrow;
uniform vec3 uToArrow;

varying vec2 vUv;

const float PAD = 24.0;
const float ICON = 135.0;
const float CELL = 159.0; // icon + gap
const float ROW_SHIFT = 80.0;
const vec2 GRID = vec2(8.0, 4.0);

// Ashima's 2D simplex noise, -1..1
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                   + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
                          dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// CircleArrowIcon's arrow, pointing up, in units of the circle's radius
// (its path and 13.5px round-capped stroke, scaled from the 135px icon)
float arrowSdf(vec2 p) {
  float d = sdSegment(p, vec2(0.0, -0.467), vec2(0.0, 0.408));
  d = min(d, sdSegment(p, vec2(-0.35, 0.117), vec2(0.0, 0.467)));
  d = min(d, sdSegment(p, vec2(0.35, 0.117), vec2(0.0, 0.467)));
  return d - 0.1;
}

// Signed distance to the flood's front, in units of the hero's height:
// negative is already flooded. The noise gives the edge its wobble.
float front(vec2 px) {
  vec2 d = (px - uOrigin * uResolution) / uResolution.y;
  float wobble = snoise(d * 3.0 + uTime * 0.4) * 0.05
               + snoise(d * 9.0 - uTime * 0.3) * 0.015;
  float reach = length(uResolution) / uResolution.y + 0.3;
  float eased = 1.0 - pow(1.0 - uProgress, 3.0);
  return length(d) + wobble - eased * reach;
}

void main() {
  vec2 px = vUv * uResolution;

  float f = front(px);
  float aa = fwidth(px.y) / uResolution.y;
  float ink = 1.0 - smoothstep(-aa, aa, f);
  vec3 col = mix(uFromBg, uToBg, ink);
  // A faint wet rim along the front while it moves
  col *= 1.0 - 0.1 * exp(-abs(f) * 80.0) * (1.0 - step(0.999, uProgress));

  // Which icon this pixel belongs to, measured down from the top left
  float cell = CELL * uScale;
  float radius = ICON * 0.5 * uScale;
  vec2 q = vec2(px.x, uResolution.y - px.y) - PAD;
  float row = floor(q.y / cell);
  float shift = -ROW_SHIFT * uScale * mod(row, 2.0);
  float column = floor((q.x - shift) / cell);
  vec2 centre = vec2(column * cell + shift, row * cell) + radius;
  vec2 local = (q - centre) / radius;
  local.y = -local.y;

  // Only the SVG grid's 8 x 4 icons
  float inGrid = step(0.0, row) * step(row, GRID.y - 1.0)
               * step(0.0, column) * step(column, GRID.x - 1.0);

  // The icon's colours turn a beat after the front passes its centre
  vec2 centrePx = vec2(centre.x + PAD, uResolution.y - centre.y - PAD);
  float t = 1.0 - smoothstep(-0.3, 0.0, front(centrePx));

  float angle = texture2D(uAngles, (vec2(column, row) + 0.5) / GRID).r;
  float s = sin(angle), c = cos(angle);
  vec2 p = vec2(c * local.x - s * local.y, s * local.x + c * local.y);

  // Edges blend over one device pixel, as crisp as the SVG. The pixel size
  // comes from px, which is continuous (local jumps at the cell seams).
  float aaLocal = 0.5 * fwidth(px.x) / radius;
  float disc = (1.0 - smoothstep(-aaLocal, aaLocal, length(local) - 1.0)) * inGrid;
  float arrow = (1.0 - smoothstep(-aaLocal, aaLocal, arrowSdf(p))) * disc;
  col = mix(col, mix(uFromDisc, uToDisc, t), disc);
  col = mix(col, mix(uFromArrow, uToArrow, t), arrow);

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
