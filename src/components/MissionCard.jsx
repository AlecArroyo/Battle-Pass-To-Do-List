import React, { useState } from 'react';
import { useCountdown } from '../hooks/useCountdown';
import { AppIcon } from './AppIcon';

export function MissionCard({
  mission,
  passColor,
  onComplete,
  onIncrement,
  onDelete,
  onDragStart,
  onMoveToSlot,
}) {
  const [slotPickerOpen, setSlotPickerOpen] = useState(false);
  const timerData = useCountdown(mission.startDate, mission.endDate);
  const isCounter = mission.metricType === 'counter';
  const isDraggable = !mission.completed;
  const accentColor =
    mission.color && mission.color !== '#f6efdd' ? mission.color : passColor || '#1e90ff';

  return (
    <article
      className={`mission-card ${mission.completed ? 'is-complete' : ''}`}
      style={!mission.completed ? { '--card-accent': accentColor } : undefined}
      draggable={isDraggable}
      onDragStart={isDraggable ? (e) => onDragStart?.(e, mission.id) : undefined}
    >
      <div className="mission-card-top">
        <div className="mission-top-left">
          {isDraggable && (
            <span className="mission-grip" title="Arrastrar para ordenar">
              <AppIcon name="drag_indicator" size={16} />
            </span>
          )}
          {mission.orden > 0 && (
            <span className="pill" style={{ padding: '2px 7px', fontSize: '0.68rem' }}>
              #{mission.orden}
            </span>
          )}
        </div>

        <div className="mission-top-right">
          <span className={`moon-badge-3d ${mission.completed ? 'is-complete' : ''}`}>
            <span>{mission.starsValue}</span>
            <AppIcon name="star" filled size={18} />
          </span>
          {!mission.completed && onMoveToSlot && (
            <button
              type="button"
              className="mission-delete-btn mobile-only-btn"
              title="Mover de casilla"
              onClick={() => setSlotPickerOpen((v) => !v)}
            >
              <AppIcon name="swap_vert" size={18} />
            </button>
          )}
          <button
            type="button"
            className="mission-delete-btn"
            title="Retirar misión"
            onClick={() => onDelete(mission.id)}
          >
            <AppIcon name="close" size={16} />
          </button>
        </div>
      </div>

      {slotPickerOpen && !mission.completed && onMoveToSlot && (
        <div className="mobile-slot-picker">
          {[0, 1, 2, 3, 4, 5, 6].map((slot) => (
            <button
              key={slot}
              type="button"
              className={`mobile-slot-chip ${Number(mission.orden || 0) === slot ? 'is-active' : ''}`}
              onClick={() => {
                setSlotPickerOpen(false);
                onMoveToSlot(mission.id, slot);
              }}
            >
              {slot === 0 ? 'Espera' : `#${slot}`}
            </button>
          ))}
        </div>
      )}

      <h4 className="mission-title">{mission.title}</h4>
      {mission.description && <p className="mission-desc">{mission.description}</p>}

      {timerData && (
        <div className={`mission-timer is-${timerData.type}`}>
          <AppIcon name="schedule" size={14} />
          <span>{timerData.label}</span>
          <strong>{timerData.clock}</strong>
        </div>
      )}

      <div className="mission-footer">
        {isCounter ? (
          <>
            <div className="mission-counter-row">
              <span>
                {mission.currentValue} / {mission.targetValue} {mission.unit || ''}
              </span>
              {!mission.completed && (
                <button
                  type="button"
                  className="btn btn--primary"
                  style={{ padding: '3px 10px', fontSize: '0.72rem' }}
                  onClick={() => onIncrement(mission.id)}
                >
                  +1
                </button>
              )}
            </div>
            <div className="mission-bar">
              <div
                className="mission-bar-fill"
                style={{
                  width: `${Math.min(
                    100,
                    ((mission.currentValue || 0) / (mission.targetValue || 1)) * 100
                  )}%`,
                }}
              />
            </div>
            {mission.completed && (
              <span className="mission-done-badge">
                <AppIcon name="check_circle" filled size={15} />
                <span>Completada</span>
              </span>
            )}
          </>
        ) : !mission.completed ? (
          <button
            type="button"
            className="btn btn--primary mission-full-btn"
            onClick={() => onComplete(mission.id)}
          >
            <AppIcon name="check" size={15} />
            <span>Completar</span>
          </button>
        ) : (
          <span className="mission-done-badge">
            <AppIcon name="check_circle" filled size={15} />
            <span>Completada</span>
          </span>
        )}
      </div>
    </article>
  );
}
