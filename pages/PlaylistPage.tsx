import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { usePlaylist } from '../app/providers/PlaylistProvider';
import { usePlayer } from '../app/providers/PlayerProvider';
import { TrackList } from '../components/playlist/TrackList';
import type { Playlist, TrackMeta } from '../types';
import { Icon } from '../components/common/Icon';
import { MiniPlayer } from '../components/player/MiniPlayer';
import { formatTime } from '../lib/format';
import { PlayIcon, PauseIcon, ListBulletIcon, PlusIcon, EllipsisHorizontalIcon, TrashIcon, ArrowLeftCircleIcon } from "@heroicons/react/24/outline";

type ViewMode = 'overview' | 'playlist';

export default function PlaylistPage() {
  const playlistContext = usePlaylist();
  const {
    tracks,
    playlists,
    activePlaylistId,
    updatePlaylist,
    addTracksToPlaylist,
    removeTracksFromPlaylist,
    setActivePlaylistId,
    deletePlaylist,
  } = playlistContext;
  const { play, playNext } = usePlayer();

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTracks, setSelectedTracks] = useState<Set<string>>(new Set());

  const [isRenamingTitle, setIsRenamingTitle] = useState(false);
  const [renameTitleValue, setRenameTitleValue] = useState('');

  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editDescValue, setEditDescValue] = useState('');

  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  const [isBulkAddToOpen, setIsBulkAddToOpen] = useState(false);
  const bulkAddRef = useRef<HTMLDivElement>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Create "All Songs" playlist object
  const allSongsPlaylist = useMemo(() => {
    const sortedTracks = Array.from(tracks.values()).sort((a, b) => a.addedAt - b.addedAt).map(t => t.id);
    return {
      id: 'all',
      name: 'All Songs',
      trackIds: sortedTracks,
      description: 'All the music in your library.',
      createdAt: 0
    };
  }, [tracks]);

  // Get all playlists including "All Songs" at the top
  const allPlaylistsForOverview = useMemo(() => {
    const userPlaylists = Array.from(playlists.values()).sort((a, b) => b.createdAt - a.createdAt);
    return [allSongsPlaylist, ...userPlaylists];
  }, [allSongsPlaylist, playlists]);

  // Get current selected playlist
  const currentPlaylist = useMemo(() => {
    if (selectedPlaylistId === 'all') {
      return allSongsPlaylist;
    }
    return playlists.get(selectedPlaylistId);
  }, [selectedPlaylistId, allSongsPlaylist, playlists]);

  // Calculate playlist duration
  const playlistDuration = useMemo(() => {
    return currentPlaylist?.trackIds.reduce((sum, trackId) => {
      const track = tracks.get(trackId);
      return sum + (track?.duration || 0);
    }, 0) || 0;
  }, [currentPlaylist, tracks]);

  // Handle playlist card click
  const handlePlaylistClick = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setActivePlaylistId(playlistId);
    setViewMode('playlist');
    setSelectedTracks(new Set());
    setSearchTerm('');
  };

  // Handle back to overview
  const handleBackToOverview = () => {
    setViewMode('overview');
    setSelectedTracks(new Set());
    setSearchTerm('');
    setIsRenamingTitle(false);
    setIsEditingDesc(false);
  };

  // Create new playlist
  const handleCreatePlaylist = () => {
    const newPlaylist = playlistContext.createPlaylist('New Playlist');
    if (newPlaylist) {
      handlePlaylistClick(newPlaylist.id);
    }
  };

  // Delete playlist with confirmation
  const handleDeletePlaylist = (playlistId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    if (showDeleteConfirm === playlistId) {
      deletePlaylist(playlistId);
      setShowDeleteConfirm(null);
      if (selectedPlaylistId === playlistId) {
        setViewMode('overview');
        setSelectedPlaylistId('all');
      }
    } else {
      setShowDeleteConfirm(playlistId);
      // Auto-hide confirmation after 3 seconds
      setTimeout(() => {
        setShowDeleteConfirm(null);
      }, 3000);
    }
  };

  // Get playlist cover image
  const getPlaylistCover = (playlist: typeof allSongsPlaylist | Playlist) => {
    const firstTrackId = playlist.trackIds[0];
    const firstTrack = firstTrackId ? tracks.get(firstTrackId) : undefined;
    return firstTrack?.coverUrl || null;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (bulkAddRef.current && !bulkAddRef.current.contains(event.target as Node)) {
        setIsBulkAddToOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currentPlaylist) {
      const cover = getPlaylistCover(currentPlaylist);
      setCoverUrl(cover);
    }
  }, [currentPlaylist, tracks]);

  const filteredTrackOrder = useMemo(() => {
    const order = currentPlaylist?.trackIds || [];
    if (!searchTerm.trim()) {
      return order;
    }
    const lowercasedFilter = searchTerm.toLowerCase();
    return order.filter(id => {
      const track = tracks.get(id);
      return track && (
        track.title.toLowerCase().includes(lowercasedFilter) ||
        track.artist?.toLowerCase().includes(lowercasedFilter) ||
        track.album?.toLowerCase().includes(lowercasedFilter)
      );
    });
  }, [searchTerm, currentPlaylist, tracks]);

  const handleSelectTrack = (trackId: string, isSelected: boolean) => {
    setSelectedTracks(prev => {
      const newSet = new Set(prev);
      if (isSelected) newSet.add(trackId);
      else newSet.delete(trackId);
      return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedTracks(new Set(filteredTrackOrder));
    else setSelectedTracks(new Set());
  };

  const handleRenameTitleStart = () => {
    if (currentPlaylist && selectedPlaylistId !== 'all') {
      setRenameTitleValue(currentPlaylist.name);
      setIsRenamingTitle(true);
    }
  };

  const handleRenameTitleCommit = () => {
    if (isRenamingTitle && currentPlaylist && selectedPlaylistId !== 'all' && renameTitleValue.trim() && renameTitleValue !== currentPlaylist.name) {
      updatePlaylist({ ...(currentPlaylist as Playlist), name: renameTitleValue.trim() });
    }
    setIsRenamingTitle(false);
  };

  const handleEditDescStart = () => {
    if (currentPlaylist && selectedPlaylistId !== 'all') {
      setEditDescValue(currentPlaylist.description || '');
      setIsEditingDesc(true);
    }
  };

  const handleEditDescCommit = () => {
    if (isEditingDesc && currentPlaylist && selectedPlaylistId !== 'all') {
      updatePlaylist({ ...(currentPlaylist as Playlist), description: editDescValue.trim() });
    }
    setIsEditingDesc(false);
  };

  const handlePlayPlaylist = (playlist?: typeof allSongsPlaylist | Playlist) => {
    const playlistToPlay = playlist || currentPlaylist;
    if (playlistToPlay && playlistToPlay.trackIds.length > 0) {
      play(playlistToPlay.trackIds[0], { trackIds: playlistToPlay.trackIds });
    }
  };

  const handleBulkRemove = () => {
    if (selectedTracks.size === 0 || selectedPlaylistId === 'all') return;
    const trackIds = Array.from(selectedTracks);
    removeTracksFromPlaylist(selectedPlaylistId, trackIds);
    setSelectedTracks(new Set());
  };

  const handleBulkAddToPlaylist = (playlistId: string) => {
    if (selectedTracks.size === 0) return;
    addTracksToPlaylist(playlistId, Array.from(selectedTracks));
    setIsBulkAddToOpen(false);
    setSelectedTracks(new Set());
  };

  // Overview Mode - Show all playlists in a grid for desktop, list for mobile
  if (viewMode === 'overview') {
    return (
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 h-full">
        <main className="bg-gray-800 rounded-xl shadow-2xl p-3 sm:p-6 overflow-y-auto h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Your Library</h1>
              <p className="text-sm text-gray-400 mt-1">
                {playlists.size + 1} playlist{playlists.size !== 0 ? 's' : ''} • {tracks.size} song{tracks.size !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleCreatePlaylist}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--wm-accent)] text-[var(--wm-secondary)] rounded-full font-semibold hover:scale-105 transition-transform"
              >
                <PlusIcon className="w-5 h-5" />
                <span className="hidden sm:inline">Create Playlist</span>
              </button>
            </div>
          </div>

          {/* Mobile List View */}
          <div className="block sm:hidden space-y-3">
            {allPlaylistsForOverview.map((playlist) => {
              const cover = getPlaylistCover(playlist);
              const isDeleting = showDeleteConfirm === playlist.id;
              return (
                <div
                  key={playlist.id}
                  className="bg-gray-700/50 p-4 rounded-lg hover:bg-gray-700 transition-all duration-200 cursor-pointer flex items-center gap-4"
                  onClick={() => !isDeleting && handlePlaylistClick(playlist.id)}
                >
                  {/* Cover Image */}
                  <div className="w-16 h-16 bg-gray-600 rounded-md shadow-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    {cover ? (
                      <img
                        src={cover}
                        alt={`${playlist.name} cover`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ListBulletIcon className="w-8 h-8 text-gray-400" />
                    )}
                  </div>

                  {/* Playlist Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate" title={playlist.name}>
                      {playlist.name}
                    </h3>
                    <p className="text-sm text-gray-400 truncate" title={playlist.description}>
                      {playlist.description || 'No description'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {playlist.trackIds.length} song{playlist.trackIds.length !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 flex-shrink-0">

                    {/* Delete Button - Only show for user-created playlists */}
                    {playlist.id !== 'all' && (
                      <button
                        onClick={(e) => handleDeletePlaylist(playlist.id, e)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${isDeleting
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-gray-600 text-gray-300 hover:bg-red-600 hover:text-white'
                          }`}
                        title={isDeleting ? 'Tap again to confirm delete' : 'Delete playlist'}
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>

                    )}

                  </div>
                </div>
              );
            })}

            {/* Create New Playlist Card - Mobile */}
            <div
              onClick={handleCreatePlaylist}
              className="bg-gray-700/30 border-2 border-dashed border-gray-600 p-4 rounded-lg hover:border-[var(--wm-accent)] hover:bg-gray-700/50 transition-all duration-200 cursor-pointer flex items-center justify-center gap-4"
            >
              <PlusIcon className="w-8 h-8 text-gray-400" />
              <span className="text-gray-400 font-medium">Create New Playlist</span>
            </div>
          </div>

          {/* Desktop Grid View */}
          <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {allPlaylistsForOverview.map((playlist) => {
              const cover = getPlaylistCover(playlist);
              const isDeleting = showDeleteConfirm === playlist.id;
              return (
                <div
                  key={playlist.id}
                  className="group bg-gray-700/50 p-4 rounded-lg hover:bg-gray-700 transition-all duration-200 cursor-pointer relative"
                  onClick={() => !isDeleting && handlePlaylistClick(playlist.id)}
                >
                  {/* Delete Button - Only show for user-created playlists */}
                  {playlist.id !== 'all' && (
                    <button
                      onClick={(e) => handleDeletePlaylist(playlist.id, e)}
                      className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${isDeleting
                        ? 'bg-red-600 text-white opacity-100 animate-pulse'
                        : 'bg-gray-900/80 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-red-600 hover:text-white'
                        }`}
                      title={isDeleting ? 'Click again to confirm delete' : 'Delete playlist'}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}

                  {/* Cover Image */}
                  <div className="relative mb-3">
                    <div className="w-full aspect-square bg-gray-600 rounded-md shadow-lg flex items-center justify-center overflow-hidden">
                      {cover ? (
                        <img
                          src={cover}
                          alt={`${playlist.name} cover`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ListBulletIcon className="w-12 h-12 text-gray-400" />
                      )}
                    </div>

                    {/* Play Button Overlay */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayPlaylist(playlist);
                      }}
                      className="absolute bottom-2 right-2 w-10 h-10 bg-[var(--wm-accent)] text-[var(--wm-secondary)] rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:scale-105 transition-all duration-200 shadow-lg"
                    >
                      <PlayIcon className="w-5 h-5 ml-0.5" />
                    </button>
                  </div>

                  {/* Playlist Info */}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white truncate mb-1" title={playlist.name}>
                      {playlist.name}
                    </h3>
                    <p className="text-sm text-gray-400 truncate mb-2" title={playlist.description}>
                      {playlist.description || 'No description'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {playlist.trackIds.length} song{playlist.trackIds.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Create New Playlist Card - Desktop */}
            <div
              onClick={handleCreatePlaylist}
              className="group bg-gray-700/30 border-2 border-dashed border-gray-600 p-4 rounded-lg hover:border-[var(--wm-accent)] hover:bg-gray-700/50 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center text-center min-h-[200px]"
            >
              <PlusIcon className="w-12 h-12 text-gray-400 group-hover:text-[var(--wm-accent)] mb-2" />
              <span className="text-gray-400 group-hover:text-white font-medium">Create New Playlist</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Playlist Mode - Show individual playlist details and tracks
  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-2 sm:py-6 h-full">
      <main className={`bg-gray-800 rounded-xl shadow-2xl p-3 sm:p-6 overflow-y-auto h-full relative ${selectedTracks.size > 0 ? 'pb-24' : ''}`}>
        {/* Back Button */}
        {/* Playlist Header */}
        <div className="flex flex-row items-start justify-between gap-4 sm:gap-6 mb-6">
          {/* Cover */}
          <div className="flex-shrink-0 w-24 h-24 sm:w-48 sm:h-48 bg-gray-700 rounded-md shadow-lg flex items-center justify-center">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt="Playlist cover"
                className="w-full h-full object-cover rounded-md"
              />
            ) : (
              <ListBulletIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-500" />
            )}
          </div>

          {/* Title + Description + Delete Button */}
          <div className="flex-grow flex flex-col justify-end min-w-0 h-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-gray-400">Playlist</span>

                                <div>
                    <button
                      onClick={handleBackToOverview}
                      className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                      <ArrowLeftCircleIcon className="w-5 h-5" />
                      <span className="text-sm">Back to Library</span>
                    </button>
                  </div>
            </div>

            {isRenamingTitle ? (
              <input
                type="text"
                value={renameTitleValue}
                onChange={(e) => setRenameTitleValue(e.target.value)}
                onBlur={handleRenameTitleCommit}
                onKeyDown={(e) =>
                  e.key === "Enter"
                    ? handleRenameTitleCommit()
                    : e.key === "Escape" && setIsRenamingTitle(false)
                }
                className="text-2xl sm:text-5xl font-bold bg-gray-900 border border-gray-700 rounded-md px-2 -ml-2 w-full focus:ring-wm-accent focus:border-wm-accent"
                autoFocus
              />
            ) : (
              <div className="flex items-center gap-3">
                <h1
                  className="text-2xl sm:text-5xl font-bold text-white truncate cursor-pointer"
                  title={currentPlaylist?.name}
                  onClick={handleRenameTitleStart}
                >
                  {currentPlaylist?.name || "Playlist"}
                </h1>
                {selectedPlaylistId !== "all" && (
                  <button
                    onClick={handleRenameTitleStart}
                    title="Rename playlist"
                    className="text-gray-400 hover:text-white flex-shrink-0"
                  >
                    <Icon name="edit" className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}

            {isEditingDesc ? (
              <textarea
                value={editDescValue}
                onChange={(e) => setEditDescValue(e.target.value)}
                onBlur={handleEditDescCommit}
                onKeyDown={(e) =>
                  e.key === "Enter" && !e.shiftKey && handleEditDescCommit()
                }
                className="text-sm text-gray-300 mt-2 bg-gray-900 border border-gray-700 rounded-md px-2 py-1 w-full focus:ring-wm-accent focus:border-wm-accent"
                rows={2}
                placeholder="Add an optional description"
                autoFocus
              />
            ) : (
              <p
                className="text-sm text-gray-400 mt-2 cursor-pointer hover:text-white truncate"
                onClick={handleEditDescStart}
              >
                {currentPlaylist?.description || "No description."}
              </p>
            )}

            <div className="text-xs text-gray-500 mt-2 font-semibold">
              <span>{currentPlaylist?.trackIds.length || 0} songs, </span>
              <span>{formatTime(playlistDuration)}</span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mb-4">
          <div className="flex items-center gap-4">

            <input
              type="search"
              placeholder="Search in playlist..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-gray-900 border border-gray-700 rounded-md px-4 py-2 text-sm focus:ring-wm-accent focus:border-wm-accent"
            />
          </div>
        </div>

        {/* Track list */}
        {filteredTrackOrder.length > 0 ? (
          <TrackList
            trackOrder={filteredTrackOrder}
            contextTrackIds={currentPlaylist?.trackIds || []}
            selectedTracks={selectedTracks}
            onSelectTrack={handleSelectTrack}
            onSelectAll={handleSelectAll}
            setTrackOrder={(newOrder) => updatePlaylist({ ...(currentPlaylist as Playlist), trackIds: newOrder })}
            isDraggable={selectedPlaylistId !== 'all'}
            playlistContext={playlistContext}
            playerContext={{ play, playNext }}
          />
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-400">{tracks.size === 0 ? "Loading library..." : "This playlist is empty."}</p>
            <p className="text-gray-500 mt-2">{tracks.size === 0 ? "Please wait or check your connection." : "Add songs from your library."}</p>
          </div>
        )}

        {/* Bulk Action Bar */}
        {selectedTracks.size > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-[var(--header-bg)] rounded-t-xl shadow-2xl p-3 flex items-center justify-between z-50 border-t border-black/30">
            <span className="text-xs sm:text-sm font-bold text-gray-300">{selectedTracks.size} selected</span>
            <div className="flex items-center gap-2 relative" ref={bulkAddRef}>
              <button
                onClick={() => setIsBulkAddToOpen(p => !p)}
                className="flex items-center px-3 py-1.5 bg-gray-700 text-white rounded-md hover:bg-gray-600 text-xs sm:text-sm font-semibold"
              >
                <Icon name="playlist-add" className="w-5 h-5 mr-2" />
                Add to...
              </button>
              {isBulkAddToOpen && (
                <div className="absolute bottom-full right-0 mb-2 w-56 bg-gray-900 border border-gray-700 rounded-md shadow-lg text-sm max-h-48 overflow-y-auto">
                  {Array.from(playlists.values()).map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleBulkAddToPlaylist(p.id)}
                      className="block w-full text-left px-3 py-2 text-gray-200 hover:bg-gray-700 truncate"
                    >
                      {p.name}
                    </button>
                  ))}
                  {playlists.size === 0 && <span className="block px-3 py-2 text-gray-500">No playlists</span>}
                </div>
              )}
              {selectedPlaylistId !== "all" && (
                <button
                  onClick={handleBulkRemove}
                  className="flex items-center px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 text-xs sm:text-sm font-semibold"
                  title="Remove from playlist"
                >
                  <Icon name="trash" className="w-5 h-5 mr-2" />
                  Remove
                </button>
              )}
            </div>
          </div>
        )}
      </main>
      <MiniPlayer />
    </div>
  );
}