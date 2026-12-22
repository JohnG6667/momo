import { Link, useParams } from 'react-router-dom';
import { catalog } from '../data/catalog';
import { Artwork } from '../components/Artwork';
import { NotFound } from './Editorial';

export function SeriesPage() {
  const { slug } = useParams();
  const series = catalog.series.find((s) => s.slug === slug);
  if (!series) return <NotFound />;
  const works = catalog.works.filter((w) => w.seriesId === series.id);
  return (
    <main id="contenido" className="page series-page">
      <div className="page-kicker">
        <Link className="text-link" to="/archivo?categoria=fotografia">
          ← Fotografía en el archivo
        </Link>
        <Link className="text-link" to="/#mirada">
          Recorrer la sala ↗
        </Link>
      </div>
      <p className="eyebrow">Serie de demostración · {works.length} imágenes</p>
      <h1>
        {series.title}
        <em>.</em>
      </h1>
      <p className="series-description">{series.description}</p>
      <p className="demo-copy">
        Imágenes generadas con IA. No son fotografías de MOMO ni documentación de lugares reales.
      </p>
      <ol className="series-sequence">
        {works.map((work, i) => (
          <li key={work.id}>
            <Link className="series-image" to={`/obra/${work.slug}`}>
              <Artwork work={work} large eager={i === 0} />
            </Link>
            <div>
              <p className="eyebrow">
                {String(i + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')}
              </p>
              <h2>
                <Link to={`/obra/${work.slug}`}>{work.title} ↗</Link>
              </h2>
              <p>{work.alt}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link
        className="text-link"
        to={`/serie/${catalog.series.find((s) => s.id !== series.id)!.slug}`}
      >
        Explorar la otra serie →
      </Link>
    </main>
  );
}
