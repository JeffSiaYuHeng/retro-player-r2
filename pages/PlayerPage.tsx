import React from 'react';
import { WalkmanPanel } from '../components/walkman/WalkmanPanel';
import { CurrentQueueList } from '../components/player/CurrentQueueList';

export default function PlayerPage() {
  return (
    <div className="w-full sm:h-screen h-full flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 p-4 lg:p-8 bg-gray-800 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px]">
      <WalkmanPanel />
      <CurrentQueueList />
    </div>
  );
}