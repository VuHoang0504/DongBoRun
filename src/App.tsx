import React from 'react';
import { GameCanvas } from './components/3d/GameCanvas';
import { BaseOverlay } from './components/ui/BaseOverlay';

export const App: React.FC = () => {
  return (
    <main className="w-screen h-screen relative overflow-hidden bg-slate-900 select-none">
      <GameCanvas />
      <BaseOverlay />
    </main>
  );
};

export default App;
