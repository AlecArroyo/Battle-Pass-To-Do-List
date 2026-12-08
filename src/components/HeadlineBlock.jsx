import React, { useEffect, useRef, useState } from 'react';
import { AppIcon, InfoTip } from './AppIcon';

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
  passes = [],
  onSelectPass,
  onNewPass,
  starAnim,
  onStarAnimComplete,
  onEdit,
  onDelete,
}) {
  const [animDisplay, setAnimDisplay] = useState(null);
  const [justLitIdx, setJustLitIdx] = useState(-1);
  const [counterBumpKey, setCounterBumpKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const onCompleteRef = useRef(onStarAnimComplete);
  onCompleteRef.current = onStarAnimComplete;

  // Cerrar menú de pases al hacer clic fuera o presionar Esc
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!starAnim || starAnim.passId !== pass.id) {
      setAnimDisplay(null);
      setJustLitIdx(-1);
      return;
    }

    if (starAnim.phase === 'hold') {
      setAnimDisplay({
        level: starAnim.fromLevel,
        stars: starAnim.fromStars,
      });
      setJustLitIdx(-1);
      return;
    }

    const perLevel = Math.max(1, starAnim.starsPerLevel || pass.starsPerLevel || 10);
    const steps = [];
    let curLvl = starAnim.fromLevel;
    let curStars = starAnim.fromStars;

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
    const isCurrent = filledCount < totalDots && i === filledCount;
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
            <InfoTip text={pass.description || 'Sin descripción asignada.'} />
          </div>
        </div>

        <div className="pass-header-actions">
          <div className="pass-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className={`btn btn--circle ${menuOpen ? 'is-menu-open' : ''}`}
              onClick={() => setMenuOpen((o) => !o)}
              title="Cambiar o crear pase"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <AppIcon name="more_vert" size={20} />
            </button>

            {menuOpen && (
              <div className="pass-menu-popover" role="menu">
                <div className="pass-menu-head">
                  <span className="sidebar-kicker">Tus pases</span>
                  <button
                    type="button"
                    className="btn btn--primary"
                    style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                    onClick={() => {
                      setMenuOpen(false);
                      onNewPass?.();
                    }}
                  >
                    <AppIcon name="add" size={14} />
                    <span>Nuevo</span>
                  </button>
                </div>

                <div className="pass-menu-list">
                  {passes.map((p) => {
                    const isActive = p.id === pass.id;
                    const pct = Math.min(
                      100,
                      ((p.currentStars || 0) / (p.starsPerLevel || 10)) * 100
                    );
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitem"
                        className={`pass-item ${isActive ? 'is-active' : ''}`}
                        style={{ '--pass-accent': p.color || '#1e90ff' }}
                        onClick={() => {
                          onSelectPass?.(p.id);
                          setMenuOpen(false);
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
                          {isActive && (
                            <AppIcon
                              name="check"
                              size={16}
                              style={{ color: 'var(--blue-soft)', flexShrink: 0 }}
                            />
                          )}
                        </div>
                        <div className="pass-item-bar">
                          <div className="pass-item-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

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
            title="Lunas del nivel actual"
          >
            <AppIcon name="star" filled size={22} />
          </div>
        </div>
      </section>
    </>
  );
}
