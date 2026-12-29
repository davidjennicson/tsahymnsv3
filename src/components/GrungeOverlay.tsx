import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

interface GrungeOverlayProps {
  seed?: number;
  isLightText?: boolean;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const GrungeOverlay: React.FC<GrungeOverlayProps> = ({
  seed = 42,
  isLightText = true,
}) => {
  const { specks, fibers, blotches } = useMemo(() => {
    const rand = mulberry32(seed);

    const specksArr: {
      cx: number;
      cy: number;
      r: number;
      op: number;
      light: boolean;
    }[] = [];
    for (let i = 0; i < 340; i++) {
      specksArr.push({
        cx: rand() * 100,
        cy: rand() * 100,
        r: 0.16 + rand() * 0.45,
        op: 0.05 + rand() * 0.16,
        light: rand() > 0.45,
      });
    }

    const fibersArr: { d: string; sw: number; op: number; light: boolean }[] = [];
    for (let i = 0; i < 28; i++) {
      const x1 = rand() * 100;
      const y1 = rand() * 100;
      const len = 6 + rand() * 18;
      const ang = rand() * Math.PI * 2;
      const x2 = x1 + Math.cos(ang) * len;
      const y2 = y1 + Math.sin(ang) * len;
      const cx = (x1 + x2) / 2 + (rand() - 0.5) * 4;
      const cy = (y1 + y2) / 2 + (rand() - 0.5) * 4;
      fibersArr.push({
        d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
        sw: 0.18 + rand() * 0.28,
        op: 0.05 + rand() * 0.1,
        light: rand() > 0.5,
      });
    }

    const blotchesArr: {
      cx: number;
      cy: number;
      r: number;
      op: number;
      light: boolean;
    }[] = [];
    for (let i = 0; i < 14; i++) {
      blotchesArr.push({
        cx: rand() * 100,
        cy: rand() * 100,
        r: 6 + rand() * 16,
        op: 0.025 + rand() * 0.045,
        light: rand() > 0.5,
      });
    }

    return { specks: specksArr, fibers: fibersArr, blotches: blotchesArr };
  }, [seed]);

  const lightInk = '#FFFFFF';
  const darkInk = '#000000';

  return (
    <Svg
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <Defs>
        <RadialGradient id="vignette" cx="50%" cy="50%" r="70%">
          <Stop offset="45%" stopColor="#000000" stopOpacity="0" />
          <Stop
            offset="100%"
            stopColor="#000000"
            stopOpacity={isLightText ? '0.28' : '0.16'}
          />
        </RadialGradient>
      </Defs>

      {/* Soft vignette */}
      <Rect x="0" y="0" width="100" height="100" fill="url(#vignette)" />

      {/* Organic grunge blotches */}
      {blotches.map((b, idx) => (
        <Circle
          key={`b-${idx}`}
          cx={b.cx}
          cy={b.cy}
          r={b.r}
          fill={b.light ? lightInk : darkInk}
          fillOpacity={b.op}
        />
      ))}

      {/* Distressed fiber scratches */}
      {fibers.map((f, idx) => (
        <Path
          key={`f-${idx}`}
          d={f.d}
          stroke={f.light ? lightInk : darkInk}
          strokeWidth={f.sw}
          strokeOpacity={f.op}
          fill="none"
          strokeLinecap="round"
        />
      ))}

      {/* Thick film grain speckles */}
      {specks.map((s, idx) => (
        <Circle
          key={`s-${idx}`}
          cx={s.cx}
          cy={s.cy}
          r={s.r}
          fill={s.light ? lightInk : darkInk}
          fillOpacity={s.op}
        />
      ))}
    </Svg>
  );
};
