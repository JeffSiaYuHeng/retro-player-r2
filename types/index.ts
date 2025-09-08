
export type TrackMeta = {
  id: string;                 
  title: string;
  artist?: string;
  album?: string;
  duration?: number;          
  // FIX: Allow 'file' as a source type and make related properties optional/available.
  sourceType: 'url' | 'file';
  src?: string;               
  coverUrl?: string;          
  favorite?: boolean;
  addedAt: number;            
  lastPlayedAt?: number;
  playCount?: number;
  blobKey?: string;
  coverKey?: string;
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  description?: string;
  createdAt: number;
};

export type RepeatMode = 'none' | 'one' | 'all';

export type Settings = {
  volume: number;             
  muted: boolean;
  repeat: RepeatMode;
  shuffle: boolean;
  theme: 'tpsl2-blue' | 'neon' | 'mono'; // For future expansion
  reduceMotion: boolean;
};

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type PlayerState = {
  status: PlayerStatus;
  currentTrackId: string | null;
  currentTime: number;
  duration: number;
  queue: string[];            
  error?: string;
};
