import { Link } from 'react-router-dom';
import { scenes } from '../engine/timeline';
import { catalog } from '../data/catalog';
import { Artwork } from '../components/Artwork';
import type { CSSProperties } from 'react';
import { TourCaption } from '../components/TourCaption';
import { navigateToStation } from '../engine/stationNavigation';

export function ExtendedTour({
  active,
  featured,
  simple = false,
}: {
  active: string;
  featured: number;
  simple?: boolean;
}) {
  const objects = catalog.works.filter((w) => w.category === 'ceramica');
  const displayedObjects = objects.filter((w) => w.featured);
  const murals = catalog.works.filter((w) => w.category === 'mural');
  const mural = murals[0];
  return (
    <>
      {scenes.slice(3, 6).map((scene) => {
        const work = scene.id === 'murales' ? mural : displayedObjects[featured];
        return (
          <section
            key={scene.id}
            id={scene.id}
            className={simple ? 'editorial-section' : 'tour-chapter'}
            style={
              simple
                ? undefined
                : ({ '--chapter-height': `${scene.height - 100}vh` } as CSSProperties)
            }
          >
            <div
              className={
                simple ? '' : `scene-panel gallery-panel expansion-panel ${scene.id}-panel`
              }
              inert={!simple && active !== scene.id}
              data-visible={active === scene.id}
            >
              {!simple && scene.id !== 'ascenso' ? (
                <TourCaption
                  title={work.title}
                  description={work.alt}
                  room={
                    scene.id === 'murales'
                      ? 'Muros vivos · Primera planta'
                      : `Materia y criaturas · Segunda planta · ${featured + 1} / ${displayedObjects.length}`
                  }
                  href={`/obra/${work.slug}`}
                  action={scene.id === 'murales' ? 'Ver mural completo' : 'Ver pieza completa'}
                  notice={
                    scene.id === 'murales'
                      ? 'Demo generada con IA; no es un mural de MOMO ni un registro de su proceso.'
                      : 'Modelo original de demo. No reproduce una pieza real de MOMO.'
                  }
                  archive={{
                    href: `/archivo?categoria=${scene.id === 'murales' ? 'mural' : 'ceramica'}`,
                    label: scene.id === 'murales' ? 'Todos los murales' : 'Todas las piezas',
                  }}
                />
              ) : (
                <div className={simple ? '' : 'scene-copy'}>
                  <p className="eyebrow">
                    {scene.id === 'materia'
                      ? 'Segunda planta · Estudios de materia'
                      : scene.id === 'murales'
                        ? 'Primera planta · Mural provisional'
                        : 'El recorrido · Cambio de planta'}
                  </p>
                  <h2 tabIndex={-1}>
                    {scene.id === 'murales' ? (
                      <>
                        Muros
                        <br /> <em>vivos.</em>
                      </>
                    ) : scene.id === 'ascenso' ? (
                      <>
                        De la imagen
                        <br /> <em>a la materia.</em>
                      </>
                    ) : (
                      <>
                        Materia
                        <br /> <em>y criaturas.</em>
                      </>
                    )}
                  </h2>
                  {scene.id === 'ascenso' ? (
                    <p>
                      La forma cambia. El recorrido continúa hacia los objetos y sus pequeñas
                      historias.
                    </p>
                  ) : (
                    work && (
                      <div className="artwork-label">
                        <h3>{work.title}</h3>
                        <p>
                          {scene.id === 'murales'
                            ? 'Revelación de una imagen de demo. No representa un registro del proceso de la artista.'
                            : 'Modelo original de demostración. No reproduce una pieza real de MOMO.'}
                        </p>
                        <Link className="text-link" to={`/obra/${work.slug}`}>
                          Ver {scene.id === 'murales' ? 'mural completo' : 'pieza completa'} ↗
                        </Link>
                        <Link
                          className="text-link"
                          to={`/archivo?categoria=${scene.id === 'murales' ? 'mural' : 'ceramica'}`}
                        >
                          {scene.id === 'murales' ? 'Todos los murales' : 'Todas las piezas'} ↗
                        </Link>
                      </div>
                    )
                  )}
                  {simple && scene.id === 'ascenso' && (
                    <Link className="text-link" to="/#materia">
                      Ir a la sala de materia →
                    </Link>
                  )}
                </div>
              )}
              {simple && scene.id === 'murales' && (
                <div className="works-grid">
                  {murals.map((item) => (
                    <Link className="work-card" to={`/obra/${item.slug}`} key={item.id}>
                      <Artwork work={item} />
                      <h3>{item.title} ↗</h3>
                      <span className="eyebrow">Estudio de mural · Demo</span>
                    </Link>
                  ))}
                </div>
              )}
              {simple && scene.id === 'materia' && (
                <div className="works-grid">
                  {objects.map((item) => (
                    <Link className="work-card" to={`/obra/${item.slug}`} key={item.id}>
                      <Artwork work={item} />
                      <h3>{item.title} ↗</h3>
                      <span className="eyebrow">Render de modelo · Demo</span>
                    </Link>
                  ))}
                </div>
              )}
              {!simple && scene.id === 'materia' && (
                <nav className="work-stations" aria-label="Piezas de la sala">
                  {displayedObjects.map((item, i) => (
                    <button
                      key={item.id}
                      aria-label={`Ver ${item.title}`}
                      aria-current={i === featured ? 'true' : undefined}
                      onClick={() => navigateToStation('materia', [0.28, 0.54, 0.81][i])}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
