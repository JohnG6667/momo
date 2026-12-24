import { ornament } from '../data/ornament';

export function Botanical({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-0.35 -2.25 0.7 1.5" fill="none" aria-hidden="true">
      <g transform="scale(1 -1)" stroke="currentColor" strokeWidth="0.004" strokeLinecap="round">
        <path
          pathLength="1"
          d={`M${ornament.stem[0].join(' ')}C${ornament.stem
            .slice(1)
            .map((p) => p.join(' '))
            .join(' ')}`}
        />
        {ornament.leaves.map((leaf, i) => (
          <ellipse
            key={i}
            pathLength="1"
            cx={leaf.x}
            cy={leaf.y}
            rx={leaf.width}
            ry={leaf.height}
            transform={`rotate(${(leaf.angle * 180) / Math.PI} ${leaf.x} ${leaf.y})`}
          />
        ))}
      </g>
    </svg>
  );
}
