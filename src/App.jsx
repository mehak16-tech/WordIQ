import { useState, useEffect } from "react";
import LEVELS from "./levels";
import "./App.css";
import confetti from "canvas-confetti";

export default function App() {

  const [levelIndex, setLevelIndex] = useState(0);
  const [letters, setLetters] = useState([]);
  const [selected, setSelected] = useState("");
  const [usedIndexes, setUsedIndexes] = useState([]);

  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [showPopup, setShowPopup] = useState(false);

  const [animateWord, setAnimateWord] = useState("");
  const [floatingPoints, setFloatingPoints] = useState(null);
  const [activeIndex, setActiveIndex] = useState(null);

  const [time, setTime] = useState(0);

  const currentLevel = LEVELS[levelIndex] || {
    letters: "",
    words: []
  };

  /* ---------------- CONFETTI ---------------- */

  function fireConfetti() {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 }
    });
  }

  /* ---------------- LOAD LEVEL ---------------- */

  useEffect(() => {
    loadLevel();
    setTime(0);
  }, [levelIndex]);

  function loadLevel() {

    if (!currentLevel.letters) return;

    const shuffled = currentLevel.letters
      .split("")
      .sort(() => 0.5 - Math.random());

    setLetters(shuffled);
    setSelected("");
    setUsedIndexes([]);
    setFoundWords([]);
  }

  /* ---------------- TIMER ---------------- */

  useEffect(() => {

    const interval = setInterval(() => {
      setTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);

  }, [levelIndex]);

  /* ---------------- LETTER SELECT ---------------- */

  function selectLetter(letter, index) {

    if (usedIndexes.includes(index)) return;

    setSelected(prev => prev + letter);
    setUsedIndexes(prev => [...prev, index]);

    setActiveIndex(index);

    setTimeout(() => {
      setActiveIndex(null);
    }, 200);
  }

  /* ---------------- SUBMIT WORD ---------------- */

  function submitWord() {

    const word = selected.toUpperCase();

    if (
      currentLevel.words.includes(word) &&
      !foundWords.includes(word)
    ) {

      const newFound = [...foundWords, word];
      setFoundWords(newFound);

      const points = word.length * 2;
      setScore(prev => prev + points);

      setAnimateWord(word);
      setFloatingPoints(points);

      setTimeout(() => {
        setAnimateWord("");
        setFloatingPoints(null);
      }, 800);

      if (newFound.length === currentLevel.words.length) {

        setTimeout(() => {
          fireConfetti();
          setShowPopup(true);
        }, 600);
      }
    }

    clearSelection();
  }

  /* ---------------- HINT ---------------- */

  function useHint() {

    const remaining = currentLevel.words.filter(
      w => !foundWords.includes(w)
    );

    if (remaining.length === 0) return;

    const hintWord = remaining[0];

    const newFound = [...foundWords, hintWord];
    setFoundWords(newFound);

    setScore(prev => Math.max(0, prev - 5));

    setAnimateWord(hintWord);

    setTimeout(() => {
      setAnimateWord("");
    }, 600);

    if (newFound.length === currentLevel.words.length) {

      setTimeout(() => {
        fireConfetti();
        setShowPopup(true);
      }, 600);
    }
  }

  /* ---------------- HELPERS ---------------- */

  function clearSelection() {
    setSelected("");
    setUsedIndexes([]);
  }

  function shuffleLetters() {
    const shuffled = [...letters].sort(() => 0.5 - Math.random());
    setLetters(shuffled);
  }

  function nextLevel() {
    setShowPopup(false);
    setLevelIndex(prev => (prev + 1) % LEVELS.length);
  }

  const progress =
    currentLevel.words.length === 0
      ? 0
      : (foundWords.length / currentLevel.words.length) * 100;

  /* ---------------- JSX ---------------- */

  return (
    <div className="app-bg">

      <div className="game-card">

        <h1 className="title">WordIQ</h1>

        <div className="score">
          Score: <span>{score}</span>
        </div>

        <div className="timer">
          ⏱ {time}s
        </div>

        {/* PROGRESS */}
        <div className="progress-wrapper">

          <div className="progress-text">
            Words: {foundWords.length} / {currentLevel.words.length}
          </div>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

        </div>

        {floatingPoints && (
          <div className="floating-points">
            +{floatingPoints}
          </div>
        )}

        {/* WORD SLOTS */}
        <div className="slots">
          {currentLevel.words.map((word, i) => (
            <div
              key={i}
              className={`slot ${
                animateWord === word ? "slot-animate" : ""
              }`}
            >
              {foundWords.includes(word)
                ? word
                : "_ ".repeat(word.length)}
            </div>
          ))}
        </div>

        {/* LETTERS */}
        <div className="letters">
          {letters.map((l, i) => (
            <div
              key={i}
              className={`letter ${
                usedIndexes.includes(i) ? "used" : ""
              } ${activeIndex === i ? "letter-pop" : ""}`}
              onClick={() => selectLetter(l, i)}
            >
              {l}
            </div>
          ))}
        </div>

        <div className="current">{selected}</div>

        <div className="buttons">
          <button onClick={submitWord}>Submit</button>
          <button onClick={clearSelection}>Clear</button>
          <button onClick={shuffleLetters}>Shuffle</button>
          <button onClick={useHint}>Hint 💡</button>
        </div>

      </div>

      {/* POPUP */}
      {showPopup && (
        <div className="popup-overlay">

          <div className="popup">

            <h2>🎉 Level Complete!</h2>
            <p>Great job!</p>

            <button onClick={nextLevel}>
              Next Level →
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
