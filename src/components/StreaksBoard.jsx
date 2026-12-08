import React from 'react';
import { AppIcon, InfoTip } from './AppIcon';
import { StreaksFullSkeleton } from './Skeletons';

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CR', {
    day: 'numeric',
    month: 'short',
  });
}

export function StreaksBoard({
  streaks,
  isLoading,
  compact = false,
  onNewStreak,
  onEditStreak,
  onDeleteStreak,
  onCheckInStreak,
  onResetStreak,
  onOpenFullView,
}) {
  if (isLoading && !compact) {
    return <StreaksFullSkeleton />;
  }

  const displayedStreaks = compact ? streaks.slice(0, 3) : streaks;

  return (
    <section className={compact ? '' : 'panel-card'}>
      <div className={compact ? 'right-section-head' : 'panel-head'} style={{ marginBottom: 14 }}>
        <div className="section-title-inline">
          <h3 className={compact ? 'right-section-title' : 'panel-title'} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <AppIcon
              name="local_fire_department"
              filled
              size={compact ? 19 : 22}
              style={{ color: 'var(--orange)' }}
            />
            <span>{compact ? 'Streaks Activos' : 'Todos tus Streaks'}</span>
          </h3>
          <InfoTip
            text={
              compact
                ? 'Rachas automáticas y de check-in diario'
                : 'Lleva el conteo de tus rachas diarias, automáticas o por check-in.'
            }
          />
        </div>

        <button
          type="button"
          className="btn btn--orange"
          style={compact ? { padding: '5px 11px', fontSize: '0.74rem' } : undefined}
          onClick={onNewStreak}
        >
          <AppIcon name="add" size={15} />
          <span>Nuevo</span>
        </button>
      </div>

      {displayedStreaks.length === 0 ? (
        <div className={compact ? 'backlog-empty' : 'state-box'}>
          {!compact && (
            <AppIcon
              name="local_fire_department"
              filled
              size={36}
              style={{ color: 'var(--orange)', opacity: 0.7 }}
            />
          )}
          {!compact && <h2>Sin streaks todavía</h2>}
          <p style={compact ? { margin: 0 } : undefined}>
            Crea tu primera racha, por ejemplo: «Cantidad de días sin bañarme con agua caliente».
          </p>
          {!compact && (
            <button type="button" className="btn btn--orange" onClick={onNewStreak}>
              <AppIcon name="add" size={16} />
              <span>Crear primer streak</span>
            </button>
          )}
        </div>
      ) : (
        <div className={compact ? 'streaks-compact-list' : 'streaks-full-grid'}>
          {displayedStreaks.map((streak, idx) => {
            const days = Number(streak.currentStreak) || 0;
            const best = Number(streak.bestStreak) || 0;
            const isCheckIn = streak.mode === 'checkin';
            const accentColor =
              streak.color && streak.color !== '#7c2430'
                ? streak.color
                : isCheckIn
                  ? '#6bb0ff'
                  : '#ff7d2c';

            return (
              <article
                key={streak.id}
                className={`streak-card ${!compact ? 'streaks-full-card' : ''} ${idx === 0 && !isCheckIn ? 'is-highlighted' : ''}`}
                style={{ '--streak-accent': accentColor }}
              >
                <div className="streak-card-top">
                  <div className="streak-identity">
                    <span className="streak-icon-wrap">
                      <AppIcon
                        name={streak.icon}
                        fallback="local_fire_department"
                        filled
                        size={18}
                      />
                    </span>
                    <h4 className="streak-title">{streak.title}</h4>
                  </div>

                  <div className="streak-tools">
                    <span className={`pill ${isCheckIn ? 'pill--blue' : ''}`} style={{ fontSize: '0.66rem', padding: '2px 8px' }}>
                      {isCheckIn ? 'Check-in' : 'Automático'}
                    </span>
                    {!compact && (
                      <>
                        <button
                          type="button"
                          className="mission-delete-btn"
                          title="Editar streak"
                          onClick={() => onEditStreak(streak)}
                        >
                          <AppIcon name="edit" size={16} />
                        </button>
                        <button
                          type="button"
                          className="mission-delete-btn"
                          title="Eliminar streak"
                          onClick={() => onDeleteStreak(streak.id)}
                        >
                          <AppIcon name="delete" size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {streak.description && (
                  <p className="streak-desc">{streak.description}</p>
                )}

                <div className="streak-bottom">
                  <div className="streak-count-wrap">
                    <span className="streak-days">
                      {days} {days === 1 ? 'día' : 'días'}
                    </span>
                    <span className="streak-record">
                      · Récord: {best} d
                      {!compact ? ` · Desde ${formatShortDate(streak.startedAt)}` : ''}
                    </span>
                  </div>

                  <div className="streak-card-actions">
                    {isCheckIn && (
                      <button
                        type="button"
                        className={`btn streak-mini-btn ${streak.checkedInToday ? 'btn--ghost' : 'btn--primary'}`}
                        disabled={streak.checkedInToday}
                        onClick={() => onCheckInStreak(streak.id)}
                      >
                        <AppIcon name={streak.checkedInToday ? 'check_circle' : 'check'} filled={streak.checkedInToday} size={14} />
                        <span>{streak.checkedInToday ? 'Cumplido' : 'Cumplí hoy'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn--ghost streak-mini-btn"
                      onClick={() => onResetStreak(streak)}
                      title="Reiniciar racha"
                    >
                      <AppIcon name="restart_alt" size={14} />
                      <span>Reiniciar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {compact && streaks.length > 3 && onOpenFullView && (
        <button
          type="button"
          className="btn btn--ghost"
          style={{ width: '100%', marginTop: 10 }}
          onClick={onOpenFullView}
        >
          <span>Ver todos los streaks ({streaks.length})</span>
          <AppIcon name="arrow_forward" size={15} />
        </button>
      )}
    </section>
  );
}
