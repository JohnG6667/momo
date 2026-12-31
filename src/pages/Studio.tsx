import { Link } from 'react-router-dom';
import { catalog } from '../data/catalog';
import assets from '../data/assets.json';

export function StudioPage() {
  return (
    <main id="contenido" className="page series-page studio-page">
      <div className="page-kicker">
        <p className="eyebrow">Papel · Pigmento · Materia</p>
        <Link className="text-link" to="/#mirada">
          Volver al recorrido ↗
        </Link>
      </div>
      <h1>
        {catalog.studio.title}
        <em>.</em>
      </h1>
      <p className="series-description">{catalog.studio.intro}</p>
      <p className="demo-copy">{catalog.studio.notice}</p>
      <div className="studio-images">
        {catalog.contextImages.map((item, i) => {
          const detail = assets.find((a) => a.assetId === item.assetId && a.variant === 'detail')!;
          const preview = assets.find(
            (a) => a.assetId === item.assetId && a.variant === 'preview',
          )!;
          const base = import.meta.env.BASE_URL;
          const detailUrl = base + detail.path.slice(1);
          const previewUrl = base + preview.path.slice(1);
          return (
            <figure key={item.id}>
              <img
                src={detailUrl}
                srcSet={`${previewUrl} ${preview.width}w, ${detailUrl} ${detail.width}w`}
                sizes="(max-width: 600px) 90vw, 80vw"
                width={detail.width}
                height={detail.height}
                alt={item.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
              <figcaption>{item.caption}</figcaption>
            </figure>
          );
        })}
      </div>
      <section className="studio-trajectory">
        <p className="eyebrow">Trayectoria y encuentros</p>
        <h2>Una historia por contar.</h2>
        <p>{catalog.studio.trajectory}</p>
        <nav className="series-links" aria-label="Más sobre la artista">
          <Link className="text-link" to="/artista">
            Sobre MOMO ↗
          </Link>
          <Link className="text-link" to="/eventos">
            Exposiciones y colaboraciones ↗
          </Link>
          <Link className="text-link" to="/contacto">
            Contacto ↗
          </Link>
        </nav>
      </section>
    </main>
  );
}
