import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Baby, Check, Heart, MoonStar, RefreshCcw, Sparkles } from 'lucide-react';
import './styles.css';

import scene from './assets/dollhouse-scene.png';
import choicesSheet from './assets/choices-sheet.png';
import crittersSheet from './assets/happy-critters-sheet.png';

const rooms = [
  { id: 'nursery', name: 'Nursery', grid: [0, 0], icon: '☾' },
  { id: 'bath', name: 'Bath', grid: [1, 0], icon: '◌' },
  { id: 'kitchen', name: 'Kitchen', grid: [2, 0], icon: '◠' },
  { id: 'fort', name: 'Blanket Fort', grid: [3, 0], icon: '✦' }
];

const careItems = [
  { id: 'bottle', name: 'Bottle', grid: [0, 1], icon: '◡' },
  { id: 'bubbles', name: 'Bubbles', grid: [1, 1], icon: '○' },
  { id: 'brush', name: 'Brush', grid: [2, 1], icon: '⌁' },
  { id: 'diaper', name: 'Diaper', grid: [3, 1], icon: '♡' }
];

const toys = [
  { id: 'bunny', name: 'Bunny', grid: [0, 2], icon: '♧' },
  { id: 'teddy', name: 'Teddy', grid: [1, 2], icon: '●' },
  { id: 'star', name: 'Star Pillow', grid: [2, 2], icon: '★' },
  { id: 'puppy', name: 'Puppy', grid: [3, 2], icon: '◆' }
];

const babies = [
  { name: 'Bibi Bunny', face: '🐰', wants: ['nursery', 'bottle', 'bunny'], result: 0 },
  { name: 'Pip Puppy', face: '🐶', wants: ['bath', 'bubbles', 'puppy'], result: 1 },
  { name: 'Kiki Kitten', face: '🐱', wants: ['nursery', 'diaper', 'teddy'], result: 2 },
  { name: 'Toto Teddy', face: '🧸', wants: ['fort', 'brush', 'star'], result: 3 },
  { name: 'Lulu Lamb', face: '🐑', wants: ['fort', 'bottle', 'star'], result: 4 },
  { name: 'Bibi Bow', face: '🎀', wants: ['bath', 'brush', 'bunny'], result: 5 },
  { name: 'Pip Snack', face: '🥣', wants: ['kitchen', 'bottle', 'puppy'], result: 6 },
  { name: 'Kiki Hug', face: '💜', wants: ['nursery', 'diaper', 'teddy'], result: 7 }
];

const emptySelection = { room: null, care: null, toy: null };

