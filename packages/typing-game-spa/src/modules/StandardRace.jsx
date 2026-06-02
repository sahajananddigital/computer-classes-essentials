import { useState, useEffect, useRef } from 'react';
import '../App.css';

export default function StandardRace({ onBack }) {
  const [text, setText] = useState("The quick brown fox jumps over the lazy dog. This is an interactive typing game to improve your speed and accuracy. Ready, set, go!");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [combo, setCombo] = useState(0);
  
  const inputRef = useRef(null);

  // Load WP settings if available
  useEffect(() => {
    if (window.typingMasterSettings && window.typingMasterSettings.passage) {
      setText(window.typingMasterSettings.passage);
    }
    if (inputRef.current) inputRef.current.focus();
  }, []);

  const handleKeyDown = (e) => {
    if (isFinished) return;
    
    // Prevent default scrolling when pressing Space
    if (e.key === ' ') {
      e.preventDefault();
    }

    // Ignore meta keys
    if (e.key.length > 1) return;

    if (!startTime) {
      setStartTime(Date.now());
    }

    const expectedChar = text[currentIndex];

    if (e.key === expectedChar) {
      setCurrentIndex((prev) => prev + 1);
      setCombo((prev) => prev + 1);
      
      if (currentIndex + 1 === text.length) {
        setIsFinished(true);
      }
    } else {
      setErrors((prev) => prev + 1);
      setCombo(0);
    }
  };

  useEffect(() => {
    if (startTime && !isFinished) {
      const interval = setInterval(() => {
        const timeElapsed = (Date.now() - startTime) / 1000 / 60; // in minutes
        const wordsTyped = currentIndex / 5; // Standard 5 chars = 1 word
        setWpm(Math.round(wordsTyped / timeElapsed));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startTime, currentIndex, isFinished]);

  const accuracy = currentIndex > 0 ? Math.round(((currentIndex - errors) / currentIndex) * 100) : 100;
  const progressPercent = (currentIndex / text.length) * 100;

  const restart = () => {
    setCurrentIndex(0);
    setErrors(0);
    setStartTime(null);
    setWpm(0);
    setIsFinished(false);
    setCombo(0);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="tm-game-wrapper" tabIndex={0} onKeyDown={handleKeyDown} ref={inputRef}>
      
      {/* Back Button */}
      {onBack && (
        <button className="tm-back-btn" onClick={onBack}>&larr; Back to Menu</button>
      )}

      {/* HUD (Heads Up Display) */}
      <div className="tm-hud">
        <div className="tm-stat-box">
          <span className="tm-stat-label">WPM</span>
          <span className="tm-stat-value">{wpm}</span>
        </div>
        <div className="tm-stat-box">
          <span className="tm-stat-label">Accuracy</span>
          <span className="tm-stat-value">{Math.max(0, accuracy)}%</span>
        </div>
        <div className={`tm-combo-box ${combo > 10 ? 'tm-combo-active' : ''}`}>
          <span className="tm-stat-label">Combo</span>
          <span className="tm-stat-value">x{Math.floor(combo / 10) + 1}</span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="tm-progress-track">
        <div className="tm-progress-fill" style={{ width: `${progressPercent}%` }}></div>
        <div className="tm-avatar" style={{ left: `${progressPercent}%` }}>🚀</div>
      </div>

      {/* Main Typing Area */}
      {!isFinished ? (
        <div className="tm-typing-area">
          <p className="tm-text">
            <span className="tm-typed">{text.substring(0, currentIndex)}</span>
            <span className="tm-cursor">{text.charAt(currentIndex)}</span>
            <span className="tm-upcoming">{text.substring(currentIndex + 1)}</span>
          </p>
          <div className="tm-instructions">Start typing to begin the race!</div>
        </div>
      ) : (
        <div className="tm-results">
          <h2>Race Finished! 🏁</h2>
          <div className="tm-results-stats">
            <div><strong>WPM:</strong> {wpm}</div>
            <div><strong>Accuracy:</strong> {Math.max(0, accuracy)}%</div>
            <div><strong>Errors:</strong> {errors}</div>
          </div>
          <button className="tm-restart-btn" onClick={restart}>Play Again</button>
        </div>
      )}

    </div>
  );
}
