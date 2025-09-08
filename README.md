# Retro Walkman Music Player

<img src="public/UI.png" alt="Walkman UI" width="800"/>

A high-fidelity, offline-first personal music player web application with a detailed and interactive UI inspired by the iconic 1980s Sony Walkman TPS-L2. It comes pre-loaded with a curated music library and supports custom playlist management, multiple themes, and full keyboard controls, with all data persisted locally in your browser.

---

## ✨ Features

- **🎧 Nostalgic Playback Experience**:
  - Interactive Walkman UI modeled after the classic TPS-L2.
  - Real-time cassette animation visually transfers tape between spools based on track progress.
  - Tactile, mechanical-style buttons, a rotary volume knob, and physical slide switches.
- **📚 Advanced Library Management**:
  - Pre-loaded with a curated music library, ready to play instantly.
  - Create, rename, and delete an unlimited number of custom playlists.
  - Intuitive drag & drop to reorder tracks within playlists.
  - Multi-select tracks for bulk actions (add to another playlist, remove).
- **🎛️ Modern Player Controls**:
  - Full support for Shuffle and Repeat (all, one, none) modes.
  - "Play Next" functionality to queue up a track without interrupting flow.
  - Seamless seeking, next/previous track, and stop controls.
- **🎨 Customization & Personalization**:
  - **3 Dynamic Themes**: Switch between 'Classic Blue', 'Neon Glow', and 'Monochrome'.
  - **Accessibility**: A "Reduce Motion" toggle disables decorative animations.
- **💻 Technical Excellence**:
  - **Offline-First**: The application is fully functional without an internet connection after the initial load.
  - **100% Responsive**: A seamless experience on both desktop and mobile devices.
  - **Local Persistence**: All playlists and settings are saved in the browser's `localStorage`, ensuring data privacy and session persistence.
  - **Keyboard Shortcuts**: Comprehensive shortcuts for all primary player actions.

---

## 🚀 Tech Stack

- **Core**: React 19, TypeScript
- **Routing**: React Router
- **Styling**: Tailwind CSS for utility-first styling and dynamic theming via CSS variables.
- **State Management**: React Context API (`PlayerProvider`, `PlaylistProvider`, `SettingsProvider`).
- **Data Persistence**:
  - `localStorage`: For settings, playlist metadata, and caching the remote track library.
  

---

## 📂 Project Structure

The project follows a standard feature-oriented structure to promote separation of concerns and maintainability.

```
src/
├── app/          # Core providers and router setup
├── components/   # Reusable UI components
├── hooks/        # Custom React hooks (audio engine, shortcuts)
├── lib/          # Helper utilities (DB, formatting)
├── pages/        # Top-level page components
├── types/        # TypeScript type definitions
├── App.tsx       # Root component
└── index.tsx     # Application entry point
```

---

## ⚙️ How It Works: Architecture

The application's state and logic are managed by a set of React Providers that create a clean, decoupled architecture.

- **`SettingsProvider`**: Manages user-configurable settings like volume, repeat/shuffle modes, and the active visual theme.
- **`PlaylistProvider`**: The central source of truth for all music data. It fetches the initial library and handles all CRUD operations for tracks and playlists.
- **`PlayerProvider`**: Manages the audio state (`playing`, `paused`), the current track, and the playback queue. It acts as the bridge between the UI and the underlying audio engine.
- **`useAudioEngine` Hook**: A low-level hook encapsulating the `HTMLAudioElement`. It handles all native browser audio events and exposes a clean API (`play`, `pause`, `seek`) to the `PlayerProvider`.

---

## Disclaimer

This project is a non-commercial, personal-use application created for educational and entertainment purposes. The "Walkman" name and visual style are used as a tribute and are inspired by the original Sony product. This application is not affiliated with, endorsed by, or connected to Sony Corporation. All trademarks are the property of their respective owners. Please respect copyright laws and only use audio files you own or have the right to use.

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
