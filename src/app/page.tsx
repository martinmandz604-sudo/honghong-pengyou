'use client';

import { GameProvider, useGame } from '@/context/GameContext';
import StartScreen from '@/components/StartScreen';
import GameScreen from '@/components/GameScreen';
import GameOverScreen from '@/components/GameOverScreen';
import UserBar from '@/components/UserBar';

function GameRouter() {
  const { gameState } = useGame();

  // StartScreen 内置了用户信息，其他页面需要浮动 UserBar
  const showUserBar = gameState.phase !== 'start';

  return (
    <>
      {showUserBar && <UserBar />}
      {gameState.phase === 'start' && <StartScreen />}
      {gameState.phase === 'playing' && <GameScreen />}
      {gameState.phase === 'gameOver' && <GameOverScreen />}
    </>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}
