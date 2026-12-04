// =========================================================================
// fo9c Lab — Optical Pixel-Wave Engine (Gather Pinch -> Wave -> Edge Effect -> Dissipation)
//
// Physics Pipeline (strictly aligned with reference keyframes):
//   Phase 1 (0.00..0.18) — Startup "Gather / Pinch" (聚拢):
//     - Button-coupled origin: anchored to the trigger button's geometry &
//       subtly shifted toward the exact click coordinate (mix 65% button / 35% click).
//     - Gravitational inward pull bends surrounding text rows toward the button
//       with 4-band spectral wavelength separation (Blue least -> Green -> Yellow
//       -> Red pulled strongest toward the button!).
//     - Golden-amber Bayer pixel aura gathers behind/around the button while the
//       real HTML button stays 100% crisp and unobstructed on top!
//     - 28 discrete micro-particles briefly pull inward then slingshot outward.
//   Phase 2 (0.14..0.54) — Traveling Radial Pixel Wave Ring:
//     - Expanding wave arch (leading golden sparse dots -> packed cream-peach crest
//       -> fiery crimson trailing wake) sweeps outward from the button-coupled origin,
//       flipping UI State A -> State B behind the crest.
//   Phase 3 (0.44..0.84) — Amplified Perimeter Edge Effect (边缘效应):
//     - As the wave arrives at the rounded perimeter, strong organic coastal lobes
//       (rimLump) + crisp 1px alternating edge rim + 40% ghost sub-pixels + real
//       2-pass Gaussian OLED halo flare vividly around the borders (with multi-hue
//       prismatic perimeter sweep in Prism Amber mode).
//   Phase 4 (0.76..1.00) — Smooth Natural Dissipation:
//     - Edge lobes thin into sparse twinkling dots and cleanly dissolve back to 0%
//       with zero lingering sticky pixels. Passive hover NEVER triggers.
// =========================================================================

type SpectrumKey = 'emerald' | 'paper' | 'titanium' | 'amber' | 'prism';
type ArchetypeId = 'card' | 'bar' | 'switch' | 'console' | 'disc';
type CardTemplate = 'boarding' | 'pricing';

interface TunerParams {
  pixelSize: number;
  speed: number;
  gatherStrength: number;
  chromaStrength: number;
  edgeThickness: number;
  haloGain: number;
  waveWidth: number;
  ghostDensity: number;
}

type TunerParamKey = keyof TunerParams;

interface LightingSchemeDef {
  label: string;
  lead: [number, number, number];
  crest: [number, number, number];
  mid: [number, number, number];
  wake: [number, number, number];
  rim: [number, number, number];
  prismEdge: number; // 1.0 enables prismatic rainbow sweep around edges
  lightMode: number; // 1=CRT Phosphor, 2=Warm Paper Film, 3=Cold Titanium Specular, 4=Amber Safelight, 5=Optical Prism
  params: TunerParams;
}

const LIGHTING_SCHEMES: Record<SpectrumKey, LightingSchemeDef> = {
  // 01 · 终端荧光绿 — Echoes fo9c's signature #22C55E cursor, darkroom accents & CRT 01 工业原片
  emerald: {
    label: 'Terminal Phosphor',
    lead: [0.55, 0.97, 0.72],
    crest: [0.95, 0.95, 0.92],
    mid: [0.13, 0.77, 0.37],
    wake: [0.04, 0.33, 0.18],
    rim: [0.76, 0.98, 0.84],
    prismEdge: 0.0,
    lightMode: 1.0,
    params: {
      pixelSize: 4.0,
      speed: 1.0,
      gatherStrength: 0.95,
      chromaStrength: 0.55,
      edgeThickness: 0.85,
      haloGain: 1.25,
      waveWidth: 0.95,
      ghostDensity: 0.65
    }
  },
  // 02 · 暖纸黄铜 — Echoes fo9c Warm Paper (#F3F1EC) <-> Dark Room (#16171A) & Footer 暖纸墨
  paper: {
    label: 'Warm Paper & Brass',
    lead: [0.96, 0.94, 0.89],
    crest: [1.00, 0.99, 0.96],
    mid: [0.82, 0.71, 0.54],
    wake: [0.32, 0.34, 0.30],
    rim: [0.95, 0.93, 0.88],
    prismEdge: 0.0,
    lightMode: 2.0,
    params: {
      pixelSize: 4.2,
      speed: 0.85,
      gatherStrength: 0.80,
      chromaStrength: 0.25,
      edgeThickness: 0.75,
      haloGain: 0.75,
      waveWidth: 1.20,
      ghostDensity: 0.50
    }
  },
  // 03 · 冷钛银盐 — Echoes CRT 02 现代冷钛 & Footer 银盐暗房
  titanium: {
    label: 'Cold Titanium Halide',
    lead: [0.82, 0.90, 0.98],
    crest: [0.98, 0.99, 1.00],
    mid: [0.56, 0.64, 0.74],
    wake: [0.22, 0.27, 0.35],
    rim: [0.88, 0.94, 0.99],
    prismEdge: 0.0,
    lightMode: 3.0,
    params: {
      pixelSize: 3.4,
      speed: 1.25,
      gatherStrength: 0.90,
      chromaStrength: 0.75,
      edgeThickness: 0.65,
      haloGain: 0.88,
      waveWidth: 0.75,
      ghostDensity: 0.45
    }
  },
  // 04 · 琥珀暗房 — Echoes CRT 03 琥珀暗房 & warm darkroom safelight
  amber: {
    label: 'Amber Darkroom',
    lead: [1.00, 0.72, 0.18],
    crest: [1.00, 0.92, 0.80],
    mid: [0.96, 0.38, 0.16],
    wake: [0.66, 0.14, 0.16],
    rim: [1.00, 0.80, 0.68],
    prismEdge: 0.0,
    lightMode: 4.0,
    params: {
      pixelSize: 4.4,
      speed: 0.95,
      gatherStrength: 1.15,
      chromaStrength: 1.05,
      edgeThickness: 1.00,
      haloGain: 1.40,
      waveWidth: 1.05,
      ghostDensity: 0.75
    }
  },
  // 05 · 棱镜流体 — Echoes Footer fo9c.us&alstarg.3a Optical Prism fluid shader
  prism: {
    label: 'Optical Prism',
    lead: [0.04, 0.86, 0.99],
    crest: [0.98, 0.96, 1.00],
    mid: [1.00, 0.42, 0.10],
    wake: [0.16, 0.26, 0.96],
    rim: [0.92, 0.95, 1.00],
    prismEdge: 1.0,
    lightMode: 5.0,
    params: {
      pixelSize: 4.4,
      speed: 1.0,
      gatherStrength: 1.05,
      chromaStrength: 1.45,
      edgeThickness: 1.10,
      haloGain: 1.20,
      waveWidth: 1.00,
      ghostDensity: 0.80
    }
  }
};

const DEFAULT_SCHEME: SpectrumKey = 'emerald';
const DEFAULT_TUNER: TunerParams = LIGHTING_SCHEMES[DEFAULT_SCHEME].params;

interface StudioState extends TunerParams {
  spectrum: SpectrumKey;
  lightMode: number;
  autoLoop: boolean;
  sound: boolean;
  cardTemplate: CardTemplate;
}

// =========================================================================
// SUBTLE ELECTRONIC WEB AUDIO FEEDBACK
// =========================================================================
function createWaveAudio() {
  let ctx: AudioContext | null = null;
  let enabled = true;

  function ensure(): AudioContext | null {
    if (!enabled) return null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  return {
    get enabled() {
      return enabled;
    },
    setEnabled(v: boolean) {
      enabled = v;
    },
    splash(pitchScale = 1.0) {
      const ac = ensure();
      if (!ac) return;
      const t0 = ac.currentTime;
      // Subtle downward gather tick -> upward wave chime
      const o1 = ac.createOscillator();
      const g1 = ac.createGain();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(240 * pitchScale, t0);
      o1.frequency.exponentialRampToValueAtTime(165 * pitchScale, t0 + 0.09);
      o1.frequency.exponentialRampToValueAtTime(620 * pitchScale, t0 + 0.34);
      g1.gain.setValueAtTime(0.0001, t0);
      g1.gain.linearRampToValueAtTime(0.022, t0 + 0.03);
      g1.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.50);
      o1.connect(g1);
      g1.connect(ac.destination);
      o1.start(t0);
      o1.stop(t0 + 0.52);

      const o2 = ac.createOscillator();
      const g2 = ac.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(480 * pitchScale, t0 + 0.10);
      o2.frequency.exponentialRampToValueAtTime(920 * pitchScale, t0 + 0.60);
      g2.gain.setValueAtTime(0.0001, t0 + 0.10);
      g2.gain.linearRampToValueAtTime(0.014, t0 + 0.16);
      g2.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.78);
      o2.connect(g2);
      g2.connect(ac.destination);
      o2.start(t0 + 0.10);
      o2.stop(t0 + 0.80);
    },
    click() {
      const ac = ensure();
      if (!ac) return;
      const t0 = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(760, t0);
      g.gain.setValueAtTime(0.016, t0);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.03);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t0);
      o.stop(t0 + 0.035);
    }
  };
}

