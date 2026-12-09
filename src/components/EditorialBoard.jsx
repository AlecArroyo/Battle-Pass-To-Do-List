import React, { useLayoutEffect, useRef, useState } from 'react';
import { AppIcon, InfoTip } from './AppIcon';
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
  const cardRefs = useRef(new Map());
  const prevRectsRef = useRef(new Map());
  const prevPassIdRef = useRef(pass.id);

  const slots = [1, 2, 3, 4, 5, 6];
  const slotSignature = slots
    .map((num) => {
      const m = missions.find((x) => !x.completed && Number(x.orden) === num);
      return `${num}:${m ? m.id : ''}`;
    })
    .join('|');

  // Animación FLIP (First -> Last -> Invert -> Play) al mover o intercambiar tarjetas
  useLayoutEffect(() => {
    const switchedPass = prevPassIdRef.current !== pass.id;
    prevPassIdRef.current = pass.id;

    const nextRects = new Map();
    const prevRects = switchedPass ? new Map() : prevRectsRef.current;

    cardRefs.current.forEach((el, id) => {
      if (!el) return;
      const newRect = el.getBoundingClientRect();
      nextRects.set(id, newRect);

      const oldRect = prevRects.get(id);
      if (oldRect) {
        const dx = oldRect.left - newRect.left;
        const dy = oldRect.top - newRect.top;

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.style.transition = 'none';
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;
          el.style.zIndex = '10';
          el.getBoundingClientRect(); // Forzar reflow

          requestAnimationFrame(() => {
            el.style.transition =
              'transform 0.44s cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = 'translate3d(0, 0, 0) scale(1)';
          });

          const onEnd = () => {
            el.style.transition = '';
            el.style.transform = '';
            el.style.zIndex = '';
            el.removeEventListener('transitionend', onEnd);
          };
          el.addEventListener('transitionend', onEnd);
        }
      } else if (!switchedPass && prevRects.size > 0) {
        // Tarjeta recién traída desde Misiones en Espera
        el.style.transition = 'none';
        el.style.opacity = '0.25';
        el.style.transform = 'scale(0.92) translateY(10px)';
        el.getBoundingClientRect();

        requestAnimationFrame(() => {
          el.style.transition =
            'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease';
          el.style.opacity = '1';
          el.style.transform = 'scale(1) translateY(0)';
        });

        const onEnd = () => {
          el.style.transition = '';
          el.style.transform = '';
          el.style.opacity = '';
          el.removeEventListener('transitionend', onEnd);
        };
        el.addEventListener('transitionend', onEnd);
      }
    });

    prevRectsRef.current = nextRects;
  }, [slotSignature, pass.id]);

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

  return (
    <section className="panel-card">
      <div className="panel-head">
        <div className="section-title-inline">
          <h3 className="panel-title">Misiones Prioritarias</h3>
          <InfoTip text="Casillas de enfoque del día · Arrastra para ordenar" />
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
                <div
                  className="slot-card-motion"
                  ref={(el) => {
                    if (el) cardRefs.current.set(missionInSlot.id, el);
                    else cardRefs.current.delete(missionInSlot.id);
                  }}
                >
                  <MissionCard
                    mission={missionInSlot}
                    passColor={pass.color}
                    onComplete={onComplete}
                    onIncrement={onIncrement}
                    onDelete={onDelete}
                    onMoveToSlot={onDropToSlot}
                    onDragStart={(e, id) => e.dataTransfer.setData('text/plain', id)}
                  />
                </div>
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
