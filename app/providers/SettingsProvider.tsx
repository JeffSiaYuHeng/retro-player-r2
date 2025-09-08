
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Settings, RepeatMode } from '../../types';

const SETTINGS_KEY = 'wm:settings:v1';

const defaultSettings: Settings = {
  volume: 0.75,
  muted: false,
  repeat: 'none',
  shuffle: false,
  theme: 'tpsl2-blue',
  reduceMotion: false,
};

interface SettingsContextType {
  settings: Settings;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setRepeat: (mode: RepeatMode) => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  setTheme: (theme: Settings['theme']) => void;
  toggleReduceMotion: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const storedSettings = localStorage.getItem(SETTINGS_KEY);
      return storedSettings ? { ...defaultSettings, ...JSON.parse(storedSettings) } : defaultSettings;
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
      return defaultSettings;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
    }
  }, [settings]);

  const setVolume = (volume: number) => {
    setSettings(s => ({ ...s, volume: Math.max(0, Math.min(1, volume)) }));
  };

  const toggleMute = () => {
    setSettings(s => ({ ...s, muted: !s.muted }));
  };
  
  const setRepeat = (mode: RepeatMode) => {
    setSettings(s => ({ ...s, repeat: mode }));
  };

  const cycleRepeat = () => {
    setSettings(s => {
      const modes: RepeatMode[] = ['none', 'one', 'all'];
      const currentIndex = modes.indexOf(s.repeat);
      const nextIndex = (currentIndex + 1) % modes.length;
      return { ...s, repeat: modes[nextIndex] };
    });
  };

  const toggleShuffle = () => {
    setSettings(s => ({ ...s, shuffle: !s.shuffle }));
  };

  const setTheme = (theme: Settings['theme']) => {
    setSettings(s => ({ ...s, theme }));
  };

  const toggleReduceMotion = () => {
    setSettings(s => ({ ...s, reduceMotion: !s.reduceMotion }));
  };

  const value = {
    settings,
    setVolume,
    toggleMute,
    setRepeat,
    cycleRepeat,
    toggleShuffle,
    setTheme,
    toggleReduceMotion,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
