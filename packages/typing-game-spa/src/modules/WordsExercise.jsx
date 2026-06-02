import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function WordsExercise({ onBack }) {
  const [words, setWords] = useState(['practice', 'typing', 'single', 'words', 'quickly', 'accuracy', 'focus', 'speed']);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [score, setScore] = useState(0);
  
  const inputRef = useRef(null);

  useEffect(() => {
    if (window.typingMasterSettings && window.typingMasterSettings.passage) {
      // Split passage into words and clean punctuation
      const passageWords = window.typingMasterSettings.passage
        .toLowerCase()
        .replace(/[.,]/g, '')
        .split(' ')
        .filter(w => w.length > 0);
      
      // Shuffle words
      setWords(passageWords.sort(() => 0.5 - Math.random()));
    }
    if (inputRef.current) inputRef.current.focus();
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    // Prevent spacebar scrolling
    if (val.endsWith(' ')) {
      const typedWord = val.trim();
      if (typedWord === words[currentIndex]) {
        setScore(s => s + 1);
        setCurrentInput('');
        setCurrentIndex(i => (i + 1) % words.length);
      }
    } else {
      setCurrentInput(val);
    }
  };

  const handleKeyDown = (e) => {
    // If they press Enter instead of space to submit
    if (e.key === 'Enter') {
      if (currentInput.trim() === words[currentIndex]) {
        setScore(s => s + 1);
        setCurrentInput('');
        setCurrentIndex(i => (i + 1) % words.length);
      }
    }
  };

  return (
    <div className="tm-game-wrapper">
      <button className="tm-back-btn" onClick={onBack}>&larr; Back to Menu</button>
      
      <div className="tm-hud">
        <div className="tm-stat-box">
          <span className="tm-stat-label">Score</span>
          <span className="tm-stat-value">{score}</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Word</span>
          <span className="tm-stat-value">{currentIndex + 1} / ∞</span>
        </div>
      </div>

      <div className="tm-typing-area" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ fontSize: '3rem', margin: '0 0 2rem 0', color: '#38bdf8' }}>
          {words[currentIndex]}
        </h2>
        
        <input 
          ref={inputRef}
          type="text" 
          value={currentInput}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type the word and press Space..."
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
