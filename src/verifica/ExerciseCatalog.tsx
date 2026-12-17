/**
 * Elenco degli esercizi scelti e catalogo con i filtri, comuni alla consegna
 * con un link e alla verifica della pagina del docente.
 */
import type { ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { CHAPTERS, DIFFICULTIES, type Chapter, type Difficulty, type Exercise } from '../themes/contract.ts';
import { CHAPTER_INFO, DIFFICULTY_LABEL, filterCatalog, keywordsOf, type CatalogFilters } from '../training/exercises.ts';
import { Ticks } from './ui.tsx';

/** Codice, capitolo e difficoltà di un esercizio, in una riga. */
function exerciseMeta(exercise: Exercise) {
  return `${exercise.id} · capitolo ${CHAPTER_INFO[exercise.chapter].number} · ${DIFFICULTY_LABEL[exercise.difficulty].toLowerCase()}`;
}

/** Gli esercizi scelti, numerati, da spostare o togliere, con il pulsante che apre il catalogo. */
export function SelectedExercises({ label, ids, exercises, max, catalogOpen, onToggleCatalog, onChange }: {
  label: string;
  ids: string[];
  exercises: readonly Exercise[];
  max: number;
  catalogOpen: boolean;
  onToggleCatalog(): void;
  onChange(ids: string[]): void;
}) {
  const move = (index: number, offset: number) => {
    const result = [...ids];
    const other = index + offset;
    if (other < 0 || other >= result.length) return;
    [result[index], result[other]] = [result[other], result[index]];
    onChange(result);
  };
  return (
    <ol className="v-group" aria-label={label}>
      {ids.map((id, i) => {
        const exercise = exercises.find(e => e.id === id);
        const name = exercise?.title ?? id;
        return (
          <li className="v-row verifica-exercise" key={id}>
            <span className="display" aria-hidden="true">{i + 1}</span>
            <div className="v-row-main">
              <span className="v-row-title">{name}</span>
              {exercise && <span className="v-row-meta">{exerciseMeta(exercise)}</span>}
            </div>
            {exercise && <Ticks difficulty={exercise.difficulty} />}
            <span className="verifica-exercise-actions">
              <button type="button" className="v-icon-button v-up" aria-label={`Sposta su ${name}`} disabled={i === 0}
                onClick={() => move(i, -1)}><Icon name="circle-chevron-down" /></button>
              <button type="button" className="v-icon-button" aria-label={`Sposta giù ${name}`} disabled={i === ids.length - 1}
                onClick={() => move(i, 1)}><Icon name="circle-chevron-down" /></button>
              <button type="button" className="v-icon-button" aria-label={`Togli ${name}`}
                onClick={() => onChange(ids.filter(x => x !== id))}><Icon name="circle-xmark" /></button>
            </span>
          </li>
        );
      })}
      <li className="v-row">
        <button type="button" className="v-tertiary" aria-expanded={catalogOpen}
          onClick={onToggleCatalog}><Icon name={catalogOpen ? 'circle-minus' : 'circle-plus'} /> Aggiungi dal catalogo</button>
        <span className="v-row-main" />
        <span className="v-row-meta">{ids.length} di {max}</span>
      </li>
    </ol>
  );
}

/** Filtri e righe del catalogo: ogni casella aggiunge o toglie un esercizio. */
export function ExerciseCatalog({ exercises, filters, onFilters, selected, max, onToggle, children }: {
  exercises: readonly Exercise[];
  filters: CatalogFilters;
  onFilters(filters: CatalogFilters): void;
  selected: readonly string[];
  max: number;
  onToggle(id: string): void;
  /** Azioni sui risultati, sotto i filtri. */
  children?: ReactNode;
}) {
  const results = filterCatalog([...exercises], filters);
  const chapters = CHAPTERS.filter(c => exercises.some(e => e.chapter === c));
  return (
    <div className="v-group verifica-catalog-panel">
      <div className="verifica-catalog-filters">
        <label>Cerca<input className="v-field" type="search" value={filters.text}
          onChange={e => onFilters({ ...filters, text: e.target.value })} /></label>
        <label>Capitolo<select className="v-field" value={filters.chapter ?? ''}
          onChange={e => onFilters({ ...filters, chapter: (e.target.value || undefined) as Chapter | undefined })}>
          <option value="">Tutti</option>
          {chapters.map(c => <option key={c} value={c}>{CHAPTER_INFO[c].number} · {CHAPTER_INFO[c].title}</option>)}
        </select></label>
        <label>Difficoltà<select className="v-field" value={filters.difficulty ?? ''}
          onChange={e => onFilters({ ...filters, difficulty: (e.target.value || undefined) as Difficulty | undefined })}>
          <option value="">Tutte</option>
          {DIFFICULTIES.map(d => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
        </select></label>
        <label>Parola chiave<select className="v-field" value={filters.keyword ?? ''}
          onChange={e => onFilters({ ...filters, keyword: e.target.value || undefined })}>
          <option value="">Tutte</option>
          {keywordsOf([...exercises]).map(k => <option key={k} value={k}>{k}</option>)}
        </select></label>
      </div>
      <div className="verifica-catalog-status">
        <p className="v-note" role="status">{results.length === 1 ? '1 esercizio trovato' : `${results.length} esercizi trovati`}
          {selected.length >= max && ' · hai raggiunto il massimo'}</p>
        {children}
      </div>
      <div className="verifica-catalog">
        {results.length === 0 && <p className="v-note verifica-catalog-empty">Nessun esercizio corrisponde alla ricerca: prova a togliere un filtro.</p>}
        {results.map(e => (
          <label className="v-row" key={e.id}>
            <input type="checkbox" checked={selected.includes(e.id)} disabled={!selected.includes(e.id) && selected.length >= max}
              onChange={() => onToggle(e.id)} />
            <span className="v-row-main"><span className="v-row-title">{e.title}</span><span className="v-row-meta">{exerciseMeta(e)}</span></span>
            <Ticks difficulty={e.difficulty} />
          </label>
        ))}
      </div>
    </div>
  );
}
