
import React from 'react';

const shortcuts = [
  { keys: ['Space'], desc: 'Play / Pause' },
  { keys: ['K'], desc: 'Play / Pause' },
  { keys: ['J', 'L'], desc: 'Seek Backward / Forward 10s' },
  { keys: ['←', '→'], desc: 'Seek Backward / Forward 5s' },
  { keys: ['↑', '↓'], desc: 'Volume Up / Down' },
  { keys: ['N', 'P'], desc: 'Next / Previous Track' },
  { keys: ['S'], desc: 'Toggle Shuffle' },
  { keys: ['R'], desc: 'Cycle Repeat Mode' },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-gray-300">
      <div className="bg-gray-800 rounded-xl shadow-2xl p-8">
        <h1 className="text-4xl font-bold text-wm-accent mb-4">Retro Walkman</h1>
        <p className="text-lg text-gray-400 mb-6">Version 1.0.0</p>
        
        <p className="mb-4">
          A personal music player inspired by the iconic 1980s Sony Walkman TPS-L2. This application is designed for offline, local music playback and runs entirely in your browser. All your data, including your custom playlists and settings, are stored locally on your device. Audio files are streamed from a remote source.
        </p>

        <h2 className="text-2xl font-semibold text-wm-accent mt-8 mb-4">Keyboard Shortcuts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
          {shortcuts.map(({ keys, desc }) => (
            <div key={keys.join('+')} className="flex justify-between items-center py-1">
              <span className="text-gray-400">{desc}</span>
              <div className="flex gap-1">
                {keys.map(key => (
                  <kbd key={key} className="px-2 py-1 text-sm font-sans font-semibold text-gray-200 bg-gray-700 border border-gray-600 rounded-md">
                    {key}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold text-wm-accent mt-8 mb-4">Disclaimer</h2>
        <p className="text-sm text-gray-500">
          This project is a non-commercial, personal-use application created for educational and entertainment purposes. The "Walkman" name and visual style are used as a tribute and are inspired by the original Sony product. This application is not affiliated with, endorsed by, or connected to Sony Corporation. All trademarks are the property of their respective owners. Please respect copyright laws and only use audio files you own or have the right to use.
        </p>
      </div>
    </div>
  );
}
