import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  MusicalNoteIcon,
  ListBulletIcon,
  Cog6ToothIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import { usePlayer } from '../app/providers/PlayerProvider';
import { useSettings } from '../app/providers/SettingsProvider';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

const navItems = [
  { path: '/player', label: 'Player', icon: MusicalNoteIcon },
  { path: '/playlist', label: 'Playlist', icon: ListBulletIcon },
  { path: '/settings', label: 'Settings', icon: Cog6ToothIcon },
  { path: '/about', label: 'About', icon: InformationCircleIcon },
];

export default function Layout() {
  const { play, pause, playerState, next, prev, seekRelative } = usePlayer();
  const { settings, setVolume, toggleShuffle, cycleRepeat } = useSettings();

  const handlePlayPause = () => {
    if (playerState.status === 'playing') {
      pause();
    } else {
      play();
    }
  };

  useKeyboardShortcuts({
    onPlayPause: handlePlayPause,
    onNext: next,
    onPrev: prev,
    onSeekForward: (delta) => seekRelative(delta),
    onSeekBackward: (delta) => seekRelative(-delta),
    onVolumeUp: (delta) => setVolume(settings.volume + delta),
    onVolumeDown: (delta) => setVolume(settings.volume - delta),
    onToggleShuffle: toggleShuffle,
    onCycleRepeat: cycleRepeat,
  });

  const baseLinkClasses =
    'flex items-center px-3 py-2 rounded-md text-sm font-bold transition-colors duration-200';
  const activeLinkClasses =
    'bg-[var(--wm-accent)] text-[var(--wm-secondary)] shadow-inner';
  const inactiveLinkClasses =
    'text-[var(--header-btn-text)] hover:bg-[var(--header-btn-hover-bg)] hover:text-white';

  return (
    <div className="min-h-screen bg-[var(--wm-secondary)] flex flex-col font-sans">
      <header className="bg-[var(--header-bg)] shadow-lg sticky top-0 z-40 border-b border-black/30">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-16">
            {/* Navigation Menu */}
            <nav className="flex items-center space-x-2 bg-[var(--header-btn-bg)] p-1 rounded-lg">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `${baseLinkClasses} ${
                      isActive ? activeLinkClasses : inactiveLinkClasses
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 mr-2 hidden sm:block" aria-hidden="true" />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
}