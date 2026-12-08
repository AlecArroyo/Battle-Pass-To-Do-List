import React, { useEffect, useState } from 'react';
import { AppIcon } from '../AppIcon';

export function ConfirmModal({
  icon = 'warning',
  tone = 'danger',
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onCancel,
  onConfirm,
}) {
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isBusy) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel, isBusy]);

  const handleConfirm = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await onConfirm();
    } finally {
      setIsBusy(false);
    }
  };

  const confirmBtnClass =
    tone === 'orange'
      ? 'btn btn--orange'
      : tone === 'primary'
        ? 'btn btn--primary'
        : 'btn btn--danger-solid';

  return (
    <div
      className="sheet-overlay"
      onClick={(e) => e.target === e.currentTarget && !isBusy && onCancel()}
    >
      <div className={`sheet confirm-sheet confirm-sheet--${tone}`} role="alertdialog" aria-modal="true">
        <div className="confirm-icon-orb">
          <AppIcon name={icon} filled size={26} />
        </div>

        <h3 className="confirm-title">{title}</h3>
        {description && <p className="confirm-desc">{description}</p>}

        <div className="confirm-actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancel}
            disabled={isBusy}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={confirmBtnClass}
            onClick={handleConfirm}
            disabled={isBusy}
            autoFocus
          >
            <span>{isBusy ? 'Procesando…' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
