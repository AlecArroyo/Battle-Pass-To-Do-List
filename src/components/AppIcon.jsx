import React from 'react';
import moonIcon from '../assets/Dark-Dislay-Mode--Streamline-Plump.png';

const EMOJI_TO_MATERIAL = {
  '⭐': 'star',
  '🌟': 'stars',
  '✨': 'auto_awesome',
  '🔥': 'local_fire_department',
  '🎁': 'redeem',
  '🏆': 'emoji_events',
  '🏋️': 'fitness_center',
  '🏋': 'fitness_center',
  '💪': 'fitness_center',
  '📚': 'menu_book',
  '📖': 'auto_stories',
  '💻': 'laptop_mac',
  '🚿': 'shower',
  '💧': 'water_drop',
  '📌': 'push_pin',
  '🍕': 'local_pizza',
  '🍔': 'lunch_dining',
  '☕': 'local_cafe',
  '🎮': 'sports_esports',
  '🏃': 'directions_run',
  '🧘': 'self_improvement',
  '🎯': 'target',
  '⚡': 'bolt',
  '🎨': 'palette',
  '🎵': 'music_note',
  '🚀': 'rocket_launch',
  '✅': 'check_circle',
  '💎': 'diamond',
  '🌙': 'bedtime',
  '☀️': 'light_mode',
  '🧠': 'psychology',
  '❤️': 'favorite',
  '❤': 'favorite',
  '🎬': 'movie',
  '✈️': 'flight',
  '🛒': 'shopping_bag',
  '💰': 'payments',
  '🎉': 'celebration',
};

const VALID_ICON_NAME = /^[a-z0-9_]+$/;

export function resolveIconName(value, fallback = 'star') {
  if (!value || typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (VALID_ICON_NAME.test(trimmed)) return trimmed;
  if (EMOJI_TO_MATERIAL[trimmed]) return EMOJI_TO_MATERIAL[trimmed];
  // Match base emoji without variation selector
  const stripped = trimmed.replace(/\uFE0F/g, '');
  if (EMOJI_TO_MATERIAL[stripped]) return EMOJI_TO_MATERIAL[stripped];
  return fallback;
}

export function AppIcon({
  name,
  fallback = 'star',
  filled = false,
  size = 20,
  className = '',
  style = {},
}) {
  const iconName = resolveIconName(name, fallback);
  if (iconName === 'star' || iconName === 'stars') {
    return (
      <img
        src={moonIcon}
        alt=""
        className={`app-icon-img ${className}`}
        style={{ width: `${size}px`, height: `${size}px`, ...style }}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className={`material-symbols-outlined app-icon ${filled ? 'is-filled' : ''} ${className}`}
      style={{ fontSize: `${size}px`, ...style }}
      aria-hidden="true"
    >
      {iconName}
    </span>
  );
}

export const PASS_ICONS = [
  'star',
  'fitness_center',
  'menu_book',
  'laptop_mac',
  'self_improvement',
  'target',
  'bolt',
  'rocket_launch',
  'psychology',
  'palette',
  'music_note',
  'directions_run',
];

export const STREAK_ICONS = [
  'local_fire_department',
  'shower',
  'water_drop',
  'auto_stories',
  'fitness_center',
  'self_improvement',
  'bedtime',
  'no_drinks',
  'smoke_free',
  'directions_run',
  'code',
  'bolt',
];

export const REWARD_ICONS = [
  'redeem',
  'local_fire_department',
  'emoji_events',
  'local_pizza',
  'sports_esports',
  'movie',
  'local_cafe',
  'shopping_bag',
  'flight',
  'diamond',
  'celebration',
  'favorite',
];

export function IconPicker({ icons, value, onChange }) {
  const current = resolveIconName(value, icons[0]);
  return (
    <div className="icon-picker">
      {icons.map((icon) => (
        <button
          key={icon}
          type="button"
          className={`icon-picker-btn ${current === icon ? 'is-selected' : ''}`}
          onClick={() => onChange(icon)}
          title={icon.replace(/_/g, ' ')}
        >
          <AppIcon name={icon} size={18} filled={current === icon} />
        </button>
      ))}
    </div>
  );
}

export function InfoTip({ text }) {
  if (!text) return null;
  return (
    <span className="info-tip" tabIndex={0} aria-label={text}>
      <AppIcon name="info" size={16} />
      <span className="info-tip-bubble" role="tooltip">
        {text}
      </span>
    </span>
  );
}
