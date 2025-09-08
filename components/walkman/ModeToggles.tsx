import React from 'react';
import type { RepeatMode } from '../../types';

interface ModeTogglesProps {
  shuffle: boolean;
  repeat: RepeatMode;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
}

// 🔊 Reusable play sound helper
const playToggleSound = () => {
  const audio = new Audio('/sounds/toggle.mp3'); // make sure file is in public/sounds/
  audio.currentTime = 0; // restart if clicked fast
  audio.play();
};

const SlideSwitch = ({
  label,
  isEnabled,
  onToggle,
}: {
  label: string;
  isEnabled: boolean;
  onToggle: () => void;
}) => (
  <div className="flex flex-col items-center">
    <span className="text-xs font-bold text-inherit/80 mb-1">{label}</span>
    <button
      onClick={() => {
        playToggleSound();
        onToggle();
      }}
      className="w-12 h-5 bg-gray-900 rounded-full flex items-center px-1 shadow-inner"
    >
      <div
        className={`w-3 h-3 bg-[var(--wm-metal)] rounded-full shadow-md transition-transform duration-200 ease-in-out ${
          isEnabled ? 'translate-x-7' : 'translate-x-0'
        }`}
      />
    </button>
    <div className="flex w-12 justify-between mt-0.5">
      <span className="text-[10px] font-bold text-gray-600">OFF</span>
      <span className="text-[10px] font-bold text-gray-600">ON</span>
    </div>
  </div>
);

const ThreeWaySwitch = ({
  label,
  mode,
  onCycle,
}: {
  label: string;
  mode: RepeatMode;
  onCycle: () => void;
}) => {
  const positions: Record<RepeatMode, string> = {
    none: 'translate-x-0',
    one: 'translate-x-[18px]',
    all: 'translate-x-[36px]',
  };

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs font-bold text-inherit/80 mb-1">{label}</span>
      <button
        onClick={() => {
          playToggleSound();
          onCycle();
        }}
        className="w-14 h-5 bg-gray-900 rounded-full flex items-center px-1 shadow-inner"
      >
        <div
          className={`w-3 h-3 bg-[var(--wm-metal)] rounded-full shadow-md transition-transform duration-200 ease-in-out ${
            positions[mode]
          }`}
        />
      </button>
      <div className="flex w-14 justify-between mt-0.5">
        <span className="text-[10px] font-bold text-gray-600">OFF</span>
        <span className="text-[10px] font-bold text-gray-600">1</span>
        <span className="text-[10px] font-bold text-gray-600">ALL</span>
      </div>
    </div>
  );
};

export const ModeToggles = ({
  shuffle,
  repeat,
  onToggleShuffle,
  onCycleRepeat,
}: ModeTogglesProps) => {
  return (
    <div className="flex justify-around items-start p-2 bg-black/10 rounded-md">
      <SlideSwitch label="SHUFFLE" isEnabled={shuffle} onToggle={onToggleShuffle} />
      <ThreeWaySwitch label="REPEAT" mode={repeat} onCycle={onCycleRepeat} />
    </div>
  );
};