// =========================================================================
// SHARED GLSL ES 1.00 SHADER LIBRARY
// (Gather Pinch -> Traveling Wave -> Amplified Edge Lobes -> Clean Dissipation)
// =========================================================================
const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const WAVE_COMMON_GLSL = `
precision highp float;

uniform vec2 uSize;       // Logical CSS width, height
uniform float uRadius;    // Corner radius in CSS px
uniform float uPitch;     // Square pixel cell pitch (3.0..7.0 px)
uniform float uActive;    // 1.0 during click wave, 0.0 idle
uniform float uTime;      // Local elapsed time (s)
uniform float uProgress;  // Normalized progress 0..1
uniform vec2 uOrigin;     // Button-coupled origin (anchored to button + biased toward click)
uniform float uPillHW;    // Button straight half-width for pill-coupled launch aura
uniform float uMaxDist;   // Distance from uOrigin to farthest corner
uniform float uSeed;
uniform float uPrismEdge; // 1.0 = rainbow multi-hue perimeter spectrum (Prism Spectrum)
uniform float uGather;    // Startup inward gravitational pinch strength (0..2)
uniform float uEdgeWidth; // Perimeter edge lobe & rim thickness multiplier (0..2)
uniform float uWaveWidth; // Traveling wave ring & crest bandwidth multiplier (0.4..1.8)

uniform vec3 uColLead;
uniform vec3 uColCrest;
uniform vec3 uColMid;
uniform vec3 uColWake;
uniform vec3 uColRim;

float sq(float x) {
  return x * x;
}

float spow(float x, float y) {
  return pow(max(x, 0.0001), y);
}

// Ordered 4x4 Bayer matrix -> crisp electronic dot-matrix density transitions
float bayer4(vec2 cell) {
  vec2 m = mod(floor(cell), 4.0);
  int idx = int(m.y) * 4 + int(m.x);
  if (idx == 0)  return  0.0 / 16.0;
  if (idx == 1)  return  8.0 / 16.0;
  if (idx == 2)  return  2.0 / 16.0;
  if (idx == 3)  return 10.0 / 16.0;
  if (idx == 4)  return 12.0 / 16.0;
  if (idx == 5)  return  4.0 / 16.0;
  if (idx == 6)  return 14.0 / 16.0;
  if (idx == 7)  return  6.0 / 16.0;
  if (idx == 8)  return  3.0 / 16.0;
  if (idx == 9)  return 11.0 / 16.0;
  if (idx == 10) return  1.0 / 16.0;
  if (idx == 11) return  9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return  7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float cellPlace(vec2 cell) {
  float b = bayer4(cell);
  float h = hash21(cell + uSeed * 13.7);
  return mix(b, h, 0.14);
}

float insideBorder(vec2 p) {
  vec2 c = p - uSize * 0.5;
  float r = min(uRadius, min(uSize.x, uSize.y) * 0.5);
  vec2 q = abs(c) - (uSize * 0.5 - r);
  float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  return max(-sdf, 0.0);
}

// Sharp localized coastal lobes (minimal base so non-lobe sides stay razor-thin 1-cell!)
float rimLump(float angle, float t) {
  float d = 0.06;
  d += 0.68 * exp(-sq(sin(angle - 0.88 + t * 0.14)) * 10.5);
  d += 0.74 * exp(-sq(sin(angle + 1.52 - t * 0.12)) * 9.0);
  d += 0.58 * exp(-sq(sin(angle - 2.34 + t * 0.16)) * 12.0);
  return d;
}

// Prismatic rainbow perimeter spectrum (violet -> coral -> gold -> rose -> cyan -> violet)
vec3 prismHue(float angle, float t) {
  float h = angle + t * 0.35 + 1.85;
  vec3 c = 0.56 + 0.44 * cos(h + vec3(0.0, 2.05, 4.15));
  // Boost saturation & warmth slightly to match vivid OLED LEDs
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  return clamp(mix(vec3(l), c, 1.38), 0.0, 1.0);
}

struct WaveSample {
  float density;      // 0..1 Bayer threshold density
  float energy;       // 0..1 OLED halo emission strength
  float gatherPull;   // Phase 1 inward gravitational pinch toward button (0..1)
  float waveBulge;    // Phase 2 outward wave lens bulge (0..1)
  float looseAmt;     // Subtle dark embossed mosaic tiles in clearing wake
  float arriving;     // 0 = State A, 1 = State B
  vec2 toOrigin;      // Unit vector pointing FROM pixel TOWARD button-coupled origin
  vec2 outward;       // Unit vector pointing AWAY from button-coupled origin
  vec3 color;         // LED pixel color
};

WaveSample evaluateWave(vec2 cell, vec2 cellMid) {
  WaveSample w;
  w.density = 0.0;
  w.energy = 0.0;
  w.gatherPull = 0.0;
  w.waveBulge = 0.0;
  w.looseAmt = 0.0;
  w.arriving = 0.0;
  w.toOrigin = vec2(0.0, 1.0);
  w.outward = vec2(0.0, -1.0);
  w.color = uColMid;

  if (uActive < 0.5) return w;

  float prog = clamp(uProgress, 0.0, 1.0);
  float place = cellPlace(cell);
  float edgeDist = insideBorder(cellMid);

  vec2 fromCenter = cellMid - uSize * 0.5;
  float cardAngle = atan(fromCenter.y, fromCenter.x);

  // Pill-coupled distance at startup, smoothly rounding into radial distance as wave expands!
  float wp = clamp((prog - 0.11) / 0.89, 0.0, 1.0);
  float pillHW = uPillHW * max(0.0, 1.0 - smoothstep(0.0, 0.45, wp));
  vec2 rel = cellMid - uOrigin;
  vec2 pillPast = vec2(max(abs(rel.x) - pillHW, 0.0), rel.y);
  float dist = max(length(pillPast), 0.001);

  vec2 rawDir = rel / max(length(rel), 0.001);
  w.outward = normalize(vec2(pillPast.x * (rel.x < 0.0 ? -1.0 : 1.0), pillPast.y) + rawDir * 0.001);
  w.toOrigin = -rawDir;

  // =====================================================================
  // PHASE 1 (prog 0.00..0.22): STARTUP "聚拢 (GATHER / PINCH)" EFFECT!
  //   - Gravitational pull bends left text down-right, right text down-left,
  //     and top icon straight down toward the button with 4-band rainbow!
  //   - Pill-shaped golden-amber pixel aura gathers tightly around the button!
  // =====================================================================
  float gatherEnv = sin(clamp(prog / 0.21, 0.0, 1.0) * 3.14159) * (1.0 - smoothstep(0.14, 0.24, prog));
  // Pull is strongest near the button and stays gracefully strong across the card rows
  float gatherFalloff = 1.0 / (1.0 + length(rel) / 240.0);
  w.gatherPull = gatherEnv * (0.45 + 0.95 * gatherFalloff) * uGather;

  // Pill-shaped golden-amber Bayer dot aura hugging behind/above the crisp white button!
  float btnAuraDist = max(length(vec2(max(abs(rel.x) - uPillHW, 0.0), rel.y)), 0.0);
  float auraRadius = 56.0 + 24.0 * smoothstep(0.0, 0.16, prog);
  float gatherAura = (1.0 - smoothstep(14.0, auraRadius, btnAuraDist)) * gatherEnv * clamp(0.86 * uGather, 0.0, 1.0);

  // =====================================================================
  // PHASE 2 (prog 0.11..0.92): TRAVELING RADIAL PIXEL WAVE RING
  //   Sweeps smoothly outward past uMaxDist + 145px so it cleanly exits!
  // =====================================================================
  float travelCurve = 1.0 - spow(1.0 - wp, 2.05);
  float frontR = 14.0 + travelCurve * (uMaxDist + 145.0);
  float sway = (
    0.58 * sin(cardAngle * 3.0 + uTime * 2.2 + uSeed) +
    0.42 * cos(cardAngle * 5.0 - uTime * 1.7 + uSeed * 0.6)
  ) * 10.0 * smoothstep(0.05, 0.32, wp);
  float ahead = dist - (frontR + sway);

  float waveIn = smoothstep(0.0, 0.06, wp);
  float waveOut = 1.0 - smoothstep(0.68, 0.96, wp);
  float waveEnv = waveIn * waveOut;

  float ww = max(uWaveWidth, 0.2);
  float ringEnv = 0.0;
  if (ahead >= 0.0) {
    ringEnv = exp(-spow(ahead / (48.0 * ww), 1.65));
  } else {
    ringEnv = exp(-spow(-ahead / (98.0 * ww), 1.48));
  }
  float crestBand = exp(-sq((ahead - 2.0) / (16.0 * ww)));
  float waveDensity = (ringEnv * 0.86 + crestBand * 0.42) * waveEnv;

  // =====================================================================
  // PHASE 3 & 4 (prog 0.36..0.98): AMPLIFIED "边缘效应 (EDGE EFFECT)"
  //   WITH SMOOTH NATURAL DISSIPATION!
  //   - Strong organic coastal lobes (rimLump) + crisp 1px alternating rim
  //     flare vividly once the wave arrives at that edge segment!
  //   - Decays smoothly to 0 by prog=0.98 -> NEVER permanently stuck!
  // =====================================================================
  float arrivedEdge = 1.0 - smoothstep(-35.0, 48.0, ahead);
  // Strong edge hold during mid-late sweep (0.44..0.76), then smooth gradual dissipation (0.76..0.98)!
  float edgeDissipateEnv = 1.0 - smoothstep(0.70, 0.98, prog);
  float edgeRise = smoothstep(0.06, 0.24, wp);
  float edgeLife = arrivedEdge * edgeRise * edgeDissipateEnv;

  // Scale edge thickness proportionally to component height and user edgeThickness slider
  float minDim = min(uSize.x, uSize.y);
  float dimScale = clamp(minDim / 276.0, 0.36, 1.0);
  float edgeScale = smoothstep(0.0, 0.15, uEdgeWidth);
  float cornerBoost = 1.0 + 0.34 * smoothstep(0.45, 0.96, abs(fromCenter.x) / (uSize.x * 0.5)) * smoothstep(0.40, 0.96, abs(fromCenter.y) / (uSize.y * 0.5));
  float lobeDepth = (4.2 + 22.0 * rimLump(cardAngle, uTime)) * cornerBoost * dimScale * max(uEdgeWidth, 0.05);
  // Shrink lobe depth gently during final dissipation so edge pixels recede outward & vanish!
  lobeDepth *= (0.38 + 0.62 * edgeDissipateEnv);

  // Airy sparse dot feathering (never a thick solid wall!)
  float edgeLobes = exp(-spow(edgeDist / max(lobeDepth, 1.0), 1.75)) * edgeLife * 0.78 * edgeScale;

  // Crisp alternating outermost pixel rim hugging all 4 rounded borders
  float rimWidth = uPitch * (0.55 + 0.37 * min(uEdgeWidth, 1.6));
  float rimMask = 1.0 - smoothstep(0.0, max(rimWidth, 0.5), edgeDist);
  float altCell = mod(cell.x + cell.y, 2.0) * 0.34 + 0.66;
  float edgeRim = rimMask * edgeLife * altCell * 0.96 * edgeScale;

  // Combine Phase 1 Gather Aura + Phase 2 Traveling Wave + Phase 3 Crisp Edge Effect
  w.density = clamp(max(max(gatherAura, waveDensity), max(edgeLobes, edgeRim)), 0.0, 1.0);
  w.energy = clamp(max(max(gatherAura * 0.72, (ringEnv * 0.88 + crestBand * 0.42) * waveEnv), max(edgeLobes * 0.86, edgeRim * 0.94)), 0.0, 1.0);

  // =====================================================================
  // COLOR MAPPING:
  //   - Gather Aura: warm golden-amber / orange dots around the button
  //   - Traveling Wave: wake crimson -> fiery orange -> cream crest -> golden lead
  //   - Edge Effect: either fiery Sunset Fire OR prismatic rainbow sweep (Prism Spectrum)!
  // =====================================================================
  vec3 waveCol = mix(uColWake, uColMid, smoothstep(-80.0, -20.0, ahead));
  waveCol = mix(waveCol, uColLead, smoothstep(4.0, 40.0, ahead));
  waveCol = mix(waveCol, uColCrest, clamp(crestBand * 0.84, 0.0, 0.92));

  // Gather aura color: vivid golden-yellow/amber near button (matches image_0fc39e40.png!)
  vec3 gatherCol = mix(uColMid, uColLead, 0.55 + 0.45 * (1.0 - smoothstep(0.0, auraRadius, btnAuraDist)));

  // Edge effect color:
  vec3 edgeCol = mix(waveCol, uColRim, edgeRim * 0.55);
  if (uPrismEdge > 0.5) {
    // Vivid prismatic rainbow sweeping around the perimeter (matches image_093e236a.png!)
    vec3 pHue = prismHue(cardAngle, uTime);
    edgeCol = mix(pHue, uColCrest, clamp(edgeRim * 0.46 + smoothstep(0.75, 1.0, edgeLobes) * 0.35, 0.0, 0.78));
  }

  float edgeMix = clamp(max(edgeLobes, edgeRim) / max(w.density, 0.001), 0.0, 1.0);
  float gatherMix = clamp(gatherAura / max(w.density, 0.001), 0.0, 1.0);
  vec3 finalCol = mix(waveCol, edgeCol, edgeMix * (1.0 - gatherMix * 0.7));
  finalCol = mix(finalCol, gatherCol, gatherMix * 0.85);
  w.color = finalCol;

  // =====================================================================
  // OPTICAL LENS BULGE & CLEARING WAKE MOSAIC
  // =====================================================================
  float mainLens = exp(-sq((ahead + 14.0) / 82.0)) * waveEnv;
  float wakeSettle = smoothstep(-210.0, -28.0, ahead) * (1.0 - smoothstep(-24.0, 18.0, ahead)) * (1.0 - smoothstep(0.58, 0.90, prog));
  w.waveBulge = clamp(max(mainLens * 1.05, wakeSettle * 0.52), 0.0, 1.15);

  float wakeZone = smoothstep(-195.0, -26.0, ahead) * (1.0 - smoothstep(-18.0, 32.0, ahead));
  w.looseAmt = clamp(wakeZone * (1.0 - smoothstep(0.58, 0.88, prog)) * waveIn, 0.0, 1.0);

  // State A -> State B hand-off right behind the expanding wave crest
  float flipEdge = smoothstep(-24.0, 24.0, ahead);
  w.arriving = (wp > 0.04 && flipEdge <= place) ? 1.0 : 0.0;

  return w;
}
`;

