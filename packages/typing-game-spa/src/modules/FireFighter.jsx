import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function FireFighter({ onBack }) {
  const [fires, setFires] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [gameOver, setGameOver] = useState(false);
  
  const inputRef = useRef(null);
  const wordsPool = useRef(['fire', 'water', 'hose', 'rescue', 'burn', 'flame', 'smoke', 'truck', 'hero']);
  const speedRef = useRef(1);

  // Increase speed as score goes up
  useEffect(() => {
    speedRef.current = 1 + Math.floor(score / 50) * 0.3;
  }, [score]);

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
      setFires(prev => {
        if (prev.length > 6) return prev;
        const randomWord = wordsPool.current[Math.floor(Math.random() * wordsPool.current.length)];
        return [...prev, { id: Date.now(), word: randomWord, burnLevel: 0 }];
      });
      spawnTimer = setTimeout(spawn, 2000 / speedRef.current);
    };
    spawn();

    const burnInterval = setInterval(() => {
      setFires(prev => {
        const next = prev.map(f => ({ ...f, burnLevel: f.burnLevel + (2 * speedRef.current) })); // Increases burn
        
        const burntOut = next.filter(f => f.burnLevel >= 100);
        if (burntOut.length > 0) {
          setHealth(h => {
            if (h - (burntOut.length * 10) <= 0) setGameOver(true);
            return h - (burntOut.length * 10);
          });
        }
        
        return next.filter(f => f.burnLevel < 100);
      });
    }, 200);

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(burnInterval);
    };
  }, [gameOver]);

  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().trim();
    setCurrentInput(val);

    const hitIndex = fires.findIndex(f => f.word === val);
    if (hitIndex !== -1) {
      setFires(prev => prev.filter((_, i) => i !== hitIndex));
      setCurrentInput('');
      setScore(s => s + 15);
    }
  };

  const resetGame = () => {
    setGameOver(false);
    setFires([]);
    setScore(0);
    setHealth(100);
    setCurrentInput('');
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="tm-game-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <button className="tm-back-btn" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }} onClick={onBack}>&larr; Menu</button>
      
      <div className="tm-hud" style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
        <div className="tm-stat-box" style={{ background: 'rgba(34, 197, 94, 0.2)', borderColor: '#22c55e' }}>
          <span className="tm-stat-label" style={{ color: '#86efac' }}>City Health</span>
          <span className="tm-stat-value" style={{ background: 'none', color: '#22c55e' }}>{Math.max(0, health)}%</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
      </div>

      <div style={{ width: '100%', height: '400px', backgroundColor: '#0f172a', position: 'relative', borderBottom: '10px solid #1e293b', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '10px', padding: '20px' }}>
        
        {/* Burning Words */}
        {fires.map(f => (
          <div key={f.id} style={{
            position: 'relative',
            background: 'rgba(30, 41, 59, 0.8)',
            border: `1px solid ${f.burnLevel > 70 ? '#ef4444' : '#f59e0b'}`,
            padding: '1rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: 'bold',
            minWidth: '100px',
            textAlign: 'center',
            boxShadow: `0 0 ${f.burnLevel / 2}px ${f.burnLevel > 70 ? '#ef4444' : '#f59e0b'}`
          }}>
            <div style={{ position: 'absolute', bottom: 0, left: 0, height: `${f.burnLevel}%`, width: '100%', background: 'rgba(239, 68, 68, 0.4)', zIndex: 0, transition: 'height 0.2s linear' }}></div>
            <span style={{ position: 'relative', zIndex: 1 }}>🔥 {f.word}</span>
          </div>
        ))}

        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 20
          }}>
            <h2 style={{ color: '#ef4444', fontSize: '3rem', margin: '0' }}>CITY BURNED DOWN</h2>
            <p style={{ color: 'white' }}>Score: {score}</p>
            <button className="tm-restart-btn" onClick={resetGame}>Try Again</button>
          </div>
        )}
      </div>

      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <input 
          ref={inputRef}
          type="text" 
          value={currentInput}
          onChange={handleChange}
          disabled={gameOver}
          placeholder="Type words to extinguish the fire!"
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
