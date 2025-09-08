import React, { useState, useRef } from 'react';
import type { TrackMeta } from '../../types';
import { usePlaylist } from '../../app/providers/PlaylistProvider';
import { TrackListItem } from './TrackListItem';
import { FixedSizeList } from "react-window";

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

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragItem.current = position;
    setDragging(true);
    const target = e.currentTarget;
    setTimeout(() => { target.style.opacity = '0.5' }, 0);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, position: number) => {
    dragOverItem.current = position;
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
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

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }

  const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const trackId = trackOrder[index];
    const track = tracks.get(trackId);
    if (!track) return null;
    return (
      <div
        style={style}
        onDragStart={(e) => handleDragStart(e, index)}
        onDragEnter={(e) => handleDragEnter(e, index)}
        onDragEnd={handleDragEnd}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        draggable={isDraggable}
      >
        <TrackListItem
          track={track}
          index={index}
          isSelected={selectedTracks.has(track.id)}
          onSelect={(isSelected) => onSelectTrack(track.id, isSelected)}
          contextTrackIds={contextTrackIds}
          isDragging={dragging && dragItem.current === index}
          playlistContext={playlistContext}
          playerContext={playerContext}
        />
      </div>
    );
  };

  return (
    <div className="overflow-x-auto">
        <div className="hidden md:grid md:grid-cols-12 text-xs text-gray-400 uppercase bg-gray-700/50 px-4 py-2">
            <div className="md:col-span-1 flex items-center">
              <input
                id="checkbox-all"
                type="checkbox"
                className="w-4 h-4 text-wm-blue bg-gray-700 border-gray-600 rounded focus:ring-wm-blue"
                checked={isAllSelected}
                onChange={onSelectAll}
              />
              <label htmlFor="checkbox-all" className="sr-only">checkbox</label>
            </div>
            <div className="md:col-span-1">Cover</div>
            <div className="md:col-span-1">#</div>
            <div className="md:col-span-3">Title</div>
            <div className="md:col-span-2">Artist</div>
            <div className="md:col-span-2">Album</div>
            <div className="md:col-span-2">Duration</div>
        </div>
        <List
          height={400}
          itemCount={trackOrder.length}
          itemSize={68}
          width={'100%'}
        >
          {Row}
        </List>
    </div>
  );
};

