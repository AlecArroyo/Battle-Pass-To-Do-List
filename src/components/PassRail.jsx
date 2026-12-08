import React from 'react';
import { AppIcon } from './AppIcon';
import brandIcon from '../assets/Dark-Dislay-Mode--Streamline-Plump.png';

export function BrandCorner() {
  return (
    <div className="brand-corner">
      <img src={brandIcon} alt="Pases de Vida" className="brand-corner-logo" />
      <div>
        <h1 className="brand-title">Pases de Vida</h1>
        <p className="brand-subtitle">Misiones, premios y rachas</p>
      </div>
    </div>
  );
}

export function SectionSwitcher({ activeView, streaks, onChangeView }) {
  return (
    <div className="center-switcher-wrap">
      <nav className="nav-switcher nav-switcher--floating" aria-label="Navegación principal">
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
    </div>
  );
}
