import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { catalog } from '../data/catalog';
import { scenes } from '../engine/timeline';
import { Artwork } from '../components/Artwork';
import { TourCaption } from '../components/TourCaption';
import { navigateToStation } from '../engine/stationNavigation';

export function PhotographyTour({
  active,
  seriesIndex,
  simple = false,
  ready = false,
}: {
  active: string;
  seriesIndex: number;
  simple?: boolean;
  ready?: boolean;
}) {
  const series = catalog.series[seriesIndex];
  return (
    <>
      {!simple && active === 'mirada' && !ready && (
        <div className="photo-loading-poster">
          <Artwork work={catalog.works.find((w) => w.id === series.coverId)!} eager />
          <p role="status">Preparando la sala. La serie ya está disponible.</p>
        </div>
      )}
      {scenes.slice(6, 8).map((scene) => (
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
            className={simple ? '' : `scene-panel gallery-panel ${scene.id}-panel`}
            inert={!simple && active !== scene.id}
            data-visible={active === scene.id}
          >
            {!simple && scene.id === 'mirada' ? (
              <TourCaption
                title={series.title}
                description={series.description}
                room={`Luz y mirada · Tercera planta · Serie ${seriesIndex + 1} / ${catalog.series.length}`}
                href={`/serie/${series.slug}`}
                action="Explorar serie completa"
                notice="Imágenes de demo generadas con IA. No son fotografías de MOMO."
              />
            ) : (
              <div className={simple ? '' : 'scene-copy'}>
                <p className="eyebrow">
                  {scene.id === 'objetivo'
                    ? 'Un cambio de mirada'
                    : 'Tercera planta · Series de demo'}
                </p>
                <h2 tabIndex={-1}>
                  {scene.id === 'objetivo' ? (
                    <>
                      Dentro de
                      <br />
                      <em>la mirada.</em>
                    </>
                  ) : (
                    <>
                      Luz
                      <br />
                      <em>y mirada.</em>
                    </>
                  )}
                </h2>
                {scene.id === 'objetivo' ? (
                  <>
                    <p>
                      La materia deja paso a la luz. Un objetivo abre el siguiente espacio del
                      recorrido.
                    </p>
                    <Link className="text-link" to="/#mirada">
                      Ir a fotografía →
                    </Link>
                  </>
                ) : (
                  <div className="artwork-label">
                    <h3>{series.title}</h3>
                    <p>
                      Tres imágenes generadas con IA. Estudios de demostración, no fotografías de
                      MOMO.
                    </p>
                    <Link className="text-link" to={`/serie/${series.slug}`}>
                      Explorar serie completa ↗
                    </Link>
                  </div>
                )}
              </div>
            )}
            {scene.id === 'mirada' &&
              (simple ? (
                <div className="photo-series-editorial">
                  {catalog.series.map((item) => (
                    <section key={item.id}>
                      <h3>
                        <Link to={`/serie/${item.slug}`}>{item.title} ↗</Link>
                      </h3>
                      <p>{item.description}</p>
                      <div className="works-grid">
                        {catalog.works
                          .filter((w) => w.seriesId === item.id)
                          .map((work) => (
                            <Link className="work-card" to={`/obra/${work.slug}`} key={work.id}>
                              <Artwork work={work} />
                              <h4>{work.title} ↗</h4>
                            </Link>
                          ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <nav className="work-stations" aria-label="Series fotográficas">
                  {catalog.series.map((item, i) => (
                    <button
                      key={item.id}
                      aria-label={`Ver serie ${item.title}`}
                      aria-current={seriesIndex === i ? 'true' : undefined}
                      onClick={() => navigateToStation('mirada', [0.28, 0.7][i])}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  ))}
                </nav>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