// PASS 1: Half-res Emissive Light Field -> Gaussian OLED Halo
const FRAG_LIGHT = `
${WAVE_COMMON_GLSL}
uniform vec2 uFboSize;

void main() {
  vec2 p = vec2(gl_FragCoord.x, uFboSize.y - gl_FragCoord.y) * (uSize / uFboSize);
  vec2 cell = floor(p / uPitch);
  vec2 cellMid = (cell + 0.5) * uPitch;
  WaveSample w = evaluateWave(cell, cellMid);
  float glow = smoothstep(0.06, 0.96, w.energy * max(w.density, 0.35));
  gl_FragColor = vec4(w.color * glow, glow);
}
`;

// PASS 2 & 3: Separable 9-Tap Gaussian Blur FBO Shader
const FRAG_BLUR = `
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uFboSize;
uniform vec2 uDir;

vec4 tap(vec2 uv) {
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uSrc, uv);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uFboSize;
  vec4 acc = tap(uv) * 0.227027;
  acc += (tap(uv + uDir * 1.384615) + tap(uv - uDir * 1.384615)) * 0.316216;
  acc += (tap(uv + uDir * 3.230769) + tap(uv - uDir * 3.230769)) * 0.070270;
  acc += (tap(uv + uDir * 5.100000) + tap(uv - uDir * 5.100000)) * 0.024000;
  gl_FragColor = acc;
}
`;

