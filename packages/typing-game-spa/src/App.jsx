import { useState, useEffect } from 'react';
import './App.css';
import StandardRace from './modules/StandardRace';
import WordsExercise from './modules/WordsExercise';
import AsteroidBlaster from './modules/AsteroidBlaster';
import FallingMeteors from './modules/FallingMeteors';
import FireFighter from './modules/FireFighter';
import BalloonPop from './modules/BalloonPop';
import WordNinja from './modules/WordNinja';
import { useGame } from './context/GameContext';

export default function App() {
  const [activeModule, setActiveModule] = useState(null);
  const { profile, isLoading } = useGame();

  // Load WP settings if available to check if a specific module was requested via shortcode attribute
  useEffect(() => {
    if (window.typingMasterSettings && window.typingMasterSettings.module) {
      setActiveModule(window.typingMasterSettings.module);
    }
  }, []);

  const renderModule = () => {
    const handleBack = () => setActiveModule(null);

    switch (activeModule) {
      case 'standard':
        return <StandardRace onBack={handleBack} />;
      case 'words':
        return <WordsExercise onBack={handleBack} />;
      case 'asteroid':
        return <AsteroidBlaster onBack={handleBack} />;
      case 'meteors':
        return <FallingMeteors onBack={handleBack} />;
      case 'fire':
        return <FireFighter onBack={handleBack} />;
      case 'balloon':
        return <BalloonPop onBack={handleBack} />;
      case 'ninja':
        return <WordNinja onBack={handleBack} />;
      default:
        return null;
    }
  };

  if (activeModule) {
    return renderModule();
  }

  // Render the Main Menu
  return (
    <div className="tm-hub-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="tm-hub-title" style={{ textAlign: 'left', marginBottom: '0' }}>Typing Master Hub</h1>
          <p className="tm-hub-subtitle" style={{ textAlign: 'left', marginBottom: '0' }}>Improve your typing skills and earn coins!</p>
        </div>
        <div style={{ background: 'rgba(245, 158, 11, 0.2)', border: '1px solid #f59e0b', padding: '10px 20px', borderRadius: '12px', textAlign: 'center' }}>
          <span style={{ display: 'block', fontSize: '0.8rem', color: '#fcd34d', textTransform: 'uppercase' }}>Your Coins</span>
          <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f59e0b' }}>🪙 {isLoading ? '...' : profile.coins}</span>
        </div>
      </div>
      
      <div className="tm-hub-grid">
        <button className="tm-hub-card" onClick={() => setActiveModule('standard')}>
          <h3>Standard Race</h3>
          <p>The classic typing test for WPM & Accuracy.</p>
          {profile.high_scores?.standard && <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#38bdf8' }}>🏆 High Score: {profile.high_scores.standard}</div>}
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('words')}>
          <h3>Words Exercise</h3>
          <p>Practice typing random single words.</p>
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('asteroid')}>
          <h3>Asteroid Blaster</h3>
          <p>Shoot down incoming word-asteroids with your spaceship.</p>
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('meteors')}>
          <h3>Falling Meteors</h3>
          <p>Type the falling words before they hit the ground.</p>
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('fire')}>
          <h3>Fire Fighter</h3>
          <p>Type fast to put out the burning words.</p>
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('balloon')}>
          <h3>Balloon Pop</h3>
          <p>Pop the balloons as they float up the screen.</p>
        </button>
        <button className="tm-hub-card" onClick={() => setActiveModule('ninja')}>
          <h3>Word Ninja</h3>
          <p>Words appear randomly! Slash them quickly by typing.</p>
          {profile.high_scores?.ninja && <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#38bdf8' }}>🏆 High Score: {profile.high_scores.ninja}</div>}
        </button>
        <button className="tm-hub-card" style={{ border: '2px dashed #8b5cf6', background: 'rgba(139, 92, 246, 0.1)' }}>
          <h3>🛒 Item Shop</h3>
          <p>Spend your coins on custom skins and avatars!</p>
          <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#8b5cf6' }}>Coming Soon...</div>
        </button>
      </div>
    </div>
  );
}
