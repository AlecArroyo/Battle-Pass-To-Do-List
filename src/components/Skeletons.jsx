import React from 'react';
import { AppIcon } from './AppIcon';

export function PassListSkeleton() {
  return (
    <div className="pass-list" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="pass-item sk-card-static">
          <div className="pass-item-top">
            <span className="sk sk-box" style={{ width: 32, height: 32, borderRadius: 9 }} />
            <div className="pass-item-info" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="sk sk-line" style={{ width: i % 2 === 0 ? '72%' : '58%', height: 12 }} />
              <span className="sk sk-line" style={{ width: '46%', height: 10 }} />
            </div>
          </div>
          <span className="sk sk-line" style={{ width: '100%', height: 4 }} />
        </div>
      ))}
    </div>
  );
}

export function CenterPassSkeleton() {
  return (
    <div className="center-column" aria-busy="true" aria-label="Cargando pase de batalla">
      {/* Header real con skeleton solo en el título/nivel */}
      <header className="pass-header">
        <div className="pass-header-main" style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <div className="pass-title-row">
            <span className="sk sk-line" style={{ width: 200, height: 28 }} />
            <span className="sk sk-pill" style={{ width: 78, height: 26 }} />
          </div>
          <span className="sk sk-line" style={{ width: 260, height: 13 }} />
        </div>
        <div className="pass-header-actions">
          <button type="button" className="btn btn--circle" disabled>
            <AppIcon name="edit" size={18} />
          </button>
          <button type="button" className="btn btn--circle btn--danger" disabled>
            <AppIcon name="delete" size={18} />
          </button>
        </div>
      </header>

      {/* Barra de estrellas real con puntos apagados */}
      <section className="stars-card" aria-hidden="true">
        <div className="stars-dots">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className="star-dot" />
          ))}
        </div>
        <div className="stars-right">
          <span className="stars-count-pill">—/—</span>
          <div className="stars-badge-orb">
            <AppIcon name="star" filled size={20} />
          </div>
        </div>
      </section>

      {/* Cartelera de Premios: cabecera real, skeleton solo en las 4 tarjetas */}
      <section className="prize-card">
        <div className="prize-head">
          <div>
            <h3 className="prize-title">Cartelera de Premios</h3>
            <p className="prize-subtitle">
              Mira cuánto te falta para la siguiente recompensa
            </p>
          </div>
          <div className="prize-nav">
            <button type="button" className="btn btn--circle btn--circle-sm" disabled>
              <AppIcon name="chevron_left" size={18} />
            </button>
            <button type="button" className="btn btn--circle btn--circle-sm" disabled>
              <AppIcon name="chevron_right" size={18} />
            </button>
          </div>
        </div>

        <div className="prize-sk-grid" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="prize-node">
              <span className="sk sk-line" style={{ width: 28, height: 22 }} />
              <div className="prize-tile sk-card-static">
                <span className="sk sk-line" style={{ width: '70%', height: 12 }} />
                <span className="sk sk-box" style={{ width: 34, height: 30, borderRadius: 8 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="prize-progress-footer" style={{ marginTop: 18 }}>
          <div className="prize-progress-bar">
            <div className="prize-progress-fill" style={{ width: '0%' }} />
          </div>
          <span className="prize-progress-pct">0%</span>
        </div>
      </section>

      {/* Misiones Prioritarias: cabecera real, skeleton solo en las 6 casillas */}
      <section className="panel-card">
        <div className="panel-head">
          <div>
            <h3 className="panel-title">Misiones Prioritarias</h3>
            <p className="panel-subtitle">
              Casillas de enfoque del día · Arrastra para ordenar
            </p>
          </div>
          <button type="button" className="btn btn--primary" disabled>
            <AppIcon name="add" size={16} />
            <span>Nueva Misión</span>
          </button>
        </div>

        <div className="slots-grid" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="mission-card sk-card-static" style={{ minHeight: 176 }}>
              <div className="mission-card-top">
                <span className="sk sk-pill" style={{ width: 34, height: 20 }} />
                <span className="sk sk-pill" style={{ width: 48, height: 20 }} />
              </div>
              <span className="sk sk-line" style={{ width: '78%', height: 15, marginTop: 4 }} />
              <span className="sk sk-line" style={{ width: '58%', height: 11 }} />
              <div className="mission-footer">
                <span className="sk sk-box" style={{ width: '100%', height: 32, borderRadius: 9 }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function RightPanelSkeleton() {
  return (
    <aside className="right-panel" aria-busy="true" aria-label="Cargando streaks y misiones en espera">
      {/* Cabecera real de Streaks */}
      <div className="right-section-head">
        <div>
          <h3 className="right-section-title">
            <AppIcon name="local_fire_department" filled size={19} style={{ color: 'var(--orange)' }} />
            <span>Streaks Activos</span>
          </h3>
          <p className="right-section-sub">Rachas automáticas y de check-in diario</p>
        </div>
        <button type="button" className="btn btn--orange" style={{ padding: '5px 11px', fontSize: '0.74rem' }} disabled>
          <AppIcon name="add" size={15} />
          <span>Nuevo</span>
        </button>
      </div>

      {/* Skeleton solo en las tarjetas de Streaks */}
      <div className="streaks-compact-list" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="streak-card sk-card-static">
            <div className="streak-card-top">
              <div className="streak-identity" style={{ flex: 1 }}>
                <span className="sk sk-box" style={{ width: 30, height: 30, borderRadius: 8 }} />
                <span className="sk sk-line" style={{ width: '55%', height: 14 }} />
              </div>
              <span className="sk sk-pill" style={{ width: 68, height: 20 }} />
            </div>
            <span className="sk sk-line" style={{ width: '88%', height: 11 }} />
            <div className="streak-bottom">
              <span className="sk sk-line" style={{ width: 92, height: 20 }} />
              <span className="sk sk-pill" style={{ width: 82, height: 26 }} />
            </div>
          </div>
        ))}
      </div>

      <div className="sidebar-divider" />

      {/* Cabecera real de Misiones en Espera */}
      <div className="right-section-head">
        <h3 className="right-section-title">
          <AppIcon name="checklist" size={18} style={{ color: 'var(--blue-soft)' }} />
          <span>Misiones en Espera</span>
        </h3>
        <div className="backlog-filters">
          <span className="filter-pill is-active">Pendientes</span>
          <span className="filter-pill">Hechas</span>
        </div>
      </div>

      {/* Skeleton solo en las filas de Misiones en Espera */}
      <div className="backlog-dropzone" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="backlog-row sk-card-static">
            <span className="sk sk-box" style={{ width: 14, height: 18, borderRadius: 4 }} />
            <div className="backlog-info" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="sk sk-line" style={{ width: '74%', height: 13 }} />
              <span className="sk sk-line" style={{ width: '42%', height: 10 }} />
            </div>
            <span className="sk sk-pill" style={{ width: 42, height: 22 }} />
            <span className="sk sk-circle" style={{ width: 30, height: 30 }} />
          </div>
        ))}
      </div>
    </aside>
  );
}

