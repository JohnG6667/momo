import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
const ObjectStudio = import.meta.env.DEV
  ? lazy(() =>
      import('../scenes/ObjectStudio').then((module) => ({ default: module.ObjectStudio })),
    )
  : () => null;
import { Tour } from '../pages/Tour';
import { Archive } from '../pages/Archive';
import { WorkPage } from '../pages/Work';
import { SeriesPage } from '../pages/Series';
import { StudioPage } from '../pages/Studio';
import { Contact, Editorial, NotFound } from '../pages/Editorial';
import { scenes } from '../engine/timeline';
import { catalog } from '../data/catalog';
import site from '../data/site.json';
import { navigationPositions as positions } from '../engine/navigation';

function RouteEffects() {
  const location = useLocation();
  const type = useNavigationType();
  const previous = useRef<{ key: string; url: string; y: number; focus: string | null } | null>(
    null,
  );
  useLayoutEffect(() => {
    const url = location.pathname + location.search + location.hash;
    // Save only on a real history entry change, not StrictMode's mount/cleanup probe.
    if (
      previous.current &&
      (previous.current.key !== location.key || previous.current.url !== url)
    ) {
      positions.set(previous.current.key, {
        url: previous.current.url,
        y: previous.current.y,
        focus: previous.current.focus,
      });
    }
    previous.current = { key: location.key, url, y: window.scrollY, focus: null };
    const entry = positions.get(location.key);
    const cached = entry?.url === url ? entry : undefined;
    const rememberScroll = () => {
      if (previous.current) previous.current.y = window.scrollY;
    };
    const rememberFocus = () => {
      if (previous.current)
        previous.current.focus =
          document.activeElement?.getAttribute('href') ?? previous.current.focus;
    };
    window.addEventListener('scroll', rememberScroll, { passive: true });
    document.addEventListener('focusin', rememberFocus);
    let frame = 0;
    if (!location.hash || (type === 'POP' && cached))
      frame = requestAnimationFrame(() => {
        window.scrollTo(0, type === 'POP' ? (cached?.y ?? 0) : 0);
        if (type === 'POP' && cached?.focus)
          document
            .querySelector<HTMLElement>(`a[href="${CSS.escape(cached.focus)}"]`)
            ?.focus({ preventScroll: true });
        else if (type !== 'POP') {
          const main = document.querySelector<HTMLElement>('main');
          main?.setAttribute('tabindex', '-1');
          main?.focus({ preventScroll: true });
        }
      });
    const pathname = location.pathname.replace(/\/+$/, '') || '/';
    const work = catalog.works.find((w) => pathname === `/obra/${w.slug}`);
    const series = catalog.series.find((s) => pathname === `/serie/${s.slug}`);
    const titles: Record<string, string> = {
      '/': 'Una galería viva',
      '/archivo': 'El archivo',
      '/artista': 'Sobre la artista',
      '/eventos': 'Trayectoria',
      '/contacto': 'Contacto',
      '/taller': 'El origen',
    };
    document.title = `${work?.title ?? series?.title ?? titles[pathname] ?? 'Sala no encontrada'} — MOMO`;
    const description = work?.description ?? series?.description ?? site.description;
    const publicPage = catalog.mode === 'public' && site.approved && Boolean(site.origin);
    const knownPage = Boolean(work || series || titles[pathname]);
    const meta = (attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.append(element);
      }
      element.content = value;
    };
    meta('name', 'description', description);
    meta('name', 'robots', publicPage && knownPage ? 'index,follow' : 'noindex,nofollow');
    meta('property', 'og:title', document.title);
    meta('property', 'og:description', description);
    meta('property', 'og:type', 'website');
    meta('property', 'og:locale', 'es_EC');
    document.head.querySelector('link[rel="canonical"]')?.remove();
    document.head.querySelector('meta[property="og:url"]')?.remove();
    if (publicPage && knownPage) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = `${site.origin}${import.meta.env.BASE_URL}${pathname === '/' ? '' : pathname.slice(1) + '/'}`;
      document.head.append(canonical);
      meta('property', 'og:url', canonical.href);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', rememberScroll);
      document.removeEventListener('focusin', rememberFocus);
    };
  }, [location, type]);
  return null;
}

