# Retro Walkman Music Player - Project Documentation

## 1. Overview

The Retro Walkman Music Player is a high-fidelity, offline-first personal music player designed as a web application. Its user interface is a detailed and interactive tribute to the iconic 1980s Sony Walkman TPS-L2. The application comes pre-loaded with a curated library of music fetched from a remote source, providing an instant, rich listening experience.

Built as a modern Single Page Application (SPA), it runs entirely within the browser. All user data, including custom playlists derived from the main library and application settings, is persisted locally using `localStorage`, ensuring user privacy and full offline functionality for library management.

---

## 2. Core Features

The application's features are designed to blend retro aesthetics with modern functionality.

### Nostalgic Playback Experience
- **Interactive Walkman UI**: A meticulously crafted interface modeled after a classic Walkman, featuring an animated cassette, tactile mechanical-style buttons, a rotary volume knob, and physical slide switches for playback modes.
- **Real-Time Cassette Animation**: A realistic cassette tape that visually transfers tape from the left spool to the right in real-time, with the amount of tape on each spool calculated based on the current track's progress. This animation can be disabled via accessibility settings.
- **Advanced Playback Controls**: Full support for standard playback modes including Shuffle, Repeat (all, one, or none), next/previous track, and seeking, all controlled via the Walkman interface.
- **Keyboard Shortcuts**: Comprehensive keyboard shortcuts for all primary player actions, enhancing usability for power users.

### Library Management
- **Remote-First Library**: The application initializes with a curated library of songs fetched from a remote JSON file, providing a rich music collection right out of the box. The library can be manually refreshed to pull the latest version.
- **Multi-Playlist System**: A Spotify-inspired library where users can manage a master "All Songs" list and create, rename, and delete an unlimited number of custom playlists using the provided tracks.
- **Drag & Drop Reordering**: Users can intuitively reorder tracks within their custom playlists to craft the perfect listening sequence.
- **Track Context Menus**: A clean "..." menu for each track provides advanced actions like "Play Next," "Add to another playlist," and "Remove from playlist."
- **Multi-Select & Bulk Actions**: Users can select multiple tracks using checkboxes to add them to other playlists or remove them all at once via a contextual action bar that appears at the bottom of the screen.

### Customization and Personalization
- **Theme Switching**: Three distinct visual themes (Classic Blue, Neon Glow, Monochrome) that dynamically alter the entire application's color scheme.
- **Accessibility**: A "Reduce Motion" toggle is available in settings to disable decorative animations for users sensitive to motion.

### Technical Foundation
- **Offline-First**: Once loaded, all core features work without an internet connection.
- **Fully Responsive**: The interface is optimized for both desktop and mobile viewports, with layouts and controls that adapt seamlessly to any screen size.
- **Local Data Persistence**: All user-created playlists and settings are securely stored in the browser, ensuring the user's library is private and preserved between sessions.

---

## 3. Application Architecture & Views

The application is a Single Page Application (SPA) built with React and managed by React Router.

### `/player` - The Player Page
- **Purpose**: The main interface for music playback and the centerpiece of the application.
- **Features**: Displays the fully interactive `WalkmanPanel` alongside the current playback queue ("Up Next"), allowing users to see what's coming and jump to any track in the queue.

### `/playlist` - The Playlist & Library Page
- **Purpose**: To manage the entire music library, including the main song list and all custom playlists.
- **Layout**: A responsive two-pane layout featuring a `PlaylistSidebar` for navigation and a main `TrackList` content area. Users can create, rename, and delete playlists, as well as add, remove, and reorder tracks within them. It includes a contextual bulk action bar for managing selected tracks.

### `/settings` - Settings Page
- **Purpose**: To configure application preferences and manage data. Includes controls for theme selection, accessibility (Reduce Motion), and clearing all locally stored data.

### `/about` - About Page
- **Purpose**: Provides information about the application, a comprehensive list of keyboard shortcuts, and a project disclaimer.

---

## 4. Key Components & Logic

The application's state and logic are managed by a set of React Providers and custom hooks.

