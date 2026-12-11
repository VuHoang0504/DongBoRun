import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { MainMenu } from './MainMenu';
import { CharacterSelect } from './CharacterSelect';
import { ShopPanel } from './ShopPanel';
import { HUD, Toasts } from './HUD';
import { Countdown } from './Countdown';
import { PauseModal } from './PauseModal';
import { GameOverModal } from './GameOverModal';
import { FpsBadge } from './SettingsPanel';

export const BaseOverlay: React.FC = () => {
  const gameState = useGameStore((s) => s.gameState);

  return (
    <>
      {gameState === 'MENU' && <MainMenu />}
      {gameState === 'CHARACTER_SELECT' && <CharacterSelect />}
      {gameState === 'SHOP' && <ShopPanel />}
      {(gameState === 'PLAYING' || gameState === 'COUNTDOWN') && <HUD />}
      {gameState === 'COUNTDOWN' && <Countdown />}
      {(gameState === 'PLAYING' || gameState === 'COUNTDOWN') && <Toasts />}
      {gameState === 'PAUSED' && <PauseModal />}
      {gameState === 'GAMEOVER' && <GameOverModal />}
      <FpsBadge />
    </>
  );
};
