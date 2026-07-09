'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import type {
  GameState,
  Gender,
  VoiceType,
  Option,
  Message,
  GamePhase,
} from '@/types/game';
import {
  SCENARIOS,
  INITIAL_AFFECTION,
  MAX_ROUNDS,
  WIN_AFFECTION,
  MIN_AFFECTION,
} from '@/types/game';

interface GameContextType {
  gameState: GameState;
  setGender: (gender: Gender) => void;
  setScenario: (scenarioId: string) => void;
  setVoiceType: (voiceType: VoiceType) => void;
  startGame: () => void;
  selectOption: (option: Option) => void;
  setPartnerResponse: (content: string, options: Option[]) => void;
  setLoading: (loading: boolean) => void;
  updateMessageAudio: (messageId: string, audioUri: string) => void;
  resetGame: () => void;
}

const initialState: GameState = {
  phase: 'start',
  step: 0,
  affection: INITIAL_AFFECTION,
  gender: null,
  scenario: null,
  voiceType: null,
  messages: [],
  currentOptions: [],
  gameOver: false,
  won: false,
  isLoading: false,
};

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const isGeneratingRef = useRef(false);

  const setGender = useCallback((gender: Gender) => {
    setGameState((prev) => ({ ...prev, gender }));
  }, []);

  const setScenario = useCallback((scenarioId: string) => {
    const scenario = SCENARIOS.find((s) => s.id === scenarioId) || null;
    setGameState((prev) => ({ ...prev, scenario }));
  }, []);

  const setVoiceType = useCallback((voiceType: VoiceType) => {
    setGameState((prev) => ({ ...prev, voiceType }));
  }, []);

  const startGame = useCallback(() => {
    setGameState((prev) => {
      if (!prev.gender || !prev.scenario || !prev.voiceType) return prev;
      return {
        ...prev,
        phase: 'playing' as GamePhase,
        step: 1,
        affection: INITIAL_AFFECTION,
        messages: [],
        currentOptions: [],
        gameOver: false,
        won: false,
        isLoading: true,
      };
    });
  }, []);

  const selectOption = useCallback((option: Option) => {
    setGameState((prev) => {
      const userMessage: Message = {
        id: `user-${prev.step}-${Date.now()}`,
        role: 'user',
        content: option.content,
      };

      const newAffection = Math.max(
        MIN_AFFECTION,
        Math.min(100, prev.affection + option.score)
      );

      const newStep = prev.step + 1;
      const isGameOver =
        newAffection <= MIN_AFFECTION ||
        newStep > MAX_ROUNDS ||
        newAffection >= WIN_AFFECTION;
      const isWon = newAffection >= WIN_AFFECTION;

      return {
        ...prev,
        step: newStep,
        affection: newAffection,
        messages: [...prev.messages, userMessage],
        currentOptions: [],
        gameOver: isGameOver,
        won: isWon,
        isLoading: !isGameOver,
        phase: isGameOver ? ('gameOver' as GamePhase) : prev.phase,
      };
    });
    isGeneratingRef.current = false;
  }, []);

  const setPartnerResponse = useCallback(
    (content: string, options: Option[]) => {
      setGameState((prev) => {
        const partnerMessage: Message = {
          id: `partner-${prev.step}-${Date.now()}`,
          role: 'partner',
          content,
        };

        return {
          ...prev,
          messages: [...prev.messages, partnerMessage],
          currentOptions: options,
          isLoading: false,
        };
      });
    },
    []
  );

  const setLoading = useCallback((loading: boolean) => {
    setGameState((prev) => ({ ...prev, isLoading: loading }));
  }, []);

  const updateMessageAudio = useCallback(
    (messageId: string, audioUri: string) => {
      setGameState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === messageId ? { ...m, audioUri } : m
        ),
      }));
    },
    []
  );

  const resetGame = useCallback(() => {
    setGameState(initialState);
    isGeneratingRef.current = false;
  }, []);

  return (
    <GameContext.Provider
      value={{
        gameState,
        setGender,
        setScenario,
        setVoiceType,
        startGame,
        selectOption,
        setPartnerResponse,
        setLoading,
        updateMessageAudio,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
