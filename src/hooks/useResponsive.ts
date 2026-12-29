import { useWindowDimensions } from 'react-native';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 700;
  const isWideTablet = width >= 960;
  const isLandscape = width > height;

  return {
    width,
    height,
    isTablet,
    isWideTablet,
    isLandscape,
    contentMaxWidth: isWideTablet ? 900 : isTablet ? 760 : 640,
  };
}

