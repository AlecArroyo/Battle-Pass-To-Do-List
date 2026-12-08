import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { AppIcon } from '../AppIcon';

const ACCENT_COLORS = [
  { value: '#1e90ff', title: 'Azul Neón' },
  { value: '#ff7d2c', title: 'Naranja Solar' },
  { value: '#3cce83', title: 'Esmeralda' },
  { value: '#a371f7', title: 'Violeta' },
  { value: '#f778ba', title: 'Rosa' },
  { value: '#e3b341', title: 'Ámbar' },
  { value: '#39c5cf', title: 'Cian' },
  { value: '#f85149', title: 'Coral' },
];

const STAR_PRESETS = [1, 2, 3, 5];
const SLOT_OPTIONS = [0, 1, 2, 3, 4, 5, 6];

function toLocalDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toLocalTimeStr(d) {
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

function combineDateTime(dateStr, timeStr) {
  if (!dateStr) return null;
  const safeTime = timeStr || '23:59';
  const parsed = new Date(`${dateStr}T${safeTime}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function formatReadableDeadline(dateStr, timeStr) {
  if (!dateStr) return '';
  const safeTime = timeStr || '23:59';
  const d = new Date(`${dateStr}T${safeTime}:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('es-CR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MissionModal({ passId, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [starsValue, setStarsValue] = useState(1);
  const [metricType, setMetricType] = useState('boolean');
  const [unit, setUnit] = useState('');
  const [targetValue, setTargetValue] = useState(5);
  const [orden, setOrden] = useState(0);

  // Opciones avanzadas (ocultas por defecto para creación rápida)
  const [showMore, setShowMore] = useState(false);
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#1e90ff');

  // Programación rápida (fecha + hora separadas, sin overflow)
  const [schedulePreset, setSchedulePreset] = useState('none');
  const [endDateStr, setEndDateStr] = useState('');
  const [endTimeStr, setEndTimeStr] = useState('23:59');
  const [hasStart, setHasStart] = useState(false);
  const [startDateStr, setStartDateStr] = useState('');
  const [startTimeStr, setStartTimeStr] = useState('09:00');
  const [showCustomDates, setShowCustomDates] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const applyPreset = (preset) => {
    setSchedulePreset(preset);
    const now = new Date();

    if (preset === 'none') {
      setEndDateStr('');
      setEndTimeStr('23:59');
      setHasStart(false);
      setStartDateStr('');
      setShowCustomDates(false);
      return;
    }

    if (preset === 'custom') {
      if (!endDateStr) {
        setEndDateStr(toLocalDateStr(now));
        setEndTimeStr('23:59');
      }
      setShowCustomDates(true);
      return;
    }

    const target = new Date(now);
    if (preset === '1h') {
      target.setHours(target.getHours() + 1);
      setEndDateStr(toLocalDateStr(target));
      setEndTimeStr(toLocalTimeStr(target));
    } else if (preset === 'today') {
      setEndDateStr(toLocalDateStr(target));
      setEndTimeStr('23:59');
    } else if (preset === 'tomorrow') {
      target.setDate(target.getDate() + 1);
      setEndDateStr(toLocalDateStr(target));
      setEndTimeStr('23:59');
    } else if (preset === 'week') {
      target.setDate(target.getDate() + 7);
      setEndDateStr(toLocalDateStr(target));
      setEndTimeStr('23:59');
    }
    setShowCustomDates(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || isSaving) return;

    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        color,
        orden: Number(orden) || 0,
        starsValue: Number(starsValue) || 1,
        metricType,
        unit: metricType === 'counter' ? unit.trim() || null : null,
        targetValue: metricType === 'counter' ? Math.max(1, Number(targetValue) || 1) : null,
        startDate: hasStart ? combineDateTime(startDateStr, startTimeStr) : null,
        endDate: combineDateTime(endDateStr, endTimeStr),
      };

      const updatedPass = await storage.createMission(passId, payload);
      onSave(updatedPass);
    } finally {
      setIsSaving(false);
    }
  };

  const readableDeadline = formatReadableDeadline(endDateStr, endTimeStr);

  return (
    <div className="sheet-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="sheet sheet--quick" onSubmit={handleSubmit}>
        <div className="sheet-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AppIcon name="add_task" size={20} style={{ color: 'var(--blue-soft)' }} />
            <h2>Nueva misión</h2>
          </div>
          <button
            type="button"
            className="mission-delete-btn"
            onClick={onClose}
            title="Cerrar (Esc)"
          >
            <AppIcon name="close" size={20} />
          </button>
        </div>

        {/* 1. Título con autofocus */}
        <input
          type="text"
          className="quick-title-input"
          autoFocus
          required
          maxLength={60}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="¿Qué misión quieres completar? Ej. Entrenar 45 min"
        />

        {/* 2. Recompensa en 1 clic */}
        <div className="quick-field">
          <span className="quick-label">Recompensa</span>
          <div className="quick-pills-row">
            {STAR_PRESETS.map((n) => (
              <button
                key={n}
                type="button"
                className={`quick-pill quick-pill--orange ${starsValue === n ? 'is-active' : ''}`}
                onClick={() => setStarsValue(n)}
              >
                <span>+{n}</span>
                <AppIcon name="star" filled size={14} />
              </button>
            ))}
            <input
              type="number"
              className="quick-custom-num"
              min="1"
              max="20"
              value={starsValue}
              onChange={(e) => setStarsValue(Math.max(1, Number(e.target.value) || 1))}
              title="Cantidad personalizada de estrellas"
              aria-label="Estrellas personalizadas"
            />
          </div>
        </div>

        {/* 3. Tipo de misión (toggle compacto) */}
        <div className="quick-field">
          <span className="quick-label">Tipo</span>
          <div className="quick-segmented">
            <button
              type="button"
              className={`quick-seg-btn ${metricType === 'boolean' ? 'is-active' : ''}`}
              onClick={() => setMetricType('boolean')}
            >
              <AppIcon name="check_circle" size={16} />
              <span>Sencilla</span>
            </button>
            <button
              type="button"
              className={`quick-seg-btn ${metricType === 'counter' ? 'is-active' : ''}`}
              onClick={() => setMetricType('counter')}
            >
              <AppIcon name="plus_one" size={16} />
              <span>Contador</span>
            </button>
          </div>
        </div>

        {metricType === 'counter' && (
          <div className="row">
            <label>
              Meta
              <input
                type="number"
                min="1"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
              />
            </label>
            <label>
              Unidad
              <input
                type="text"
                placeholder="Ej. páginas, vasos, km"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
            </label>
          </div>
        )}

        {/* 4. Casilla de prioridad en 1 clic */}
        <div className="quick-field">
          <span className="quick-label">Ubicación</span>
          <div className="quick-pills-row">
            {SLOT_OPTIONS.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`quick-pill ${orden === slot ? 'is-active' : ''}`}
                onClick={() => setOrden(slot)}
              >
                {slot === 0 ? 'Espera' : `#${slot}`}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Más opciones (colapsable) */}
        <button
          type="button"
          className="quick-more-toggle"
          onClick={() => setShowMore((v) => !v)}
        >
          <AppIcon name="tune" size={16} />
          <span>Más opciones (notas, color, tiempo)</span>
          <AppIcon
            name={showMore ? 'expand_less' : 'expand_more'}
            size={18}
            style={{ marginLeft: 'auto' }}
          />
        </button>

        {showMore && (
          <div className="quick-more-box">
            <label>
              Detalles
              <textarea
                maxLength={140}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notas opcionales..."
              />
            </label>

            <label>
              Color de acento
              <div className="color-palette-selector">
                {ACCENT_COLORS.map((c) => (
                  <label key={c.value} className="color-option" style={{ '--c': c.value }} title={c.title}>
                    <input
                      type="radio"
                      name="color"
                      value={c.value}
                      checked={color === c.value}
                      onChange={() => setColor(c.value)}
                    />
                    <span className="color-swatch" />
                  </label>
                ))}
              </div>
            </label>

            {/* Selector rápido de vencimiento / horario */}
            <div className="quick-field">
              <span className="quick-label">Fecha límite</span>
              <div className="quick-pills-row">
                {[
                  { id: 'none', label: 'Sin límite' },
                  { id: '1h', label: '+1 hora' },
                  { id: 'today', label: 'Hoy' },
                  { id: 'tomorrow', label: 'Mañana' },
                  { id: 'week', label: '+7 días' },
                  { id: 'custom', label: 'Personalizar' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`quick-pill quick-pill--sm ${schedulePreset === opt.id ? 'is-active' : ''}`}
                    onClick={() => applyPreset(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {readableDeadline && (
                <div className="schedule-summary">
                  <AppIcon name="schedule" size={15} style={{ color: 'var(--blue-soft)' }} />
                  <span>Vence: <strong>{readableDeadline}</strong></span>
                  <button
                    type="button"
                    className="schedule-edit-link"
                    onClick={() => setShowCustomDates((v) => !v)}
                  >
                    {showCustomDates ? 'Ocultar' : 'Ajustar hora'}
                  </button>
                </div>
              )}

              {showCustomDates && (
                <div className="datetime-grid">
                  <div className="datetime-group">
                    <span className="datetime-sublabel">Finalización</span>
                    <div className="datetime-pair">
                      <input
                        type="date"
                        value={endDateStr}
                        onChange={(e) => {
                          setEndDateStr(e.target.value);
                          setSchedulePreset('custom');
                        }}
                      />
                      <input
                        type="time"
                        value={endTimeStr}
                        onChange={(e) => {
                          setEndTimeStr(e.target.value);
                          setSchedulePreset('custom');
                        }}
                      />
                    </div>
                  </div>

                  <label className="choice" style={{ fontSize: '0.78rem' }}>
                    <input
                      type="checkbox"
                      checked={hasStart}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setHasStart(checked);
                        if (checked && !startDateStr) {
                          const now = new Date();
                          setStartDateStr(toLocalDateStr(now));
                          setStartTimeStr(toLocalTimeStr(now));
                        }
                      }}
                    />
                    <span>Programar hora de inicio</span>
                  </label>

                  {hasStart && (
                    <div className="datetime-group">
                      <span className="datetime-sublabel">Inicio</span>
                      <div className="datetime-pair">
                        <input
                          type="date"
                          value={startDateStr}
                          onChange={(e) => setStartDateStr(e.target.value)}
                        />
                        <input
                          type="time"
                          value={startTimeStr}
                          onChange={(e) => setStartTimeStr(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="sheet-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary" disabled={!title.trim() || isSaving}>
            <AppIcon name="check" size={16} />
            <span>{isSaving ? 'Creando…' : 'Crear misión'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
