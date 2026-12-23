'use client';
import { useState } from 'react';

export default function SkillsInput({ value, onChange, label }: { value: string[]; onChange: (skills: string[]) => void; label: string }) {
  const [text, setText] = useState('');
  const add = () => {
    const known = new Set(value.map((s) => s.toLowerCase()));
    const fresh = text.split(',').map((s) => s.trim().slice(0, 40)).filter((s) => s && !known.has(s.toLowerCase()));
    if (fresh.length) onChange([...value, ...new Set(fresh)].slice(0, 60));
    setText('');
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <label className="field">
        {label}
        <input
          className="input"
          value={text}
          placeholder="Type a skill and press Enter"
          onChange={(e) => setText(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault(); // Enter adds the skill instead of sending the form
            add();
          }}
        />
      </label>
      <ul className="chips">
        {value.map((s) => <li key={s} className="tag">{s}<button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(value.filter((x) => x !== s))}>×</button></li>)}
      </ul>
    </div>
  );
}
