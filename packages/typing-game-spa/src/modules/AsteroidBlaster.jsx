import { useState, useEffect, useRef } from 'react';
import '../App.css';
import { useGame } from '../context/GameContext';

export default function AsteroidBlaster({ onBack }) {
  const { submitGameResult } = useGame();
  const [asteroids, setAsteroids] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const inputRef = useRef(null);
  const wordsPool = useRef(['react', 'space', 'laser', 'blast', 'typing', 'speed', 'alien', 'comet']);
  const speedRef = useRef(1);

  // Increase speed as score goes up
  useEffect(() => {
    speedRef.current = 1 + Math.floor(score / 50) * 0.3; // +30% speed every 5 words
  }, [score]);

  // Initialize words from WP settings
  useEffect(() => {
    if (window.typingMasterSettings && window.typingMasterSettings.passage) {
      wordsPool.current = window.typingMasterSettings.passage
        .toLowerCase()
        .replace(/[.,]/g, '')
        .split(' ')
        .filter(w => w.length > 2);
    }
    if (inputRef.current) inputRef.current.focus();
  }, []);

  // Game Loop
  useEffect(() => {
    if (gameOver) return;

    let spawnTimer;
    const spawn = () => {
      setAsteroids(prev => {
        if (prev.length > 4) return prev;
        const randomWord = wordsPool.current[Math.floor(Math.random() * wordsPool.current.length)];
        return [...prev, { id: Date.now(), word: randomWord, x: 100, y: Math.random() * 80 + 10 }];
      });
      spawnTimer = setTimeout(spawn, 2000 / speedRef.current);
    };
    spawn();

    // Move asteroids
    const moveInterval = setInterval(() => {
      setAsteroids(prev => {
        const next = prev.map(ast => ({ ...ast, x: ast.x - (2 * speedRef.current) }));
        if (next.some(ast => ast.x <= 0)) {
          setGameOver(true);
        }
        return next.filter(ast => ast.x > 0);
      });
    }, 100);

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(moveInterval);
    };
  }, [gameOver]);

  // Submit score when game over
  useEffect(() => {
    if (gameOver) {
      submitGameResult('asteroid', score, score); // Earn 1 coin per point in Asteroids
    }
  }, [gameOver]);

  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().trim();
    setCurrentInput(val);

    // Check if we destroyed an asteroid
    const hitIndex = asteroids.findIndex(ast => ast.word === val);
    if (hitIndex !== -1) {
      setAsteroids(prev => prev.filter((_, i) => i !== hitIndex));
      setCurrentInput('');
      setScore(s => s + 10);
    }
  };

  return (
    <div className="tm-game-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <button className="tm-back-btn" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }} onClick={onBack}>&larr; Menu</button>
      
      <div className="tm-hud" style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
      </div>

      {/* Game Canvas */}
      <div style={{ width: '100%', height: '400px', backgroundColor: '#0f172a', position: 'relative', borderBottom: '2px solid #334155' }}>
        {/* Spaceship (Player) */}
        <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', fontSize: '3rem' }}>
          🚀
        </div>

        {/* Asteroids */}
        {asteroids.map(ast => (
          <div key={ast.id} style={{
            position: 'absolute',
            right: `${100 - ast.x}%`,
            top: `${ast.y}%`,
            background: 'rgba(56, 189, 248, 0.2)',
            border: '1px solid #38bdf8',
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            color: 'white',
            fontWeight: 'bold',
            transition: 'right 0.1s linear'
          }}>
            ☄️ {ast.word}
          </div>
        ))}

        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h2 style={{ color: '#ef4444', fontSize: '3rem', margin: '0' }}>GAME OVER</h2>
            <p style={{ color: 'white' }}>Earth was hit! Score: {score}</p>
            <button className="tm-restart-btn" onClick={() => { setGameOver(false); setAsteroids([]); setScore(0); setCurrentInput(''); }}>Try Again</button>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <input 
          ref={inputRef}
          type="text" 
          value={currentInput}
          onChange={handleChange}
          disabled={gameOver}
          placeholder="Type incoming asteroid words to blast them!"
          style={{
            padding: '1rem',
            fontSize: '1.5rem',
            borderRadius: '8px',
            border: '2px solid #334155',
            background: 'rgba(15, 23, 42, 0.8)',
            color: 'white',
            width: '100%',
            maxWidth: '400px',
            textAlign: 'center',
            outline: 'none'
          }}
        />
      </div>
    </div>
  );
}
