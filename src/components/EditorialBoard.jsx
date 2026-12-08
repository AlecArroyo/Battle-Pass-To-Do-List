import React, { useState } from 'react';
import { AppIcon } from './AppIcon';
import { MissionCard } from './MissionCard';

export function EditorialBoard({
  pass,
  missions,
  onNewMission,
  onComplete,
  onIncrement,
  onDelete,
  onDropToSlot,
}) {
  const [dragOverSlot, setDragOverSlot] = useState(null);

  const handleDragOver = (e, slotNum) => {
    e.preventDefault();
    setDragOverSlot(slotNum);
  };

  const handleDragLeave = (e, slotNum) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      if (dragOverSlot === slotNum) setDragOverSlot(null);
    }
  };

  const handleDrop = (e, slotNum) => {
    e.preventDefault();
    setDragOverSlot(null);
    const missionId = e.dataTransfer.getData('text/plain');
    if (missionId) onDropToSlot(missionId, slotNum);
  };

  const slots = [1, 2, 3, 4, 5, 6];

  return (
    <section className="panel-card">
      <div className="panel-head">
        <div>
          <h3 className="panel-title">Misiones Prioritarias</h3>
          <p className="panel-subtitle">
            Casillas de enfoque del día · Arrastra para ordenar
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={onNewMission}>
          <AppIcon name="add" size={16} />
          <span>Nueva Misión</span>
        </button>
      </div>

      <div className="slots-grid">
        {slots.map((num) => {
          const missionInSlot = missions.find(
            (m) => !m.completed && Number(m.orden) === num
          );

          return (
            <div
              key={num}
              className={`priority-slot ${missionInSlot ? 'has-mission' : ''} ${dragOverSlot === num ? 'is-dragover' : ''}`}
              onDragOver={(e) => handleDragOver(e, num)}
              onDragLeave={(e) => handleDragLeave(e, num)}
              onDrop={(e) => handleDrop(e, num)}
            >
              {missionInSlot ? (
                <MissionCard
                  mission={missionInSlot}
                  passColor={pass.color}
                  onComplete={onComplete}
                  onIncrement={onIncrement}
                  onDelete={onDelete}
                  onDragStart={(e, id) => e.dataTransfer.setData('text/plain', id)}
                />
              ) : (
                <div className="slot-empty-placeholder">
                  <AppIcon name="drag_indicator" size={20} style={{ opacity: 0.45 }} />
                  <span className="slot-empty-num">Casilla #{num}</span>
                  <span>Arrastra una misión aquí</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