// PASS 4: Full-DPI Optical Composite
// Features:
//  - Phase 1 4-Band Gravitational Gather Pinch (Blue least pulled -> Green -> Yellow -> Red pulled most toward button!)
//  - Phase 2 Outward Radial Prism Dispersion & Embossed Wake Tiles
//  - Real Gaussian OLED Halo Bloom Underneath
//  - Crisp Dark-Mortar Square LEDs + Tunable Ghost Sub-Pixels
const FRAG_COMPOSITE = `
${WAVE_COMMON_GLSL}
uniform sampler2D uPrev;
uniform sampler2D uPrevSoft;
uniform sampler2D uNext;
uniform sampler2D uNextSoft;
uniform sampler2D uHalo;
uniform float uDpr;
uniform float uChroma;
uniform float uHaloGain;
uniform float uGhostGain;
uniform float uLightMode;

vec3 sampleScreen(float arriving, vec2 p, float softMix) {
  vec2 uv = clamp(p, vec2(0.5), uSize - 0.5) / uSize;
  if (arriving < 0.5) {
    vec3 crisp = texture2D(uPrev, uv).rgb;
    if (softMix <= 0.01) return crisp;
    return mix(crisp, texture2D(uPrevSoft, uv).rgb, softMix);
  }
  vec3 crisp = texture2D(uNext, uv).rgb;
  if (softMix <= 0.01) return crisp;
  return mix(crisp, texture2D(uNextSoft, uv).rgb, softMix);
}

// 4-Band Spectral Chromatic Dispersion:
// During Phase 1 Gather Pinch: Red shifts MOST toward button, Blue shifts LEAST -> Blue/Green/Yellow/Red rainbow stack!
// During Phase 2 Outward Wave: Red shifts inward, Blue shifts outward across the wave bulge!
vec3 spectralSample(
  float arriving,
  vec2 basePos,
  vec2 toOrigin,
  float gatherPull,
  vec2 outward,
  float waveBulge,
  float softMix
) {
  // Displacement to pull visually TOWARD origin = sample at (basePos - toOrigin * mag)
  vec2 gatherVec = -toOrigin * (gatherPull * 18.0);
  vec2 bulgeVec  = -outward * (waveBulge * 7.5);

  if (length(gatherVec) < 0.15 && length(bulgeVec) < 0.15) {
    return sampleScreen(arriving, basePos, softMix);
  }

  vec2 gatherMean = gatherVec * 0.655;
  vec2 bulgeMean  = bulgeVec * 0.10;
  vec2 midPos     = basePos + gatherMean + bulgeMean;

  if (uChroma <= 0.01) {
    return sampleScreen(arriving, midPos, softMix);
  }

  // 4 distinct wavelength bands scaled around the mean displacement by uChroma
  vec2 pBlue   = midPos - gatherVec * (0.595 * uChroma) + bulgeVec * (1.35 * uChroma);
  vec2 pGreen  = midPos - gatherVec * (0.215 * uChroma) + bulgeVec * (0.45 * uChroma);
  vec2 pYellow = midPos + gatherVec * (0.185 * uChroma) - bulgeVec * (0.45 * uChroma);
  vec2 pRed    = midPos + gatherVec * (0.625 * uChroma) - bulgeVec * (1.35 * uChroma);

  vec3 cBlue   = sampleScreen(arriving, pBlue, softMix);
  vec3 cGreen  = sampleScreen(arriving, pGreen, softMix);
  vec3 cYellow = sampleScreen(arriving, pYellow, softMix);
  vec3 cRed    = sampleScreen(arriving, pRed, softMix);

  return cRed    * vec3(0.72, 0.06, 0.00)
       + cYellow * vec3(0.28, 0.48, 0.02)
       + cGreen  * vec3(0.02, 0.44, 0.24)
       + cBlue   * vec3(0.00, 0.04, 0.74);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;

  // Razor-sharp zero-distortion idle path (hover NEVER triggers!)
  if (uActive < 0.5) {
    gl_FragColor = vec4(sampleScreen(0.0, p, 0.0), 1.0);
    return;
  }

  vec2 cell = floor(p / uPitch);
  vec2 cellMid = (cell + 0.5) * uPitch;
  vec2 inCell = fract(p / uPitch);

  float mortar = clamp(1.05 / uPitch, 0.16, 0.28);
  float m0 = mortar * 0.5;
  float onPixel = (inCell.x >= m0 && inCell.x <= 1.0 - m0 && inCell.y >= m0 && inCell.y <= 1.0 - m0) ? 1.0 : 0.0;
  float onGhost = (abs(inCell.x - 0.5) < 0.21 && abs(inCell.y - 0.5) < 0.21) ? 1.0 : 0.0;
  float tileRim = (inCell.x < m0 + 0.12 || inCell.y < m0 + 0.12) ? 0.026 : ((inCell.x > 1.0 - m0 - 0.12 || inCell.y > 1.0 - m0 - 0.12) ? -0.024 : 0.0);

  WaveSample w = evaluateWave(cell, cellMid);
  float place = cellPlace(cell);

  float isLoose = (w.looseAmt > 0.15 && w.looseAmt > place * 0.74 + 0.08) ? 1.0 : 0.0;
  vec2 sampleBase = isLoose > 0.5 ? cellMid : p;
  float softMix = isLoose > 0.5 ? clamp(w.looseAmt * 0.50, 0.0, 0.58) : 0.0;

  vec3 uiRgb = spectralSample(
    w.arriving,
    sampleBase,
    w.toOrigin,
    w.gatherPull,
    w.outward,
    w.waveBulge,
    softMix
  );

  // Subtle embossed dark mosaic tiles in the clearing wake
  if (isLoose > 0.5) {
    vec3 gapCol = uiRgb * 0.66;
    vec3 tiledCol = clamp(uiRgb + vec3(tileRim * w.looseAmt * 1.2), 0.0, 1.0);
    uiRgb = mix(gapCol, tiledCol, onPixel);
  }

  // Bayer-thresholded individual square LED pixels + restrained 40% ghost sub-pixels at lobe fringes
  float litStrength = 0.0;
  if (w.density > place * 0.92 + 0.05) {
    litStrength = clamp(0.50 + 0.50 * w.density, 0.0, 1.0);
  }
  float litHere = litStrength * onPixel;
  float ghostHere = (uGhostGain > 0.01 && litStrength < 0.05 && w.density >= 0.14)
    ? clamp((w.density - 0.10) * 1.8 * uGhostGain, 0.0, 0.65) * onGhost
    : 0.0;

  // Real 2-pass Gaussian OLED Halo Bloom underneath, calibrated per fo9c lighting scheme
  vec2 haloUv = vec2(gl_FragCoord.x / (uSize.x * uDpr), gl_FragCoord.y / (uSize.y * uDpr));
  vec4 haloSample = texture2D(uHalo, clamp(haloUv, 0.0, 1.0));
  vec3 haloRgb = haloSample.a > 0.002 ? (haloSample.rgb / max(haloSample.a, 0.002)) : vec3(0.0);
  float hLuma = dot(haloRgb, vec3(0.2126, 0.7152, 0.0722));
  float haloSat = uLightMode > 4.5 ? 1.48 : (uLightMode > 2.5 && uLightMode < 3.5 ? 0.92 : (uLightMode > 1.5 && uLightMode < 2.5 ? 1.06 : 1.32));
  haloRgb = clamp(mix(vec3(hLuma), haloRgb, haloSat), 0.0, 1.0);
  float haloScale = (uLightMode > 3.5 && uLightMode < 4.5) ? 0.50 : 0.44;
  float haloAmt = clamp(haloSample.a * haloScale * uHaloGain, 0.0, 0.80) * (1.0 - litHere);

  vec3 pixelCol = w.color;
  float mortarMul = 0.50;

  if (uLightMode > 0.5 && uLightMode < 1.5) {
    // 01 Terminal Phosphor: subtle CRT phosphor scanline sheen + bright emerald core
    float scan = 0.91 + 0.09 * sin(p.y * 2.35);
    pixelCol = clamp(mix(pixelCol, uColCrest, clamp(w.energy * 0.20, 0.0, 0.24)) * scan, 0.0, 1.0);
  } else if (uLightMode > 1.5 && uLightMode < 2.5) {
    // 02 Warm Paper & Brass: refined editorial warm ivory lift & gentler darkroom mortar
    pixelCol = mix(pixelCol, vec3(0.96, 0.94, 0.89), smoothstep(0.62, 1.0, w.density) * 0.28);
    mortarMul = 0.68;
  } else if (uLightMode > 2.5 && uLightMode < 3.5) {
    // 03 Cold Titanium Halide: razor metallic platinum glint + rare #22C55E signature pinpoint
    float glint = clamp(w.waveBulge * 0.28 + smoothstep(0.72, 1.0, w.density) * 0.30, 0.0, 0.52);
    pixelCol = mix(pixelCol, vec3(0.97, 0.99, 1.00), glint);
    if (w.density > 0.52 && place > 0.93) {
      pixelCol = mix(pixelCol, vec3(0.13, 0.77, 0.37), 0.78);
    }
    mortarMul = 0.44;
  } else if (uLightMode > 3.5 && uLightMode < 4.5) {
    // 04 Amber Darkroom: rich glowing safelight warm core
    pixelCol = mix(pixelCol, uColCrest, smoothstep(0.70, 1.0, w.density) * 0.22);
  } else if (uLightMode > 4.5) {
    // 05 Optical Prism: crisp high-contrast jewel mortar
    mortarMul = 0.46;
  }

  vec3 outRgb = mix(uiRgb, haloRgb, haloAmt);
  float pixCov = max(litHere, ghostHere);
  outRgb = mix(outRgb, pixelCol, pixCov);

  if (w.density > 0.24 && onPixel < 0.5) {
    outRgb *= mortarMul;
  }

  gl_FragColor = vec4(outRgb, 1.0);
}
`;

// =========================================================================
// HI-DPI UI TEXTURE BAKERS (CRISP REAL HTML BUTTONS FLOAT CLEANLY ON TOP!)
// =========================================================================
const TEX_DPR = 2;

function makeSoftCanvas(src: HTMLCanvasElement, blurPx = 3.8): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d')!;
  ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(src, 0, 0);
  return c;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const DOT_GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  ':': ['000', '010', '010', '000', '010', '010', '000']
};

function drawDotMatrixText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  dotStep: number,
  dotSize: number,
  color: string
) {
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of text) {
    const g = DOT_GLYPHS[ch];
    if (!g) {
      cx += dotStep * 3;
      continue;
    }
    const cols = g[0].length;
    for (let r = 0; r < g.length; r++) {
      for (let c = 0; c < cols; c++) {
        if (g[r][c] === '1') {
          ctx.fillRect(cx + c * dotStep, y + r * dotStep, dotSize, dotSize);
        }
      }
    }
    cx += (cols + 1.4) * dotStep;
  }
  return cx;
}

function drawPixelAirplane(ctx: CanvasRenderingContext2D, cx: number, cy: number, step = 2.7) {
  const rows = [
    '....1....',
    '....1....',
    '...111...',
    '..11111..',
    '.1111111.',
    '111111111',
    '...111...',
    '....1....',
    '..11111..',
    '...111...'
  ];
  const h = rows.length;
  const w = rows[0].length;
  const x0 = cx - w * step * 0.5;
  const y0 = cy - h * step * 0.5;
  ctx.fillStyle = '#FFFFFF';
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (rows[r][c] === '1') {
        ctx.fillRect(x0 + c * step, y0 + r * step, step - 0.35, step - 0.35);
      }
    }
  }
}

function drawPixelCheckDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fg = '#3DD668',
  bg = '#1E2022',
  diam = 29
) {
  const n = 9;
  const step = diam / n;
  const sq = step - 0.85;
  const half = (n - 1) * 0.5;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (Math.hypot(x - half, y - half) > half + 0.32) continue;
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      const s1 = nx >= -0.48 && nx <= -0.02 && Math.abs((ny - 0.08) - (nx + 0.18)) < 0.24;
      const s2 = nx >= -0.06 && nx <= 0.52 && Math.abs((ny + 0.18) + (nx - 0.06)) < 0.24;
      ctx.fillStyle = s1 || s2 ? bg : fg;
      ctx.fillRect(
        cx - diam * 0.5 + x * step + (step - sq) * 0.5,
        cy - diam * 0.5 + y * step + (step - sq) * 0.5,
        sq,
        sq
      );
    }
  }
}

function drawPixelDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  glyph: 'plus' | 'tick' | 'moon' | 'sun' | 'rocket',
  fg: string,
  bg: string,
  diam = 32
) {
  const n = 11;
  const step = diam / n;
  const sq = step - 0.78;
  const half = (n - 1) * 0.5;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (Math.hypot(x - half, y - half) > half + 0.35) continue;
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      let cut = false;
      if (glyph === 'plus') {
        cut = (Math.abs(nx) < 0.16 && Math.abs(ny) < 0.54) || (Math.abs(ny) < 0.16 && Math.abs(nx) < 0.54);
      } else if (glyph === 'tick') {
        const s1 = nx >= -0.48 && nx <= -0.02 && Math.abs((ny - 0.08) - (nx + 0.18)) < 0.24;
        const s2 = nx >= -0.06 && nx <= 0.52 && Math.abs((ny + 0.16) + (nx - 0.06)) < 0.24;
        cut = s1 || s2;
      } else if (glyph === 'rocket') {
        const nose = ny <= 0.25 && ny >= -0.58 && Math.abs(nx) < (ny + 0.65) * 0.42;
        const fin = ny > 0.2 && ny < 0.52 && Math.abs(nx) > 0.22 && Math.abs(nx) < 0.55;
        cut = nose || fin;
      } else if (glyph === 'moon') {
        cut = Math.hypot(nx - 0.24, ny + 0.18) < 0.54;
      } else {
        cut = Math.hypot(nx, ny) > 0.38 && Math.hypot(nx, ny) < 0.62;
      }
      ctx.fillStyle = cut ? bg : fg;
      ctx.fillRect(
        cx - diam * 0.5 + x * step + (step - sq) * 0.5,
        cy - diam * 0.5 + y * step + (step - sq) * 0.5,
        sq,
        sq
      );
    }
  }
}

