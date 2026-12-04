import type { ThemeManifest } from '../../src/themes/contract.ts';

const manifest: ThemeManifest = {
  id: 'stranger-things',
  title: 'Stranger Things',
  level: 'facile',
  description: 'Stagioni, episodi e personaggi della serie ambientata a Hawkins, nell’Indiana, negli anni Ottanta.',
  motto: 'Nel Sottosopra le righe si capovolgono: una SELECT le rimette dritte.',
  icons: { solved: 'd20', empty: 'flashlight', session: 'bicycle', reset: 'cassette-tape' },
  schemes: {
    chiaro: { emblem: 'walkie-talkie' },
    scuro: { emblem: 'christmas-light' },
  },
};

export default manifest;
