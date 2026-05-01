'use client';
import { useState, KeyboardEvent } from 'react';

interface SkillsInputProps {
  value: string[];
  onChange: (skills: string[]) => void;
  placeholder?: string;
}

export default function SkillsInput({ value, onChange, placeholder = 'Type a skill and press Enter' }: SkillsInputProps) {
  const [input, setInput] = useState('');

  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.map((s) => s.toLowerCase()).includes(trimmed.toLowerCase())) {
      onChange([...value, trimmed]);
    }
    setInput('');
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); add(); }
    if (e.key === 'Backspace' && !input && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 8, background: 'var(--bg-input)', display: 'flex', flexWrap: 'wrap', gap: 6, minHeight: 44 }}>
      {value.map((s) => (
        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100, background: 'rgba(61,139,255,0.1)', color: 'var(--accent)', fontSize: 13, border: '1px solid rgba(61,139,255,0.2)' }}>
          {s}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== s))}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>
        </span>
      ))}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKey}
        placeholder={value.length === 0 ? placeholder : ''}
        style={{ border: 'none', outline: 'none', background: 'transparent', color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', flexGrow: 1, minWidth: 120 }}
      />
    </div>
  );
}