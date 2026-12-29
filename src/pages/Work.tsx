import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalog, categoryLabel } from '../data/catalog';
import { Artwork } from '../components/Artwork';
import { NotFound } from './Editorial';

export function WorkPage() {
  const { slug } = useParams();
  const work = catalog.works.find((w) => w.slug === slug);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(false);
  if (!work) return <NotFound />;
  const series = catalog.series.find((s) => s.id === work.seriesId);
  const sequence = series ? catalog.works.filter((w) => w.seriesId === series.id) : catalog.works;
  const next = sequence[(sequence.indexOf(work) + 1) % sequence.length];
  return (
    <main id="contenido" className="page work-page">
      <div className="page-kicker">
        <Link className="text-link" to="/archivo">
          ← El archivo
        </Link>
        <span className="eyebrow">Estudio de demostración</span>
      </div>
      <div className="work-layout">
        <figure className="work-image">
          <button
            ref={opener}
            className="image-button"
            aria-label={`Ampliar ${work.title}`}
            onClick={() => {
              setZoom(false);
              dialog.current?.showModal();
            }}
          >
            <Artwork work={work} large eager />
            <span>Ampliar imagen ⤢</span>
          </button>
        </figure>
        <div className="work-info">
          <p className="eyebrow">{categoryLabel(work.category)}</p>
          <h1>{work.title}</h1>
          <p>{work.description}</p>
          {series && (
            <Link className="text-link" to={`/serie/${series.slug}`}>
              Serie: {series.title} ↗
            </Link>
          )}
          <dl>
            <div>
              <dt>Recurso</dt>
              <dd>
                {work.origin === 'model'
                  ? 'Render de modelo original'
                  : work.origin === 'procedural'
                    ? 'Gráfico original de demostración'
                    : work.origin === 'approved'
                      ? 'Obra autorizada'
                      : 'Imagen generada con IA'}
              </dd>
            </div>
            <div>
              <dt>Referencia</dt>
              <dd>{work.id}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>Estudio provisional · No está a la venta</dd>
            </div>
          </dl>
          <Link className="button" to={`/contacto?obra=${work.slug}`}>
            Consultar referencia <span>↗</span>
          </Link>
          <p className="small-copy">
            Los datos y las obras definitivas se incorporarán con la aprobación de la artista.
          </p>
        </div>
      </div>
      <Link className="next-work" to={`/obra/${next.slug}`}>
        <span className="eyebrow">Siguiente estudio</span>
        <span>{next.title} ↗</span>
      </Link>
      <dialog
        ref={dialog}
        className="image-viewer"
        onClose={() => opener.current?.focus()}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="viewer-toolbar">
          <span>{work.title}</span>
          <button onClick={() => setZoom(!zoom)} aria-pressed={zoom}>
            {zoom ? 'Ajustar imagen' : 'Acercar imagen'}
          </button>
          <button onClick={() => dialog.current?.close()} aria-label="Cerrar imagen ampliada">
            Cerrar ×
          </button>
        </div>
        <div className={`viewer-image ${zoom ? 'zoomed' : ''}`}>
          <Artwork work={work} large eager />
        </div>
      </dialog>
    </main>
  );
}
