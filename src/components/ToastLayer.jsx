import React from 'react';
import { AppIcon } from './AppIcon';

export function ToastLayer({ toasts }) {
  return (
    <div className="toast-layer" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-item ${t.type === 'bulletin--reward' ? 'is-reward' : ''}`}
        >
          <span className="toast-icon">
            <AppIcon name={t.icon} fallback="notifications" filled size={18} />
          </span>
          <div>
            <strong>{t.title}</strong>
            <p>{t.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
