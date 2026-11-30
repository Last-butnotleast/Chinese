import { useEffect, useId, useRef, type ReactNode } from 'react';

export type Dismissible = { onDismiss: () => void };

export function Dialog({ title, children, onDismiss }: Dismissible & { title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    element?.querySelector<HTMLElement>('[data-dialog-focus]')?.focus();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby={headingId}
      onCancel={event => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-heading">
          <h2 id={headingId}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Dismiss dialog" onClick={onDismiss}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
