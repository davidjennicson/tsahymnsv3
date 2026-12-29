type RGB = [number, number, number];

function oklch(L: number, C: number, H: number): RGB {
  const h = (H * Math.PI) / 180;
  for (let c = C; c >= -0.004; c -= 0.004) {
    const cc = Math.max(0, c);
    const a = cc * Math.cos(h);
    const b = cc * Math.sin(h);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.291485548 * b;
    const l = l_ ** 3;
    const m = m_ ** 3;
    const s = s_ ** 3;
    const rgb: RGB = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (rgb.every((v) => v >= -0.001 && v <= 1.001) || cc === 0) {
      return rgb.map((v) => {
        const clamped = Math.max(0, Math.min(1, v));
        const srgb =
          clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
        return Math.round(srgb * 255);
      }) as RGB;
    }
  }
  return [128, 128, 128];
}

const rgbCss = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;

const lum = (c: RGB) => {
  const f = (v: number) => {
    const n = v / 255;
    return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};

const contrast = (a: RGB, b: RGB) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const GRAD = {
  ember: 28,
  dusk: 300,
  ocean: 232,
  grove: 150,
  gold: 78,
} as const;

export type PosterStyleKey = 'solid' | 'red' | keyof typeof GRAD;

export const PKEYS: [PosterStyleKey, string][] = [
  ['solid', 'Plain'],
  ['red', 'Red'],
  ['ember', 'Ember'],
  ['dusk', 'Dusk'],
  ['ocean', 'Ocean'],
  ['grove', 'Grove'],
  ['gold', 'Gold'],
];

export interface PosterTheme {
  stops: string[];
  fg: string;
  q: string;
  ref: string;
}

export function posterTheme(key: PosterStyleKey, dark: boolean): PosterTheme {
  const solid = (c: string): PosterTheme => ({
    stops: [c, c],
    fg: dark ? 'rgb(233,231,228)' : 'rgb(28,28,30)',
    q: dark ? '#FF7A6E' : '#D70015',
    ref: dark ? 'rgba(233,231,228,0.66)' : 'rgba(60,60,67,0.70)',
  });

  if (key === 'red') {
    return {
      stops: ['rgb(215,0,21)', 'rgb(215,0,21)'],
      fg: '#FFFFFF',
      q: 'rgba(255,255,255,0.30)',
      ref: 'rgba(255,255,255,0.88)',
    };
  }
  if (key === 'solid') {
    return solid(dark ? 'rgb(21,21,23)' : 'rgb(245,245,247)');
  }

  const h = GRAD[key];
  const L = dark ? [0.27, 0.34, 0.43] : [0.95, 0.9, 0.85];
  const C = dark ? [0.08, 0.11, 0.13] : [0.04, 0.07, 0.095];
  const rgbs = [0, 1, 2].map((i) => oklch(L[i], C[i], h + i * 26));
  const fgs: RGB[] = [
    [255, 255, 255],
    [28, 28, 30],
  ];
  const fg = fgs
    .map((f) => ({ f, min: Math.min(...rgbs.map((s) => contrast(f, s))) }))
    .sort((a, b) => b.min - a.min)[0].f;

  let q = oklch(dark ? 0.8 : 0.46, 0.13, h + 180);
  if (contrast(q, rgbs[0]) < 3) q = fg;

  return {
    stops: rgbs.map(rgbCss),
    fg: rgbCss(fg),
    q: rgbCss(q),
    ref: `rgba(${fg[0]},${fg[1]},${fg[2]},0.78)`,
  };
}

type HarmonyMode = 'monochromatic' | 'analogous' | 'split' | 'triadic';

/**
 * Generates a 4-stop perceptual OKLCH gradient using color-theory harmonies.
 * Lightness is kept in the deep-to-mid range (0.17–0.48) so white text
 * maintains strong contrast across every generated palette.
 */
export function generateScientificGradient(): [string, string, string, string] {
  const baseHue = Math.random() * 360;
  const modes: HarmonyMode[] = ['monochromatic', 'analogous', 'split', 'triadic'];
  const mode = modes[Math.floor(Math.random() * modes.length)];
  const dir = Math.random() > 0.5 ? 1 : -1;

  let hues: [number, number, number, number];
  let lights: [number, number, number, number];
  let chromas: [number, number, number, number];

  if (mode === 'monochromatic') {
    hues = [baseHue, baseHue + dir * 4, baseHue + dir * 8, baseHue + dir * 12];
    lights = [0.16, 0.25, 0.36, 0.48];
    chromas = [0.04, 0.08, 0.12, 0.14];
  } else if (mode === 'analogous') {
    hues = [baseHue, baseHue + dir * 22, baseHue + dir * 44, baseHue + dir * 66];
    lights = [0.18, 0.27, 0.38, 0.46];
    chromas = [0.05, 0.09, 0.12, 0.11];
  } else if (mode === 'split') {
    hues = [baseHue, baseHue + dir * 26, baseHue + dir * 155, baseHue + dir * 185];
    lights = [0.17, 0.28, 0.36, 0.32];
    chromas = [0.05, 0.1, 0.11, 0.09];
  } else {
    hues = [baseHue, baseHue + dir * 18, baseHue + dir * 120, baseHue + dir * 240];
    lights = [0.17, 0.28, 0.35, 0.3];
    chromas = [0.05, 0.1, 0.1, 0.09];
  }

  const stops = [0, 1, 2, 3].map((i) => {
    const h = ((hues[i] % 360) + 360) % 360;
    return rgbCss(oklch(lights[i], chromas[i], h));
  });

  return stops as [string, string, string, string];
}
