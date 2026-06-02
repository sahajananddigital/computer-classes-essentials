import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function BalloonPop({ onBack }) {
  const [balloons, setBalloons] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const inputRef = useRef(null);
  const wordsPool = useRef(['pop', 'float', 'helium', 'party', 'air', 'cloud', 'sky', 'fly']);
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
      setBalloons(prev => {
        if (prev.length > 8) return prev;
        const randomWord = wordsPool.current[Math.floor(Math.random() * wordsPool.current.length)];
        const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        return [...prev, { id: Date.now(), word: randomWord, x: Math.random() * 80 + 10, y: 100, color: randomColor }];
      });
      spawnTimer = setTimeout(spawn, 1800 / speedRef.current);
    };
    spawn();

    const floatInterval = setInterval(() => {
      setBalloons(prev => {
        const next = prev.map(b => ({ ...b, y: b.y - (1.5 * speedRef.current) })); // Float up
        
        const escaped = next.filter(b => b.y <= 0);
        if (escaped.length > 0) {
          setMissed(m => {
            if (m + escaped.length >= 5) setGameOver(true);
            return m + escaped.length;
          });
        }
        
        return next.filter(b => b.y > 0);
      });
    }, 100);

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(floatInterval);
    };
  }, [gameOver]);

  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().trim();
    setCurrentInput(val);

    const hitIndex = balloons.findIndex(b => b.word === val);
    if (hitIndex !== -1) {
      setBalloons(prev => prev.filter((_, i) => i !== hitIndex));
      setCurrentInput('');
      setScore(s => s + 5);
    }
  };

  const resetGame = () => {
    setGameOver(false);
    setBalloons([]);
    setScore(0);
    setMissed(0);
    setCurrentInput('');
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="tm-game-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <button className="tm-back-btn" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }} onClick={onBack}>&larr; Menu</button>
      
      <div className="tm-hud" style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
        <div className="tm-stat-box" style={{ background: 'rgba(245, 158, 11, 0.2)', borderColor: '#f59e0b' }}>
          <span className="tm-stat-label" style={{ color: '#fcd34d' }}>Missed</span>
          <span className="tm-stat-value" style={{ background: 'none', color: '#f59e0b' }}>{missed} / 5</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
      </div>

      <div style={{ width: '100%', height: '500px', backgroundColor: '#e0f2fe', position: 'relative', borderRadius: '12px' }}>
        
        {/* Balloons */}
        {balloons.map(b => (
          <div key={b.id} style={{
            position: 'absolute',
            left: `${b.x}%`,
            top: `${b.y}%`,
            background: b.color,
            width: '80px',
            height: '100px',
            borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            boxShadow: `inset -10px -10px 20px rgba(0,0,0,0.2)`,
            transition: 'top 0.1s linear'
          }}>
            <span style={{ transform: 'rotate(-10deg)', fontSize: '0.9rem' }}>{b.word}</span>
            <div style={{ position: 'absolute', bottom: '-20px', width: '2px', height: '20px', background: 'rgba(0,0,0,0.3)' }}></div>
          </div>
        ))}

        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: '12px'
          }}>
            <h2 style={{ color: '#ef4444', fontSize: '3rem', margin: '0' }}>GAME OVER</h2>
            <p style={{ color: 'white' }}>Too many balloons escaped! Score: {score}</p>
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
          placeholder="Type the words to pop balloons!"
          style={{
            padding: '1rem',
            fontSize: '1.5rem',
            borderRadius: '8px',
            border: '2px solid #cbd5e1',
            background: 'white',
            color: '#334155',
            width: '100%',
            maxWidth: '400px',
            textAlign: 'center',
            outline: 'none',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}
        />
      </div>
    </div>
  );
}
