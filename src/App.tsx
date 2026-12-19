/** Sceglie il contenuto del portale e la destinazione del ritorno. */
import { useEffect } from 'react';
import { VerificaPage, WorldVerificaPage } from './verifica/VerificaPage.tsx';
import { ClassificaPage } from './classifica/ClassificaPage.tsx';
import { DocentePage } from './consegna/DocentePage.tsx';
import { InformativaPage } from './classifica/InformativaPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { SiteLayout } from './pages/SiteLayout.tsx';
import { ThemePage } from './pages/ThemePage.tsx';
import { formatRoute, returnLink } from './routing/route.ts';
import { useHashRoute } from './routing/useHashRoute.ts';
import { ZainoPage } from './zaino/ZainoPage.tsx';
import { findTheme, ordinaryThemes, themes } from './themes/registry.ts';

/** Mostra la pagina corrispondente all’indirizzo corrente. */
export function App() {
  const { route, hash, previousHash } = useHashRoute();

  if (route.page === 'verifica-docente') return <WorldVerificaPage hash={hash} />;
  if (route.page === 'verifica') {
    const theme = findTheme(route.themeId);
    return theme ? <VerificaPage key={JSON.stringify([route.themeId, route.code, route.title])} theme={theme} code={route.code} title={route.title} /> : <NotFoundPage message="Il tema della verifica non esiste." />;
  }

  const back = returnLink(previousHash, (id) => findTheme(id)?.manifest.title);
  if (route.page === 'theme') {
    const theme = findTheme(route.themeId);
    if (theme?.manifest.reserved) {
      return <SiteLayout page="verifica" back={back}><ReservedThemeNotice title={theme.manifest.title} /></SiteLayout>;
    }
    if (theme) {
      return <ThemePage key={theme.manifest.id} theme={theme} section={route.section} item={route.item} consegna={route.consegna} />;
    }
  }
  if (route.page === 'home') {
    return <SiteLayout page="home"><HomePage themes={themes} /></SiteLayout>;
  }

  const mondoClassifica = route.page === 'classifica' && route.themeId ? ordinaryThemes.find((theme) => theme.manifest.id === route.themeId) : undefined;
  const page = route.page === 'theme' || (route.page === 'classifica' && route.themeId && !mondoClassifica) ? 'not-found' : route.page;
  const error = route.page === 'theme'
    ? `Il tema «${route.themeId}» non esiste.`
    : 'L’indirizzo non corrisponde a nessuna sezione del portale.';

  return (
    <SiteLayout page={page} back={back}>
      {page === 'zaino' ? <ZainoPage themes={ordinaryThemes} />
        : page === 'classifica' ? <ClassificaPage themes={ordinaryThemes} mondo={mondoClassifica} />
        : page === 'informativa' ? <InformativaPage />
        : page === 'docente' ? <DocentePage themes={themes} tab={route.page === 'docente' ? route.tab : undefined} />
        : <NotFoundPage message={error} />}
    </SiteLayout>
  );
}

function ReservedThemeNotice({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} · SQL Academy`;
  }, [title]);

  return (
    <main className="page">
      <h1>{title}</h1>
      <p>Questo mondo si apre dal link di una verifica.</p>
      <a href={formatRoute({ page: 'docente', tab: 'verifica' })}>Prepara una verifica</a>
    </main>
  );
}
