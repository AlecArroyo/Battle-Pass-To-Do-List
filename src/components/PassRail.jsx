import React from 'react';
import { AppIcon } from './AppIcon';
import { PassListSkeleton } from './Skeletons';
import brandIcon from '../assets/Dark-Dislay-Mode--Streamline-Plump.png';

export function PassRail({
  passes,
  activePassId,
  activeView,
  streaks,
  isLoading,
  onChangeView,
  onSelectPass,
  onNewPass,
}) {
  const activePass = passes.find((p) => p.id === activePassId);
  const completedMissionsCount = (activePass?.missions || []).filter((m) => m.completed).length;
  const totalMissionsCount = (activePass?.missions || []).length;
  const topStreakDays = streaks.reduce(
    (max, s) => Math.max(max, Number(s.currentStreak) || 0),
    0
  );

  return (
    <aside className="sidebar-card">
      <div className="brand-header">
        <div className="brand-mark">
          <img src={brandIcon} alt="Pases de Vida" className="brand-mark-img" />
        </div>
        <div>
          <h1 className="brand-title">Pases de Vida</h1>
          <p className="brand-subtitle">Misiones, premios y rachas</p>
        </div>
      </div>

      <nav className="nav-switcher" aria-label="Navegación principal">
        <span
          className={`nav-switcher-thumb ${activeView === 'streaks' ? 'is-streaks' : ''}`}
          aria-hidden="true"
        />
        <button
          type="button"
          className={`nav-tab ${activeView === 'passes' ? 'is-active' : ''}`}
          onClick={() => onChangeView('passes')}
        >
          <AppIcon name="military_tech" filled={activeView === 'passes'} size={16} />
          <span>Pases</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${activeView === 'streaks' ? 'is-active is-streaks' : ''}`}
          onClick={() => onChangeView('streaks')}
        >
          <AppIcon
            name="local_fire_department"
            filled={activeView === 'streaks'}
            size={16}
            style={{ color: 'var(--orange-soft)' }}
          />
          <span>Streaks</span>
          {streaks.length > 0 && (
            <span className="nav-tab-count">{streaks.length}</span>
          )}
        </button>
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-section-head">
        <span className="sidebar-kicker">Tus pases</span>
        <button type="button" className="btn btn--ghost" style={{ padding: '4px 10px', fontSize: '0.74rem' }} onClick={onNewPass}>
          <AppIcon name="add" size={14} />
          <span>Nuevo</span>
        </button>
      </div>

      {isLoading ? (
        <PassListSkeleton />
      ) : (
        <div className="pass-list">
          {!passes.length ? (
            <p className="pass-empty">
              Aún no tienes pases creados. Crea el primero con «Nuevo».
            </p>
          ) : (
            passes.map((p) => {
              const pct = Math.min(100, ((p.currentStars || 0) / (p.starsPerLevel || 10)) * 100);
              const isActive = activeView === 'passes' && p.id === activePassId;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`pass-item ${isActive ? 'is-active' : ''}`}
                  style={{ '--pass-accent': p.color || '#1e90ff' }}
                  onClick={() => {
                    onSelectPass(p.id);
                    if (activeView !== 'passes') onChangeView('passes');
                  }}
                >
                  <div className="pass-item-top">
                    <span className="pass-item-icon">
                      <AppIcon name={p.icon} fallback="star" filled={isActive} size={18} />
                    </span>
                    <div className="pass-item-info">
                      <span className="pass-item-name">{p.name}</span>
                      <span className="pass-item-meta">
                        <span>Nivel {p.currentLevel}</span>
                        <span>·</span>
                        <span>{p.currentStars}/{p.starsPerLevel}</span>
                        <AppIcon name="star" filled size={12} />
                      </span>
                    </div>
                  </div>
                  <div className="pass-item-bar">
                    <div className="pass-item-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}

      <div className="sidebar-summary">
        <div className="sidebar-summary-head">
          <span>Resumen actual</span>
          {isLoading ? (
            <span className="sk sk-pill" style={{ width: 46, height: 22 }} />
          ) : (
            <span className="pill pill--orange">
              <AppIcon name="star" filled size={12} />
              <span>{activePass?.totalStarsEarned || 0}</span>
            </span>
          )}
        </div>
        <div className="sidebar-stats-grid">
          <div className="sidebar-stat">
            {isLoading ? (
              <span className="sk sk-line" style={{ width: 44, height: 18, marginBottom: 4 }} />
            ) : (
              <span className="sidebar-stat-val sidebar-stat-val--blue">
                {completedMissionsCount}/{totalMissionsCount}
              </span>
            )}
            <span className="sidebar-stat-label">Misiones</span>
          </div>
          <div className="sidebar-stat">
            {isLoading ? (
              <span className="sk sk-line" style={{ width: 44, height: 18, marginBottom: 4 }} />
            ) : (
              <span className="sidebar-stat-val sidebar-stat-val--orange">
                {topStreakDays} d
              </span>
            )}
            <span className="sidebar-stat-label">Mejor racha</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
