import { useEffect, useRef, useState } from 'react';
import { commonPrefix } from '../shell/shell.js';

/* ============================================================
   The output log is the clearest win from React: it is just an
   array rendered with .map(). No createElement, no appendChild,
   no remembering to scroll -- add to the array and the DOM follows.
   ============================================================ */

export default function Terminal({
  lines, collapsed, onToggle, onSubmit, onPrint, candidates,
}) {
  const [value, setValue] = useState('');

  const outputRef = useRef(null);
  const inputRef  = useRef(null);

  // History doesn't affect what's on screen, so it lives in refs rather
  // than state. Putting it in state would re-render the whole terminal
  // every time you pressed an arrow key, for no visible benefit.
  const historyRef = useRef([]);
  const indexRef   = useRef(0);

  // Browsers don't auto-scroll on append, so pin to the newest line
  // whenever the list changes.
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, collapsed]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  /* ---- Tab completion ----
     Real shell semantics: one match fills itself in; several fill in as
     far as they all agree, and print the candidate list if they already
     agree that far. */
  function complete() {
    const typed = value.trimStart().toLowerCase();

    // Once there's a space the first word is settled.
    if (/\s/.test(typed)) return;

    const matches = candidates(typed);
    if (matches.length === 0) return;

    if (matches.length === 1) {
      setValue(matches[0] + ' ');
      return;
    }

    const shared = commonPrefix(matches);
    if (shared.length > typed.length) {
      setValue(shared);                    // grow as far as they agree
    } else {
      onPrint(`> ${typed}`, 'echo');       // already there: show options
      onPrint('  ' + matches.join('   '));
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault();   // stop Tab moving focus out of the input
      complete();
      return;
    }

    if (event.key === 'Enter') {
      const raw = value;
      setValue('');

      const history = historyRef.current;
      if (raw.trim() !== '' && raw !== history[history.length - 1]) {
        history.push(raw);
      }
      indexRef.current = history.length;

      onSubmit(raw);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();   // stop the caret jumping to position 0
      if (indexRef.current > 0) {
        indexRef.current -= 1;
        setValue(historyRef.current[indexRef.current]);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const history = historyRef.current;
      // The cursor resting at history.length is what makes "down past the
      // newest entry" clear the line rather than sticking.
      if (indexRef.current < history.length - 1) {
        indexRef.current += 1;
        setValue(history[indexRef.current]);
      } else {
        indexRef.current = history.length;
        setValue('');
      }
    }
  }

  return (
    <footer className={collapsed ? 'terminal collapsed' : 'terminal'}>
      {!collapsed && (
        <div className="terminal-output" ref={outputRef}>
          {lines.map(line => (
            <div key={line.id} className={line.kind}>{line.text}</div>
          ))}
        </div>
      )}

      <div className="terminal-input-line">
        <button
          className="terminal-toggle"
          onClick={onToggle}
          aria-expanded={!collapsed}
          title="Toggle terminal history"
        >
          {collapsed ? '▲' : '▼'}
        </button>
        <span className="prompt">&gt;</span>
        <input
          className="terminal-input"
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck="false"
          aria-label="Command input"
          placeholder="type help"
        />
      </div>
    </footer>
  );
}
