/** Conferma modale per le azioni che cambiano lo stato della prova. */
import { useId, useRef, type ReactNode } from 'react';

/**
 * Pulsante che apre un dialogo nativo; la conferma avviene nello stesso gesto
 * del clic. Con `rowNote` il pulsante diventa una riga di un elenco d’azioni,
 * con la nota sotto il nome.
 */
export function ExamConfirmation({ title, label, cancel = 'Annulla', disabled, primary, icon, rowNote, onConfirm, children }: {
  title: string; label: string; cancel?: string; disabled?: boolean; primary?: boolean;
  icon?: ReactNode; rowNote?: string; onConfirm(): void; children: ReactNode;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  return <>
    {rowNote ? (
      <button type="button" className="v-row exam-action" disabled={disabled} aria-labelledby={`${titleId}-nome`} aria-describedby={`${titleId}-nota`}
        onClick={() => dialog.current?.showModal()}>
        {icon}
        <span className="v-row-main"><span className="v-row-title" id={`${titleId}-nome`}>{label}</span><span className="v-row-meta" id={`${titleId}-nota`}>{rowNote}</span></span>
      </button>
    ) : (
      <button type="button" className={primary ? 'primary' : 'v-secondary'} disabled={disabled}
        onClick={() => dialog.current?.showModal()}>{icon}{label}</button>
    )}
    <dialog ref={dialog} className="v-dialog vui" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <div className="v-dialog-actions">
        <button type="button" className="v-secondary" autoFocus onClick={() => dialog.current?.close()}>{cancel}</button>
        <button type="button" className="primary" onClick={() => {
          dialog.current?.close();
          onConfirm();
        }}>{icon}{label}</button>
      </div>
    </dialog>
  </>;
}
