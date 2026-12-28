import { Link, useSearchParams } from 'react-router-dom';
import { catalog, categories, categoryLabel } from '../data/catalog';
import { Artwork } from '../components/Artwork';

// Normalized comparison: lowercased and trimmed for accent-insensitive search.
// Uses NFD decomposition to separate base characters from combining diacritics,
// then removes all combining marks with a regex to achieve accent-insensitive matching.
function normalize(s: string): string {
  return s
    .normalize('NFD')
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, '');
}

export function Archive() {
  const [params, setParams] = useSearchParams();
  const category = params.get('categoria') ?? 'todas';
  const query = params.get('q') ?? '';
  const normalizedQuery = normalize(query);

  const results = catalog.works.filter(
    (w) =>
      (category === 'todas' || w.category === category) &&
      normalize(w.title).includes(normalizedQuery),
  );
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (!value || value === 'todas') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: key === 'q' });
  }
  return (
    <main id="contenido" className="page archive-page">
      <div className="page-kicker">
        <p className="eyebrow">Colección de estudios</p>
        <Link className="text-link" to="/#trazo">
          Volver a la exposición ↗
        </Link>
      </div>
      <div className="archive-heading">
        <h1>
          El archivo<span>.</span>
        </h1>
        <p>
          El gesto, el color, la forma.
          <br />
          Un lugar para mirar de cerca.
        </p>
      </div>
      <p className="demo-copy">
        Estudios de IA y renders de modelos originales para este prototipo. No son obras de MOMO.
      </p>
      <div className="archive-tools">
        <div className="filters" role="group" aria-label="Filtrar por disciplina">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => update('categoria', c.id)}
              aria-pressed={category === c.id}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="search-field">
          <span className="sr-only">Buscar por título</span>
          <input
            type="search"
            placeholder="Buscar una obra"
            value={query}
            onChange={(e) => update('q', e.target.value)}
          />
          <span aria-hidden="true">⌕</span>
        </label>
      </div>
      <p className="result-count" aria-live="polite">
        {results.length} {results.length === 1 ? 'estudio' : 'estudios'}
      </p>
      {(category === 'todas' || category === 'fotografia') && (
        <nav className="series-links" aria-label="Explorar por serie">
          <span className="eyebrow">Series de fotografía</span>
          {catalog.series.map((series) => (
            <Link key={series.id} className="text-link" to={`/serie/${series.slug}`}>
              {series.title} ↗
            </Link>
          ))}
        </nav>
      )}
      <div className="works-grid">
        {results.map((work, i) => (
          <Link className="work-card" key={work.id} to={`/obra/${work.slug}`}>
            <div className="artwork-mount">
              <Artwork work={work} eager={i < 2} />
            </div>
            <div className="work-meta">
              <span className="eyebrow">{categoryLabel(work.category)} · Demo</span>
              <h2>
                {work.title} <span>↗</span>
              </h2>
            </div>
          </Link>
        ))}
      </div>
      {!results.length && (
        <div className="empty-state">
          <h2>No hay obras con esa búsqueda.</h2>
          <button className="text-link" onClick={() => setParams({})}>
            Ver todos los estudios →
          </button>
        </div>
      )}
    </main>
  );
}
