import React, { useEffect, useState } from 'react';
import './App.css';

const CARD_VALUES = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5];

function createDeck() {
  return [...CARD_VALUES]
    .sort(() => Math.random() - 0.5)
    .map((value, index) => ({ id: `${value}-${index}-${Math.random()}`, value }));
}

function App() {
  const [cards, setCards] = useState(createDeck);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (flipped.length !== 2) return;

    setLocked(true);
    setMoves((count) => count + 1);
    const [first, second] = flipped;

    if (cards[first].value === cards[second].value) {
      const matchTimer = window.setTimeout(() => {
        setMatched((current) => [...current, cards[first].id, cards[second].id]);
        setFlipped([]);
        setLocked(false);
      }, 350);
      return () => window.clearTimeout(matchTimer);
    }

    const mismatchTimer = window.setTimeout(() => {
      setFlipped([]);
      setLocked(false);
    }, 750);
    return () => window.clearTimeout(mismatchTimer);
  }, [flipped, cards]);

  const handleCardClick = (index) => {
    if (
      locked ||
      flipped.includes(index) ||
      matched.includes(cards[index].id)
    ) return;

    setFlipped((current) => [...current, index]);
  };

  const resetGame = () => {
    setCards(createDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
  };

  const isComplete = matched.length === cards.length;

  return (
    <main className="game-shell">
      <section className="game-panel" aria-label="Memory matching game">
        <header className="game-header">
          <div>
            <p className="eyebrow">Card matching</p>
            <h1>Memory Game</h1>
          </div>
          <div className="moves" aria-live="polite">
            <span>Moves</span>
            <strong>{moves}</strong>
          </div>
        </header>

        {isComplete ? (
          <div className="completion" role="status">
            <div className="completion-mark">✓</div>
            <h2>Board cleared!</h2>
            <p>You matched every pair in {moves} moves.</p>
          </div>
        ) : (
          <div className="card-grid" role="group" aria-label="Memory cards">
            {cards.map((card, index) => {
              const isMatched = matched.includes(card.id);
              const isFlipped = flipped.includes(index) || isMatched;

              if (isMatched) {
                return <div className="card-slot" key={card.id} aria-hidden="true" />;
              }

              return (
                <button
                  className={`memory-card ${isFlipped ? 'is-flipped' : ''}`}
                  type="button"
                  key={card.id}
                  onClick={() => handleCardClick(index)}
                  aria-label={isFlipped ? `Card ${card.value}` : 'Face-down card'}
                  aria-pressed={isFlipped}
                >
                  <span className="card-inner">
                    <span className="card-face card-back">
                      <span className="card-pattern" />
                    </span>
                    <span className="card-face card-front" aria-hidden="true">
                      {card.value}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button className="reset-button" type="button" onClick={resetGame}>
          <span aria-hidden="true">↻</span>
          New Game
        </button>

        <section className="rules" aria-labelledby="rules-heading">
          <h2 id="rules-heading">How to play</h2>
          <ul>
            <li>Flip two cards per turn to reveal their numbers.</li>
            <li>Matching pairs are removed from the board.</li>
            <li>If they do not match, both cards turn face-down after a short pause.</li>
            <li>Match all five pairs to clear the board and win.</li>
          </ul>
        </section>
      </section>
    </main>
  );
}

export default App;