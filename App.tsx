
import React, { useEffect } from 'react';
import { AppRouter } from './app/router';
import { SettingsProvider, useSettings } from './app/providers/SettingsProvider';
import { PlaylistProvider } from './app/providers/PlaylistProvider';
import { PlayerProvider } from './app/providers/PlayerProvider';

const ThemeManager = () => {
  const { settings } = useSettings();
  useEffect(() => {
    document.body.dataset.theme = settings.theme;
  }, [settings.theme]);
  return null;
};

function App() {
  return (
    <SettingsProvider>
      <ThemeManager />
      <PlaylistProvider>
        <PlayerProvider>
          <AppRouter />
        </PlayerProvider>
      </PlaylistProvider>
    </SettingsProvider>
  );
}

export default App;
