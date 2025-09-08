import React, { useRef, useState } from 'react';
import { CassetteWindow } from './CassetteWindow';
import { TransportControls } from './TransportControls';
import { TimeBar } from './TimeBar';
import { VolumeKnob } from './VolumeKnob';
import { ModeToggles } from './ModeToggles';
import { usePlayer } from '../../app/providers/PlayerProvider';
import { useSettings } from '../../app/providers/SettingsProvider';
import { ArrowsPointingOutIcon, ArrowsPointingInIcon } from '@heroicons/react/24/solid';

export const WalkmanPanel = () => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { playerState, play, pause, stop, next, prev, seek, seekRelative } = usePlayer();
  const { settings, setVolume, toggleMute, cycleRepeat, toggleShuffle } = useSettings();

  const handlePlayPause = () => {
    if (playerState.status === 'playing') {
      pause();
    } else {
      play();
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      panelRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const statusLedStyle = {
    playing: { backgroundColor: 'var(--led-on)', boxShadow: 'var(--led-glow)' },
    paused: { backgroundColor: '#FFD700' },
    loading: { backgroundColor: '#FFD700' },
    error: { backgroundColor: '#FF4136' },
    idle: { backgroundColor: '#444' }
  }[playerState.status];

  return (
    <div
      ref={panelRef}
      className="w-full max-w-sm lg:max-w-4xl bg-[var(--wm-primary)] rounded-xl shadow-2xl p-4 border-t-2 border-l-2 border-white/20 font-sans text-[var(--wm-text-dark)]"
    >
      <div className="flex flex-col lg:flex-row gap-4">

        {/* Left Side: Cassette & Info */}
        <div className="lg:w-[55%] flex flex-col gap-4 relative">
          <div className="flex justify-between items-center px-2">
            <h1 className="text-xl font-bold tracking-[0.2em] text-[var(--wm-text-light)]/80">
              <img
                src="/sony-logo.png"
                alt="SONY"
                className="h-6 sm:h-8 object-contain inline-block"
              />
            </h1>
            <div className="flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full transition-colors border border-black/30 ${playerState.status === 'loading' && 'animate-pulse'
                  }`}
                style={statusLedStyle}
              />
              <span className="text-xs font-bold text-[var(--wm-text-light)]/60 tracking-wider">
                BATT
              </span>

              {/* Fullscreen Toggle Button */}
              <button
                onClick={toggleFullscreen}
                className="px-[4px] py-[4px] text-xs font-bold bg-gray-700 text-white rounded hover:bg-gray-600 block sm:hidden"
              >
                {isFullscreen ? (
                  <ArrowsPointingInIcon className="h-4 w-4" />
                ) : (
                  <ArrowsPointingOutIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <CassetteWindow
            status={playerState.status}
            reduceMotion={settings.reduceMotion}
            currentTime={playerState.currentTime}
            duration={playerState.duration}
          />

          {/* Walkman logo pinned bottom-left */}
          <img
            src="/walkman-logo.png"
            alt="WALKMAN"
            className="hidden md:block h-8 sm:h-10 object-contain absolute bottom-2 left-2"
          />
        </div>

        {/* Right Side: Silver Control Plate */}
        <div className="lg:w-[45%] bg-gradient-to-b from-[var(--wm-metal)] to-[var(--wm-metal-dark)] rounded-lg p-4 flex flex-col justify-between gap-4 border-t border-white/30 shadow-inner">
          <div className="flex justify-between items-start">
            <div className="text-center">
              <p className="text-xs font-bold tracking-wider">STEREO CASSETTE PLAYER</p>
              <p className="text-[10px] font-semibold">TPS-L2</p>
            </div>
            <VolumeKnob
              volume={settings.volume}
              muted={settings.muted}
              onVolumeChange={setVolume}
              onToggleMute={toggleMute}
            />
          </div>

          <TimeBar
            current={playerState.currentTime}
            duration={playerState.duration}
            onSeek={seek}
          />

          <ModeToggles
            shuffle={settings.shuffle}
            repeat={settings.repeat}
            onToggleShuffle={toggleShuffle}
            onCycleRepeat={cycleRepeat}
          />

          <TransportControls
            status={playerState.status}
            onPlayPause={handlePlayPause}
            onStop={stop}
            onPrev={prev}
            onNext={next}
            onRew={() => seekRelative(-10)}
            onFwd={() => seekRelative(10)}
          />
        </div>

        <img
          src="/walkman-logo.png"
          alt="WALKMAN"
          className="block md:hidden h-8 sm:h-10 object-contain"
        />
      </div>
    </div>
  );
};
