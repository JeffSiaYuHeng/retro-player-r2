
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../pages/Layout';
import PlayerPage from '../pages/PlayerPage';
import PlaylistPage from '../pages/PlaylistPage';
import SettingsPage from '../pages/SettingsPage';
import AboutPage from '../pages/AboutPage';

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/player" replace />} />
          <Route path="player" element={<PlayerPage />} />
          <Route path="playlist" element={<PlaylistPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="about" element={<AboutPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}