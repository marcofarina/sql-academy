/** Controlli comuni della modalità verifica: segmenti, stepper e tacche della difficoltà. */
import { useId } from 'react';
import { Icon } from '../icons/Icon.tsx';
import type { Difficulty } from '../themes/contract.ts';
import { DIFFICULTY_LABEL } from '../training/exercises.ts';

const TICKS: Record<Difficulty, number> = { facile: 1, medio: 2, difficile: 3 };

/** Una, due o tre tacche piene per facile, medio, difficile, con la parola per chi non vede. */
export function Ticks({ difficulty }: { difficulty: Difficulty }) {
  const filled = TICKS[difficulty];
  return (
    <span className="v-ticks" role="img" aria-label={DIFFICULTY_LABEL[difficulty]}>
      {[1, 2, 3].map((n) => <i key={n} className={n <= filled ? 'on' : undefined} />)}
    </span>
  );
}

/** Selettore a segmenti: una scelta sola fra poche, con `aria-pressed`. */
export function Segments<const T extends string>({ label, value, options, onChange }: {
  label: string;
  value: NoInfer<T>;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="v-seg" role="group" aria-label={label}>
      {options.map(([option, text]) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>{text}</button>
      ))}
    </div>
  );
}

/**
 * Numero con «meno» e «più». Il campo resta scrivibile, e il valore resta
 * testo come nei campi numerici: la validità la decide chi lo usa.
 */
export function Stepper({ id, label, value, min, max, step = 1, unit, onChange }: {
  id?: string;
  label: string;
  value: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange(value: string): void;
}) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const current = value === '' ? NaN : Number(value);
  const base = Number.isFinite(current) ? current : min;
  const clamp = (n: number) => String(Math.min(max, Math.max(min, n)));
  return (
    <span className="v-stepper" data-wide={max >= 100}>
      <button type="button" className="v-icon-button" aria-label="Diminuisci" aria-describedby={inputId} disabled={base <= min}
        onClick={() => onChange(clamp(base - step))}><Icon name="circle-minus" /></button>
      <input id={inputId} type="number" inputMode="numeric" min={min} max={max} step={1} aria-label={label}
        value={value} onChange={(event) => onChange(event.target.value)} />
      {unit && <span className="v-stepper-unit" aria-hidden="true">{unit}</span>}
      <button type="button" className="v-icon-button" aria-label="Aumenta" aria-describedby={inputId} disabled={base >= max}
        onClick={() => onChange(clamp(base + step))}><Icon name="circle-plus" /></button>
    </span>
  );
}
