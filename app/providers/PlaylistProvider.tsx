
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { TrackMeta, Playlist } from '../../types';
import { uuidv4 } from '../../lib/uuid';

const TRACKS_KEY = 'wm:tracks:v1';
const PLAYLISTS_KEY = 'wm:playlists:v1';

interface PlaylistContextType {
  tracks: Map<string, TrackMeta>;
  playlists: Map<string, Playlist>;
  activePlaylistId: string;
  setActivePlaylistId: (id: string) => void;
  updateTrack: (updatedTrack: TrackMeta) => void;
  addTracks: (newTracks: TrackMeta[]) => void;
  createPlaylist: (name: string, trackIds?: string[]) => void;
  deletePlaylist: (playlistId: string) => void;
  addTracksToPlaylist: (playlistId: string, trackIds: string[]) => void;
  removeTracksFromPlaylist: (playlistId: string, trackIds: string[]) => void;
  updatePlaylist: (updatedPlaylist: Playlist) => void;
  clearAllData: () => void;
  refreshLibrary: () => Promise<void>;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(undefined);

export const PlaylistProvider = ({ children }: { children: ReactNode }) => {
  const [tracks, setTracks] = useState<Map<string, TrackMeta>>(new Map());
  const [playlists, setPlaylists] = useState<Map<string, Playlist>>(new Map());
  const [activePlaylistId, setActivePlaylistId] = useState<string>('all');
  
const refreshLibrary = useCallback(async () => {
  try {
    const response = await fetch(
      '/songs/songs.json', // ✅ now served from R2 via Vercel rewrites
      { cache: 'no-store' }
    );
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.statusText}`);
    }
    const remoteSongs: any[] = await response.json();

    const trackMap = new Map<string, TrackMeta>();
    let addedTime = Date.now();

    remoteSongs.forEach(song => {
      const track: TrackMeta = {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album || 'Unknown Album',
        duration: song.duration,
        sourceType: 'url',
        src: song.src,        // make sure this points to your /songs/*.mp3 in R2
        coverUrl: song.coverUrl, // likewise for /images if needed
        addedAt: addedTime++,
      };
      trackMap.set(track.id, track);
    });

    setTracks(trackMap);
  } catch (error) {
    console.error('Error refreshing remote songs:', error);
    throw error;
  }
}, []);


  useEffect(() => {
    const loadData = async () => {
        let loadedFromCache = false;
        try {
            // Try to load from cache first for speed
            const storedTracks = localStorage.getItem(TRACKS_KEY);
            if (storedTracks) {
                const initialTracks = JSON.parse(storedTracks);
                if (initialTracks.length > 0) {
                    const trackMap = new Map<string, TrackMeta>();
                    initialTracks.forEach((track: TrackMeta) => trackMap.set(track.id, track));
                    setTracks(trackMap);
                    loadedFromCache = true;
                }
            }
            
            const storedPlaylists = localStorage.getItem(PLAYLISTS_KEY);
            if (storedPlaylists) {
                const initialPlaylists = JSON.parse(storedPlaylists);
                const playlistMap = new Map<string, Playlist>();
                initialPlaylists.forEach((playlist: Playlist) => playlistMap.set(playlist.id, playlist));
                setPlaylists(playlistMap);
            }
        } catch (e) {
            console.error("Error loading data from localStorage", e);
        }

        try {
            await refreshLibrary();
        } catch (error) {
            if (!loadedFromCache) {
                console.error("Failed to load tracks from both cache and network.");
            }
        }
    };
    loadData();
  }, [refreshLibrary]);

  useEffect(() => {
    try {
      const tracksArray = Array.from(tracks.values());
      if (tracksArray.length > 0) {
        localStorage.setItem(TRACKS_KEY, JSON.stringify(tracksArray));
      }
    } catch (error) {
      console.error('Error saving tracks to localStorage:', error);
    }
  }, [tracks]);

  useEffect(() => {
    try {
      const playlistsArray = Array.from(playlists.values());
      localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlistsArray));
    } catch (error) {
      console.error('Error saving playlists to localStorage:', error);
    }
  }, [playlists]);

  const updateTrack = useCallback((updatedTrack: TrackMeta) => {
    setTracks(prevTracks => {
      const newMap = new Map(prevTracks);
      newMap.set(updatedTrack.id, updatedTrack);
      return newMap;
    });
  }, []);
  
  // FIX: Implement the `addTracks` function to add new tracks to the library.
  const addTracks = useCallback((newTracks: TrackMeta[]) => {
    setTracks(prevTracks => {
      const newMap = new Map(prevTracks);
      newTracks.forEach(track => {
        newMap.set(track.id, track);
      });
      return newMap;
    });
  }, []);

  const createPlaylist = useCallback((name: string, trackIds: string[] = []) => {
    const newPlaylist: Playlist = {
      id: uuidv4(),
      name,
      trackIds,
      description: '',
      createdAt: Date.now(),
    };
    setPlaylists(p => new Map(p).set(newPlaylist.id, newPlaylist));
    setActivePlaylistId(newPlaylist.id);
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists(p => {
        const newMap = new Map(p);
        newMap.delete(playlistId);
        return newMap;
    });
    if (activePlaylistId === playlistId) {
        setActivePlaylistId('all');
    }
  }, [activePlaylistId]);

  const addTracksToPlaylist = useCallback((playlistId: string, trackIds: string[]) => {
    setPlaylists(p => {
        const newMap = new Map(p);
        const playlist = newMap.get(playlistId);
        if (playlist) {
            const tracksToAdd = trackIds.filter(id => !playlist.trackIds.includes(id));
            playlist.trackIds.push(...tracksToAdd);
        }
        return newMap;
    });
  }, []);

  const removeTracksFromPlaylist = useCallback((playlistId: string, trackIds: string[]) => {
    setPlaylists(p => {
        const newMap = new Map(p);
        const playlist = newMap.get(playlistId);
        if (playlist) {
            playlist.trackIds = playlist.trackIds.filter(id => !trackIds.includes(id));
        }
        return newMap;
    });
  }, []);
  
  const updatePlaylist = useCallback((updatedPlaylist: Playlist) => {
    setPlaylists(p => new Map(p).set(updatedPlaylist.id, updatedPlaylist));
  }, []);
  
  const clearAllData = useCallback(() => {
    localStorage.removeItem(PLAYLISTS_KEY);

    setPlaylists(new Map());
    setActivePlaylistId('all');
  }, []);

  const value = {
    tracks,
    playlists,
    activePlaylistId,
    setActivePlaylistId,
    updateTrack,
    addTracks,
    createPlaylist,
    deletePlaylist,
    addTracksToPlaylist,
    removeTracksFromPlaylist,
    updatePlaylist,
    clearAllData,
    refreshLibrary,
  };

  return (
    <PlaylistContext.Provider value={value}>
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylist = (): PlaylistContextType => {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error('usePlaylist must be used within a PlaylistProvider');
  }
  return context;
};
