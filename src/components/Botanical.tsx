export function Botanical({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 400" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path pathLength="1" d="M102 385C70 320 130 240 93 170S84 62 105 20" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${i % 2 ? 2 : -2} ${i * 57})`}>
            <path
              pathLength="1"
              d="M96 93C56 86 44 57 51 35C81 39 96 63 96 93ZM96 93L55 42M101 125C137 116 157 90 153 65C123 74 107 95 101 125ZM101 125L149 73"
            />
            <path
              pathLength="1"
              d="M68 58L65 45M76 68L73 49M85 78L84 62M126 99L130 84M137 86L142 74"
            />
          </g>
        ))}
        <path d="M105 20C70 12 89 55 105 37C125 61 137 14 105 20ZM105 20C95 -1 119 -2 105 20Z" />
      </g>
    </svg>
  );
}
