/** Campo password con controllo di visibilità e spiegazione in una finestra. */
import { useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';

type Props = Omit<ComponentProps<'input'>, 'id' | 'type' | 'className'> & {
  id: string;
  label: string;
  help: string;
  icon?: ReactNode;
};

/** Mostra la password su richiesta e spiega a cosa serve con il pulsante «?». */
export function PasswordField({ id, label, help, icon, ...input }: Props) {
  const [visible, setVisible] = useState(false);
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const helpTitle = `A cosa serve la ${label.toLowerCase()}`;

  return <div className="v-password">
    <div className="v-password-label">
      <label htmlFor={id}>{icon}{label}</label>
      <button type="button" className="v-icon-button" aria-label={helpTitle} aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}><Icon name="circle-question" /></button>
    </div>
    <div className="v-password-input">
      <input {...input} id={id} className="v-field" type={visible ? 'text' : 'password'} spellCheck={false} autoCapitalize="off" />
      <button type="button" className="v-icon-button" aria-controls={id} disabled={input.disabled}
        aria-label={`${visible ? 'Nascondi' : 'Mostra'} ${label.toLowerCase()}`} onClick={() => setVisible(!visible)}>
        {/* Segnaposto finché l’occhio aperto non entra nella libreria RB. */}
        {visible ? <Icon name="eye-slash" /> : <span aria-hidden="true">◉</span>}
      </button>
    </div>
    <dialog ref={dialog} className="v-dialog v-password-help" aria-labelledby={titleId}>
      <h2 id={titleId}>{helpTitle}</h2>
      <p>{help}</p>
      <div className="v-dialog-actions">
        <button type="button" className="v-secondary" autoFocus onClick={() => dialog.current?.close()}>Chiudi</button>
      </div>
    </dialog>
  </div>;
}
