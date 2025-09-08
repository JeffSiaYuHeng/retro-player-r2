import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../../app/providers/PlayerProvider';
import { Icon } from '../common/Icon';

export const MiniPlayer = () => {
    const { playerState, play, pause, currentTrack } = usePlayer();
    const navigate = useNavigate();


    const isPlaying = playerState.status === 'playing';

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent navigation when clicking the button
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    };

    const handleNavigate = () => {
        navigate('/player');
    };

    if (playerState.status === 'idle') {
        console.log('DEBUG: MiniPlayer returning null due to idle status.');
        return null;
    }

    if (!currentTrack) {
        return (
            <div
                className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md h-16 rounded-lg shadow-2xl cursor-pointer border border-black/30 z-50"
                onClick={handleNavigate}
            >
                <div className="absolute inset-0 bg-[var(--header-bg)] opacity-80 rounded-lg backdrop-blur-sm"></div>
                <div className="relative z-10 flex items-center p-2 h-full">
                    <div className="flex-shrink-0 w-12 h-12 bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
                        <Icon name="musical-note" className="w-6 h-6 text-gray-400 animate-pulse" />
                    </div>
                    <div className="flex-grow min-w-0 mx-3">
                        <p className="font-bold text-white truncate">Loading track...</p>
                        <p className="text-sm text-gray-400 truncate">Please wait</p>
                    </div>
                    <div className="flex-shrink-0">
                        {/* No play/pause button when loading */}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md h-16 rounded-lg shadow-2xl cursor-pointer border border-black/30 z-50"
            onClick={handleNavigate}
        >
            <div className="absolute inset-0 bg-[var(--header-bg)] opacity-80 rounded-lg backdrop-blur-sm"></div>
            <div className="relative z-10 flex items-center p-2 h-full">
                <div className="flex-shrink-0 w-12 h-12 bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
                    {currentTrack.coverUrl ? (
                        <img src={currentTrack.coverUrl} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                        <Icon name="musical-note" className="w-6 h-6 text-gray-400" />
                    )}
                </div>
                <div className="flex-grow min-w-0 mx-3">
                    <p className="font-bold text-white truncate">{currentTrack.title}</p>
                    <p className="text-sm text-gray-400 truncate">{currentTrack.artist || 'Unknown Artist'}</p>
                </div>
                <div className="flex-shrink-0">
                    <button
                        onClick={handlePlayPause}
                        className="w-12 h-12 flex items-center justify-center text-white bg-transparent hover:bg-white/10 rounded-full transition-colors"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                        <Icon name={isPlaying ? 'pause' : 'play'} className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};