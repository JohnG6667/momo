import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scenes, featuredIndex, photoSeriesIndex, opticalState, smooth } from '../engine/timeline';
import { tourStore } from '../engine/scroll';
import { createWheelProgress } from '../engine/wheelProgress';
import { catalog, categoryLabel } from '../data/catalog';
import { Botanical } from '../components/Botanical';
import { Artwork } from '../components/Artwork';
import { ExtendedTour } from './ExtendedTour';
import { ClosingTour } from './ClosingTour';
import { PhotographyTour } from './PhotographyTour';
import { navigationPositions } from '../engine/navigation';

gsap.registerPlugin(ScrollTrigger);
const GalleryCanvas = lazy(() => import('../scenes/GalleryCanvas'));

class CanvasBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function Tour({ simple }: { simple: boolean }) {
  const root = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigationType = useNavigationType();
  const [active, setActive] = useState('entrada');
  const [featured, setFeatured] = useState(0);
  const [seriesIndex, setSeriesIndex] = useState(0);
  const [available, setAvailable] = useState(supportsWebGL);
  const [ready, setReady] = useState(false);
  const [photosReady, setPhotosReady] = useState(false);
  const [shortViewport, setShortViewport] = useState(
    () => matchMedia('(max-height: 500px)').matches,
  );
  useEffect(() => {
    const media = matchMedia('(max-height: 500px)');
    const change = () => setShortViewport(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  const fallback = simple || !available || shortViewport;
  const onReady = useCallback(() => setReady(true), []);
  const onPhotosReady = useCallback(() => setPhotosReady(true), []);
  const onLost = useCallback(() => setAvailable(false), []);
  const work = catalog.works[featured];

  useEffect(() => {
    if (fallback || !root.current) return;
    const container = root.current;
    const elements = scenes.map((scene) => document.getElementById(scene.id)!);
    let bounds = elements.map((element) => ({
      top: element.offsetTop,
      height: element.offsetHeight,
    }));
    let scrollRange = container.scrollHeight - innerHeight;
    let lastId = '',
      lastFeatured = -1,
      lastSeries = -1;
    const progress = createWheelProgress((y) => {
      if (!container.isConnected) return;
      const index = Math.max(
        0,
        bounds.findLastIndex((element) => y >= element.top - 1),
      );
      const element = bounds[index];
      const p = Math.max(0, Math.min(1, (y - element.top) / element.height));
      const id = scenes[index].id;
      const total = Math.min(1, y / scrollRange);
      tourStore.set({ id, p, total });
      const featured = featuredIndex(p),
        series = photoSeriesIndex(p);
      if (id !== lastId) {
        setActive(id);
        lastId = id;
      }
      if (featured !== lastFeatured) {
        setFeatured(featured);
        lastFeatured = featured;
      }
      if (series !== lastSeries) {
        setSeriesIndex(series);
        lastSeries = series;
      }
      container.style.setProperty(
        '--optical-cover',
        String(id === 'objetivo' ? opticalState(p).cover : 0),
      );
      container.style.setProperty(
        '--intro-opacity',
        String(1 - smooth(0.35, 0.65, id === 'entrada' ? p : 1)),
      );
      container.style.setProperty('--line-progress', String(smooth(0.1, 0.45, p)));
      container.style.setProperty(
        '--mobile-reveal',
        String(id === 'entrada' ? smooth(0.45, 0.98, p) : 1),
      );
      container.style.setProperty('--tour-progress', `${total * 100}%`);
    });
    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: progress.update,
      onRefresh: () => {
        bounds = elements.map((element) => ({
          top: element.offsetTop,
          height: element.offsetHeight,
        }));
        scrollRange = container.scrollHeight - innerHeight;
        progress.refresh();
      },
    });
    progress.refresh();
    const onFontReady = () => {
      if (document.contains(container)) ScrollTrigger.refresh();
    };
    document.fonts.ready.then(onFontReady);
    return () => {
      trigger.kill();
      progress.dispose();
    };
  }, [fallback]);

  useEffect(() => {
    if (!location.hash) return;
    if (
      navigationType === 'POP' &&
      navigationPositions.get(location.key)?.url ===
        location.pathname + location.search + location.hash
    )
      return;
    const scene = scenes.find((s) => `#${s.id}` === location.hash);
    if (!scene) return;
    const frame = requestAnimationFrame(() => {
      const element = document.getElementById(scene.id);
      if (!element) return;
      window.scrollTo({
        top: element.offsetTop + (fallback ? -100 : scene.station * element.offsetHeight),
        behavior: 'instant',
      });
      element.querySelector<HTMLElement>('h1,h2')?.focus({ preventScroll: true });
      ScrollTrigger.update();
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key, location.pathname, location.search, fallback, navigationType]);

  if (fallback)
    return (
      <main id="contenido" className="simple-tour">
        <section id="entrada" className="simple-intro">
          <div>
            <p className="eyebrow">Arte & fotografía · Ecuador</p>
            <h1 tabIndex={-1}>MOMO</h1>
            <p className="serif intro-tagline">Un universo por descubrir.</p>
            <p>Trazo, pigmento y mirada. Una exposición para recorrer a tu ritmo.</p>
            <Link className="button" to="/archivo">
              Explorar las obras <span>↗</span>
            </Link>
          </div>
          <figure>
            <Artwork work={catalog.works[0]} eager />
            <figcaption>Estudio de demostración · Generado con IA</figcaption>
          </figure>
        </section>
        <section id="vestibulo" className="editorial-section">
          <p className="eyebrow">El universo de MOMO</p>
          <h2 tabIndex={-1}>
            Una mirada.
            <br />
            <em>Muchas formas.</em>
          </h2>
          <p>
            MOMO · Arte y fotografía. Un espacio para reunir ilustración, pintura, materia y luz.
          </p>
          <Link className="text-link" to="/artista">
            Sobre la artista ↗
          </Link>
        </section>
        <section id="trazo" className="editorial-section">
          <p className="eyebrow">Primera sala</p>
          <h2 tabIndex={-1}>Trazo y pigmento</h2>
          <div className="works-grid">
            {catalog.works
              .filter((item) => ['ilustracion', 'pintura'].includes(item.category))
              .map((item) => (
                <Link className="work-card" to={`/obra/${item.slug}`} key={item.id}>
                  <Artwork work={item} />
                  <span className="eyebrow">{categoryLabel(item.category)} · Demo</span>
                  <h3>
                    {item.title} <span>↗</span>
                  </h3>
                </Link>
              ))}
          </div>
        </section>
        <ExtendedTour active={active} featured={featured} simple />
        <PhotographyTour active={active} seriesIndex={seriesIndex} simple />
        <ClosingTour active={active} simple />
        <TourEnd />
      </main>
    );

  return (
    <main
      ref={root}
      id="contenido"
      className={`tour ${ready ? 'is-ready' : ''}`}
      data-active-scene={active}
    >
      <div className="entrance-poster" aria-hidden="true">
        <div className="poster-arch">
          <Botanical />
          <Botanical />
        </div>
      </div>
      <CanvasBoundary onError={onLost}>
        <Suspense fallback={null}>
          <GalleryCanvas onReady={onReady} onLost={onLost} onPhotosReady={onPhotosReady} />
        </Suspense>
      </CanvasBoundary>
      <section
        id="entrada"
        className="tour-chapter"
        style={{ '--chapter-height': `${scenes[0].height - 100}vh` } as CSSProperties}
      >
        <div
          className="scene-panel hero-panel"
          inert={active !== 'entrada'}
          data-visible={active === 'entrada'}
        >
          <div className="hero-copy">
            <p className="eyebrow">Arte & fotografía · Ecuador</p>
            <h1 tabIndex={-1}>
              MOMO<span className="hero-period">.</span>
            </h1>
            <p className="serif intro-tagline">
              Un universo
              <br /> por descubrir.
            </p>
            <p className="hero-description">
              El trazo se vuelve espacio.
              <br />
              La materia, una nueva forma de mirar.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/#vestibulo">
                Explorar exposición <span>↗</span>
              </Link>
              <Link className="text-link" to="/archivo">
                Ver obras
              </Link>
            </div>
          </div>
          <div className="entrance-note">
            <span>Una galería viva</span>
            <i /> <span>Recorre a tu ritmo</span>
          </div>
          <Botanical className="hero-botanical" />
        </div>
      </section>
      <section
        id="vestibulo"
        className="tour-chapter"
        style={{ '--chapter-height': `${scenes[1].height - 100}vh` } as CSSProperties}
      >
        <div
          className="scene-panel lobby-panel"
          inert={active !== 'vestibulo'}
          data-visible={active === 'vestibulo'}
        >
          <div className="scene-copy">
            <p className="eyebrow">El vestíbulo · MOMO</p>
            <h2 tabIndex={-1}>
              Una mirada.
              <br />
              <em>Muchas formas.</em>
            </h2>
            <p>MOMO · Arte y fotografía.</p>
            <p>
              Un espacio para reunir el dibujo, el color y la materia. Una invitación a detenerse y
              observar.
            </p>
            <Link className="text-link" to="/artista">
              Sobre la artista <span>↗</span>
            </Link>
            <small>Propuesta editorial de demostración.</small>
          </div>
          <Link className="next-room" to="/#trazo">
            Entrar a la primera sala <span>→</span>
          </Link>
        </div>
      </section>
      <section
        id="trazo"
        className="tour-chapter"
        style={{ '--chapter-height': `${scenes[2].height - 100}vh` } as CSSProperties}
      >
        <div
          className="scene-panel gallery-panel"
          inert={active !== 'trazo'}
          data-visible={active === 'trazo'}
        >
          <div className="scene-copy">
            <p className="eyebrow">Primera sala · {String(featured + 1).padStart(2, '0')} / 03</p>
            <h2 tabIndex={-1}>
              Trazo
              <br />
              <em>y pigmento.</em>
            </h2>
            <div className="artwork-label">
              <span className="eyebrow">{categoryLabel(work.category)} · Estudio de demo</span>
              <h3>{work.title}</h3>
              <p>
                Arte provisional generado con IA.
                <br />
                No es una obra de MOMO.
              </p>
              <Link className="text-link" to={`/obra/${work.slug}`}>
                Ver obra completa <span>↗</span>
              </Link>
            </div>
          </div>
          <nav className="work-stations" aria-label="Obras de la sala">
            {catalog.works.slice(0, 3).map((item, i) => (
              <button
                key={item.id}
                aria-label={`Ver ${item.title}`}
                aria-current={featured === i ? 'true' : undefined}
                onClick={() => {
                  const el = document.getElementById('trazo')!;
                  window.scrollTo({
                    top: el.offsetTop + [0.28, 0.54, 0.81][i] * el.offsetHeight,
                    behavior: 'instant',
                  });
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </nav>
        </div>
      </section>
      <ExtendedTour active={active} featured={featured} />
      <PhotographyTour active={active} seriesIndex={seriesIndex} ready={photosReady} />
      <ClosingTour active={active} />
      <div className="tour-tail" />
      <div className="tour-hud">
        <span className="hud-current">
          <span className="status-dot" /> {scenes.find((s) => s.id === active)?.label}
        </span>
        <span className="scroll-cue">
          Desliza para recorrer <span>↓</span>
        </span>
        <span className="hud-count">
          {String(scenes.findIndex((s) => s.id === active) + 1).padStart(2, '0')} <i>/</i>{' '}
          {String(scenes.length).padStart(2, '0')}
        </span>
        <div className="tour-progress" />
      </div>
      <TourEnd />
    </main>
  );
}

function TourEnd() {
  return (
    <footer className="tour-end">
      <p className="eyebrow">La exposición continúa creciendo</p>
      <h2>
        Hay más de una forma
        <br />
        de <em>encontrarnos.</em>
      </h2>
      <div>
        <Link className="button light" to="/archivo">
          Visitar el archivo <span>↗</span>
        </Link>
        <Link className="text-link" to="/contacto">
          Contacto ↗
        </Link>
      </div>
      <p className="end-note">
        Diez capítulos para recorrer trazo, mural, materia, mirada y taller. Las obras y los
        espacios de esta versión son de demostración.
      </p>
      <Link className="text-link" to="/taller">
        Explorar el taller de demostración ↗
      </Link>
      <Link className="footer-wordmark" to="/#entrada">
        MOMO
      </Link>
      <span className="eyebrow">Prototipo · Contenido de demostración</span>
    </footer>
  );
}
