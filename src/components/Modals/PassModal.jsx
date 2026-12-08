import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { IconPicker, PASS_ICONS, REWARD_ICONS, resolveIconName } from '../AppIcon';

export function PassModal({ pass, onClose, onSave }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('star');
  const [color, setColor] = useState('#1e90ff');
  const [description, setDescription] = useState('');
  const [starsPerLevel, setStarsPerLevel] = useState(10);
  const [maxLevel, setMaxLevel] = useState(20);
  const [rewardsMap, setRewardsMap] = useState({});

  useEffect(() => {
    if (pass) {
      setName(pass.name || '');
      setIcon(resolveIconName(pass.icon, 'star'));
      setColor(pass.color || '#1e90ff');
      setDescription(pass.description || '');
      setStarsPerLevel(pass.starsPerLevel || 10);
      setMaxLevel(pass.maxLevel || 20);

      const map = {};
      (pass.rewards || []).forEach((r) => {
        map[r.level] = {
          name: r.name,
          icon: resolveIconName(r.icon, 'redeem'),
        };
      });
      setRewardsMap(map);
    }
  }, [pass]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const rewards = Object.entries(rewardsMap)
      .filter(([lvl, r]) => Number(lvl) <= maxLevel && r.name?.trim())
      .map(([lvl, r]) => {
        const prevClaimed =
          pass?.rewards?.find((x) => x.level === Number(lvl))?.claimed || false;
        return {
          level: Number(lvl),
          name: r.name.trim(),
          icon: resolveIconName(r.icon, 'redeem'),
          claimed: prevClaimed,
        };
      });

    const payload = {
      name: name.trim(),
      icon: resolveIconName(icon, 'star'),
      color,
      description: description.trim(),
      starsPerLevel: Number(starsPerLevel) || 10,
      maxLevel: Number(maxLevel) || 20,
      rewards,
    };

    const saved = pass
      ? await storage.updateBattlePass(pass.id, payload)
      : await storage.createBattlePass(payload);

    onSave(saved);
  };

  return (
    <div className="sheet-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="sheet sheet--lg" onSubmit={handleSubmit}>
        <div className="sheet-head">
          <h2>{pass ? 'Editar pase' : 'Nuevo pase'}</h2>
        </div>

        <label>
          Nombre del pase
          <input
            type="text"
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. My Daily Life"
          />
        </label>

        <label>
          Ícono
          <IconPicker icons={PASS_ICONS} value={icon} onChange={setIcon} />
        </label>

        <div className="row">
          <label>
            Color de acento
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
          <label>
            Estrellas por nivel
            <input
              type="number"
              min="1"
              max="50"
              value={starsPerLevel}
              onChange={(e) => setStarsPerLevel(e.target.value)}
            />
          </label>
        </div>

        <div className="row">
          <label>
            Total de niveles
            <input
              type="number"
              min="1"
              max="100"
              value={maxLevel}
              onChange={(e) => setMaxLevel(Number(e.target.value) || 20)}
            />
          </label>
          <label>
            Descripción
            <input
              type="text"
              maxLength={140}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Este pase trata de las misiones de la vida"
            />
          </label>
        </div>

        <fieldset className="prize-editor">
          <legend>Premios por nivel</legend>
          <p className="prize-editor-help">
            Asigna una recompensa e ícono para los niveles que quieras celebrar:
          </p>
          <div className="prize-editor-list">
            {Array.from({ length: Math.min(100, Math.max(1, maxLevel)) }, (_, i) => {
              const lvl = i + 1;
              const r = rewardsMap[lvl] || { name: '', icon: 'redeem' };
              return (
                <div key={lvl} className="prize-row">
                  <span className="prize-row-level">Nv. {lvl}</span>
                  <select
                    value={resolveIconName(r.icon, 'redeem')}
                    onChange={(e) =>
                      setRewardsMap((prev) => ({
                        ...prev,
                        [lvl]: { ...prev[lvl], icon: e.target.value },
                      }))
                    }
                  >
                    {REWARD_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={`Premio del nivel ${lvl}...`}
                    value={r.name}
                    onChange={(e) =>
                      setRewardsMap((prev) => ({
                        ...prev,
                        [lvl]: { ...prev[lvl], name: e.target.value },
                      }))
                    }
                  />
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="sheet-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary">
            {pass ? 'Guardar cambios' : 'Crear pase'}
          </button>
        </div>
      </form>
    </div>
  );
}
