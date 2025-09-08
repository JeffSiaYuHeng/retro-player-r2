import React, { useState, useCallback } from 'react';
import { useSettings } from '../app/providers/SettingsProvider';
import { usePlaylist } from '../app/providers/PlaylistProvider';
import type { Settings } from '../types';
import { Icon } from '../components/common/Icon';

const themes: { id: Settings['theme']; name: string; colors: string[] }[] = [
  { id: 'tpsl2-blue', name: 'Classic Blue', colors: ['bg-[#5c73a9]', 'bg-[#F39C12]', 'bg-[#B5B9C1]'] },
  { id: 'neon', name: 'Neon Glow', colors: ['bg-[#1A1A2E]', 'bg-[#E01A8A]', 'bg-[#00F5D4]'] },
  { id: 'mono', name: 'Monochrome', colors: ['bg-[#D1D5DB]', 'bg-[#111827]', 'bg-[#F9FAFB]'] },
];

export default function SettingsPage() {
  const { settings, toggleReduceMotion, setTheme } = useSettings();
  const { clearAllData, refreshLibrary } = usePlaylist();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshLibrary = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await refreshLibrary();
      alert('Library refreshed successfully.');
    } catch (error) {
      alert('Failed to refresh library. Please check your connection.');
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshLibrary, isRefreshing]);
  
  const handleClearData = () => {
    if (window.confirm('This will permanently delete all your custom playlists. Are you absolutely sure?')) {
        if (window.confirm('SECOND WARNING: This action cannot be undone. Proceed?')) {
            clearAllData();
            alert('All custom playlists have been cleared.');
        }
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-6">
        <h1 className="text-3xl font-bold text-[var(--wm-accent)] mb-6">Settings</h1>

        <div className="space-y-8">

          {/* Appearance Settings */}
          <div className="border-b border-gray-700 pb-6">
            <h2 className="text-xl font-semibold mb-3">Appearance</h2>
            <p className="text-lg mb-4">Theme</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {themes.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    settings.theme === theme.id ? 'border-[var(--wm-accent)] scale-105' : 'border-transparent hover:border-gray-500'
                  }`}
                >
                  <div className="flex justify-center items-center gap-2 mb-3">
                    {theme.colors.map(color => (
                      <div key={color} className={`w-8 h-8 rounded-full ${color} border-2 border-white/20`}></div>
                    ))}
                  </div>
                  <p className="font-semibold">{theme.name}</p>
                </button>
              ))}
            </div>
          </div>
          
          {/* Accessibility Settings */}
          <div className="border-b border-gray-700 pb-6">
            <h2 className="text-xl font-semibold mb-3">Accessibility</h2>
            <div className="flex items-center justify-between">
              <label htmlFor="reduce-motion" className="text-lg">Reduce animations</label>
              <button
                id="reduce-motion"
                role="switch"
                aria-checked={settings.reduceMotion}
                onClick={toggleReduceMotion}
                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
                  settings.reduceMotion ? 'bg-[var(--wm-accent)]' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                    settings.reduceMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
             <p className="text-sm text-gray-400 mt-2">Disables cassette spinning and other decorative animations.</p>
          </div>

          {/* Data Management */}
          <div className="pb-4">
            <h2 className="text-xl font-semibold mb-3">Data Management</h2>
            <div className="flex items-center justify-between">
              <p className="text-lg">Refresh Music Library</p>
              <button
                onClick={handleRefreshLibrary}
                disabled={isRefreshing}
                className="px-4 py-2 flex items-center justify-center bg-gray-700 text-white rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-wait transition-colors"
                title="Refresh song library from source"
              >
                <Icon name="refresh" className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="ml-2">{isRefreshing ? 'Refreshing...' : 'Refresh Library'}</span>
              </button>
            </div>
            <p className="text-sm text-gray-400 mt-2">Scans your music source for new or updated songs.</p>
            <div className="flex items-center justify-between mt-6">
              <p className="text-lg">Clear Custom Playlists</p>
              <button onClick={handleClearData} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700 transition-colors">
                Clear Playlists
              </button>
            </div>
            <p className="text-sm text-gray-400 mt-2">Removes your custom playlists stored in the browser. This action is irreversible.</p>
          </div>
          
        </div>
      </div>
    </div>
  );
}