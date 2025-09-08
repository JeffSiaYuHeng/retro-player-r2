import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode, useRef } from 'react';
import type { PlayerState, PlayerStatus } from '../../types';
import { useSettings } from './SettingsProvider';
import { usePlaylist } from './PlaylistProvider';
import { useAudioEngine } from '../../hooks/useAudioEngine';

interface PlaybackContext {
  trackIds: string[];
}
interface PlayerContextType {
  playerState: PlayerState;
  currentTrack: import('../../types').TrackMeta | undefined;
  play: (trackId?: string, context?: PlaybackContext) => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  seekRelative: (delta: number) => void;
  playNext: (trackId: string) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const initialState: PlayerState = {
  status: 'idle',
  currentTrackId: null,
  currentTime: 0,
  duration: 0,
  queue: [],
};

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const { settings } = useSettings();
  const { tracks, updateTrack, playlists, activePlaylistId } = usePlaylist();
  const [playerState, setPlayerState] = useState<PlayerState>(initialState);

  const handleEndedRef = useRef<(() => void) | null>(null);

  const playSoundRef = useRef<HTMLAudioElement | null>(null);
  const stopSoundRef = useRef<HTMLAudioElement | null>(null);
  const clickSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    playSoundRef.current = new Audio('/sounds/cassette-play.mp3');
    stopSoundRef.current = new Audio('/sounds/cassette-stop.mp3');
    clickSoundRef.current = new Audio('/sounds/cassette-click.mp3');
  }, []);

  const playSound = useCallback((type: 'play' | 'stop' | 'click') => {
    let ref: React.MutableRefObject<HTMLAudioElement | null> | null = null;
    if (type === 'play') ref = playSoundRef;
    else if (type === 'stop') ref = stopSoundRef;
    else ref = clickSoundRef;

    if (ref?.current) {
      ref.current.currentTime = 0;
      ref.current.volume = settings.volume;
      ref.current.muted = settings.muted;
      ref.current.play().catch(e => console.error("Sound playback failed", e));
    }
  }, [settings.volume, settings.muted]);

  const currentTrack = useMemo(() =>
    playerState.currentTrackId ? tracks.get(playerState.currentTrackId) : undefined,
    [playerState.currentTrackId, tracks]
  );

  const { load, play: enginePlay, pause: enginePause, stop: engineStop, seek: engineSeek, setVolume: engineSetVolume } = useAudioEngine({
    onTimeUpdate: (time) => setPlayerState(s => ({ ...s, currentTime: time })),
    onDurationChange: (duration) => setPlayerState(s => ({ ...s, duration })),
    onEnded: () => handleEndedRef.current?.(),
    onError: (error) => setPlayerState(s => ({ ...s, status: 'error', error })),
    onStatusChange: (status) => setPlayerState(s => ({ ...s, status })),
  });

  useEffect(() => {
    engineSetVolume(settings.volume, settings.muted);
  }, [settings.volume, settings.muted, engineSetVolume]);

  const seek = useCallback((time: number) => {
    engineSeek(time);
  }, [engineSeek]);

  const play = useCallback((trackId?: string, context?: PlaybackContext) => {
    const loadAndPlay = async () => {
      let playbackQueue: string[] = playerState.queue;
      if (context) {
        playbackQueue = context.trackIds;
      } else if (playerState.queue.length === 0) {
        const activePlaylist = activePlaylistId === 'all'
          ? { trackIds: Array.from(tracks.keys()).sort((a, b) => (tracks.get(a)?.addedAt || 0) - (tracks.get(b)?.addedAt || 0)) }
          : playlists.get(activePlaylistId);
        if (activePlaylist) {
          playbackQueue = activePlaylist.trackIds;
        }
      }

      if (settings.shuffle) {
        playbackQueue = [...playbackQueue].sort(() => Math.random() - 0.5);
      }

      const targetTrackId = trackId || playerState.currentTrackId || playbackQueue[0];
      if (!targetTrackId) return;

      const track = tracks.get(targetTrackId);
      if (!track) {
        setPlayerState(s => ({ ...s, status: 'error', error: 'Track not found' }));
        return;
      }

      let srcToLoad: string | undefined;
      if (track.sourceType === 'url') {
        srcToLoad = track.src;
      }

      if (!srcToLoad) {
        setPlayerState(s => ({ ...s, status: 'error', error: 'No audio source available' }));
        return;
      }

      const isNewContext = context || playerState.queue.length === 0;
      const isNewTrack = targetTrackId !== playerState.currentTrackId;

      if (isNewTrack) {
        playSound('play');
      }

      if (isNewTrack || isNewContext) {
        setPlayerState(s => ({
          ...s,
          currentTrackId: targetTrackId,
          currentTime: 0,
          duration: 0,
          status: 'loading',
          queue: playbackQueue,
        }));
        if (isNewTrack) {
          load(srcToLoad);
          updateTrack({ ...track, lastPlayedAt: Date.now(), playCount: (track.playCount || 0) + 1 });
        }
      }

      try {
        await enginePlay();
        console.log('Playback started successfully');
      } catch (e) {
        console.error('Error in enginePlay:', e);
        setPlayerState(s => ({ ...s, status: 'error', error: 'Playback failed to start' }));
      }
    };

    loadAndPlay().catch(e => {
      console.error("Error during playback setup:", e);
      setPlayerState(s => ({ ...s, status: 'error', error: 'Playback failed to start.' }));
    });
  }, [playerState.currentTrackId, playerState.queue, tracks, load, enginePlay, updateTrack, settings.shuffle, playlists, activePlaylistId, playSound]);

  const pause = useCallback(() => {
    try {
      enginePause();
      setPlayerState(s => ({ ...s, status: 'paused' }));
      console.log('Paused successfully');
      // 暂时禁用 click 音效以测试是否干扰 MediaSession
      // setTimeout(() => playSound('click'), 100);
    } catch (e) {
      console.error('Error in enginePause:', e);
      setPlayerState(s => ({ ...s, status: 'error', error: 'Pause failed' }));
    }
  }, [enginePause]);

  const stop = useCallback(() => {
    playSound('stop');
    engineStop();
    setPlayerState(s => ({ ...s, currentTime: 0, status: 'idle' }));
  }, [engineStop, playSound]);

  const next = useCallback(() => {
    const { queue, currentTrackId } = playerState;
    if (queue.length === 0) return;

    const currentIndex = currentTrackId ? queue.indexOf(currentTrackId) : -1;
    let nextIndex = currentIndex + 1;

    if (nextIndex >= queue.length) {
      if (settings.repeat === 'all') {
        nextIndex = 0;
      } else {
        stop();
        return;
      }
    }

    if (queue[nextIndex]) {
      play(queue[nextIndex], { trackIds: queue });
    }
  }, [playerState, play, settings.repeat, stop]);

  const prev = useCallback(() => {
    if (playerState.currentTime > 3) {
      engineSeek(0);
      return;
    }

    const { queue, currentTrackId } = playerState;
    if (queue.length === 0) return;

    const currentIndex = currentTrackId ? queue.indexOf(currentTrackId) : 0;
    let prevIndex = currentIndex - 1;

    if (prevIndex < 0) {
      if (settings.repeat === 'all') {
        prevIndex = queue.length - 1;
      } else {
        engineSeek(0);
        return;
      }
    }

    if (queue[prevIndex]) {
      play(queue[prevIndex], { trackIds: queue });
    }
  }, [playerState.currentTime, playerState.queue, playerState.currentTrackId, settings.repeat, play, engineSeek]);

  const handleEnded = useCallback(() => {
    if (settings.repeat === 'one' && playerState.currentTrackId) {
      engineSeek(0);
      play(playerState.currentTrackId);
    } else {
      next();
    }
  }, [settings.repeat, playerState.currentTrackId, engineSeek, play, next]);

  useEffect(() => {
    handleEndedRef.current = handleEnded;
  }, [handleEnded]);

  const playNext = useCallback((trackId: string) => {
    if (!tracks.has(trackId)) return;
    setPlayerState(s => {
      const newQueue = [...s.queue];
      if (newQueue.length === 0) {
        return { ...s, queue: [trackId] };
      }
      const currentIndex = s.currentTrackId ? newQueue.indexOf(s.currentTrackId) : -1;
      if (newQueue[currentIndex + 1] === trackId) return s;
      newQueue.splice(currentIndex + 1, 0, trackId);
      return { ...s, queue: newQueue };
    });
  }, [tracks]);

  const seekRelative = useCallback((delta: number) => {
    playSound('click');
    const newTime = Math.max(0, Math.min(playerState.duration, playerState.currentTime + delta));
    seek(newTime);
  }, [playerState.currentTime, playerState.duration, seek, playSound]);

  const mediaSessionCallbacks = useRef({ play, pause, next, prev, seek });
  useEffect(() => {
    mediaSessionCallbacks.current = { play, pause, next, prev, seek };
  }, [play, pause, next, prev, seek]);

  // 保持 MediaSession 活跃
  useEffect(() => {
    if (!('mediaSession' in navigator) || !playerState.duration || !currentTrack) return;

    if (playerState.status === 'playing' || playerState.status === 'paused') {
      const interval = setInterval(() => {
        console.log('Updating MediaSession position state:', {
          status: playerState.status,
          position: playerState.currentTime,
          duration: playerState.duration,
        });
        navigator.mediaSession.setPositionState({
          duration: playerState.duration,
          playbackRate: 1,
          position: Math.min(playerState.currentTime, playerState.duration),
        });
      }, 5000); // 缩短到 5 秒，防止通知快速消失

      return () => clearInterval(interval);
    }
  }, [playerState.status, playerState.duration, playerState.currentTime, currentTrack]);

  // MediaSession 设置和动作处理器
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    if (currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album,
        artwork: currentTrack.coverUrl ? [{ src: currentTrack.coverUrl, sizes: '512x512', type: 'image/png' }] : [],
      });
    } else {
      navigator.mediaSession.metadata = null;
    }

    navigator.mediaSession.setActionHandler('play', () => {
      console.log('MediaSession play action triggered');
      mediaSessionCallbacks.current.play();
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      console.log('MediaSession pause action triggered');
      mediaSessionCallbacks.current.pause();
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      console.log('MediaSession nexttrack action triggered');
      mediaSessionCallbacks.current.next();
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      console.log('MediaSession previoustrack action triggered');
      mediaSessionCallbacks.current.prev();
    });
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (details.seekTime) {
        console.log('MediaSession seekto action triggered:', details.seekTime);
        mediaSessionCallbacks.current.seek(details.seekTime);
      }
    });

    return () => {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
      navigator.mediaSession.setActionHandler('seekto', null);
    };
  }, [currentTrack]);

  useEffect(() => {
    if ('mediaSession' in navigator) {
      console.log('Setting MediaSession playbackState:', playerState.status);
      if (playerState.status === 'playing') {
        navigator.mediaSession.playbackState = 'playing';
      } else if (playerState.status === 'paused') {
        navigator.mediaSession.playbackState = 'paused';
      } else {
        navigator.mediaSession.playbackState = 'none';
      }
    }
  }, [playerState.status]);

  useEffect(() => {
    if ('mediaSession' in navigator && navigator.mediaSession.metadata && playerState.duration > 0) {
      navigator.mediaSession.setPositionState({
        duration: playerState.duration,
        playbackRate: 1,
        position: Math.min(playerState.currentTime, playerState.duration),
      });
    }
  }, [playerState.currentTime, playerState.duration, playerState.status]);

  const value = {
    playerState,
    currentTrack,
    play,
    pause,
    stop,
    next,
    prev,
    seek,
    seekRelative,
    playNext,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = (): PlayerContextType => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};