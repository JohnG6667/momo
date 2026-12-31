import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { catalog } from '../data/catalog';
import { Botanical } from '../components/Botanical';

export function Editorial({ kind }: { kind: 'artista' | 'eventos' }) {
  const artist = kind === 'artista';
  return (
    <main id="contenido" className="page editorial-page">
      <p className="eyebrow">{artist ? 'Detrás de la mirada' : 'Encuentros y recorrido'}</p>
      <h1>
        {artist ? 'El universo' : 'La trayectoria'}
        <br />
        <em>{artist ? 'de MOMO.' : 'toma forma.'}</em>
      </h1>
      <div className="editorial-columns">
        <Botanical />
        <div>
          <h2>{artist ? 'Arte y fotografía.' : 'Contenido en preparación.'}</h2>
          <p>
            {artist
              ? 'Un espacio para el dibujo, la pintura, los murales, los objetos y la fotografía. Esta galería virtual reúne esas disciplinas en un recorrido compartido.'
              : 'Las exposiciones, colaboraciones y eventos se incorporarán cuando la artista confirme la información.'}
          </p>
          <p className="demo-copy">
            {artist
              ? 'La biografía, el statement y el retrato se incorporarán con la aprobación de MOMO. Esta presentación es una propuesta editorial del prototipo.'
              : 'Este prototipo no incluye fechas, lugares ni participaciones sin confirmar.'}
          </p>
          <Link className="text-link" to={artist ? '/eventos' : '/archivo'}>
            {artist ? 'Trayectoria y encuentros' : 'Visitar el archivo'} ↗
          </Link>
        </div>
      </div>
    </main>
  );
}

export function Contact() {
  const [params] = useSearchParams();
  const work = catalog.works.find((w) => w.slug === params.get('obra'));
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const reference = work
    ? `${work.title} · ${work.id}\n${window.location.origin}${import.meta.env.BASE_URL}obra/${work.slug}/`
    : 'MOMO · Consulta sobre arte, encargos o fotografía.';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  return (
    <main id="contenido" className="page contact-page">
      <p className="eyebrow">Arte · Encargos · Colaboraciones</p>
      <h1>
        Todo empieza
        <br />
        con una <em>conversación.</em>
      </h1>
      <div className="contact-layout">
        <p>
          Una obra que te acompaña.
          <br />
          Una idea que toma forma.
          <br />
          Una historia que merece ser vista.
        </p>
        <div className="contact-note">
          <h2>Estamos preparando este espacio.</h2>
          <p>
            Los canales de contacto de MOMO se añadirán cuando estén confirmados. Esta demostración
            no envía mensajes.
          </p>
          {work && (
            <p className="selected-reference">
              Referencia: <strong>{work.title}</strong>
            </p>
          )}
          <button className="button" onClick={copy}>
            {copied ? 'Referencia copiada' : 'Copiar referencia'} <span>{copied ? '✓' : '↗'}</span>
          </button>
          <p role="status">
            {copied
              ? 'Lista para compartir cuando el contacto esté disponible.'
              : failed
                ? 'No se pudo acceder al portapapeles. Puedes seleccionar el texto de abajo.'
                : ''}
          </p>
          {failed && <textarea readOnly aria-label="Referencia para copiar" value={reference} />}
          <Link className="text-link" to="/archivo">
            Volver a las obras →
          </Link>
        </div>
      </div>
    </main>
  );
}

export function NotFound() {
  return (
    <main id="contenido" className="page not-found">
      <p className="eyebrow">404 · Fuera del recorrido</p>
      <h1>
        Esta sala
        <br />
        no existe.
      </h1>
      <p>Puedes volver a la exposición o encontrar una obra en el archivo.</p>
      <Link className="button" to="/archivo">
        Ir al archivo ↗
      </Link>
    </main>
  );
}
