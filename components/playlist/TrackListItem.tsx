import React from 'react';
import type { TrackMeta } from '../../types';
import { usePlaylist } from '../../app/providers/PlaylistProvider';
import { formatTime } from '../../lib/format';
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid';

interface TrackListItemProps {
  track: TrackMeta;
  index: number;
  isSelected: boolean;
  onSelect: (isSelected: boolean) => void;
  contextTrackIds: string[];
  isDragging: boolean;
  playlistContext: ReturnType<typeof usePlaylist>;
  playerContext: {
    play: (trackId?: string, context?: { trackIds: string[] }) => void;
    playNext: (trackId: string) => void;
  };
}

export const TrackListItem = ({ track, index, isSelected, onSelect, contextTrackIds, isDragging, playlistContext, playerContext }: TrackListItemProps) => {
  const { activeTrack, isPlaying } = playerContext;
  const isActive = activeTrack?.id === track.id;

  return (
    <div
      className={`group border-b border-gray-700/50 hover:bg-gray-700/40 ${isSelected ? 'bg-gray-700/60' : ''} ${isDragging ? 'opacity-50' : ''} md:table-row`}
    >
      <div className="md:table-cell w-4 p-4">
        <div className="flex items-center">
          <input
            id={`checkbox-table-search-${track.id}`}
            type="checkbox"
            className="w-4 h-4 text-wm-blue bg-gray-700 border-gray-600 rounded focus:ring-wm-blue"
            checked={isSelected}
            onChange={(e) => onSelect(e.target.checked)}
          />
          <label htmlFor={`checkbox-table-search-${track.id}`} className="sr-only">checkbox</label>
        </div>
      </div>
      <div className="md:table-cell px-2 py-2">
        <img src={track.coverUrl} alt={track.title} className="w-10 h-10 rounded-md object-cover" />
      </div>
      <div className="md:table-cell px-6 py-4 font-medium text-gray-400 whitespace-nowrap">
        {index + 1}
      </div>
      <div className="md:table-cell px-6 py-4 font-medium text-white whitespace-nowrap">
        <div className="flex items-center">
          <div className="mr-3">
            {isActive && isPlaying ? (
              <PauseIcon className="w-5 h-5 text-white" />
            ) : (
              <PlayIcon className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <div className="text-base font-semibold">{track.title}</div>
            <div className="text-sm text-gray-500">{track.artist}</div>
          </div>
        </div>
      </div>
      <div className="md:table-cell px-6 py-4">
        {track.album}
      </div>
      <div className="md:table-cell px-6 py-4">
        {formatTime(track.duration)}
      </div>
    </div>
  );
};