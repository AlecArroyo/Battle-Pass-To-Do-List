import React from 'react';

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function StreaksBoard({
  streaks,
  isLoading,
  onNewStreak,
  onEditStreak,
  onDeleteStreak,
  onCheckInStreak,
  onResetStreak,
}) {
  if (isLoading) {
    return (
      <div className="loading-edition" aria-live="polite">
        <div className="loading-spinner" aria-hidden="true" />
        <h2>Cargando rachas…</h2>
        <p>Consultando el archivo de constancia.</p>
      </div>
    );
  }

  return (
    <section className="streaks-section">
      <div className="streaks-header">
        <div>
          <p className="streaks-kicker">Registro de constancia</p>
          <h2 className="streaks-heading">Streaks</h2>
          <p className="streaks-subtitle">
            Lleva el conteo de tus rachas diarias, automáticas o por check-in.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={onNewStreak}>
          + Nuevo Streak
        </button>
      </div>

      {streaks.length === 0 ? (
        <div className="no-edition">
          <p className="no-edition-mark">🔥</p>
          <h2>Sin streaks todavía</h2>
          <p>
            Crea tu primera racha, por ejemplo: «Cantidad de días sin bañarme con agua caliente».
          </p>
          <button type="button" className="btn btn--primary" onClick={onNewStreak}>
            Crear primer streak
          </button>
        </div>
      ) : (
        <div className="streaks-grid">
          {streaks.map((streak) => {
            const days = Number(streak.currentStreak) || 0;
            const best = Number(streak.bestStreak) || 0;
            const isCheckIn = streak.mode === 'checkin';

            return (
              <article
                key={streak.id}
                className="streak-card"
                style={{ '--streak-accent': streak.color || '#7c2430' }}
              >
                <div className="streak-card-accent" />

                <div className="streak-card-top">
                  <div className="streak-card-identity">
                    <span className="streak-icon" aria-hidden="true">
                      {streak.icon || '🔥'}
                    </span>
                    <div>
                      <h3 className="streak-title">{streak.title}</h3>
                      <span className={`streak-mode-badge streak-mode-badge--${streak.mode}`}>
                        {isCheckIn ? 'Check-in diario' : 'Automático'}
                      </span>
                    </div>
                  </div>

                  <div className="streak-card-tools">
                    <button
                      type="button"
                      className="btn btn--ghost streak-icon-btn"
                      onClick={() => onEditStreak(streak)}
                      title="Editar streak"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost streak-icon-btn streak-icon-btn--danger"
                      onClick={() => onDeleteStreak(streak.id)}
                      title="Eliminar streak"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {streak.description && (
                  <p className="streak-description">{streak.description}</p>
                )}

                <div className="streak-counter-box">
                  <div className="streak-counter-main">
                    <span className="streak-days-number">{days}</span>
                    <span className="streak-days-label">
                      {days === 1 ? 'día' : 'días'}
                    </span>
                  </div>
                  <div className="streak-meta">
                    <span>Récord: <strong>{best} {best === 1 ? 'día' : 'días'}</strong></span>
                    <span>Inicio: <strong>{formatShortDate(streak.startedAt)}</strong></span>
                  </div>
                </div>

                <div className="streak-actions">
                  {isCheckIn && (
                    <button
                      type="button"
                      className={`btn ${streak.checkedInToday ? 'btn--ghost streak-btn-done' : 'btn--primary'}`}
                      disabled={streak.checkedInToday}
                      onClick={() => onCheckInStreak(streak.id)}
                    >
                      {streak.checkedInToday ? '✓ Cumplido hoy' : '✓ Cumplí hoy'}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => onResetStreak(streak)}
                  >
                    ↺ Reiniciar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
