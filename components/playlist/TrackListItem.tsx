import React, { useState } from 'react';
import type { TrackMeta } from '@/types';
import { usePlayer } from '@/app/providers/PlayerProvider';
import { Icon } from '@/components/common/Icon';
import { formatTime } from '@/lib/format';
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid';
import { usePlaylist } from '@/app/providers/PlaylistProvider';

interface TrackListItemProps {
  track: TrackMeta;
  index: number;
  isSelected: boolean;
  onSelect: (isSelected: boolean) => void;
  contextTrackIds: string[];
}

export const TrackListItem = ({
  track,
  index,
  isSelected,
  onSelect,
  contextTrackIds,
}: TrackListItemProps) => {
  const { play, pause, playerState } = usePlayer();
  const [imageError, setImageError] = useState(false);

  const isCurrent = playerState.currentTrackId === track.id;
  const isPlaying = isCurrent && playerState.status === 'playing';

  const handlePlayToggle = () => {
    if (isPlaying) {
      // 正在播放 → 暂停
      pause?.();
    } else {
      // 否则播放
      play(track.id, { trackIds: contextTrackIds });
    }
  };



  const handleImageError = () => setImageError(true);
  const { playlists, addTracksToPlaylist } = usePlaylist();

  // Fallback to a default cover if no coverUrl or image fails to load
  const coverImage = track.coverUrl && !imageError ? track.coverUrl : '/default-cover.png';

  return (
    <tr
      className={`relative block w-full mb-2 rounded-lg shadow-md md:table-row md:mb-0 md:shadow-none transition-colors group
    ${isPlaying
          ? "bg-wm-blue/30 border border-[var(--wm-accent)]" // playing
          : "bg-gray-700/50 md:hover:bg-gray-700/80" // not playing
        }
  `}
    >


      {/* --- MOBILE CARD VIEW --- */}
      <td className="p-3 md:hidden w-full" colSpan={6}>
        <div className="flex items-center overflow-hidden w-[82vw] mx-auto">
          {/* Cover Image with Play/Pause Button */}
          <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-600 flex-shrink-0">
            <img
              src={coverImage}
              alt={`${track.title} cover`}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
            <button
              onClick={handlePlayToggle}
              className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 rounded-md transition"
            >
              {isPlaying ? (
                <PauseIcon className="w-5 h-5 text-white" />
              ) : (
                <PlayIcon className="w-5 h-5 text-white" />
              )}

            </button>
          </div>

          {/* Track info */}
          <div className="w-full min-w-0 overflow-hidden ml-3">
            <p className={`font-bold text-white ${isCurrent ? 'text-wm-accent' : ''} line-clamp-2`}>
              {track.title}
            </p>
            <p className="text-sm text-gray-400 truncate">{track.artist || 'Unknown Artist'}</p>
            <p className="text-xs text-gray-500 truncate">#{index + 1}</p>
          </div>
          {/* Checkbox for selecting track */}
          <div className="flex-shrink-0 mr-3">
            <input
              id={`mobile-checkbox-${track.id}`}
              type="checkbox"
              className="w-5 h-5 text-wm-blue bg-gray-700 border-gray-600 rounded focus:ring-wm-blue"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
            />
            <label htmlFor={`mobile-checkbox-${track.id}`} className="sr-only">
              select track
            </label>
          </div>

        </div>

        {/* Duration + Playlist Menu */}
        <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-600/50 relative">
          <span className="text-sm text-gray-400 font-mono">
            {track.duration ? formatTime(track.duration) : '--:--'}
          </span>
        </div>
      </td>


      {/* --- DESKTOP TABLE ROW VIEW --- */}
      {/* Checkbox column */}
      <td className="hidden md:table-cell w-4 p-4">
        <div className="flex items-center">
          <input
            id={`desktop-checkbox-${track.id}`}
            type="checkbox"
            className="w-4 h-4 text-wm-blue bg-gray-700 border-gray-600 rounded focus:ring-wm-blue"
            checked={isSelected}
            onChange={(e) => onSelect(e.target.checked)}
          />
          <label
            htmlFor={`desktop-checkbox-${track.id}`}
            className="sr-only"
          >
            checkbox
          </label>
        </div>
      </td>

      {/* Cover Image column for desktop */}
      <td className="hidden md:table-cell px-4 py-3 w-12">
        <div className="relative w-10 h-10 rounded-md overflow-hidden bg-gray-600">
          <img
            src={coverImage}
            alt={`${track.title} cover`}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
          <button
            onClick={handlePlayToggle}
            className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 rounded-md transition"
          >
            {isCurrent ? (
              isPlaying ? (
                <PauseIcon className="w-5 h-5 text-white" />
              ) : (
                <PlayIcon className="w-5 h-5 text-white" />
              )
            ) : (
              <PlayIcon className="w-5 h-5 text-white" />
            )}

          </button>
        </div>

      </td>

      {/* Index / Play button column */}
      <td className="hidden md:table-cell px-6 py-4">
        <div className="w-8 text-center relative">
          <span>
            {index + 1}
          </span>
        </div>
      </td>

      {/* Title + Artist column */}
      <th
        scope="row"
        className="hidden md:table-cell px-6 py-4 font-medium whitespace-normal max-w-xs"
      >
        <div className="flex flex-col">
          <span className={isCurrent ? 'text-wm-accent break-words' : 'text-white break-words'}>
            {track.title}
          </span>
        </div>
      </th>


      {/* artist column */}
      <td className="hidden md:table-cell px-6 py-4 text-gray-400">
        {track.artist || '---'}
      </td>

      {/* Album column */}
      <td className="hidden md:table-cell px-6 py-4 text-gray-400">
        {track.album || '---'}
      </td>



      {/* Duration column */}
      <td className="hidden md:table-cell px-6 py-4 text-gray-400">
        {track.duration ? formatTime(track.duration) : '--:--'}
      </td>
    </tr>
  );
};