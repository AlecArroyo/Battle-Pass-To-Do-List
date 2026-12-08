import React, { useEffect } from 'react';
import { AppIcon } from './AppIcon';

const PARTICLES = [
  { angle: -155, dist: 125, delay: 0.04, size: 16, color: '#ff9854' },
  { angle: -125, dist: 145, delay: 0.08, size: 12, color: '#6bb0ff' },
  { angle: -90, dist: 135, delay: 0.02, size: 18, color: '#ffd166' },
  { angle: -55, dist: 145, delay: 0.1, size: 13, color: '#6bb0ff' },
  { angle: -25, dist: 125, delay: 0.05, size: 16, color: '#ff7d2c' },
  { angle: 20, dist: 120, delay: 0.09, size: 14, color: '#3cce83' },
  { angle: 55, dist: 135, delay: 0.06, size: 12, color: '#ffd166' },
  { angle: 125, dist: 135, delay: 0.07, size: 14, color: '#ff9854' },
  { angle: 160, dist: 120, delay: 0.03, size: 13, color: '#6bb0ff' },
];

const CHEERS = [
  '¡Misión cumplida!',
  '¡Excelente trabajo!',
  '¡Victoria desbloqueada!',
  '¡Imparable!',
];

function playRewardChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.075;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    // Ignorar si el navegador bloquea Web Audio
  }
}

export function MissionRewardPopup({ reward, onClose }) {
  useEffect(() => {
    if (!reward) return;
    playRewardChime();

    const timer = setTimeout(onClose, 2000);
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

  const cheer = CHEERS[reward.stars % CHEERS.length];

  return (
    <div
      className="reward-popup-overlay"
      onClick={onClose}
      role="status"
      aria-live="polite"
    >
      <div className="reward-popup-card" onClick={(e) => e.stopPropagation()}>
        <div className="reward-popup-burst" aria-hidden="true">
          {PARTICLES.map((p, idx) => {
            const rad = (p.angle * Math.PI) / 180;
            const tx = Math.round(Math.cos(rad) * p.dist);
            const ty = Math.round(Math.sin(rad) * p.dist);
            return (
              <span
                key={idx}
                className="reward-particle"
                style={{
                  '--tx': `${tx}px`,
                  '--ty': `${ty}px`,
                  '--delay': `${p.delay}s`,
                  color: p.color,
                }}
              >
                <AppIcon name="star" filled size={p.size} />
              </span>
            );
          })}
        </div>

        <div className="reward-popup-orb">
          <AppIcon name="stars" filled size={38} />
        </div>

        <span className="reward-popup-kicker">{cheer}</span>
        <h3 className="reward-popup-title">{reward.title}</h3>

        <div className="reward-popup-stars">
          <span className="reward-popup-plus">+{reward.stars}</span>
          <AppIcon name="star" filled size={28} />
          <span className="reward-popup-unit">
            {reward.stars === 1 ? 'estrella' : 'estrellas'}
          </span>
        </div>

        <p className="reward-popup-progress">
          Nivel {reward.level} · {reward.currentStars}/{reward.starsPerLevel} estrellas
        </p>

        <div className="reward-popup-timer-bar" aria-hidden="true">
          <div className="reward-popup-timer-fill" />
        </div>
      </div>
    </div>
  );
}
