import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

export type IconName =
  | 'home'
  | 'bible'
  | 'songs'
  | 'doc'
  | 'mark'
  | 'back'
  | 'next'
  | 'share'
  | 'image'
  | 'arrow'
  | 'sun'
  | 'moon'
  | 'x'
  | 'chevronDown'
  | 'shuffle'
  | 'settings'
  | 'check';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 22,
  color = '#1C1C1E',
  strokeWidth = 1.8,
  filled = false,
}) => {
  const fill = filled && name === 'mark' ? color : 'none';
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'home' && (
        <>
          <Path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <Path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </>
      )}
      {name === 'bible' && (
        <>
          <Path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
          <Path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
        </>
      )}
      {name === 'songs' && (
        <>
          <Path d="M9 18V5l12-2v13" />
          <Circle cx="6" cy="18" r="3" />
          <Circle cx="18" cy="16" r="3" />
        </>
      )}
      {name === 'doc' && <Path d="M10 3h4v6h6v4h-6v8h-4v-8H4V9h6z" />}
      {name === 'mark' && (
        <Path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      )}
      {name === 'back' && <Path d="m15 6-6 6 6 6" />}
      {name === 'next' && <Path d="m9 6 6 6-6 6" />}
      {name === 'share' && (
        <>
          <Path d="M12 3v12" />
          <Path d="m7 8 5-5 5 5" />
          <Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
        </>
      )}
      {name === 'image' && (
        <>
          <Rect width="18" height="18" x="3" y="3" rx="2" />
          <Circle cx="9" cy="9" r="2" />
          <Path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
        </>
      )}
      {name === 'arrow' && <Path d="M7 17 17 7M8 7h9v9" />}
      {name === 'sun' && (
        <>
          <Circle cx="12" cy="12" r="4" />
          <Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
      {name === 'moon' && (
        <Path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      )}
      {name === 'x' && <Path d="M18 6 6 18M6 6l12 12" />}
      {name === 'chevronDown' && <Path d="m6 9 6 6 6-6" />}
      {name === 'shuffle' && (
        <>
          <Path d="M16 3h5v5" />
          <Path d="M4 20 21 3" />
          <Path d="M21 16v5h-5" />
          <Path d="M15 15 21 21" />
          <Path d="M4 4l5 5" />
        </>
      )}
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3" />
          <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </>
      )}
      {name === 'check' && <Path d="M20 6 9 17l-5-5" />}
    </Svg>
  );
};
