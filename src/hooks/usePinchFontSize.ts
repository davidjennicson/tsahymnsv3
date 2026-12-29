import { useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, PanResponder } from 'react-native';

const MIN_FONT_SCALE = 0.95;
const MAX_FONT_SCALE = 1.7;

function touchDistance(evt: GestureResponderEvent): number | null {
  const { touches } = evt.nativeEvent;
  if (!touches || touches.length < 2) return null;
  const dx = touches[0].pageX - touches[1].pageX;
  const dy = touches[0].pageY - touches[1].pageY;
  return Math.hypot(dx, dy);
}

export function usePinchFontSize(
  fontSize: number,
  setFontSize: (next: number) => void
) {
  const [isPinching, setIsPinching] = useState(false);
  const fontSizeRef = useRef(fontSize);
  const setFontSizeRef = useRef(setFontSize);
  const startDistRef = useRef<number | null>(null);
  const startSizeRef = useRef<number>(fontSize);
  const lastCommittedRef = useRef<number>(fontSize);

  fontSizeRef.current = fontSize;
  setFontSizeRef.current = setFontSize;

  const panResponder = useMemo(() => {
    const endPinch = () => {
      startDistRef.current = null;
      setIsPinching(false);
    };

    const beginPinch = (evt: GestureResponderEvent) => {
      const dist = touchDistance(evt);
      if (dist !== null && dist > 10) {
        startDistRef.current = dist;
        startSizeRef.current = fontSizeRef.current;
        lastCommittedRef.current = fontSizeRef.current;
        setIsPinching(true);
      }
    };

    return PanResponder.create({
      onStartShouldSetPanResponderCapture: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onMoveShouldSetPanResponderCapture: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onStartShouldSetPanResponder: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onMoveShouldSetPanResponder: (evt) =>
        (evt.nativeEvent.touches?.length ?? 0) >= 2,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: beginPinch,
      onPanResponderMove: (evt) => {
        const dist = touchDistance(evt);
        if (dist === null || dist <= 10) {
          endPinch();
          return;
        }
        if (startDistRef.current === null) {
          beginPinch(evt);
          return;
        }
        const scale = dist / startDistRef.current;
        const raw = startSizeRef.current * scale;
        const clamped = Math.min(
          MAX_FONT_SCALE,
          Math.max(MIN_FONT_SCALE, Math.round(raw * 50) / 50)
        );
        if (Math.abs(clamped - lastCommittedRef.current) >= 0.02) {
          lastCommittedRef.current = clamped;
          setFontSizeRef.current(clamped);
        }
      },
      onPanResponderRelease: endPinch,
      onPanResponderTerminate: endPinch,
    });
  }, []);

  return {
    panHandlers: panResponder.panHandlers,
    isPinching,
  };
}

