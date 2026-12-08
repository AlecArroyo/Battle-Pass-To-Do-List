import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';

function toDateInputValue(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function StreakModal({ streak, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('🔥');
  const [color, setColor] = useState('#7c2430');
  const [mode, setMode] = useState('auto');
  const [startDate, setStartDate] = useState(() => toDateInputValue());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (streak) {
      setTitle(streak.title || '');
      setDescription(streak.description || '');
      setIcon(streak.icon || '🔥');
      setColor(streak.color || '#7c2430');
      setMode(streak.mode === 'checkin' ? 'checkin' : 'auto');
      setStartDate(toDateInputValue(streak.startedAt));
    }
  }, [streak]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || isSaving) return;

    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        icon: icon.trim() || '🔥',
        color,
        mode,
      };

      if (mode === 'auto' && startDate) {
        payload.startedAt = new Date(`${startDate}T12:00:00.000Z`).toISOString();
      }

      const saved = streak
        ? await storage.updateStreak(streak.id, payload)
        : await storage.createStreak(payload);

      onSave(saved);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="sheet-overlay">
      <form className="sheet" onSubmit={handleSubmit}>
        <div className="sheet-head">
          <h2>{streak ? 'Editar streak' : 'Nuevo streak'}</h2>
        </div>

        <label>
          Título del streak
          <input
            type="text"
            required
            maxLength={50}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Duchas frías"
          />
        </label>

        <label>
          Descripción en la tarjeta
          <textarea
            maxLength={160}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej. Cantidad de días sin bañarme con agua caliente"
          />
        </label>

        <div className="row">
          <label>
            Símbolo
            <input
              type="text"
              maxLength={4}
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
            />
          </label>
          <label>
            Color de acento
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
        </div>

        <fieldset className="streak-mode-fieldset">
          <legend>¿Cómo se cuentan los días?</legend>
          <div className="streak-mode-options">
            <label className={`streak-mode-option ${mode === 'auto' ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="streak-mode"
                value="auto"
                checked={mode === 'auto'}
                onChange={() => setMode('auto')}
              />
              <span className="streak-mode-option-title">Automático por fecha</span>
              <span className="streak-mode-option-desc">
                Suma 1 día automáticamente cada día desde la fecha de inicio. Ideal para rachas «sin hacer X».
              </span>
            </label>

            <label className={`streak-mode-option ${mode === 'checkin' ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="streak-mode"
                value="checkin"
                checked={mode === 'checkin'}
                onChange={() => setMode('checkin')}
              />
              <span className="streak-mode-option-title">Check-in diario</span>
              <span className="streak-mode-option-desc">
                Marcas «Cumplí hoy» cada día. Si pasas un día sin marcar, la racha vuelve a 0.
              </span>
            </label>
          </div>
        </fieldset>

        {mode === 'auto' && (
          <label>
            Fecha de inicio de la racha
            <input
              type="date"
              value={startDate}
              max={toDateInputValue()}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>
        )}

        <div className="sheet-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSaving}>
            {isSaving ? 'Guardando…' : streak ? 'Guardar cambios' : 'Crear streak'}
          </button>
        </div>
      </form>
    </div>
  );
}