function Sprite({ src, cols, rows, grid, className = '', label }) {
  const [x, y] = grid;
  const style = {
    backgroundImage: `url(${src})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    backgroundPosition: `${cols === 1 ? 0 : (x / (cols - 1)) * 100}% ${rows === 1 ? 0 : (y / (rows - 1)) * 100}%`
  };
  return <span className={`sprite ${className}`} role="img" aria-label={label} style={style} />;
}

function ResultSprite({ index, className = '' }) {
  return <Sprite src={crittersSheet} cols={4} rows={2} grid={[index % 4, Math.floor(index / 4)]} className={className} label="happy baby critter" />;
}

function findItem(id) {
  return rooms.find((item) => item.id === id) || careItems.find((item) => item.id === id) || toys.find((item) => item.id === id);
}

function ChoiceRail({ title, items, value, onPick }) {
  return (
    <section className="choice-rail" aria-label={title}>
      <h2>{title}</h2>
      <div className="choice-scroll">
        {items.map((item) => (
          <button key={item.id} className={`option ${value === item.id ? 'selected' : ''}`} onClick={() => onPick(item.id)} aria-pressed={value === item.id}>
            <Sprite src={choicesSheet} cols={4} rows={3} grid={item.grid} label={item.name} />
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Need({ id }) {
  const item = findItem(id);
  return <Sprite src={choicesSheet} cols={4} rows={3} grid={item.grid} className="need-sprite" label={item.name} />;
}

function OrderCard({ baby, ready }) {
  return (
    <aside className={`order-card ${ready ? 'ready' : ''}`}>
      <div className="baby-face" aria-hidden="true">{baby.face}</div>
      <div>
        <p>{baby.name} needs</p>
        <div className="needs">
          {baby.wants.map((want) => <Need key={want} id={want} />)}
        </div>
      </div>
    </aside>
  );
}

function CarePreview({ selection, result }) {
  const room = findItem(selection.room);
  const care = findItem(selection.care);
  const toy = findItem(selection.toy);
  const started = room || care || toy;

  return (
    <div className={`care-preview room-${selection.room || 'empty'}`} aria-label="Baby care preview">
      <div className="preview-stage">
        {result == null ? (
          <>
            <div className="room-glow">{room ? room.icon : <MoonStar size={34} />}</div>
            <div className={`care-object care-${selection.care || 'empty'}`}>{care ? care.icon : <Baby size={34} />}</div>
            <div className={`toy-object toy-${selection.toy || 'empty'}`}>{toy ? toy.icon : <Sparkles size={28} />}</div>
          </>
        ) : (
          <ResultSprite index={result} className="result-sprite" />
        )}
      </div>
      <p>{result == null ? (started ? 'Baby helper' : 'Pick pictures') : 'All cozy!'}</p>
    </div>
  );
}

function nextIndex(current) {
  return (current + 1) % babies.length;
}

function App() {
  const [selection, setSelection] = useState(emptySelection);
  const [babyIndex, setBabyIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Pick three pictures, then help baby.');
  const [result, setResult] = useState(null);
  const baby = babies[babyIndex];
  const hasAllChoices = Boolean(selection.room && selection.care && selection.toy);

  const isMatch = useMemo(() => {
    const [wantedRoom, wantedCare, wantedToy] = baby.wants;
    return selection.room === wantedRoom && selection.care === wantedCare && selection.toy === wantedToy;
  }, [baby, selection]);

  function pick(kind, id) {
    setSelection((current) => ({ ...current, [kind]: id }));
    setResult(null);
    setMessage('Good pick. Add the other pictures.');
  }

  function helpBaby() {
    if (!hasAllChoices) {
      setMessage('Pick a room, care, and toy.');
      setResult(null);
      return;
    }

    if (isMatch) {
      setScore((current) => current + 1);
      setResult(baby.result);
      setMessage('Baby is cozy!');
      window.setTimeout(() => {
        setBabyIndex((current) => nextIndex(current));
        setSelection(emptySelection);
        setResult(null);
        setMessage('New baby is ready.');
      }, 1400);
    } else {
      setMessage('Almost. Match the pictures.');
      setResult(null);
    }
  }

  function resetGame() {
    setSelection(emptySelection);
    setBabyIndex(0);
    setScore(0);
    setResult(null);
    setMessage('Pick three pictures, then help baby.');
  }

  return (
    <main className="app-shell">
      <section className="game-board">
        <img className="scene-art" src={scene} alt="Cozy critter dollhouse" />
        <header className="topbar">
          <div className="title-card">
            <span aria-hidden="true">☾</span>
            <h1>Naomi's Cozy Critter House</h1>
          </div>
          <div className="score" aria-label={`${score} cozy hearts`}>
            <Heart fill="currentColor" size={23} />
            <span>{score}</span>
          </div>
        </header>

        <OrderCard baby={baby} ready={hasAllChoices && isMatch} />

        <div className="play-controls">
          <CarePreview selection={selection} result={result} />
          <div className={`message ${hasAllChoices && isMatch ? 'ready' : ''}`}>
            {hasAllChoices && isMatch ? <Check size={23} /> : <Sparkles size={23} />}
            <span>{message}</span>
          </div>
          <button className="help-button" onClick={helpBaby}>
            <Baby size={30} />
            Help Baby!
          </button>
          <button className="reset-button" onClick={resetGame} aria-label="Start over">
            <RefreshCcw size={26} />
          </button>
        </div>
      </section>

      <nav className="controls" aria-label="Care choices">
        <ChoiceRail title="1. Pick a Room" items={rooms} value={selection.room} onPick={(id) => pick('room', id)} />
        <ChoiceRail title="2. Baby Care" items={careItems} value={selection.care} onPick={(id) => pick('care', id)} />
        <ChoiceRail title="3. Cozy Toy" items={toys} value={selection.toy} onPick={(id) => pick('toy', id)} />
      </nav>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