export default function App() {
  const location = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const restoreMenuFocus = useRef(true);
  const [simple, setSimple] = useState(() => {
    try {
      return (
        localStorage.getItem('momo-simple') === 'true' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return true;
    }
  });
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => {
      if (media.matches) setSimple(true);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  const toggleSimple = () => {
    const next = !simple;
    setSimple(next);
    try {
      localStorage.setItem('momo-simple', String(next));
    } catch {
      /* The current session remains usable when storage is unavailable. */
    }
  };
  useEffect(() => {
    dialog.current?.close();
  }, [location]);
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header">
        <Link to="/" className="wordmark" aria-label="MOMO, inicio">
          MOMO
        </Link>
        <nav className="primary-nav" aria-label="Navegación principal">
          <NavLink to="/" end>
            Exposición
          </NavLink>
          <NavLink to="/archivo">
            Archivo <span>↗</span>
          </NavLink>
          <NavLink to="/contacto">Contacto</NavLink>
        </nav>
        <button
          ref={menuButton}
          className="menu-button"
          onClick={() => {
            restoreMenuFocus.current = true;
            dialog.current?.showModal();
          }}
          aria-label="Abrir directorio de salas"
        >
          Directorio{' '}
          <span className="menu-icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </header>
      <RouteEffects />
      <Routes>
        {import.meta.env.DEV && (
          <Route
            path="/__qa/object/:kind"
            element={
              <Suspense fallback={null}>
                <ObjectStudio />
              </Suspense>
            }
          />
        )}
        <Route path="/" element={<Tour simple={simple} />} />
        <Route path="/archivo" element={<Archive />} />
        <Route path="/obra/:slug" element={<WorkPage />} />
        <Route path="/serie/:slug" element={<SeriesPage />} />
        <Route path="/taller" element={<StudioPage />} />
        <Route path="/artista" element={<Editorial kind="artista" />} />
        <Route path="/eventos" element={<Editorial kind="eventos" />} />
        <Route path="/contacto" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <div className="demo-indicator">
        <span className="demo-dot" /> Vista de demostración
      </div>
      <dialog
        ref={dialog}
        className="directory"
        onClose={() => {
          if (restoreMenuFocus.current) menuButton.current?.focus();
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) restoreMenuFocus.current = false;
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="directory-inner">
          <div className="directory-top">
            <span className="eyebrow">El recorrido · Primera entrega</span>
            <button onClick={() => dialog.current?.close()} aria-label="Cerrar directorio">
              Cerrar ×
            </button>
          </div>
          <h2>
            Elige tu
            <br />
            <em>propio camino.</em>
          </h2>
          <nav aria-label="Salas de la exposición">
            {scenes.map((scene, i) => (
              <Link key={scene.id} to={`/#${scene.id}`}>
                <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>
                <span>{scene.label}</span>
                <span>↗</span>
              </Link>
            ))}
          </nav>
          <div className="directory-secondary">
            <Link to="/archivo">Archivo de obras ↗</Link>
            <Link to="/artista">La artista ↗</Link>
            <Link to="/taller">El taller · Demo ↗</Link>
            <Link to="/contacto">Contacto ↗</Link>
          </div>
          <button className="simple-toggle" aria-pressed={simple} onClick={toggleSimple}>
            <span>Modo sencillo</span>
            <span>{simple ? 'Activado ✓' : 'Desactivado'}</span>
          </button>
          <p className="small-copy">Imágenes y lectura, sin viajes de cámara.</p>
        </div>
      </dialog>
    </>
  );
}
