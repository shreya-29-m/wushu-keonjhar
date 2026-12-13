import { useEffect, useRef } from 'react';

export default function Modal({ isOpen, onClose, labelledBy, id, maxWidth = 'max-w-2xl', children }) {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto p-0 bg-transparent max-w-[calc(100vw-2rem)] w-full backdrop:bg-pine-overlay/90 open:flex items-center justify-center"
    >
      {isOpen && (
        <div
          className={`${maxWidth} w-full rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant`}
        >
          {children}
        </div>
      )}
    </dialog>
  );
}