export function StreaksFullSkeleton() {
  return (
    <section className="panel-card" aria-busy="true" aria-label="Cargando streaks">
      <div className="panel-head">
        <div>
          <h3 className="panel-title" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <AppIcon name="local_fire_department" filled size={22} style={{ color: 'var(--orange)' }} />
            <span>Todos tus Streaks</span>
          </h3>
          <p className="panel-subtitle">
            Lleva el conteo de tus rachas diarias, automáticas o por check-in.
          </p>
        </div>
        <button type="button" className="btn btn--orange" disabled>
          <AppIcon name="add" size={15} />
          <span>Nuevo</span>
        </button>
      </div>

      <div className="streaks-full-grid" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="streak-card streaks-full-card sk-card-static">
            <div className="streak-card-top">
              <div className="streak-identity" style={{ flex: 1 }}>
                <span className="sk sk-box" style={{ width: 30, height: 30, borderRadius: 8 }} />
                <span className="sk sk-line" style={{ width: '58%', height: 15 }} />
              </div>
              <span className="sk sk-pill" style={{ width: 72, height: 20 }} />
            </div>
            <span className="sk sk-line" style={{ width: '90%', height: 12 }} />
            <span className="sk sk-line" style={{ width: '65%', height: 12 }} />
            <div className="streak-bottom" style={{ marginTop: 8 }}>
              <span className="sk sk-line" style={{ width: 110, height: 28 }} />
              <span className="sk sk-pill" style={{ width: 88, height: 28 }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
