'use client';
import { useState } from 'react';
import { site } from '@content/site';

export function Greeting() {
  const [name, setName] = useState(site.nicknames[0]);
  return (
    <div className="greeting">
      <p className="hello" aria-live="polite">Hi! I’m <mark key={name}>{name}</mark></p>
      <div className="names" role="group" aria-label="Choose what to call me">
        <span>Call me</span>
        {site.nicknames.map((n) => <button key={n} aria-pressed={n === name} onClick={() => setName(n)}>{n}</button>)}
      </div>
    </div>
  );
}
