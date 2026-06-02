import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function WordNinja({ onBack }) {
  const [ninjas, setNinjas] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const inputRef = useRef(null);
  const wordsPool = useRef(['ninja', 'sword', 'slash', 'strike', 'shadow', 'blade', 'stealth', 'swift']);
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
        .filter(w => w.length > 3);
    }
    if (inputRef.current) inputRef.current.focus();
  }, []);

  // Game Loop
  useEffect(() => {
    if (gameOver) return;

    let spawnTimer;
    const spawn = () => {
      setNinjas(prev => {
        if (prev.length > 4) return prev;
        const randomWord = wordsPool.current[Math.floor(Math.random() * wordsPool.current.length)];
        return [...prev, { 
          id: Date.now(), 
          word: randomWord, 
          x: Math.random() * 70 + 10, 
          y: Math.random() * 70 + 10,
          lifespan: 100 // 100 ticks = ~4 seconds initially
        }];
      });
      spawnTimer = setTimeout(spawn, 1500 / speedRef.current);
    };
    spawn();

    const lifespanInterval = setInterval(() => {
      setNinjas(prev => {
        const next = prev.map(n => ({ ...n, lifespan: n.lifespan - (1 * speedRef.current) })); // Decrease lifespan faster
        
        const vanished = next.filter(n => n.lifespan <= 0);
        if (vanished.length > 0) {
          setMissed(m => {
            if (m + vanished.length >= 3) setGameOver(true);
            return m + vanished.length;
          });
        }
        
        return next.filter(n => n.lifespan > 0);
      });
    }, 40); // 40ms per tick

    return () => {
      clearTimeout(spawnTimer);
      clearInterval(lifespanInterval);
    };
  }, [gameOver]);

  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().trim();
    setCurrentInput(val);

    const hitIndex = ninjas.findIndex(n => n.word === val);
    if (hitIndex !== -1) {
      // Create slash effect (could be enhanced)
      setNinjas(prev => prev.filter((_, i) => i !== hitIndex));
      setCurrentInput('');
      setScore(s => s + 20);
    }
  };

  const resetGame = () => {
    setGameOver(false);
    setNinjas([]);
    setScore(0);
    setMissed(0);
    setCurrentInput('');
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="tm-game-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <button className="tm-back-btn" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }} onClick={onBack}>&larr; Menu</button>
      
      <div className="tm-hud" style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 10 }}>
        <div className="tm-stat-box" style={{ background: 'rgba(220, 38, 38, 0.2)', borderColor: '#dc2626' }}>
          <span className="tm-stat-label" style={{ color: '#fca5a5' }}>Misses Allowed</span>
          <span className="tm-stat-value" style={{ background: 'none', color: '#dc2626' }}>{3 - missed}</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
      </div>

      <div style={{ width: '100%', height: '500px', backgroundColor: '#020617', position: 'relative', backgroundImage: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)' }}>
        
        {/* Ninjas */}
        {ninjas.map(n => (
          <div key={n.id} style={{
            position: 'absolute',
            left: `${n.x}%`,
            top: `${n.y}%`,
            background: 'rgba(15, 23, 42, 0.9)',
            border: '2px solid #64748b',
            padding: '1rem',
            borderRadius: '12px',
            color: '#f8fafc',
            fontWeight: 'bold',
            transform: `scale(${n.lifespan / 100 + 0.2})`,
            opacity: n.lifespan / 100 + 0.2,
            boxShadow: '0 0 15px rgba(255,255,255,0.1)',
            transition: 'transform 0.05s linear, opacity 0.05s linear'
          }}>
            🥷 {n.word}
            {/* Progress bar for lifespan */}
            <div style={{ height: '4px', background: '#dc2626', width: `${n.lifespan}%`, position: 'absolute', bottom: '-2px', left: 0, borderRadius: '4px' }}></div>
          </div>
        ))}

        {gameOver && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <h2 style={{ color: '#dc2626', fontSize: '4rem', margin: '0', textTransform: 'uppercase', letterSpacing: '5px' }}>Defeated</h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.5rem' }}>The ninjas escaped. Score: {score}</p>
            <button className="tm-restart-btn" onClick={resetGame} style={{ background: '#dc2626', borderColor: '#991b1b' }}>Try Again</button>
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
          placeholder="Type the ninja words before they vanish!"
          style={{
            padding: '1rem',
            fontSize: '1.5rem',
            borderRadius: '8px',
            border: '2px solid #475569',
            background: 'rgba(30, 41, 59, 0.8)',
            color: '#f8fafc',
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
