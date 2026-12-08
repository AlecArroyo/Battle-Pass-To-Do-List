import React from 'react';

export function Masthead({ activeView = 'passes', onChangeView, streaksCount = 0 }) {
  const today = new Date().toLocaleDateString('es-CR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const formattedDate = today.charAt(0).toUpperCase() + today.slice(1);

  const handleExport = () => {
    const raw = localStorage.getItem('pasesDeVida:data') || JSON.stringify({ battlePasses: [], streaks: [] });
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pases-de-vida.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="masthead">
      <div className="masthead-flag">
        <h1 className="masthead-title">Pases <span className="accent">de Vida</span></h1>
        <p className="masthead-tagline">Diario personal de hábitos, misiones y pequeñas victorias</p>
      </div>
      <div className="masthead-strip">
        <span className="masthead-date">{formattedDate}</span>
        <nav className="masthead-nav" aria-label="Secciones principales">
          <button
            type="button"
            className={`masthead-tab ${activeView === 'passes' ? 'is-active' : ''}`}
            onClick={() => onChangeView?.('passes')}
          >
            Pases de Batalla
          </button>
          <button
            type="button"
            className={`masthead-tab ${activeView === 'streaks' ? 'is-active' : ''}`}
            onClick={() => onChangeView?.('streaks')}
          >
            🔥 Streaks{streaksCount > 0 ? ` (${streaksCount})` : ''}
          </button>
        </nav>
        <button type="button" className="btn btn--ghost" onClick={handleExport} title="Exportar tus datos a un archivo">
          Exportar datos
        </button>
      </div>
    </header>
  );
}