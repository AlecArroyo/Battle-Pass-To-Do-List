import React, { useEffect } from 'react';
import { AppIcon } from '../AppIcon';
import bigMoonIcon from '../../assets/Dark-Dislay-Mode--Streamline-Plump -big.png';

const MOTES = [
  { x: '12%', size: 4, dur: '6.2s', delay: '0s', color: '#89b4fa' },
  { x: '24%', size: 3, dur: '7.4s', delay: '0.8s', color: '#ffd8a8' },
  { x: '36%', size: 5, dur: '5.8s', delay: '0.3s', color: '#dbeafe' },
  { x: '52%', size: 3, dur: '6.8s', delay: '1.1s', color: '#ffd8a8' },
  { x: '68%', size: 4, dur: '6.0s', delay: '0.5s', color: '#89b4fa' },
  { x: '80%', size: 5, dur: '7.1s', delay: '0.2s', color: '#fde68a' },
  { x: '90%', size: 3, dur: '6.4s', delay: '0.9s', color: '#93c5fd' },
  { x: '18%', size: 3, dur: '8.0s', delay: '1.5s', color: '#bfd7ff' },
  { x: '74%', size: 4, dur: '7.6s', delay: '1.3s', color: '#ffd8a8' },
];

function playLevelUpAsmrChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Filtro cálido para sensación aterciopelada / ASMR
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    filter.connect(ctx.destination);

    // Pad suave de fondo (C4 + G4)
    [261.63, 392.0].forEach((freq) => {
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = 'sine';
      pad.frequency.value = freq;
      const t0 = ctx.currentTime;
      padGain.gain.setValueAtTime(0.0001, t0);
      padGain.gain.exponentialRampToValueAtTime(0.035, t0 + 0.35);
      padGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.3);
      pad.connect(padGain);
      padGain.connect(filter);
      pad.start(t0);
      pad.stop(t0 + 2.35);
    });

    // Arpegio celestial ascendente Maj9 (C5, E5, G5, B5, D6)
    const arpeggio = [523.25, 659.25, 783.99, 987.77, 1174.66];
    arpeggio.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + 0.08 + i * 0.11;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.065, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(start);
      osc.stop(start + 1.2);
    });

    setTimeout(() => ctx.close().catch(() => {}), 2600);
  } catch {
    // Ignorar si Web Audio no está disponible
  }
}

export function LevelUpModal({ pass, onClose }) {
  useEffect(() => {
    if (!pass) return;
    playLevelUpAsmrChime();

    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pass, onClose]);

  if (!pass) return null;
  const reward = (pass.rewards || []).find((r) => r.level === pass.currentLevel);

  return (
    <div
      className="sheet-overlay levelup-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="levelup-cozy-modal" role="dialog" aria-modal="true">
        {/* Partículas suaves flotando hacia arriba */}
        <div className="levelup-motes" aria-hidden="true">
          {MOTES.map((m, i) => (
            <span
              key={i}
              className="levelup-mote"
              style={{
                left: m.x,
                width: `${m.size}px`,
                height: `${m.size}px`,
                background: m.color,
                '--mote-dur': m.dur,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>

        {/* Badge superior */}
        <div className="levelup-stagger levelup-stagger--1">
          <span className="levelup-cozy-ribbon">
            <AppIcon name="auto_awesome" filled size={14} />
            <span>SUBIDA DE NIVEL</span>
          </span>
        </div>

        {/* Medallón celestial con ondas de luz */}
        <div className="levelup-emblem-stage levelup-stagger levelup-stagger--2">
          <span className="levelup-pulse-ring levelup-pulse-ring--1" aria-hidden="true" />
          <span className="levelup-pulse-ring levelup-pulse-ring--2" aria-hidden="true" />
          <span className="levelup-halo-spin" aria-hidden="true" />
          <div className="levelup-moon-core">
            <img
              src={bigMoonIcon}
              alt=""
              className="levelup-moon-img"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Número épico */}
        <div className="levelup-stagger levelup-stagger--3">
          <p className="levelup-kicker">Has alcanzado el nivel</p>
          <div className="levelup-hero-number">{pass.currentLevel}</div>
          <p className="levelup-pass-name">{pass.name}</p>
        </div>

        {/* Recompensa desbloqueada con shimmer cálido */}
        {reward && reward.name && (
          <div className="levelup-cozy-reward levelup-stagger levelup-stagger--4">
            <span className="levelup-reward-shimmer" aria-hidden="true" />
            <span className="levelup-reward-tag">Recompensa desbloqueada</span>
            <div className="levelup-reward-detail">
              <span className="levelup-reward-icon-box">
                <AppIcon
                  name={reward.icon}
                  fallback="redeem"
                  filled
                  size={20}
                  style={{ color: '#ffb870' }}
                />
              </span>
              <strong>{reward.name}</strong>
            </div>
          </div>
        )}

        <div className="levelup-stagger levelup-stagger--5">
          <button
            type="button"
            className="btn levelup-cozy-btn"
            onClick={onClose}
            autoFocus
          >
            <span>Continuar</span>
            <AppIcon name="arrow_forward" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
