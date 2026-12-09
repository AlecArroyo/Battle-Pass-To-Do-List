import React, { useState } from 'react';
import { AppIcon } from './AppIcon';

export function Classifieds({
  missions,
  onComplete,
  onIncrement,
  onDelete,
  onDropToUnassigned,
  onMoveToSlot,
}) {
  const [tab, setTab] = useState('pending');
  const [isDragOver, setIsDragOver] = useState(false);
  const [openPickerId, setOpenPickerId] = useState(null);

  const pendingUnassigned = missions
    .filter((m) => !m.completed && (!m.orden || Number(m.orden) <= 0 || Number(m.orden) > 6))
    .sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0));

  const completedMissions = missions.filter((m) => m.completed);
  const visibleList = tab === 'done' ? completedMissions : pendingUnassigned;

  return (
    <section className="backlog-section">
      <div className="backlog-header">
        <h3 className="right-section-title">
          <AppIcon name="checklist" size={18} style={{ color: 'var(--blue-soft)' }} />
          <span>Misiones en Espera</span>
        </h3>

        <div className="backlog-switcher" role="tablist" aria-label="Filtrar misiones">
          <span
            className={`backlog-switcher-thumb ${tab === 'done' ? 'is-done' : ''}`}
            aria-hidden="true"
          />
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pending'}
            className={`backlog-tab ${tab === 'pending' ? 'is-active' : ''}`}
            onClick={() => setTab('pending')}
          >
            <span>Pendientes</span>
            <span className="backlog-tab-count">{pendingUnassigned.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'done'}
            className={`backlog-tab ${tab === 'done' ? 'is-active is-done' : ''}`}
            onClick={() => setTab('done')}
          >
            <span>Hechas</span>
            <span className="backlog-tab-count backlog-tab-count--green">{completedMissions.length}</span>
          </button>
        </div>
      </div>

      <div
        className={`backlog-dropzone ${isDragOver ? 'is-dragover' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsDragOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const id = e.dataTransfer.getData('text/plain');
          if (id) onDropToUnassigned(id);
        }}
      >
        {visibleList.length === 0 ? (
          <p className="backlog-empty">
            {tab === 'done'
              ? 'Todavía no has completado misiones en este pase.'
              : 'No hay misiones en espera. Arrastra una aquí para desasignarla o crea una nueva.'}
          </p>
        ) : (
          visibleList.map((m) => {
            const isCounter = m.metricType === 'counter';
            const isDraggable = !m.completed;
            const rowAccent = m.color && m.color !== '#f6efdd' ? m.color : null;
            return (
              <div key={m.id} className="backlog-item-wrap">
                <article
                  className={`backlog-row ${m.completed ? 'is-complete' : ''} ${rowAccent && !m.completed ? 'has-accent' : ''}`}
                  style={rowAccent && !m.completed ? { '--card-accent': rowAccent } : undefined}
                  draggable={isDraggable}
                  onDragStart={
                    isDraggable
                      ? (e) => e.dataTransfer.setData('text/plain', m.id)
                      : undefined
                  }
                >
                  {isDraggable ? (
                    <span className="mission-grip" title="Arrastra a una casilla de prioridad">
                      <AppIcon name="drag_indicator" size={16} />
                    </span>
                  ) : (
                    <AppIcon
                      name="check_circle"
                      filled
                      size={16}
                      style={{ color: 'var(--green)' }}
                    />
                  )}

                  <div className="backlog-info">
                    <p className="backlog-title">{m.title}</p>
                    <p className="backlog-sub">
                      {isCounter
                        ? `${m.currentValue} / ${m.targetValue} ${m.unit || ''}`
                        : m.description || (m.completed ? 'Completada' : 'Sin asignar')}
                    </p>
                  </div>

                  <span className={`moon-badge-3d moon-badge-3d--sm ${m.completed ? 'is-complete' : ''}`}>
                    <span>{m.starsValue}</span>
                    <AppIcon name="star" filled size={15} />
                  </span>

                  {!m.completed && onMoveToSlot && (
                    <button
                      type="button"
                      className="mission-delete-btn mobile-only-btn"
                      title="Asignar a casilla"
                      onClick={() => setOpenPickerId((cur) => (cur === m.id ? null : m.id))}
                    >
                      <AppIcon name="swap_vert" size={18} />
                    </button>
                  )}

                  {!m.completed && (
                    <button
                      type="button"
                      className="btn btn--circle btn--circle-sm"
                      title={isCounter ? 'Sumar +1' : 'Completar misión'}
                      onClick={() =>
                        isCounter ? onIncrement(m.id) : onComplete(m.id)
                      }
                    >
                      <AppIcon name={isCounter ? 'add' : 'check'} size={16} />
                    </button>
                  )}

                  <button
                    type="button"
                    className="mission-delete-btn"
                    title="Eliminar misión"
                    onClick={() => onDelete(m.id)}
                  >
                    <AppIcon name="close" size={15} />
                  </button>
                </article>

                {openPickerId === m.id && !m.completed && onMoveToSlot && (
                  <div className="mobile-slot-picker">
                    {[1, 2, 3, 4, 5, 6].map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className="mobile-slot-chip"
                        onClick={() => {
                          setOpenPickerId(null);
                          onMoveToSlot(m.id, slot);
                        }}
                      >
                        Casilla #{slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