// =========================================================================
// ARCHETYPE 01: BOARDING PASS <-> EXACT $12 PRO CARD (image_093e236a.png!)
// =========================================================================
function bakeCard01(state: 0 | 1, studio: StudioState): HTMLCanvasElement {
  const W = 276;
  const H = 314;
  const c = document.createElement('canvas');
  c.width = W * TEX_DPR;
  c.height = H * TEX_DPR;
  const ctx = c.getContext('2d')!;
  ctx.scale(TEX_DPR, TEX_DPR);

  ctx.fillStyle = '#242426';
  ctx.fillRect(0, 0, W, H);

  if (studio.cardTemplate === 'pricing') {
    // EXACT MATCH TO image_093e236a.png!
    if (state === 0) {
      drawPixelDisc(ctx, W * 0.5, 42, 'plus', '#FFFFFF', '#242426', 32);
    } else {
      drawPixelCheckDisc(ctx, W * 0.5, 42, '#3DD668', '#1F2224', 30);
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText(state === 0 ? 'Upgrading to Pro' : "You're on Pro", W * 0.5, 75);

    if (state === 0) {
      const endX = drawDotMatrixText(ctx, '12', 78, 86, 3.0, 2.35, '#FFFFFF');
      ctx.textAlign = 'left';
      ctx.font = '400 13px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.50)';
      ctx.fillText('USD / month', endX + 5, 105);
    } else {
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Pro Active', W * 0.5, 106);
    }

    drawRoundedRect(ctx, 18, 124, W - 36, 114, 13);
    ctx.fillStyle = '#2B2B2E';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const rows =
      state === 0
        ? [
            ['Plan', 'Pro · Monthly'],
            ['Card', 'Visa ···· 4242'],
            ['Renews', 'Jun 22']
          ]
        : [
            ['Plan', 'Pro · Active'],
            ['Billing', 'Visa ···· 4242'],
            ['Next charge', 'Jul 22 · $12']
          ];
    rows.forEach(([k, v], i) => {
      const y = 150 + i * 33;
      if (i > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(30, y - 20, W - 60, 1);
      }
      ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.44)';
      ctx.fillText(k, 30, y);
      ctx.textAlign = 'right';
      ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#F5F6F9';
      ctx.fillText(v, W - 30, y);
    });
    return c;
  }

  // BOARDING PASS TEMPLATE (matches image_0fc39e40.png + 4 sequential frames!)
  if (state === 0) {
    drawPixelAirplane(ctx, W * 0.5, 40, 2.7);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText('TP 209 · Lisbon to New York', W * 0.5, 72);

    const endX = drawDotMatrixText(ctx, '08:40', 62, 86, 3.0, 2.3, '#FFFFFF');
    ctx.textAlign = 'left';
    ctx.font = '400 13px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText('departs', endX + 4, 105);

    drawRoundedRect(ctx, 18, 124, W - 36, 114, 13);
    ctx.fillStyle = '#2B2B2E';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const rows = [
      ['Passenger', 'Ana Ribeiro'],
      ['Seat', '14A · Window'],
      ['Bags', '1 cabin · 1 checked']
    ];
    rows.forEach(([k, v], i) => {
      const y = 150 + i * 33;
      if (i > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(30, y - 20, W - 60, 1);
      }
      ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.44)';
      ctx.fillText(k, 30, y);

      ctx.textAlign = 'right';
      ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#F5F6F9';
      ctx.fillText(v, W - 30, y);
    });
  } else {
    drawPixelCheckDisc(ctx, W * 0.5, 41, '#3DD668', '#1F2224', 28);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText('Boarding pass · Ana Ribeiro', W * 0.5, 72);

    const endX = drawDotMatrixText(ctx, '08:15', 58, 86, 3.0, 2.3, '#FFFFFF');
    ctx.textAlign = 'left';
    ctx.font = '400 13px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fillText('boarding', endX + 4, 105);

    drawRoundedRect(ctx, 18, 124, W - 36, 114, 13);
    ctx.fillStyle = '#2B2B2E';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const cols: [string, string, number, CanvasTextAlign][] = [
      ['Gate', 'B42', 32, 'left'],
      ['Seat', '14A', W * 0.5, 'center'],
      ['Group', '3', W - 32, 'right']
    ];
    cols.forEach(([label, val, cx, align]) => {
      ctx.textAlign = align;
      ctx.font = '400 11px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.44)';
      ctx.fillText(label, cx, 146);
      ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(val, cx, 165);
    });

    const bars = [
      3, 2, 1, 3, 2, 1, 2, 4, 1, 2, 3, 1, 2, 2, 4, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 3,
      2, 2, 1, 3, 2, 1, 4, 1, 2, 2, 3
    ];
    let bx = 32;
    const by = 180;
    const bh = 44;
    ctx.fillStyle = '#F2F3F6';
    for (let i = 0; i < bars.length && bx < W - 34; i++) {
      const bw = bars[i] * 1.9;
      if (i % 2 === 0) ctx.fillRect(bx, by, bw, bh);
      bx += bw + 1.6;
    }
  }
  return c;
}

// =========================================================================
// ARCHETYPE 02: NEURAL TELEMETRY CONSOLE
// =========================================================================
function bakeConsole02(state: 0 | 1): HTMLCanvasElement {
  const W = 368;
  const H = 232;
  const c = document.createElement('canvas');
  c.width = W * TEX_DPR;
  c.height = H * TEX_DPR;
  const ctx = c.getContext('2d')!;
  ctx.scale(TEX_DPR, TEX_DPR);

  ctx.fillStyle = '#1D1E22';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = state === 0 ? '#FF9D52' : '#4ADE80';
  ctx.fillText(
    state === 0 ? '● BUTTON-COUPLED RADIATION · READY' : '● CHECKPOINT SYNCED · EDGE CLEAR',
    22,
    34
  );

  ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(state === 0 ? 'Neural Field Synthesis' : 'Model Checkpoint Synced', 22, 64);

  const cards =
    state === 0
      ? [
          ['TOKENS', '128.4k'],
          ['LATENCY', '11.4 ms'],
          ['BRANCHES', '04 active']
        ]
      : [
          ['ACCURACY', '99.4%'],
          ['THROUGHPUT', '1.8k/s'],
          ['STATUS', 'Verified']
        ];

  cards.forEach(([k, v], i) => {
    const x = 22 + i * 112;
    drawRoundedRect(ctx, x, 86, 102, 70, 11);
    ctx.fillStyle = '#272930';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.fillText(k, x + 12, 110);

    ctx.font = '600 14.5px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(v, x + 12, 138);
  });
  return c;
}

// =========================================================================
// ARCHETYPE 03: WIDE HORIZONTAL DEPLOY BAR
// =========================================================================
function bakeBar03(state: 0 | 1): HTMLCanvasElement {
  const W = 368;
  const H = 118;
  const c = document.createElement('canvas');
  c.width = W * TEX_DPR;
  c.height = H * TEX_DPR;
  const ctx = c.getContext('2d')!;
  ctx.scale(TEX_DPR, TEX_DPR);

  ctx.fillStyle = '#202126';
  ctx.fillRect(0, 0, W, H);

  drawPixelDisc(
    ctx,
    40,
    H * 0.5,
    state === 0 ? 'rocket' : 'tick',
    state === 0 ? '#FFFFFF' : '#4ADE80',
    '#202126'
  );

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 15.5px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(state === 0 ? 'Deploy v4.2.0' : 'Live on Edge', 70, 52);

  ctx.font = '400 12px "JetBrains Mono", monospace';
  ctx.fillStyle = state === 0 ? 'rgba(255,255,255,0.48)' : 'rgba(134,239,172,0.88)';
  ctx.fillText(state === 0 ? 'us-east · 4 regions' : '240ms · 0 errors', 70, 74);
  return c;
}

// =========================================================================
// ARCHETYPE 04: DAY & NIGHT ROCKER SWITCH
// =========================================================================
function bakeSwitch04(state: 0 | 1): HTMLCanvasElement {
  const W = 336;
  const H = 196;
  const c = document.createElement('canvas');
  c.width = W * TEX_DPR;
  c.height = H * TEX_DPR;
  const ctx = c.getContext('2d')!;
  ctx.scale(TEX_DPR, TEX_DPR);

  const isLight = state === 1;
  ctx.fillStyle = isLight ? '#F6F5F0' : '#1F2024';
  ctx.fillRect(0, 0, W, H);

  drawPixelDisc(
    ctx,
    44,
    48,
    isLight ? 'sun' : 'moon',
    isLight ? '#18191D' : '#F4F5F8',
    isLight ? '#F6F5F0' : '#1F2024'
  );

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '500 10.5px "JetBrains Mono", monospace';
  ctx.fillStyle = isLight ? 'rgba(20,21,26,0.46)' : 'rgba(255,255,255,0.42)';
  ctx.fillText('SURFACE POLARITY', 74, 42);

  ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = isLight ? '#141519' : '#FFFFFF';
  ctx.fillText(isLight ? 'Daylight Paper' : 'Obsidian Dark', 74, 64);

  ctx.fillStyle = isLight ? 'rgba(20,21,26,0.08)' : 'rgba(255,255,255,0.08)';
  ctx.fillRect(24, 96, W - 48, 1);

  ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = isLight ? 'rgba(20,21,26,0.62)' : 'rgba(255,255,255,0.52)';
  ctx.fillText(isLight ? 'High-key studio lighting' : 'OLED zero-bleed dark', 24, 134);

  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = isLight ? '#D9621F' : '#FFB25C';
  ctx.fillText(isLight ? 'MODE // DAY' : 'MODE // NIGHT', 24, 158);
  return c;
}

