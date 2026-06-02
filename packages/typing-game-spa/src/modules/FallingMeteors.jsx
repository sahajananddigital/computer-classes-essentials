import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function FallingMeteors({ onBack }) {
  const [meteors, setMeteors] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  
  const inputRef = useRef(null);
  const wordsPool = useRef(['speed', 'type', 'falling', 'meteor', 'crash', 'keyboard', 'planet', 'earth']);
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
      setMeteors(prev => {
        if (prev.length > 5) return prev;
        const randomWord = wordsPool.current[Math.floor(Math.random() * wordsPool.current.length)];
        return [...prev, { id: Date.now(), word: randomWord, x: Math.random() * 80 + 10, y: 0 }];
      });
      spawnTimer = setTimeout(spawn, 1500 / speedRef.current);
    };
    spawn();

    const moveInterval = setInterval(() => {
      setMeteors(prev => {
        const next = prev.map(m => ({ ...m, y: m.y + (1 * speedRef.current) })); // Move down
        
        const crashed = next.filter(m => m.y >= 90);
        if (crashed.length > 0) {
          setLives(l => {
            if (l - crashed.length <= 0) setGameOver(true);
            return l - crashed.length;
          });
        }
        
        return next.filter(m => m.y < 90);
      });
    }, 100);

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(moveInterval);
    };
  }, [gameOver]);

  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().trim();
    setCurrentInput(val);

    const hitIndex = meteors.findIndex(m => m.word === val);
    if (hitIndex !== -1) {
      setMeteors(prev => prev.filter((_, i) => i !== hitIndex));
      setCurrentInput('');
      setScore(s => s + 10);
    }
  };

  const resetGame = () => {
    setGameOver(false);
    setMeteors([]);
    setScore(0);
    setLives(3);
    setCurrentInput('');
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="tm-game-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <button className="tm-back-btn" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }} onClick={onBack}>&larr; Menu</button>
      
      <div className="tm-hud" style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
        <div className="tm-stat-box" style={{ background: 'rgba(239, 68, 68, 0.2)', borderColor: '#ef4444' }}>
          <span className="tm-stat-label" style={{ color: '#fca5a5' }}>Lives</span>
          <span className="tm-stat-value" style={{ background: 'none', color: '#ef4444' }}>{'❤️'.repeat(Math.max(0, lives))}</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
      </div>

      <div style={{ width: '100%', height: '500px', backgroundColor: '#0f172a', position: 'relative', borderBottom: '2px solid #ef4444' }}>
        
        {/* Meteors */}
        {meteors.map(m => (
          <div key={m.id} style={{
            position: 'absolute',
            left: `${m.x}%`,
            top: `${m.y}%`,
            background: 'linear-gradient(180deg, #f97316, #ef4444)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: 'bold',
            boxShadow: '0 10px 15px -3px rgba(239, 68, 68, 0.5)',
            transition: 'top 0.1s linear'
          }}>
            ☄️ {m.word}
          </div>
        ))}

        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h2 style={{ color: '#ef4444', fontSize: '3rem', margin: '0' }}>GAME OVER</h2>
            <p style={{ color: 'white' }}>The meteors hit the ground! Score: {score}</p>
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
          placeholder="Type the falling meteor words..."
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
