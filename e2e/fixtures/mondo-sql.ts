/** Ingresso della build di collaudo, finché la pagina Docente non usa il validatore. */
import * as worlds from '../../src/verifica/mondo/index.ts';
import { engine } from '../../src/sql/browser.ts';

export const validationHarness = { ...worlds, engine };
Object.assign(window, { validationHarness });
