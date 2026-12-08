import React from 'react';
import { AppIcon } from '../AppIcon';

export function LevelUpModal({ pass, onClose }) {
  if (!pass) return null;
  const reward = (pass.rewards || []).find((r) => r.level === pass.currentLevel);

  return (
    <div className="sheet-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="levelup-modal" role="dialog" aria-modal="true">
        <span className="levelup-ribbon">SUBIDA DE NIVEL</span>

        <div className="levelup-orb">
          <AppIcon name={pass.icon} fallback="stars" filled size={36} />
        </div>

        <p style={{ margin: 0, color: 'var(--text-sec)', fontSize: '0.88rem' }}>
          Has alcanzado el nivel
        </p>
        <div className="levelup-number">{pass.currentLevel}</div>
        <p style={{ margin: '0 0 12px', color: 'var(--blue-soft)', fontWeight: 500 }}>
          {pass.name}
        </p>

        {reward && reward.name && (
          <div className="levelup-reward">
            <span className="levelup-reward-tag">Recompensa desbloqueada</span>
            <div className="levelup-reward-detail">
              <AppIcon name={reward.icon} fallback="redeem" filled size={20} style={{ color: 'var(--orange)' }} />
              <strong>{reward.name}</strong>
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn--primary"
          style={{ width: '100%', padding: '11px 16px', marginTop: 8 }}
          onClick={onClose}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
