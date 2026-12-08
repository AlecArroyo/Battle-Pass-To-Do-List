import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from './AppIcon';

function playTickNote(stepIndex) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 540 + stepIndex * 70;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    setTimeout(() => ctx.close().catch(() => {}), 400);
  } catch {
    // Ignorar si Web Audio no está disponible
  }
}

export function HeadlineBlock({
  pass,
  starAnim,
  onStarAnimComplete,
  onEdit,
  onDelete,
}) {
  const [animDisplay, setAnimDisplay] = useState(null);
  const [justLitIdx, setJustLitIdx] = useState(-1);
  const [counterBumpKey, setCounterBumpKey] = useState(0);
  const onCompleteRef = useRef(onStarAnimComplete);
  onCompleteRef.current = onStarAnimComplete;

  useEffect(() => {
    if (!starAnim || starAnim.passId !== pass.id) {
      setAnimDisplay(null);
      setJustLitIdx(-1);
      return;
    }

    // Mientras el popup está abierto, mantenemos la barra en el valor previo
    if (starAnim.phase === 'hold') {
      setAnimDisplay({
        level: starAnim.fromLevel,
        stars: starAnim.fromStars,
      });
      setJustLitIdx(-1);
      return;
    }

    // Fase 'animate': construir los pasos 1 por 1
    const perLevel = Math.max(1, starAnim.starsPerLevel || pass.starsPerLevel || 10);
    const steps = [];
    let curLvl = starAnim.fromLevel;
    let curStars = starAnim.fromStars;

    // Evitar bucles largos si se ganaron muchas estrellas de golpe
    let safety = 0;
    while (
      (curLvl < starAnim.toLevel || curStars < starAnim.toStars) &&
      safety < 40
    ) {
      safety += 1;
      curStars += 1;
      if (curStars >= perLevel && curLvl < starAnim.toLevel) {
        steps.push({ level: curLvl, stars: perLevel });
        curLvl += 1;
        curStars = 0;
        if (curLvl === starAnim.toLevel && starAnim.toStars === 0) {
          steps.push({ level: curLvl, stars: 0 });
        }
      } else {
        steps.push({ level: curLvl, stars: curStars });
      }
    }

    if (steps.length === 0) {
      setAnimDisplay(null);
      onCompleteRef.current?.();
      return;
    }

    setAnimDisplay({ level: starAnim.fromLevel, stars: starAnim.fromStars });
    const timers = [];

    steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        setAnimDisplay({ level: step.level, stars: step.stars });
        setJustLitIdx(step.stars > 0 ? step.stars - 1 : -1);
        setCounterBumpKey((k) => k + 1);
        if (step.stars > 0) playTickNote(idx);
      }, 220 + idx * 380);
      timers.push(t);
    });

    const finishTimer = setTimeout(() => {
      setJustLitIdx(-1);
      setAnimDisplay(null);
      onCompleteRef.current?.();
    }, 220 + steps.length * 380 + 420);
    timers.push(finishTimer);

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [starAnim, pass.id, pass.starsPerLevel]);

  const shownLevel = animDisplay ? animDisplay.level : pass.currentLevel;
  const shownStars = animDisplay ? animDisplay.stars : pass.currentStars;
  const starsPerLevel = pass.starsPerLevel || 10;
  const totalDots = Math.min(20, Math.max(1, starsPerLevel));
  const filledCount = Math.min(
    totalDots,
    Math.round(((shownStars || 0) / starsPerLevel) * totalDots)
  );

  const dots = Array.from({ length: totalDots }, (_, i) => {
    const isFilled = i < filledCount;
    const isCurrent = filledCount > 0 && i === filledCount - 1;
    const isJustLit = justLitIdx === i;
    return (
      <span
        key={i}
        className={`star-dot ${isFilled ? 'is-filled' : ''} ${isCurrent ? 'is-current' : ''} ${isJustLit ? 'is-just-lit' : ''}`}
      />
    );
  });

  return (
    <>
      <header className="pass-header">
        <div className="pass-header-main">
          <div className="pass-title-row">
            <h2 className="pass-title">{pass.name}</h2>
            <span className="level-pill">
              Nivel {shownLevel}
            </span>
          </div>
          <p className="pass-desc">
            {pass.description || 'Sin descripción asignada.'}
          </p>
        </div>

        <div className="pass-header-actions">
          <button
            type="button"
            className="btn btn--circle"
            onClick={onEdit}
            title="Editar pase"
          >
            <AppIcon name="edit" size={18} />
          </button>
          <button
            type="button"
            className="btn btn--circle btn--danger"
            onClick={onDelete}
            title="Eliminar pase"
          >
            <AppIcon name="delete" size={18} />
          </button>
        </div>
      </header>

      <section className="stars-card" aria-label="Progreso de estrellas del nivel">
        <div className="stars-dots">{dots}</div>
        <div className="stars-right">
          <span
            key={counterBumpKey}
            className={`stars-count-pill ${counterBumpKey > 0 && animDisplay ? 'is-bumping' : ''}`}
          >
            {shownStars}/{starsPerLevel}
          </span>
          <div
            key={`orb-${counterBumpKey}`}
            className={`stars-badge-orb ${counterBumpKey > 0 && animDisplay ? 'is-bumping' : ''}`}
            title="Estrellas del nivel actual"
          >
            <AppIcon name="star" filled size={20} />
          </div>
        </div>
      </section>
    </>
  );
}
