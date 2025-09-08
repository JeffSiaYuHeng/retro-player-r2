import React, { useState, useRef, useCallback } from 'react';
import type { TrackMeta } from '../../types';
import { usePlaylist } from '../../app/providers/PlaylistProvider';
import { TrackListItem } from './TrackListItem';

interface TrackListProps {
  trackOrder: string[];
  contextTrackIds: string[];
  selectedTracks: Set<string>;
  onSelectTrack: (trackId: string, isSelected: boolean) => void;
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setTrackOrder: (newOrder: string[]) => void;
  isDraggable: boolean;
  playlistContext: ReturnType<typeof usePlaylist>;
  playerContext: {
    play: (trackId?: string, context?: { trackIds: string[] }) => void;
    playNext: (trackId: string) => void;
  };
}

export const TrackList = ({
  trackOrder,
  contextTrackIds,
  selectedTracks,
  onSelectTrack,
  onSelectAll,
  setTrackOrder,
  isDraggable,
  playlistContext,
  playerContext
}: TrackListProps) => {
  const { tracks } = playlistContext;
  const isAllSelected = trackOrder.length > 0 && selectedTracks.size === trackOrder.length;

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleDragStart = (e: React.DragEvent<HTMLTableRowElement>, position: number) => {
    dragItem.current = position;
    setDragging(true);
    const target = e.currentTarget;
    setTimeout(() => { target.style.opacity = '0.5' }, 0);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLTableRowElement>, position: number) => {
    dragOverItem.current = position;
  };

  const handleDragEnd = (e: React.DragEvent<HTMLTableRowElement>) => {
    e.currentTarget.style.opacity = '1';
    setDragging(false);
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDrop = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;

    const newTrackOrder = [...trackOrder];
    const dragItemContent = newTrackOrder[dragItem.current];
    newTrackOrder.splice(dragItem.current, 1);
    newTrackOrder.splice(dragOverItem.current, 0, dragItemContent);
    setTrackOrder(newTrackOrder);
  };

  const handleDragOver = (e: React.DragEvent<HTMLTableRowElement>) => {
    e.preventDefault();
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left md:table">
        <thead className="hidden md:table-header-group text-xs text-gray-400 uppercase bg-gray-700/50">
          <tr>
            <th scope="col" className="p-4">
              <div className="flex items-center">
                <input
                  id="checkbox-all"
                  type="checkbox"
                  className="w-4 h-4 text-wm-blue bg-gray-700 border-gray-600 rounded focus:ring-wm-blue"
                  checked={isAllSelected}
                  onChange={onSelectAll}
                />
                <label htmlFor="checkbox-all" className="sr-only">checkbox</label>
              </div>
            </th>
            <th scope="col" className="px-2 py-3 w-12">Cover</th>
            <th scope="col" className="px-6 py-3">#</th>
            <th scope="col" className="px-6 py-3">Title</th>
            <th scope="col" className="px-6 py-3">Artist</th>
            <th scope="col" className="px-6 py-3">Album</th>
            <th scope="col" className="px-6 py-3">Duration</th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {trackOrder.map((trackId, index) => {
            const track = tracks.get(trackId);
            if (!track) return null;
            return (
              <TrackListItem
                key={track.id}
                track={track}
                index={index}
                isSelected={selectedTracks.has(track.id)}
                onSelect={(isSelected) => onSelectTrack(track.id, isSelected)}
                contextTrackIds={contextTrackIds}
                isDraggable={isDraggable}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={(e) => handleDragEnter(e, index)}
                onDragEnd={handleDragEnd}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                isDragging={dragging && dragItem.current === index}
                playlistContext={playlistContext}
                playerContext={playerContext}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
};