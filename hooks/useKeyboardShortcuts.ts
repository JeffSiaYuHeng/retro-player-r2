import { useEffect, useCallback, useRef } from 'react';

interface KeyboardShortcutsProps {
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeekForward: (delta: number) => void;
  onSeekBackward: (delta: number) => void;
  onVolumeUp: (delta: number) => void;
  onVolumeDown: (delta: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  muted?: boolean;
}

export const useKeyboardShortcuts = (props: KeyboardShortcutsProps) => {
  const {
    onPlayPause,
    onNext,
    onPrev,
    onSeekForward,
    onSeekBackward,
    onVolumeUp,
    onVolumeDown,
    onToggleShuffle,
    onCycleRepeat,
    muted = false,
  } = props;

  // Audio refs for sound effects
  const playSoundRef = useRef<HTMLAudioElement | null>(null);
  const clickSoundRef = useRef<HTMLAudioElement | null>(null);
  const volumeSoundRef = useRef<HTMLAudioElement | null>(null);
  const toggleSoundRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio elements
  useEffect(() => {
    playSoundRef.current = new Audio('/sounds/cassette-play.mp3');
    clickSoundRef.current = new Audio('/sounds/cassette-click.mp3');
    volumeSoundRef.current = new Audio('/sounds/knob-click.mp3');
    toggleSoundRef.current = new Audio('/sounds/toggle.mp3');
    
    // Preload audio files
    playSoundRef.current.preload = 'auto';
    clickSoundRef.current.preload = 'auto';
    volumeSoundRef.current.preload = 'auto';
    toggleSoundRef.current.preload = 'auto';
    
    // Set volume for knob click sound
    volumeSoundRef.current.volume = 0.3;
    
    // Add ended listener for volume sound
    const handleVolumeEnded = () => {
      if (volumeSoundRef.current) volumeSoundRef.current.currentTime = 0;
    };
    volumeSoundRef.current.addEventListener('ended', handleVolumeEnded);

    // Cleanup on unmount
    return () => {
      playSoundRef.current = null;
      clickSoundRef.current = null;
      toggleSoundRef.current = null;
      if (volumeSoundRef.current) {
        volumeSoundRef.current.removeEventListener('ended', handleVolumeEnded);
        volumeSoundRef.current = null;
      }
    };
  }, []);

  const playSound = useCallback((type: 'play' | 'click' | 'volume' | 'toggle', force = false) => {
    let audioRef: HTMLAudioElement | null = null;
    
    if (type === 'play') {
      audioRef = playSoundRef.current;
    } else if (type === 'click') {
      audioRef = clickSoundRef.current;
    } else if (type === 'volume') {
      audioRef = volumeSoundRef.current;
    } else if (type === 'toggle') {
      audioRef = toggleSoundRef.current;
    }

    if (audioRef) {
      // For volume sounds, respect muted state unless forced and check if already playing
      if (type === 'volume') {
        if (!force && muted) return;
        if (!audioRef.paused) return; // Don't interrupt volume sound
      }
      
      // Reset audio position for all sounds
      audioRef.currentTime = 0;
      
      audioRef.play().catch(() => {
        // Silently handle play errors (e.g., user hasn't interacted with page yet)
      });
    }
  }, [muted]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if ((event.target as HTMLElement).tagName === 'INPUT') return;

    switch (event.code) {
      case 'Space':
        event.preventDefault();
        playSound('play');
        onPlayPause();
        break;
      case 'KeyK':
        playSound('play');
        onPlayPause();
        break;
      case 'KeyL':
        playSound('click');
        onSeekForward(10);
        break;
      case 'KeyJ':
        playSound('click');
        onSeekBackward(10);
        break;
      case 'ArrowRight':
        playSound('click');
        onSeekForward(5);
        break;
      case 'ArrowLeft':
        playSound('click');
        onSeekBackward(5);
        break;
      case 'ArrowUp':
        event.preventDefault();
        playSound('volume');
        onVolumeUp(0.05);
        break;
      case 'ArrowDown':
        event.preventDefault();
        playSound('volume');
        onVolumeDown(0.05);
        break;
      case 'KeyN':
        playSound('click');
        onNext();
        break;
      case 'KeyP':
        playSound('click');
        onPrev();
        break;
      case 'KeyS':
        playSound('toggle');
        onToggleShuffle();
        break;
      case 'KeyR':
        playSound('toggle');
        onCycleRepeat();
        break;
      default:
        break;
    }
  }, [
    onPlayPause, onNext, onPrev, onSeekForward, onSeekBackward,
    onVolumeUp, onVolumeDown, onToggleShuffle, onCycleRepeat, playSound
  ]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};