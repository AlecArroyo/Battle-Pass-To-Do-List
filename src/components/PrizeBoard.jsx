import React from 'react';
import { AppIcon } from './AppIcon';

export function PrizeBoard({ pass, page, setPage, onClaimReward }) {
  const visibleCount = 4;
  const maxLevel = Math.max(1, pass.maxLevel || 20);
  const maxStartLevel = Math.max(1, maxLevel - visibleCount + 1);
  const startLevel = Math.min(Math.max(1, page), maxStartLevel);
  const endLevel = Math.min(maxLevel, startLevel + visibleCount - 1);

  const overallPct = Math.min(
    100,
    Math.round(
      (((pass.currentLevel - 1) + (pass.currentStars || 0) / (pass.starsPerLevel || 10)) /
        maxLevel) *
        100
    )
  );

  // Ancho total de la pista continua (en % del viewport) y progreso naranja hasta currentLevel
  const trackTotalWidthPct = maxLevel * 25;
  const filledLevels = Math.min(maxLevel, Math.max(0, pass.currentLevel));
  const lineFillPct =
    filledLevels === 0
      ? 0
      : filledLevels >= maxLevel
        ? 100
        : ((filledLevels - 0.5) / maxLevel) * 100;

  const slides = Array.from({ length: maxLevel }, (_, i) => {
    const lvl = i + 1;
    const isCurrent = lvl === pass.currentLevel;
    const isReached = lvl <= pass.currentLevel;
    const reward = (pass.rewards || []).find((r) => r.level === lvl);

    return (
      <div key={lvl} className="prize-slide">
        <div
          className={`prize-node ${isCurrent ? 'is-current' : ''} ${isReached ? 'is-reached' : ''}`}
        >
          <span className="prize-level-num">{lvl}</span>
          <div className="prize-tile">
            <span className="prize-tile-name">
              {reward?.name || `Nivel ${lvl}`}
            </span>

            <span className="prize-tile-icon">
              {isReached ? (
                <AppIcon
                  name={reward?.icon}
                  fallback={isCurrent ? 'local_fire_department' : 'redeem'}
                  filled={isCurrent || Boolean(reward?.claimed)}
                  size={18}
                />
              ) : (
                <AppIcon name="lock" size={17} />
              )}
            </span>

            {isReached && reward && !reward.claimed && (
              <button
                type="button"
                className="btn btn--orange prize-claim-btn"
                onClick={() => onClaimReward(lvl)}
              >
                Reclamar
              </button>
            )}

            {isReached && reward && reward.claimed && (
              <span className="pill pill--green" style={{ fontSize: '0.64rem', padding: '2px 7px' }}>
                <AppIcon name="check" size={12} />
                <span>Reclamado</span>
              </span>
            )}
          </div>
        </div>
      </div>
    );
  });

  return (
    <section className="prize-card">
      <div className="prize-head">
        <div>
          <h3 className="prize-title">Cartelera de Premios</h3>
          <p className="prize-subtitle">
            Mira cuánto te falta para la siguiente recompensa
          </p>
        </div>

        <div className="prize-nav">
          <span className="prize-page-label">
            Niveles {startLevel}–{endLevel} de {maxLevel}
          </span>
          <button
            type="button"
            className="btn btn--circle btn--circle-sm"
            disabled={startLevel <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            title="Nivel anterior"
          >
            <AppIcon name="chevron_left" size={18} />
          </button>
          <button
            type="button"
            className="btn btn--circle btn--circle-sm"
            disabled={startLevel >= maxStartLevel}
            onClick={() => setPage((p) => Math.min(maxStartLevel, p + 1))}
            title="Siguiente nivel"
          >
            <AppIcon name="chevron_right" size={18} />
          </button>
        </div>
      </div>

      <div className="prize-carousel-viewport">
        <div
          className="prize-carousel-track"
          style={{ transform: `translateX(-${(startLevel - 1) * 25}%)` }}
        >
          <div
            className="prize-track-line"
            style={{ width: `${trackTotalWidthPct}%` }}
          >
            <div className="prize-track-line-fill" style={{ width: `${lineFillPct}%` }} />
          </div>
          {slides}
        </div>
      </div>

      <div className="prize-progress-footer">
        <div className="prize-progress-bar">
          <div className="prize-progress-fill" style={{ width: `${overallPct}%` }} />
        </div>
        <span className="prize-progress-pct">{overallPct}%</span>
      </div>
    </section>
  );
}
