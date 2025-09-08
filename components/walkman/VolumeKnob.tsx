import React, { useRef, useCallback, useEffect } from 'react';
import { Icon } from '../common/Icon';

interface VolumeKnobProps {
  volume: number;
  muted: boolean;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
}

export const VolumeKnob = ({ volume, muted, onVolumeChange, onToggleMute }: VolumeKnobProps) => {
  const lastTriggeredVolume = useRef(volume);
  const isInitialMount = useRef(true);

  // Audio element for click sound
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio('/sounds/knob-click.mp3');
    audioRef.current.volume = 0.3;
    audioRef.current.addEventListener('ended', () => {
      if (audioRef.current) audioRef.current.currentTime = 0;
    });

    return () => {
      if (audioRef.current) audioRef.current.removeEventListener('ended', () => { });
    };
  }, []);

  const playSound = useCallback((force = false) => {
    if (audioRef.current && (!muted || force) && audioRef.current.paused) {
      audioRef.current.play().catch(() => { });
    }
  }, [muted]);


  const cycleVolume = (triggerSound: boolean = false) => {
    if (muted) {
      onToggleMute();
      onVolumeChange(0.25);
      triggerSound && playSound(true); // force play ignoring old muted state
      lastTriggeredVolume.current = 0.25;
      return;
    }


    let newVolume = volume;
    if (volume < 0.26) newVolume = 0.5;
    else if (volume < 0.51) newVolume = 0.75;
    else if (volume < 0.76) newVolume = 1;
    else {
      onToggleMute();
      newVolume = 0;
      triggerSound && playSound();
      return;
    }

    onVolumeChange(newVolume);
    triggerSound && playSound();
    lastTriggeredVolume.current = newVolume;
  };

  // Play subtle sound on mount
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      setTimeout(() => {
        if (!muted && volume > 0) playSound();
      }, 300);
    }
  }, [muted, volume, playSound]);

  const rotation = muted ? -135 : -135 + volume * 270;

  return (
    <div className="flex items-center gap-2">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center cursor-pointer select-none relative"
        onClick={() => cycleVolume(true)}
        title={`Volume: ${muted ? 'Muted' : Math.round(volume * 100)}%`}
      >
        {/* Dial Plate */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='100' ry='100' stroke='%23374151' stroke-width='3' stroke-dasharray='1, 8' stroke-dashoffset='-2' stroke-linecap='round'/%3e%3c/svg%3e")`,
          }}
        />

        {/* Knob */}
        <div
          className="w-12 h-12 bg-gray-800 rounded-full border-2 border-gray-900 transition-transform shadow-lg flex items-start justify-center pt-1"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className="w-1.5 h-4 bg-[var(--wm-accent)] rounded-full"></div>
        </div>

        {muted && <Icon name="volume-off" className="w-6 h-6 text-white absolute" />}
      </div>
    </div>
  );
};
