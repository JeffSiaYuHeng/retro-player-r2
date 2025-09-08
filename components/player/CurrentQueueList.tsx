import React, { useMemo, useCallback } from 'react';
import { usePlayer } from '../../app/providers/PlayerProvider';
import { usePlaylist } from '../../app/providers/PlaylistProvider';
import { Icon } from '../common/Icon';
import type { TrackMeta } from '../../types';

interface QueueItemProps {
    track: TrackMeta;
    isCurrent: boolean;
    isPlaying: boolean;
    onPlay: () => void;
    position: number;
    totalItems: number;
}

const QueueItem = React.memo<QueueItemProps>(({
    track,
    isCurrent,
    isPlaying,
    onPlay,
    position,
    totalItems
}) => {
    const handleClick = useCallback(() => {
        onPlay();
    }, [onPlay]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    }, [handleClick]);

    const statusIcon = useMemo(() => {
        if (!isCurrent) return null;

        const iconName = isPlaying ? "volume-high" : "play";
        const ariaLabel = isPlaying ? "Now Playing" : "Current Track";

        return (
            <div className="ml-3 flex-shrink-0" aria-label={ariaLabel}>
                <Icon
                    name={iconName}
                    className={`w-5 h-5 text-[var(--wm-accent)] transition-all duration-200 ${isPlaying ? 'animate-pulse' : ''
                        }`}
                />
            </div>
        );
    }, [isCurrent, isPlaying]);

    const itemClasses = useMemo(() => {
        const baseClasses = "flex items-center p-2 rounded-md cursor-pointer group transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--wm-accent)]/50";
        const stateClasses = isCurrent
            ? 'bg-[var(--wm-accent)]/20 shadow-sm border border-[var(--wm-accent)]/30'
            : 'hover:bg-white/10 focus:bg-white/10';
        return `${baseClasses} ${stateClasses}`;
    }, [isCurrent]);

    return (
        <li
            className={itemClasses}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Play ${track.title}, by ${track.artist || 'Unknown Artist'}, track ${position} of ${totalItems} in queue`}
            aria-current={isCurrent ? "true" : undefined}
        >
            {/* Position Indicator */}
            <div className="flex-shrink-0 w-8 text-center mr-2">
                <span className={`text-xs font-mono transition-colors duration-200 ${isCurrent ? 'text-[var(--wm-accent)] font-bold' : 'text-gray-500'
                    }`}>
                    {position}
                </span>
            </div>

            {/* Cover Art */}
            <div className="flex-shrink-0 w-10 h-10 bg-gray-900 rounded-md flex items-center justify-center mr-3 overflow-hidden shadow-sm">
                {track.coverUrl ? (
                    <img
                        src={track.coverUrl}
                        alt={`${track.title} album art`}
                        className="w-full h-full object-cover rounded-md transition-transform duration-200 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <Icon
                        name="musical-note"
                        className="w-6 h-6 text-gray-500 transition-colors duration-200 group-hover:text-gray-400"
                    />
                )}
            </div>

            {/* Track Info */}
            <div className="flex-grow min-w-0">
                <p className={`font-medium truncate transition-colors duration-200 ${isCurrent ? 'text-[var(--wm-accent)]' : 'text-white group-hover:text-gray-100'
                    }`}>
                    {track.title}
                </p>
                <p className="text-sm text-gray-400 truncate transition-colors duration-200 group-hover:text-gray-300">
                    {track.artist || 'Unknown Artist'}
                </p>
                {track.album && (
                    <p className="text-xs text-gray-500 truncate">
                        {track.album}
                    </p>
                )}
            </div>

            {/* Status Icon */}
            {statusIcon}
        </li>
    );
});

QueueItem.displayName = 'QueueItem';

interface EmptyQueueStateProps {
}

const EmptyQueueState = React.memo<EmptyQueueStateProps>(({ onRefresh }) => (
    <div className="w-full lg:w-96 flex-shrink-0 bg-black/20 rounded-lg p-6 text-center border border-black/30">
        <div className="flex flex-col items-center space-y-3">
            <Icon name="queue-list" className="w-12 h-12 text-gray-600" />
            <div>
                <p className="text-gray-400 font-medium">Queue is empty</p>
                <p className="text-sm text-gray-500 mt-1">Start playing music to see the queue</p>
            </div>
        </div>
    </div>
));

EmptyQueueState.displayName = 'EmptyQueueState';

export const CurrentQueueList = () => {
    const { playerState, play } = usePlayer();
    const { tracks, refreshLibrary } = usePlaylist();

    const { queue, currentTrackId, status } = playerState;
    const isPlaying = status === 'playing';

    // Optimize: only calculate valid queue items
    const queueItems = useMemo(() => {
        return queue
            .map(trackId => tracks.get(trackId))
            .filter((track): track is TrackMeta => track !== undefined);
    }, [queue, tracks]);

    // Optimize: cache play handler
    const createPlayHandler = useCallback((trackId: string) => {
        return () => play(trackId, { trackIds: queue });
    }, [play, queue]);

    const handleRefresh = useCallback(async () => {
        try {
            await refreshLibrary();
        } catch (error) {
            console.error('Failed to refresh library:', error);
        }
    }, [refreshLibrary]);

    // If the queue is empty, show the empty state
    if (queueItems.length === 0) {
        return <EmptyQueueState onRefresh={handleRefresh} />;
    }

    return (
        <div className="w-full lg:w-96 flex-shrink-0 bg-black/20 rounded-lg border border-black/30 flex flex-col">
            {/* Title Bar */}
            <div className="flex items-center justify-between p-4 pb-2">
                <h2 className="text-lg font-bold text-gray-300 flex items-center">
                    <Icon name="queue-list" className="w-5 h-5 mr-2" />
                    Playing Queue
                </h2>
                <span className="text-sm text-gray-500">
                    {queueItems.length} songs
                </span>
            </div>

            {/* Queue List */}
            <div className="flex-1 overflow-y-auto max-h-[60vh] lg:max-h-[70vh] px-2 pb-2">
                <ul
                    className="space-y-1"
                    role="list"
                    aria-label="Playing Queue"
                >
                    {queueItems.map((track, index) => (
                        <QueueItem
                            key={track.id}
                            track={track}
                            isCurrent={track.id === currentTrackId}
                            isPlaying={track.id === currentTrackId && isPlaying}
                            onPlay={createPlayHandler(track.id)}
                            position={index + 1}
                            totalItems={queueItems.length}
                        />
                    ))}
                </ul>
            </div>

            {/* Footer Info */}
            {currentTrackId && (
                <div className="p-3 pt-2 border-t border-gray-700/50">
                    <div className="flex items-center text-xs text-gray-500">
                        <Icon name="clock" className="w-3 h-3 mr-1" />
                        <span>
                            Now playing: {queue.indexOf(currentTrackId) + 1} / {queueItems.length}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CurrentQueueList;