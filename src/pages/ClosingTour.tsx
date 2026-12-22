import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import { scenes } from '../engine/timeline';
import { catalog } from '../data/catalog';

export function ClosingTour({ active, simple = false }: { active: string; simple?: boolean }) {
  return (
    <>
      {scenes.slice(8).map((scene) => (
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
            <div className={simple ? '' : 'scene-copy'}>
              <p className="eyebrow">
                {scene.id === 'taller'
                  ? 'Papel · Pigmento · Materia'
                  : 'El recorrido continúa contigo'}
              </p>
              <h2 tabIndex={-1}>
                {scene.id === 'taller' ? (
                  <>
                    El <em>origen.</em>
                  </>
                ) : (
                  <>
                    MOMO<em>.</em>
                  </>
                )}
              </h2>
              <p>
                {scene.id === 'taller'
                  ? catalog.studio.notice
                  : 'Una obra, una idea, una conversación. Encuentra tu siguiente punto de partida.'}
              </p>
              <div className="closing-links">
                {scene.id === 'taller' ? (
                  <>
                    <Link className="text-link" to="/taller">
                      Explorar el taller ↗
                    </Link>
                    <Link className="text-link" to="/eventos">
                      Trayectoria y encuentros ↗
                    </Link>
                  </>
                ) : (
                  <>
                    <Link className="text-link" to="/contacto">
                      Consultar contacto ↗
                    </Link>
                    <Link className="text-link" to="/archivo">
                      Ver el archivo ↗
                    </Link>
                    <Link className="text-link" to="/#entrada">
                      Volver al inicio ↑
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
