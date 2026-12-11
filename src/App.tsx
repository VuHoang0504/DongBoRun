import React from 'react';
import { GameCanvas } from './components/3d/GameCanvas';
import { BaseOverlay } from './components/ui/BaseOverlay';
import { useMusicDirector } from './hooks/useMusicDirector';

export const App: React.FC = () => {
  useMusicDirector();
  return (
    <main className="w-screen h-screen relative overflow-hidden bg-slate-900 select-none">
      <GameCanvas />
      <BaseOverlay />
    </main>
  );
};

export default App;