- **`PlayerProvider`**: The brain of the player. It manages the audio state (`playing`, `paused`), the current track, and the playback queue. It serves as the bridge between the UI components and the low-level audio engine. It contains logic to play audio from both remote URLs and local blobs.
- **`PlaylistProvider`**: The central source of truth for all user data. It fetches the initial library from a remote source and manages the master track list and all user-created playlists. It handles all CRUD (Create, Read, Update, Delete) operations for playlists and persists this data to `localStorage`.
- **`SettingsProvider`**: Manages user-configurable settings like volume, repeat/shuffle modes, and the active visual theme, also persisting them to `localStorage`.
- **`useAudioEngine` Hook**: A low-level hook that directly encapsulates the `HTMLAudioElement`. It handles all native browser audio events (`timeupdate`, `ended`, `error`) and exposes a clean API (`play`, `pause`, `seek`) to the `PlayerProvider`.

---

## 5. Project File Structure

The project is organized in a standard React application structure to separate concerns.

```
index.html
public/
├── favicon.ico
├── image.png
├── sony-logo.png
├── walkman-logo.png
└── sounds/
    ├── cassette-click.mp3
    ├── cassette-play.mp3
    ├── cassette-stop.mp3
    └── toggle.mp3
src/
├── app/
│   ├── providers/
│   │   ├── PlayerProvider.tsx
│   │   ├── PlaylistProvider.tsx
│   │   └── SettingsProvider.tsx
│   └── router.tsx
├── components/
│   ├── common/
│   │   └── Icon.tsx
│   ├── player/
│   │   └── CurrentQueueList.tsx
│   ├── playlist/
│   │   ├── PlaylistSidebar.tsx
│   │   ├── TrackList.tsx
│   │   └── TrackListItem.tsx
│   └── walkman/
│       ├── CassetteWindow.tsx
│       ├── ModeToggles.tsx
│       ├── TimeBar.tsx

│       ├── TransportControls.tsx
│       ├── VolumeKnob.tsx
│       └── WalkmanPanel.tsx
├── hooks/
│   ├── useAudioEngine.ts
│   └── useKeyboardShortcuts.ts
├── lib/

│   ├── format.ts
│   └── uuid.ts
├── pages/
│   ├── AboutPage.tsx
│   ├── Layout.tsx
│   ├── PlayerPage.tsx
│   ├── PlaylistPage.tsx
│   └── SettingsPage.tsx
├── types/
│   └── index.ts
├── App.tsx
└── index.tsx
```

---

## 6. Technical Stack & Data Persistence

### Technology Stack
- **Core**: React 19, TypeScript, React Router
- **Styling**: Tailwind CSS for utility-first styling and dynamic theming.
- **State Management**: React Context API for centralized state management.

### Data Persistence Strategy
The application uses a hybrid local persistence model to efficiently manage different types of data.

- **Remote Fetch & Caching**: On initial load, the application fetches a `songs.json` file from a GitHub-hosted CDN. This provides a default library of tracks. This track metadata is then cached in `localStorage` to speed up subsequent visits and enable offline access.
- **`localStorage`**: Serves as the primary database for lightweight, structured metadata. This is ideal for quick access to user settings and playlist definitions.
  - `wm:settings:v1`: Stores the `Settings` object.
  - `wm:tracks:v1`: Stores an array of all `TrackMeta` objects from the remote source.
  - `wm:playlists:v1`: Stores an array of all user-created `Playlist` objects.


### Data Models (`types/index.ts`)
The core data models are designed to be flexible, supporting both pre-loaded remote tracks and potential user-uploaded local files.

```typescript
export type TrackMeta = {
  id: string;                 
  title: string;
  artist?: string;
  album?: string;
  duration?: number;          
  sourceType: 'url' | 'file'; // 'url' for remote tracks, 'file' for local
  src?: string;               // URL for remote tracks
  coverUrl?: string;          // URL for pre-loaded/remote cover art
  favorite?: boolean;
  addedAt: number;            
  lastPlayedAt?: number;
  playCount?: number;
  
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];         // An array of TrackMeta IDs, defines order
  description?: string;
  createdAt: number;
};
```