// =========================================================================
// ARCHETYPE 05: CIRCULAR POLAR AUDIO DISC
// =========================================================================
function bakeDisc05(state: 0 | 1): HTMLCanvasElement {
  const S = 264;
  const c = document.createElement('canvas');
  c.width = S * TEX_DPR;
  c.height = S * TEX_DPR;
  const ctx = c.getContext('2d')!;
  ctx.scale(TEX_DPR, TEX_DPR);

  ctx.fillStyle = '#1B1C20';
  ctx.fillRect(0, 0, S, S);

  [48, 76, 104, 124].forEach(r => {
    ctx.beginPath();
    ctx.arc(S * 0.5, S * 0.5, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = state === 0 ? 'rgba(255,255,255,0.46)' : '#FFB25C';
  ctx.fillText(state === 0 ? 'STANDBY · 124 BPM' : 'PLAYING · PULSE ON', S * 0.5, 62);

  ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('SOLARIS.WAV', S * 0.5, 84);

  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.46)';
  ctx.fillText(state === 0 ? 'PRESS PLAY OR RIM' : 'EDGE RADIATING 360°', S * 0.5, 196);
  return c;
}

// =========================================================================
// 4-PASS WEBGL SURFACE CONTROLLER (BUTTON-COUPLED GATHER -> WAVE -> EDGE)
// =========================================================================
interface SurfaceConfig {
  id: ArchetypeId;
  shellId: string;
  canvasId: string;
  btnId: string;
  width: number;
  height: number;
  radius: number;
  buttonCenter: [number, number];
  pillHalfW: number;
  getLabels: (studio: StudioState) => [string, string];
  bake: (state: 0 | 1, studio: StudioState) => HTMLCanvasElement;
}

interface CompiledProgram {
  prog: WebGLProgram;
  aPos: number;
  u: Record<string, WebGLUniformLocation | null>;
}

class OpticalPixelWaveSurface {
  readonly cfg: SurfaceConfig;
  readonly shell: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly btn: HTMLButtonElement;
  readonly studio: StudioState;
  readonly audio: ReturnType<typeof createWaveAudio>;

  private gl: WebGLRenderingContext | null = null;
  private quadBuf: WebGLBuffer | null = null;
  private progLight: CompiledProgram | null = null;
  private progBlur: CompiledProgram | null = null;
  private progComp: CompiledProgram | null = null;

  private texPrev: WebGLTexture | null = null;
  private texPrevSoft: WebGLTexture | null = null;
  private texNext: WebGLTexture | null = null;
  private texNextSoft: WebGLTexture | null = null;

  private fboA: WebGLFramebuffer | null = null;
  private fboTexA: WebGLTexture | null = null;
  private fboB: WebGLFramebuffer | null = null;
  private fboTexB: WebGLTexture | null = null;
  private fboW = 160;
  private fboH = 180;

  uiState: 0 | 1 = 0;
  private fromState: 0 | 1 = 0;
  private toState: 0 | 1 = 1;
  private active = false;
  private scrubProgress: number | null = null;
  private startSec = 0;
  private origin: [number, number];
  private maxDist: number;
  private seed = 1.9;
  private dirtyTex = true;
  private needsStatic = true;

  private discPlaying = false;
  private lastBeatSec = 0;

  constructor(
    cfg: SurfaceConfig,
    studio: StudioState,
    audio: ReturnType<typeof createWaveAudio>
  ) {
    this.cfg = cfg;
    this.studio = studio;
    this.audio = audio;
    this.shell = document.getElementById(cfg.shellId)!;
    this.canvas = document.getElementById(cfg.canvasId) as HTMLCanvasElement;
    this.btn = document.getElementById(cfg.btnId) as HTMLButtonElement;
    this.origin = [...cfg.buttonCenter];
    this.maxDist = this.computeMaxCornerDist(this.origin[0], this.origin[1]);

    this.initGL();
    this.bindUI();
    this.syncButtonLabel();
    this.uploadTextures();
  }

  private computeMaxCornerDist(ox: number, oy: number): number {
    const W = this.cfg.width;
    const H = this.cfg.height;
    return Math.max(
      Math.hypot(ox, oy),
      Math.hypot(W - ox, oy),
      Math.hypot(ox, H - oy),
      Math.hypot(W - ox, H - oy)
    );
  }

  // Button-coupled origin: anchored to the trigger button (65%) + biased toward actual click (35%)!
  private coupleToButton(clickPt: [number, number]): [number, number] {
    const [bx, by] = this.cfg.buttonCenter;
    const [cx, cy] = clickPt;
    if (this.cfg.id === 'disc') {
      return [bx + (cx - bx) * 0.55, by + (cy - by) * 0.55];
    }
    return [bx + (cx - bx) * 0.36, by + (cy - by) * 0.30];
  }

  private compileProg(
    gl: WebGLRenderingContext,
    fragSrc: string,
    uniformNames: string[]
  ): CompiledProgram {
    const mk = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('PixelWave shader compile error:', gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(prog);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (const n of uniformNames) {
      u[n] = gl.getUniformLocation(prog, n);
    }
    return { prog, aPos, u };
  }

  private makeTex(gl: WebGLRenderingContext): WebGLTexture {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }

  private initGL() {
    const gl = this.canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    if (!gl) return;
    this.gl = gl;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.quadBuf = quadBuf;

    const commonUniforms = [
      'uSize', 'uRadius', 'uPitch',
      'uActive', 'uTime', 'uProgress', 'uOrigin', 'uPillHW', 'uMaxDist', 'uSeed', 'uPrismEdge',
      'uGather', 'uEdgeWidth', 'uWaveWidth',
      'uColLead', 'uColCrest', 'uColMid', 'uColWake', 'uColRim'
    ];

    this.progLight = this.compileProg(gl, FRAG_LIGHT, [...commonUniforms, 'uFboSize']);
    this.progBlur = this.compileProg(gl, FRAG_BLUR, ['uSrc', 'uFboSize', 'uDir']);
    this.progComp = this.compileProg(gl, FRAG_COMPOSITE, [
      ...commonUniforms,
      'uPrev', 'uPrevSoft', 'uNext', 'uNextSoft', 'uHalo', 'uDpr',
      'uChroma', 'uHaloGain', 'uGhostGain', 'uLightMode'
    ]);

    this.texPrev = this.makeTex(gl);
    this.texPrevSoft = this.makeTex(gl);
    this.texNext = this.makeTex(gl);
    this.texNextSoft = this.makeTex(gl);

    this.fboW = Math.max(64, Math.round(this.cfg.width * 0.55));
    this.fboH = Math.max(64, Math.round(this.cfg.height * 0.55));

    const mkFbo = () => {
      const tex = this.makeTex(gl);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.fboW, this.fboH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { fbo, tex };
    };
    const a = mkFbo();
    const b = mkFbo();
    this.fboA = a.fbo;
    this.fboTexA = a.tex;
    this.fboB = b.fbo;
    this.fboTexB = b.tex;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private uploadCanvas(tex: WebGLTexture | null, c: HTMLCanvasElement) {
    if (!this.gl || !tex) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }

  uploadTextures() {
    this.dirtyTex = false;
    const isAnim = this.active || this.scrubProgress !== null;
    const s0 = isAnim ? this.fromState : this.uiState;
    const s1 = isAnim ? this.toState : (this.uiState === 0 ? 1 : 0);
    const c0 = this.cfg.bake(s0, this.studio);
    const c1 = this.cfg.bake(s1, this.studio);
    this.uploadCanvas(this.texPrev, c0);
    this.uploadCanvas(this.texPrevSoft, makeSoftCanvas(c0, 3.8));
    this.uploadCanvas(this.texNext, c1);
    this.uploadCanvas(this.texNextSoft, makeSoftCanvas(c1, 3.8));
    this.needsStatic = true;
  }

  syncButtonLabel() {
    const labels = this.cfg.getLabels(this.studio);
    this.shell.setAttribute('data-state', String(this.uiState));
    if (this.cfg.id !== 'switch') {
      this.btn.textContent = labels[this.uiState];
    }
    this.btn.setAttribute('aria-pressed', this.uiState === 1 ? 'true' : 'false');
  }

  setScrub(progress01: number | null) {
    if (progress01 === null) {
      this.scrubProgress = null;
      this.active = false;
      this.dirtyTex = true;
      this.needsStatic = true;
      return;
    }
    if (this.scrubProgress === null) {
      this.fromState = 0;
      this.toState = 1;
      this.origin = [...this.cfg.buttonCenter];
      this.maxDist = this.computeMaxCornerDist(this.origin[0], this.origin[1]);
      this.dirtyTex = true;
    }
    this.active = false;
    this.scrubProgress = Math.max(0, Math.min(1, progress01));
    this.needsStatic = true;
  }

  private getLocalPoint(e: MouseEvent): [number, number] {
    const r = this.shell.getBoundingClientRect();
    if (e.clientX === 0 && e.clientY === 0) return [...this.cfg.buttonCenter];
    const x = Math.max(4, Math.min(this.cfg.width - 4, ((e.clientX - r.left) / Math.max(1, r.width)) * this.cfg.width));
    const y = Math.max(4, Math.min(this.cfg.height - 4, ((e.clientY - r.top) / Math.max(1, r.height)) * this.cfg.height));
    return [x, y];
  }

  private bindUI() {
    // ZERO hover triggers!
    this.btn.addEventListener('pointerdown', () => {
      this.shell.setAttribute('data-press', '1');
    });
    window.addEventListener('pointerup', () => {
      this.shell.removeAttribute('data-press');
    });

    this.btn.addEventListener('click', e => {
      e.stopPropagation();
      const rawPt = this.getLocalPoint(e);
      const coupled = this.coupleToButton(rawPt);
      const now = performance.now() * 0.001;
      if (this.cfg.id === 'disc') {
        this.discPlaying = !this.discPlaying;
        this.lastBeatSec = now;
      }
      this.trigger(now, coupled, true);
    });

    // Clicking anywhere on the card also launches a button-coupled wave biased toward your click
    this.shell.addEventListener('click', e => {
      const rawPt = this.getLocalPoint(e);
      const coupled = this.coupleToButton(rawPt);
      const now = performance.now() * 0.001;
      const flip = this.cfg.id !== 'disc';
      this.trigger(now, coupled, flip);
    });
  }

  markDirty() {
    this.syncButtonLabel();
    this.dirtyTex = true;
    this.needsStatic = true;
  }

  requestRedraw() {
    this.needsStatic = true;
  }

  trigger(nowSec: number, customOrigin?: [number, number], flipState = true) {
    this.scrubProgress = null;
    const next: 0 | 1 = flipState ? (this.uiState === 0 ? 1 : 0) : this.uiState;
    this.fromState = this.uiState;
    this.toState = next;
    this.uiState = next;
    this.origin = customOrigin ? customOrigin : [...this.cfg.buttonCenter];
    this.maxDist = this.computeMaxCornerDist(this.origin[0], this.origin[1]);
    this.active = true;
    this.startSec = nowSec;
    this.seed = Math.random() * 83 + 1.3;

    this.shell.setAttribute('data-press', '1');
    window.setTimeout(() => this.shell.removeAttribute('data-press'), 115);

    this.syncButtonLabel();

    if (this.cfg.id === 'switch') {
      const stage = this.shell.closest('.pw-stage');
      if (stage) stage.setAttribute('data-polarity', this.uiState === 1 ? 'light' : 'dark');
    }

    this.dirtyTex = true;
    this.uploadTextures();
    this.audio.splash(this.cfg.id === 'disc' ? 1.2 : this.cfg.id === 'switch' ? 0.92 : 1.0);
  }

  exportPNG(): string {
    return this.canvas.toDataURL('image/png');
  }

  private bindQuad(gl: WebGLRenderingContext, cp: CompiledProgram) {
    gl.useProgram(cp.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(cp.aPos);
    gl.vertexAttribPointer(cp.aPos, 2, gl.FLOAT, false, 0, 0);
  }

  private uploadWaveUniforms(
    gl: WebGLRenderingContext,
    u: Record<string, WebGLUniformLocation | null>,
    isActive: boolean,
    localTime: number,
    progress: number
  ) {
    gl.uniform2f(u.uSize, this.cfg.width, this.cfg.height);
    gl.uniform1f(u.uRadius, this.cfg.radius);
    gl.uniform1f(u.uPitch, this.studio.pixelSize);
    gl.uniform1f(u.uActive, isActive ? 1.0 : 0.0);
    gl.uniform1f(u.uTime, localTime);
    gl.uniform1f(u.uProgress, progress);
    gl.uniform2f(u.uOrigin, this.origin[0], this.origin[1]);
    gl.uniform1f(u.uPillHW, this.cfg.pillHalfW);
    gl.uniform1f(u.uMaxDist, this.maxDist);
    gl.uniform1f(u.uSeed, this.seed);
    gl.uniform1f(u.uGather, this.studio.gatherStrength);
    gl.uniform1f(u.uEdgeWidth, this.studio.edgeThickness);
    gl.uniform1f(u.uWaveWidth, this.studio.waveWidth);

    const sp = LIGHTING_SCHEMES[this.studio.spectrum];
    gl.uniform1f(u.uPrismEdge, sp.prismEdge);
    gl.uniform3fv(u.uColLead, sp.lead);
    gl.uniform3fv(u.uColCrest, sp.crest);
    gl.uniform3fv(u.uColMid, sp.mid);
    gl.uniform3fv(u.uColWake, sp.wake);
    gl.uniform3fv(u.uColRim, sp.rim);
  }

  render(nowSec: number) {
    if (this.dirtyTex) this.uploadTextures();
    if (!this.gl || !this.progLight || !this.progBlur || !this.progComp) return;

    if (this.cfg.id === 'disc' && this.discPlaying && nowSec - this.lastBeatSec > 1.65 / this.studio.speed) {
      this.lastBeatSec = nowSec;
      this.trigger(nowSec, [...this.cfg.buttonCenter], false);
    }

    const isScrubbing = this.scrubProgress !== null;
    if (!this.active && !isScrubbing && !this.needsStatic) return;

    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(this.cfg.width * dpr);
    const ph = Math.round(this.cfg.height * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }

    const dur = (this.cfg.id === 'bar' ? 1.45 : 1.92) / this.studio.speed;
    let progress = 0;
    let localTime = 0;
    let isActive = this.active;

    if (isScrubbing) {
      isActive = this.scrubProgress! > 0.002 && this.scrubProgress! < 0.998;
      progress = this.scrubProgress!;
      localTime = progress * 1.92;
    } else if (this.active) {
      const elapsed = Math.max(0, nowSec - this.startSec);
      progress = Math.min(1, elapsed / dur);
      localTime = elapsed * this.studio.speed;
      if (elapsed >= dur) {
        this.active = false;
        isActive = false;
        this.fromState = this.uiState;
        this.uploadTextures();
        progress = 0;
      }
    }

    if (isActive) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboA);
      gl.viewport(0, 0, this.fboW, this.fboH);
      this.bindQuad(gl, this.progLight);
      this.uploadWaveUniforms(gl, this.progLight.u, true, localTime, progress);
      gl.uniform2f(this.progLight.u.uFboSize, this.fboW, this.fboH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboB);
      this.bindQuad(gl, this.progBlur);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fboTexA);
      gl.uniform1i(this.progBlur.u.uSrc, 0);
      gl.uniform2f(this.progBlur.u.uFboSize, this.fboW, this.fboH);
      gl.uniform2f(this.progBlur.u.uDir, 1.85 / this.fboW, 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fboA);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fboTexB);
      gl.uniform2f(this.progBlur.u.uDir, 0.0, 1.85 / this.fboH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, pw, ph);
    this.bindQuad(gl, this.progComp);
    this.uploadWaveUniforms(gl, this.progComp.u, isActive, localTime, progress);
    gl.uniform1f(this.progComp.u.uDpr, dpr);
    gl.uniform1f(this.progComp.u.uChroma, this.studio.chromaStrength);
    gl.uniform1f(this.progComp.u.uHaloGain, this.studio.haloGain);
    gl.uniform1f(this.progComp.u.uGhostGain, this.studio.ghostDensity);
    gl.uniform1f(this.progComp.u.uLightMode, this.studio.lightMode);

    const bindTex = (unit: number, tex: WebGLTexture | null, uName: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(this.progComp!.u[uName], unit);
    };
    bindTex(0, this.texPrev, 'uPrev');
    bindTex(1, this.texPrevSoft, 'uPrevSoft');
    bindTex(2, this.texNext, 'uNext');
    bindTex(3, this.texNextSoft, 'uNextSoft');
    bindTex(4, this.fboTexA, 'uHalo');

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.needsStatic = false;
  }
}

// =========================================================================
// BOOTSTRAP ALL 5 ARCHETYPES
// =========================================================================
function initPixelWaveStudio() {
  if (!document.getElementById('pixel-wave-lab')) return;

  const studio: StudioState = {
    ...DEFAULT_TUNER,
    spectrum: DEFAULT_SCHEME,
    lightMode: LIGHTING_SCHEMES[DEFAULT_SCHEME].lightMode,
    autoLoop: false,
    sound: true,
    cardTemplate: 'boarding'
  };

  const audio = createWaveAudio();

  const configs: SurfaceConfig[] = [
    {
      id: 'card',
      shellId: 'pw-shell-card',
      canvasId: 'pw-canvas-card',
      btnId: 'pw-btn-card',
      width: 276,
      height: 314,
      radius: 24,
      buttonCenter: [138, 276],
      pillHalfW: 94,
      getLabels: s =>
        s.cardTemplate === 'pricing'
          ? ['Subscribe for $12', 'Manage plan']
          : ['Confirm check-in', 'Add to Wallet'],
      bake: (st, s) => bakeCard01(st, s)
    },
    {
      id: 'console',
      shellId: 'pw-shell-console',
      canvasId: 'pw-canvas-console',
      btnId: 'pw-btn-console',
      width: 368,
      height: 232,
      radius: 22,
      buttonCenter: [184, 197],
      pillHalfW: 120,
      getLabels: () => ['Run Synthesis Wave', 'Reset Telemetry'],
      bake: st => bakeConsole02(st)
    },
    {
      id: 'bar',
      shellId: 'pw-shell-bar',
      canvasId: 'pw-canvas-bar',
      btnId: 'pw-btn-bar',
      width: 368,
      height: 118,
      radius: 22,
      buttonCenter: [300, 59],
      pillHalfW: 28,
      getLabels: () => ['Ship Now', 'Rollback'],
      bake: st => bakeBar03(st)
    },
    {
      id: 'switch',
      shellId: 'pw-shell-switch',
      canvasId: 'pw-canvas-switch',
      btnId: 'pw-btn-switch',
      width: 336,
      height: 196,
      radius: 24,
      buttonCenter: [274, 146],
      pillHalfW: 18,
      getLabels: () => ['', ''],
      bake: st => bakeSwitch04(st)
    },
    {
      id: 'disc',
      shellId: 'pw-shell-disc',
      canvasId: 'pw-canvas-disc',
      btnId: 'pw-btn-disc',
      width: 264,
      height: 264,
      radius: 132,
      buttonCenter: [132, 132],
      pillHalfW: 0,
      getLabels: () => ['▶', '❚❚'],
      bake: st => bakeDisc05(st)
    }
  ];

  const surfaces = new Map<ArchetypeId, OpticalPixelWaveSurface>();
  for (const cfg of configs) {
    if (document.getElementById(cfg.canvasId)) {
      surfaces.set(cfg.id, new OpticalPixelWaveSurface(cfg, studio, audio));
    }
  }

  const syncAll = () => surfaces.forEach(s => s.markDirty());
  const redrawAll = () => surfaces.forEach(s => s.requestRedraw());

  // Card 01 template switch (Check-In <-> $12 Pro)
  const tplBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pw-card-tpl]'));
  const schemeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pw-scheme]'));

  // Dedicated 8-parameter Real-Time Shader Tuning Panel
  const formatParamVal = (key: TunerParamKey, value: number): string => {
    if (key === 'pixelSize') return `${value.toFixed(1)}px`;
    if (key === 'speed') return `${value.toFixed(1)}×`;
    return value.toFixed(2);
  };

  const paramInputs = Array.from(document.querySelectorAll<HTMLInputElement>('[data-pw-param]'));
  const syncParamDisplays = () => {
    paramInputs.forEach(inp => {
      const key = inp.dataset.pwParam as TunerParamKey | undefined;
      if (!key || !(key in DEFAULT_TUNER)) return;
      const val = studio[key];
      inp.value = String(val);
      const out = document.querySelector<HTMLElement>(`[data-pw-val="${key}"]`);
      if (out) out.textContent = formatParamVal(key, val);
    });
  };

  let isCardScrubbed = false;

  const applyScheme = (key: SpectrumKey, triggerPreview = false) => {
    const scheme = LIGHTING_SCHEMES[key];
    if (!scheme) return;
    studio.spectrum = key;
    studio.lightMode = scheme.lightMode;
    Object.assign(studio, scheme.params);

    schemeBtns.forEach(b => {
      const active = b.dataset.pwScheme === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    syncParamDisplays();
    redrawAll();

    if (triggerPreview && !isCardScrubbed) {
      surfaces.get('card')?.trigger(performance.now() * 0.001, undefined, false);
    }
  };

  tplBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tpl = btn.dataset.pwCardTpl as CardTemplate | undefined;
      if (!tpl) return;
      studio.cardTemplate = tpl;
      tplBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      syncAll();
      audio.click();
    });
  });

  // Card 01 Keyframe Inspector & Scrubber
  const scrubInput = document.getElementById('pw-scrub-input') as HTMLInputElement | null;
  const scrubVal = document.getElementById('pw-scrub-val');
  const keyframeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pw-frame]'));

  const setCardScrub = (val: number | null) => {
    const card = surfaces.get('card');
    if (!card) return;
    isCardScrubbed = val !== null;
    card.setScrub(val);
    if (scrubInput) scrubInput.value = val === null ? '0' : val.toFixed(2);
    if (scrubVal) scrubVal.textContent = val === null ? 'Live' : `${Math.round(val * 100)}%`;
    keyframeBtns.forEach(b => {
      const target = b.dataset.pwFrame;
      const isMatch =
        (val === null && target === 'live') ||
        (val !== null && target !== 'live' && Math.abs(parseFloat(target || '-1') - val) < 0.02);
      b.classList.toggle('is-active', isMatch);
      b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  };

  keyframeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.pwFrame;
      audio.click();
      if (!f || f === 'live') {
        setCardScrub(null);
      } else {
        setCardScrub(parseFloat(f));
      }
    });
  });

  if (scrubInput) {
    scrubInput.addEventListener('input', () => {
      const v = parseFloat(scrubInput.value);
      setCardScrub(v <= 0.005 ? null : v);
    });
  }

  schemeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.pwScheme as SpectrumKey | undefined;
      if (!key || !LIGHTING_SCHEMES[key]) return;
      audio.click();
      applyScheme(key, true);
    });
  });

  paramInputs.forEach(inp => {
    inp.addEventListener('input', () => {
      const key = inp.dataset.pwParam as TunerParamKey | undefined;
      if (!key || !(key in DEFAULT_TUNER)) return;
      const v = parseFloat(inp.value);
      if (Number.isNaN(v)) return;
      studio[key] = v;
      const out = document.querySelector<HTMLElement>(`[data-pw-val="${key}"]`);
      if (out) out.textContent = formatParamVal(key, v);
      redrawAll();
    });
  });

  applyScheme(DEFAULT_SCHEME, false);

  const tunerPanel = document.getElementById('pw-tuner-panel');
  const tunerToggle = document.getElementById('pw-tuner-toggle');
  if (tunerPanel && tunerToggle) {
    tunerToggle.addEventListener('click', () => {
      const collapsed = tunerPanel.classList.toggle('is-collapsed');
      const expanded = !collapsed;
      tunerToggle.classList.toggle('is-active', expanded);
      tunerToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      tunerToggle.textContent = expanded ? '▾ 收起参数面板' : '▸ 展开参数面板';
      audio.click();
    });
  }

  const tunerReset = document.getElementById('pw-tuner-reset');
  if (tunerReset) {
    tunerReset.addEventListener('click', () => {
      applyScheme(studio.spectrum, false);
      audio.click();
    });
  }

  const triggerAllBtn = document.getElementById('pw-trigger-all');
  if (triggerAllBtn) {
    triggerAllBtn.addEventListener('click', () => {
      setCardScrub(null);
      const order: ArchetypeId[] = ['card', 'console', 'bar', 'switch', 'disc'];
      order.forEach((id, i) => {
        window.setTimeout(() => {
          surfaces.get(id)?.trigger(performance.now() * 0.001);
        }, i * 240);
      });
    });
  }

  const loopBtn = document.getElementById('pw-loop-toggle');
  let loopTimer: number | null = null;
  const setLoop = (on: boolean) => {
    studio.autoLoop = on;
    if (loopBtn) {
      loopBtn.classList.toggle('is-active', on);
      loopBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      loopBtn.textContent = on ? 'Loop: ON' : 'Loop: OFF';
    }
    if (loopTimer !== null) {
      window.clearInterval(loopTimer);
      loopTimer = null;
    }
    if (on) {
      setCardScrub(null);
      let idx = 0;
      const order: ArchetypeId[] = ['card', 'console', 'bar', 'switch', 'disc'];
      loopTimer = window.setInterval(() => {
        const id = order[idx % order.length];
        idx++;
        surfaces.get(id)?.trigger(performance.now() * 0.001);
      }, 2400);
    }
  };
  if (loopBtn) {
    loopBtn.addEventListener('click', () => {
      audio.click();
      setLoop(!studio.autoLoop);
    });
  }

  const soundBtn = document.getElementById('pw-sound-toggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      studio.sound = !studio.sound;
      audio.setEnabled(studio.sound);
      soundBtn.classList.toggle('is-active', studio.sound);
      soundBtn.setAttribute('aria-pressed', studio.sound ? 'true' : 'false');
      soundBtn.textContent = studio.sound ? 'SFX: ON' : 'SFX: OFF';
      if (studio.sound) audio.click();
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-pw-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.pwAction;
      const target = btn.dataset.pwTarget as ArchetypeId | undefined;
      if (!target) return;
      const surf = surfaces.get(target);
      if (!surf) return;

      if (action === 'trigger') {
        if (target === 'card') setCardScrub(null);
        surf.trigger(performance.now() * 0.001);
      } else if (action === 'png') {
        audio.click();
        const a = document.createElement('a');
        a.href = surf.exportPNG();
        a.download = `fo9c-pixel-wave-${target}-${studio.spectrum}.png`;
        a.click();
      } else if (action === 'json') {
        audio.click();
        const payload = {
          engine: 'fo9c-gather-wave-edge-dissipation-v7',
          archetype: target,
          cardTemplate: studio.cardTemplate,
          spectrum: studio.spectrum,
          params: {
            pixelSize: studio.pixelSize,
            speed: studio.speed,
            gatherStrength: studio.gatherStrength,
            chromaStrength: studio.chromaStrength,
            edgeThickness: studio.edgeThickness,
            haloGain: studio.haloGain,
            waveWidth: studio.waveWidth,
            ghostDensity: studio.ghostDensity
          },
          buttonCoupledOrigin: true,
          unobstructedButton: true,
          hoverTrigger: false
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fo9c-pixel-wave-${target}.json`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    });
  });

  const jumpBtn = document.getElementById('js-jump-pixel-wave');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', () => {
      document.getElementById('pixel-wave-lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const section = document.getElementById('pixel-wave-lab');
  if (section && 'IntersectionObserver' in window) {
    let playedIntro = false;
    const io = new IntersectionObserver(
      entries => {
        if (!playedIntro && entries.some(e => e.isIntersecting)) {
          playedIntro = true;
          window.setTimeout(() => {
            surfaces.get('card')?.trigger(performance.now() * 0.001);
          }, 380);
          io.disconnect();
        }
      },
      { threshold: 0.22 }
    );
    io.observe(section);
  }

  function frame(nowMs: number) {
    const nowSec = nowMs * 0.001;
    surfaces.forEach(s => s.render(nowSec));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPixelWaveStudio);
} else {
  initPixelWaveStudio();
}
