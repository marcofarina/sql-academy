/** Schema compatto del database accanto all’editor. */
import { Icon } from '../icons/Icon.tsx';
import type { TableInfo } from './session.ts';

/** Le tabelle del tema con colonne, tipi e vincoli, letti dal database. */
export function SchemaPanel({ tables }: { tables: TableInfo[] }) {
  return (
    <aside className="schema-panel" aria-labelledby="schema-panel-title">
      <h2 id="schema-panel-title">Tabelle</h2>
      {tables.map((table) => (
        <details className="schema-table" key={table.name} open={tables.length <= 4}>
          <summary>
            <code>{table.name}</code>
          </summary>
          <ul>
            {table.columns.map((column) => {
              const unique = table.uniqueKeys?.some((key) => key.length === 1 && key[0] === column.name);
              return (
                <li key={column.name}>
                  <code>{column.name}</code> <span className="column-type">{column.type || 'senza tipo'}</span>
                  {column.primaryKey && (
                    <span className="badge">
                      <Icon name="key" title="Chiave primaria" />
                    </span>
                  )}
                  {column.foreignKey && (
                    <span className="badge">
                      <Icon
                        name="link"
                        title={`Chiave esterna verso ${column.foreignKey.table}.${column.foreignKey.column}`}
                      />
                    </span>
                  )}
                  {(column.notNull || column.defaultValue !== undefined || unique) && (
                    <span className="column-constraints">
                      {column.notNull && <code>NOT NULL</code>}
                      {unique && <code>UNIQUE</code>}
                      {column.defaultValue !== undefined && <code>DEFAULT {column.defaultValue}</code>}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {table.uniqueKeys?.some((key) => key.length > 1) && (
            <ul className="table-constraints" aria-label="Vincoli di unicità su più colonne">
              {table.uniqueKeys.filter((key) => key.length > 1).map((key, index) => (
                <li key={index}><code>UNIQUE ({key.join(', ')})</code></li>
              ))}
            </ul>
          )}
          <details className="schema-definition">
            <summary>Definizione SQL</summary>
            <pre tabIndex={0} aria-label={`Definizione SQL di ${table.name}`}><code>{table.sql}</code></pre>
          </details>
        </details>
      ))}
    </aside>
  );
}
