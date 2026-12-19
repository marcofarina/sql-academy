/** Caricamento locale e rapporto del controllo per il mondo del docente. */
import { useLayoutEffect, useRef, useState } from 'react';
import type { CheckReport } from '../exercises/check.ts';
import { Icon } from '../icons/Icon.tsx';
import type { Theme } from '../themes/contract.ts';
import { compressWorld, readWorldFile, themeFromWorld, validateWorldSql } from './mondo/index.ts';
import { TEACHER_WORLD_PROMPT } from './mondo/teacherWorldPrompt.ts';

export interface PreparedWorld {
  theme: Theme;
  segment: string;
}

const ERRORS = 'Errori da correggere';
const WARNINGS = 'Avvisi';

function ValidationMessages({ title, messages }: { title: string; messages: string[] }) {
  if (!messages.length) return null;
  const groups = new Map<string, string[]>();
  for (const message of messages) {
    const exercise = /^(?:Mondo\/(ex-\d{3}):|[\w.[\]]+ \((ex-\d{3})\)(?:[\w.[\]]*) —)/.exec(message);
    const table = /^(?:schema|dati) \(([a-zA-Z_]\w*)\) —/.exec(message);
    const group = exercise ? `Esercizio ${exercise[1] ?? exercise[2]}` : table ? `Tabella ${table[1]}` : 'File del mondo';
    const entries = groups.get(group) ?? [];
    entries.push(message);
    groups.set(group, entries);
  }
  return <section className="verifica-world-messages">
    <h3>{title}</h3>
    {[...groups].map(([group, entries]) => <div key={group}>
      <h4>{group}</h4>
      <ul>{entries.map((message, index) => <li key={index}>{message}</li>)}</ul>
    </div>)}
  </section>;
}

/** Carica il file nel worker e notifica al compositore solo il mondo pronto. */
export function TeacherWorldUpload({ onStart, onReady }: { onStart(): void; onReady(world: PreparedWorld): void }) {
  const active = useRef<AbortController>(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<CheckReport>();
  const [title, setTitle] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const copyRequest = useRef(0);

  useLayoutEffect(() => () => {
    active.current?.abort();
    copyRequest.current++;
  }, []);

  async function load(file: File) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    onStart();
    setBusy(true);
    setReport(undefined);
    setTitle('');
    copyRequest.current++;
    setCopyStatus('');
    let warnings: string[] = [];
    try {
      const parsed = await readWorldFile(file, signal);
      const validation = await validateWorldSql(parsed, signal);
      warnings = validation.warnings;
      if (validation.world) {
        const segment = await compressWorld(validation.world, signal);
        if (signal.aborted) return;
        const theme = themeFromWorld(validation.world);
        setTitle(theme.manifest.title);
        onReady({ theme, segment });
      }
      if (!signal.aborted) setReport({ problems: validation.problems, warnings });
    } catch (error) {
      if (!signal.aborted) setReport({
        problems: [error instanceof Error ? error.message : String(error)], warnings,
      });
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }

  async function copy(value: string) {
    const request = ++copyRequest.current;
    let message: string;
    try {
      await navigator.clipboard.writeText(value);
      message = 'Copiato negli appunti.';
    } catch {
      message = 'Il browser non ha copiato il testo negli appunti.';
    }
    if (request === copyRequest.current) setCopyStatus(message);
  }

  const sections: [string, string[]][] = report ? [
    [ERRORS, report.problems], [WARNINGS, report.warnings],
  ] : [];
  const messages = sections.flatMap(([heading, lines]) => lines.length ? [heading, ...lines] : []).join('\n');

  return <div className="verifica-world-upload">
    <div className="verifica-link-actions">
      <button type="button" className="v-secondary" onClick={() => void copy(TEACHER_WORLD_PROMPT)}>
        <Icon name="copy" /> Copia il prompt
      </button>
      <a className="button v-secondary" href={`${import.meta.env.BASE_URL}mondi-docente/forni-di-vallechiara.json`} download>
        <Icon name="download" /> Scarica un esempio
      </a>
    </div>
    <label className="button v-secondary verifica-world-file">
      <Icon name="file-import" /> Carica il file del mondo
      <input className="v-sr-only" type="file" accept=".json,application/json"
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) void load(file);
        }} />
    </label>
    <p className="v-note">Conserva il file JSON originale. Ti servirà per correggere le prove.</p>
    {busy && <p className="v-callout" role="status">Controllo del mondo in corso…</p>}
    {title && <p className="v-callout" data-tone="success" role="status">
      <Icon name="circle-check" /><span>Il mondo è pronto. <strong>{title}</strong></span>
    </p>}
    {report && messages && <>
      {sections.map(([heading, lines]) => <ValidationMessages key={heading} title={heading} messages={lines} />)}
      <button type="button" className="v-secondary" onClick={() => void copy(messages)}>
        <Icon name="copy" /> Copia i messaggi per l’agente
      </button>
      <p className="v-note">Prima di condividere i messaggi con l’agente, controlla che non contengano dati personali.</p>
    </>}
    {copyStatus && <p className="v-note" role="status">{copyStatus}</p>}
  </div>;
}
