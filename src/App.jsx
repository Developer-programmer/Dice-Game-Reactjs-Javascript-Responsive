import { useEffect, useRef, useState } from 'react'
import './App.css'

function App() {
  const [started, setStarted] = useState(false)
  const [selected, setSelected] = useState(null)
  const [die, setDie] = useState(1)
  const [rolling, setRolling] = useState(false)
  const [scores, setScores] = useState(Array(8).fill(null))
  const [rulesOpen, setRulesOpen] = useState(false)
  const [lastResult, setLastResult] = useState('')
  const rollTimer = useRef(null)

  const completed = scores.filter((score) => score !== null).length
  const total = scores.reduce((sum, score) => sum + (score ?? 0), 0)
  const matches = scores.filter((score) => score > 0).length
  const gameOver = completed === 8

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') setRulesOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => {
      window.removeEventListener('keydown', handleEscape)
      if (rollTimer.current) window.clearInterval(rollTimer.current)
    }
  }, [])

  const startGame = () => {
    setStarted(true)
    setLastResult('Choose a number, then roll the die.')
  }

  const selectNumber = (number) => {
    if (!started) {
      setStarted(true)
      setLastResult('Game started! Now roll for your number.')
    }
    if (scores[number - 1] !== null) {
      setLastResult(`Box ${number} is already scored.`)
      return
    }
    setSelected(number)
    setLastResult(`Target locked: ${number}. Roll the die!`)
  }

  const rollDice = () => {
    if (!started) {
      setStarted(true)
      setLastResult('Choose a number before rolling.')
      return
    }
    if (selected === null) {
      setLastResult('Choose one of the 8 number boxes first.')
      return
    }
    if (scores[selected - 1] !== null || rolling) return

    setRolling(true)
    setLastResult('Rolling...')

    let ticks = 0
    rollTimer.current = window.setInterval(() => {
      setDie(Math.floor(Math.random() * 8) + 1)
      ticks += 1
      if (ticks === 12) {
        window.clearInterval(rollTimer.current)
        rollTimer.current = null
        const result = Math.floor(Math.random() * 8) + 1
        const points = result === selected ? selected * 10 : 0
        setDie(result)
        setScores((current) => {
          const next = [...current]
          next[selected - 1] = points
          return next
        })
        setRolling(false)
        setLastResult(
          points
            ? `Perfect match! ${selected} earns ${points} points.`
            : `You rolled ${result}. No match for ${selected}.`,
        )
      }
    }, 65)
  }

  const resetGame = () => {
    if (rollTimer.current) {
      window.clearInterval(rollTimer.current)
      rollTimer.current = null
    }
    setStarted(false)
    setSelected(null)
    setDie(1)
    setRolling(false)
    setScores(Array(8).fill(null))
    setLastResult('')
  }

  return (
    <main className="game-page">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="brand-mark">8</span>
          <span>DICE CLUB</span>
        </button>
        <div className="header-actions">
          <button className="text-button" type="button" onClick={() => setRulesOpen(true)}>
            <span aria-hidden="true">ⓘ</span> Rules
          </button>
          <button className="text-button" type="button" onClick={resetGame}>
            <span aria-hidden="true">↻</span> Reset Score
          </button>
        </div>
      </header>

      <section className="number-strip" aria-label="Choose a target number">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => {
          const used = scores[number - 1] !== null
          return (
            <button
              key={number}
              type="button"
              className={`number-box ${selected === number ? 'active' : ''} ${used ? 'used' : ''}`}
              onClick={() => selectNumber(number)}
              aria-pressed={selected === number}
              disabled={used}
            >
              <span>{number}</span>
              {used && <b>{scores[number - 1]}</b>}
            </button>
          )
        })}
      </section>

      <div className="game-shell">
        <section className="hero-panel">
          <div className="eyebrow">Lucky roll challenge</div>
          <h1>DICE GAME</h1>
          <p className="hero-subtitle">Match the number. Score the points.</p>
          {!started ? (
            <button className="play-button" type="button" onClick={startGame}>
              Play Now <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button className="play-button" type="button" onClick={rollDice} disabled={rolling || gameOver}>
              {rolling ? 'Rolling...' : gameOver ? 'Game Complete' : 'Roll the Dice'} <span aria-hidden="true">{rolling ? '⋯' : '→'}</span>
            </button>
          )}

          <div className="dice-stage">
            <div className="spark spark-one">✦</div>
            <div className="spark spark-two">✦</div>
            <div className={`eight-die ${rolling ? 'rolling' : ''}`} aria-label={`Die shows ${die}`}>
              <span>{die}</span>
            </div>
          </div>

          <div className={`game-status ${lastResult ? 'visible' : ''}`} aria-live="polite">
            {lastResult || 'Choose a number to begin'}
          </div>
        </section>

        <aside className="score-panel">
          <div className="score-heading">
            <div>
              <span className="score-kicker">Your score</span>
              <h2>Score Card</h2>
            </div>
            <div className="total-score">{total}<span>PTS</span></div>
          </div>

          <div className="score-table" role="table" aria-label="Dice score card">
            <div className="score-table-head" role="row">
              <span role="columnheader">Number</span>
              <span role="columnheader">Result</span>
              <span role="columnheader">Points</span>
            </div>
            {scores.map((score, index) => (
              <div
                className={`score-row ${selected === index + 1 ? 'selected' : ''}`}
                role="row"
                key={index}
              >
                <span className="row-number" role="cell">{index + 1}</span>
                <span role="cell" className={score !== null ? 'result-used' : ''}>
                  {score === null ? '—' : score > 0 ? 'Matched' : 'Miss'}
                </span>
                <strong role="cell">{score ?? '—'}</strong>
              </div>
            ))}
          </div>

          <div className="score-summary">
            <div>
              <strong>{matches}</strong>
              <span>Matches</span>
            </div>
            <div>
              <strong>{completed}/8</strong>
              <span>Rounds</span>
            </div>
            <div>
              <strong>{gameOver ? (total >= 250 ? 'Win' : 'Try Again') : 'Live'}</strong>
              <span>Status</span>
            </div>
          </div>
        </aside>
      </div>

      {rulesOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setRulesOpen(false)}>
          <section
            className="rules-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rules-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" type="button" onClick={() => setRulesOpen(false)} aria-label="Close rules">×</button>
            <span className="modal-kicker">How to play</span>
            <h2 id="rules-title">Dice Game Rules</h2>
            <ol>
              <li><span>1</span><p><strong>Pick a number</strong>Choose any open square from 1 to 8.</p></li>
              <li><span>2</span><p><strong>Roll the die</strong>Press “Roll the Dice” to make your eight-sided die spin.</p></li>
              <li><span>3</span><p><strong>Score points</strong>Match the rolled number to earn that number × 10 points.</p></li>
              <li><span>4</span><p><strong>Complete the card</strong>Use all eight numbers. You win with 250 or more points.</p></li>
            </ol>
            <button className="modal-button" type="button" onClick={() => setRulesOpen(false)}>Got it</button>
          </section>
        </div>
      )}
    </main>
  )
}

export default App
