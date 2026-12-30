import { Link } from 'react-router-dom';

/** Shared editorial hierarchy: the exhibited work leads, the room is a footnote. */
export function TourCaption({
  title,
  description,
  room,
  href,
  action,
  notice,
  archive,
}: {
  title: string;
  description: string;
  room: string;
  href: string;
  action: string;
  notice: string;
  archive?: { href: string; label: string };
}) {
  return (
    <div className="scene-copy work-caption">
      <h2 className="work-caption-title" tabIndex={-1}>
        <span className="work-caption-title-text" key={title}>
          {title}
        </span>
      </h2>
      <p className="work-caption-description" key={description}>
        {description}
      </p>
      <div className="work-caption-actions">
        <Link className="text-link" to={href}>
          {action} ↗
        </Link>
        {archive && (
          <Link className="text-link" to={archive.href}>
            {archive.label} ↗
          </Link>
        )}
      </div>
      <p className="work-caption-room">{room}</p>
      <p className="work-caption-notice">{notice}</p>
    </div>
  );
}
