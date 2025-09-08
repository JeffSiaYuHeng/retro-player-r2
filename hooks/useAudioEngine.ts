import React, { useRef, useEffect, useCallback } from 'react';

interface AudioEngineProps {
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onEnded: () => void;
  onError: (error: string) => void;
  onStatusChange: (status: 'loading' | 'playing' | 'paused' | 'idle') => void;
}

export const useAudioEngine = ({
  onTimeUpdate,
  onDurationChange,
  onEnded,
  onError,
  onStatusChange,
}: AudioEngineProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      const audio = audioRef.current;

      const handleTimeUpdate = () => onTimeUpdate(audio.currentTime);
      const handleDurationChange = () => onDurationChange(audio.duration);
      const handleEnded = () => {
        isPlayingRef.current = false;
        onStatusChange('idle');
        onEnded();
      };
      const handleError = () => {
        isPlayingRef.current = false;
        onStatusChange('idle');
        onError(`Audio error: ${audio.error?.message || 'Unknown error'}`);
      };
      const handleCanPlay = () => {
        // This handler is intentionally left empty. The play() function is the single
        // source of truth for initiating playback. Calling audio.play() here can
        // create race conditions. The browser will handle playing when 'canplay'
        // is reached if play() was already called.
      };
      const handlePlaying = () => onStatusChange('playing');
      const handlePause = () => onStatusChange('paused');
      const handleWaiting = () => onStatusChange('loading');

      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('durationchange', handleDurationChange);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('error', handleError);
      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('playing', handlePlaying);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('waiting', handleWaiting);
      
      return () => {
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('durationchange', handleDurationChange);
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('playing', handlePlaying);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('waiting', handleWaiting);
        audio.pause();
      };
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback((src: string) => {
    if (audioRef.current) {
      audioRef.current.src = src;
      audioRef.current.load();
      onStatusChange('loading');
    }
  }, [onStatusChange]);

  const play = useCallback(() => {
    if (audioRef.current && audioRef.current.src) {
        isPlayingRef.current = true;
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(e => {
                if (e.name === 'AbortError') {
                    // This error is expected when playback is interrupted (e.g., by a pause call or loading a new track).
                    // We can safely ignore it.
                    return;
                }
                console.error("Play error:", e);
                onError("Playback failed.");
                isPlayingRef.current = false;
            });
        }
    }
  }, [onError]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      isPlayingRef.current = false;
      audioRef.current.pause();
    }
  }, []);
  
  const stop = useCallback(() => {
    if(audioRef.current) {
      pause();
      audioRef.current.currentTime = 0;
      onTimeUpdate(0);
      onStatusChange('idle');
    }
  }, [pause, onTimeUpdate, onStatusChange]);

  const seek = useCallback((time: number) => {
    if (audioRef.current && isFinite(time)) {
      audioRef.current.currentTime = time;
    }
  }, []);

  const setVolume = useCallback((volume: number, muted: boolean) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, []);

  return { load, play, pause, stop, seek, setVolume };
};