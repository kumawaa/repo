/* A component small enough to show the whole idea at once: its
   appearance is DERIVED from props, never assigned to. There is no
   "also remember to update the button" step, because the button has no
   state of its own to fall out of sync. */

export default function TopBar({ title, theme, onToggleTheme }) {
  const next = theme === 'night' ? 'day' : 'night';

  return (
    <header className="topbar">
      <button
        className="theme-btn"
        onClick={onToggleTheme}
        title={`Switch to ${next}`}
      >
        {theme === 'night' ? '☀' : '☾'}
      </button>
      <h1 className="title">{title}</h1>
    </header>
  );
}
