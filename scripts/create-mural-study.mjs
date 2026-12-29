// Original vector study for the prototype, not an artwork attributed to MOMO.
// All paths are authored here; no external images, references, fonts or model API.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const stems = [
  { x: 340, y: 1080, angle: -19, scale: 1.12 },
  { x: 1710, y: 1130, angle: 24, scale: 1.22 },
  { x: 2120, y: 1040, angle: -12, scale: 0.72 },
];
const branches = stems
  .map(
    ({
      x,
      y,
      angle,
      scale,
    }) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
  <path d="M0 0 C-35 -230 45 -480 0 -750" fill="none" stroke="#344b40" stroke-width="9"/>
  ${[0, 1, 2, 3]
    .map((i) => {
      const y = -140 - i * 155;
      const left = i % 2 === 0;
      return `<g transform="translate(0 ${y}) scale(${left ? -1 : 1} 1)">
      <path d="M0 0 C62 -112 176 -137 226 -126 C189 -30 111 34 0 0Z" fill="${i % 2 ? '#63745a' : '#344b40'}"/>
      <path d="M0 0 Q104 -70 215 -121" fill="none" stroke="#c8b884" stroke-width="3"/>
      <path d="M72 -44 L83 -82 M114 -68 L140 -104 M146 -88 L180 -109" fill="none" stroke="#c8b884" stroke-width="2"/>
    </g>`;
    })
    .join('')}
</g>`,
  )
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200" viewBox="0 0 2400 1200">
  <defs><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" seed="27" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
  <rect width="2400" height="1200" fill="#eee2c7"/>
  <path d="M-70 1060 C280 690 510 960 820 750 C1150 530 1430 990 1780 810 C2070 660 2260 745 2470 600 L2470 1230H-70Z" fill="#c5ae79"/>
  <path d="M-70 1190 C260 920 570 1200 950 960 C1270 770 1670 1170 1970 980 C2170 860 2360 940 2470 840 L2470 1230H-70Z" fill="#a56d4e"/>
  <path d="M700 980V480 C700 210 1160 210 1160 480V980H1015V482 C1015 363 845 363 845 482V980Z" fill="#b87757"/>
  <circle cx="1480" cy="320" r="137" fill="#c49c51"/>
  <circle cx="1480" cy="320" r="104" fill="none" stroke="#eee2c7" stroke-width="3"/>
  <path d="M1300 600 Q1480 525 1640 600 M1260 638 Q1450 560 1670 638 M1220 677 Q1440 595 1700 677" fill="none" stroke="#8e7652" stroke-width="3"/>
  ${branches}
  <g fill="#eee2c7"><ellipse cx="1040" cy="1100" rx="56" ry="24" transform="rotate(-16 1040 1100)"/><ellipse cx="1130" cy="1075" rx="35" ry="18" transform="rotate(22 1130 1075)"/></g>
  <rect width="2400" height="1200" filter="url(#paper)" opacity=".045"/>
</svg>`;
await mkdir('incoming/generated', { recursive: true });
await writeFile('incoming/generated/mural-02.svg', svg);
await sharp(Buffer.from(svg)).png().toFile('incoming/generated/mural-02.png');
console.log('Created original 2400x1200 procedural mural study; placeholder only.');
