import React from 'react';

type IconName = 'play' | 'pause' | 'stop' | 'next' | 'prev' | 'rewind' | 'forward' |
  'shuffle' | 'repeat' | 'repeat-one' | 'volume-high' | 'volume-low' | 'volume-off' |
  'player' | 'playlist' | 'add' | 'settings' | 'about' | 'menu' | 'close' | 'upload' | 'trash' |
  'musical-note' | 'edit' | 'more-horizontal' | 'playlist-add' | 'refresh' |
  'isplaying';   // ✅ new icon name

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: IconName;
}

// Custom retro, line-art icon set
const ICONS: Record<IconName, React.ReactNode> = {
  // Transport controls
  play: <path d="M8 5 V19 L19 12 Z" />,
  pause: <path d="M6 6 H10 V18 H6 Z M14 6 H18 V18 H14 Z" />,
  stop: <rect x="6" y="6" width="12" height="12" />,
  next: <path d="M7 6 L15 12 L7 18 Z M16 6 H18 V18 H16 Z" />,
  prev: <path d="M17 6 L9 12 L17 18 Z M8 6 H6 V18 H8 Z" />,
  rewind: <path d="M11 6 L3 12 L11 18 Z M21 6 L13 12 L21 18 Z" />,
  forward: <path d="M13 6 L21 12 L13 18 Z M3 6 L11 12 L3 18 Z" />,

  // Volume
  'volume-high': <path d="M3 9 H7 L12 4 V20 L7 15 H3 Z M15 9 C16.5 10.5 16.5 13.5 15 15 M18 6 C21 9 21 15 18 18" />,
  'volume-low': <path d="M3 9 H7 L12 4 V20 L7 15 H3 Z" />,
  'volume-off': <path d="M3 9 H7 L12 4 V20 L7 15 H3 Z M15 9 L20 15 M20 9 L15 15" strokeWidth="2" />,

  // Mode Toggles
  shuffle: <path d="M4 16 L16 4 M4 4 L16 16 M4 10 H7 L10 13 V16 M14 4 V7 L10 11" />,
  repeat: <path d="M17 1 L21 5 L17 9 M3 11 V15 A4 4 0 0 0 7 19 H19 M7 23 L3 19 L7 15 M21 13 V9 A4 4 0 0 0 17 5 H5" />,
  'repeat-one': <path d="M17 1 L21 5 L17 9 M3 11 V15 A4 4 0 0 0 7 19 H19 M7 23 L3 19 L7 15 M21 13 V9 A4 4 0 0 0 17 5 H5 M12 10 V14 H14 M12 10 L10 12" />,

  // Nav & UI
  player: <rect x="3" y="5" width="18" height="14" rx="2" />,
  playlist: <path d="M3 6 H21 M3 12 H21 M3 18 H21" />,
  add: <path d="M12 3 V21 M3 12 H21" />,
  settings: <path d="M12 12 L16 14 L15 19 L9 19 L8 14 Z M19 8 A7 7 0 1 1 5 8" />,
  about: <path d="M12 12 H12 V16 H12 M12 8 H12 V10 H12 M3 12 A9 9 0 1 1 21 12 A9 9 0 1 1 3 12 Z" />,
  menu: <path d="M3 6 H21 M3 12 H21 M3 18 H21" />,
  close: <path d="M6 6 L18 18 M18 6 L6 18" />,
  upload: <path d="M12 3 L12 15 M8 7 L12 3 L16 7 M4 14 H20 V20 H4 Z" />,
  trash: <path d="M4 6 H20 M18 6 L17 20 H7 L6 6 M10 10 V16 M14 10 V16" />,
  'musical-note': <path d="M9 19 A3 3 0 1 1 9 13 A3 3 0 0 1 9 19 Z M12 13 L12 3 L18 5 L18 15 M12 13 H9" />,
  edit: <path d="M4 20h4L18.5 9.5a2.828 2.828 0 00-4-4L4 16v4zM13.5 6.5l4 4" />,
  'more-horizontal': <path d="M5 12h.01M12 12h.01M19 12h.01" />,
  'playlist-add': <path d="M14 10H21M17.5 7V13M3 6H12M3 12H9M3 18H12" />,
  refresh: <path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16" />,

  // ✅ New "isplaying" (equalizer-style)
  isplaying: (
    <g>
      <rect x="5" y="8" width="2" height="8" />
      <rect x="11" y="5" width="2" height="11" />
      <rect x="17" y="10" width="2" height="6" />
    </g>
  ),
};

export const Icon = ({ name, className, ...props }: IconProps) => {
  const iconPath = ICONS[name];

  if (!iconPath) {
    return null;
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {iconPath}
    </svg>
  );
};
