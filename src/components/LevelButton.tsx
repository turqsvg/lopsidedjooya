'use client';
import { useState } from 'react';

/** Straightens every crooked thing on the page. */
export function LevelButton() {
  const [level, setLevel] = useState(false);
  return (
    <button
      className="level" aria-pressed={level}
      onClick={() => { document.documentElement.toggleAttribute('data-level', !level); setLevel(!level); }}
    >
      <span className="vial" aria-hidden><i /></span>
      {level ? 'Make it lopsided again' : 'Straighten everything'}
    </button>
  );
}
