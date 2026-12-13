/** Conferma modale per le azioni che cambiano lo stato della prova. */
import { useId, useRef, type ReactNode } from 'react';

/** Apre un dialogo nativo e conferma l’azione nello stesso gesto del clic. */
export function ExamConfirmation({ title, label, cancel = 'Annulla', disabled, primary, icon, onConfirm, children }: {
  title: string; label: string; cancel?: string; disabled?: boolean; primary?: boolean;
  icon?: ReactNode; onConfirm(): void; children: ReactNode;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  return <>
    <button type="button" className={primary ? 'primary' : undefined} disabled={disabled}
      onClick={() => dialog.current?.showModal()}>{icon}{label}</button>
    <dialog ref={dialog} className="exam-confirmation" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <div className="toolbar">
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>{cancel}</button>
        <button type="button" className="primary" onClick={() => {
          dialog.current?.close();
          onConfirm();
        }}>{label}</button>
      </div>
    </dialog>
  </>;
}
