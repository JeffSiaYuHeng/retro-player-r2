import React from 'react';
import type { PlayerStatus } from '../../types';

interface TransportControlsProps {
  status: PlayerStatus;
  onPlayPause: () => void;
  onStop: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRew: () => void;
  onFwd: () => void;
}

const ControlButton = ({
  onClick,
  className = '',
  symbol,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  symbol: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className={`relative h-12 rounded flex items-center justify-center bg-gray-700 shadow-md border-b-4 border-black/50 active:border-b-0 active:shadow-inner active:bg-gray-800 active:translate-y-1 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--wm-metal-dark)] focus:ring-[var(--wm-accent)] ${className}`}
    {...props}
  >
    <div className="relative w-full h-full flex items-center justify-center">
      {symbol}
    </div>
  </button>
);

const symbols = {
  play: (
    <div
      className="w-0 h-0 border-y-[8px] border-y-transparent border-l-[14px]"
      style={{ borderLeftColor: 'var(--wm-accent)' }}
    />
  ),
  pause: (
    <div className="flex gap-1.5">
      <div className="w-1.5 h-5 rounded-sm" style={{ backgroundColor: 'var(--wm-accent)' }} />
      <div className="w-1.5 h-5 rounded-sm" style={{ backgroundColor: 'var(--wm-accent)' }} />
    </div>
  ),
  stop: <div className="w-4 h-4 bg-gray-400" />,
  rew: (
    <div className="flex">
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-r-[10px] border-r-gray-400" />
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-r-[10px] border-r-gray-400" />
    </div>
  ),
  fwd: (
    <div className="flex">
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-gray-400" />
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-gray-400" />
    </div>
  ),
  prev: (
    <div className="flex items-center">
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-r-[10px] border-r-gray-400" />
      <div className="w-1 h-4 bg-gray-400 ml-0.5" />
    </div>
  ),
  next: (
    <div className="flex items-center">
      <div className="w-1 h-4 bg-gray-400 mr-0.5" />
      <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-gray-400" />
    </div>
  ),
};

export const TransportControls = ({
  status,
  onPlayPause,
  onStop,
  onPrev,
  onNext,
  onRew,
  onFwd,
}: TransportControlsProps) => {
  const isPlaying = status === 'playing';

  return (
    <>
      <div className="grid grid-cols-5 grid-rows-2 gap-2 text-xs font-bold text-inherit uppercase">
        <div className="col-span-3 row-span-1 flex items-center justify-center">
          <span className="opacity-70">Rewind</span>
        </div>
        <div className="col-span-2 row-span-1 flex items-center justify-center">
          <span className="opacity-70">Play</span>
        </div>

        <ControlButton onClick={onRew} aria-label="Rewind 10s" symbol={symbols.rew} />
        <ControlButton onClick={onFwd} aria-label="Forward 10 seconds" symbol={symbols.fwd} />

        <ControlButton
          onClick={onPlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          symbol={isPlaying ? symbols.pause : symbols.play}
          className="col-span-2"
        />

        <ControlButton onClick={onStop} aria-label="Stop" symbol={symbols.stop} />

        <div className="col-span-3 row-span-1 flex items-center justify-center mt-1">
          <span className="opacity-70">Stop / Eject</span>
        </div>
        <div className="col-span-2 row-span-1 flex items-center justify-center mt-1">
          <span className="opacity-70">Cue / Review</span>
        </div>

        <ControlButton onClick={onPrev} aria-label="Previous track" symbol={symbols.prev} className="col-span-2" />
        <ControlButton onClick={onNext} aria-label="Next track" symbol={symbols.next} className="col-span-2" />
        <div className="col-span-1"></div>
      </div>
    </>
  );
};