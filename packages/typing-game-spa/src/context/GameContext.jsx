import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
  const [profile, setProfile] = useState({ coins: 0, high_scores: {} });
  const [isLoading, setIsLoading] = useState(true);

  const apiBase = window.typingMasterSettings?.restUrl || '';
  const apiNonce = window.typingMasterSettings?.restNonce || '';

  useEffect(() => {
    // If not in WP context, mock data for local/electron
    if (!apiBase || !apiNonce) {
      setProfile({ coins: 150, high_scores: { standard: 45 } });
      setIsLoading(false);
      return;
    }

    fetch(`${apiBase}/profile`, {
      headers: { 'X-WP-Nonce': apiNonce }
    })
      .then(res => res.json())
      .then(data => {
        if (!data.code) { // WP returns a 'code' field on errors
          setProfile(data);
        }
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [apiBase, apiNonce]);

  const submitGameResult = async (module, score, coinsEarned) => {
    // Optimistic UI Update
    setProfile(prev => ({
      ...prev,
      coins: prev.coins + coinsEarned,
      high_scores: {
        ...prev.high_scores,
        [module]: Math.max(prev.high_scores[module] || 0, score)
      }
    }));

    if (!apiBase || !apiNonce) return;

    try {
      await fetch(`${apiBase}/game-result`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': apiNonce
        },
        body: JSON.stringify({ module, score, coinsEarned })
      });
    } catch (e) {
      console.error("Failed to sync progress to server", e);
    }
  };

  return (
    <GameContext.Provider value={{ profile, isLoading, submitGameResult }}>
      {children}
    </GameContext.Provider>
  );
};
