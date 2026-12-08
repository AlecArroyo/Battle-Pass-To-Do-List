import React, { useEffect } from 'react';
import { AppIcon } from './AppIcon';
import bigMoonIcon from '../assets/Dark-Dislay-Mode--Streamline-Plump -big.png';

const SPARKLES = [
  { x: '16%', y: '22%', size: 6, delay: '0s', color: '#89b4fa' },
  { x: '84%', y: '20%', size: 5, delay: '0.35s', color: '#ffd8a8' },
  { x: '24%', y: '74%', size: 4, delay: '0.6s', color: '#ffd8a8' },
  { x: '80%', y: '68%', size: 6, delay: '0.2s', color: '#89b4fa' },
  { x: '50%', y: '14%', size: 4, delay: '0.45s', color: '#dbeafe' },
  { x: '12%', y: '50%', size: 4, delay: '0.7s', color: '#93c5fd' },
  { x: '89%', y: '44%', size: 5, delay: '0.15s', color: '#fde68a' },
];

const COZY_CHEERS = [
  '¡Bien hecho!',
  'Pequeña gran victoria',
  'Un paso más cerca',
  'Así se construye el ritmo',
];

function playCozyChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    // Acorde cálido tipo caja musical (C5, E5, G5, B5)
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.085;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.065, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    // Ignorar si Web Audio no está disponible
  }
}

export function MissionRewardPopup({ reward, onClose }) {
  useEffect(() => {
    if (!reward) return;
    playCozyChime();

    const timer = setTimeout(onClose, 2300);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [reward, onClose]);

  if (!reward) return null;

  const cheer = COZY_CHEERS[(reward.stars + (reward.title?.length || 0)) % COZY_CHEERS.length];
  const remaining = Math.max(0, (reward.starsPerLevel || 10) - (reward.currentStars || 0));

  return (
    <div
      className="reward-popup-overlay"
      onClick={onClose}
      role="status"
      aria-live="polite"
    >
      <div className="reward-cozy-card" onClick={onClose}>
        {/* Destellos suaves de fondo */}
        <div className="reward-cozy-sparkles" aria-hidden="true">
          {SPARKLES.map((s, idx) => (
            <span
              key={idx}
              className="cozy-sparkle"
              style={{
                left: s.x,
                top: s.y,
                width: `${s.size}px`,
                height: `${s.size}px`,
                background: s.color,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>

        <span className="reward-cozy-badge">
          <AppIcon name="auto_awesome" filled size={14} />
          <span>{cheer}</span>
        </span>

        {/* Bloque principal: número grande + luna flotando */}
        <div className="reward-cozy-hero">
          <span className="reward-cozy-num">+{reward.stars}</span>
          <span className="reward-cozy-moon">
            <img
              src={bigMoonIcon}
              alt=""
              className="app-icon-img"
              style={{ width: 64, height: 64 }}
              aria-hidden="true"
            />
          </span>
        </div>

        <p className="reward-cozy-mission">«{reward.title}»</p>

        <p className="reward-cozy-hint">
          {remaining === 0
            ? `Nivel ${reward.level} completado`
            : `Nivel ${reward.level} · Te ${remaining === 1 ? 'falta' : 'faltan'} ${remaining} ${remaining === 1 ? 'luna' : 'lunas'} para subir`}
        </p>

        <div className="reward-popup-timer-bar" aria-hidden="true">
          <div className="reward-cozy-timer-fill" />
        </div>
      </div>
    </div>
  );
}
