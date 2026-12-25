import { readFileSync } from 'node:fs';
import { create, type Font } from 'fontkit';
import sharp from 'sharp';
import { apps } from './apps';

function font(name: string) {
  const face = create(readFileSync(`public/fonts/${name}.woff2`));
  if (!('layout' in face)) throw new Error(`Expected a single font in ${name}`);
  return face;
}
const serif = font('crimson');
const brand = font('geist').getVariation({ wght: 650 });
const mono = font('geist-mono');
const logo = readFileSync('public/favicon.svg', 'utf8');

// Outline the local fonts so the build never depends on system fonts.
function text(face: Font, value: string, size: number, x: number, y: number, color = '#f5f5f5') {
  const { glyphs, positions } = face.layout(value);
  const scale = size / face.unitsPerEm;
  let cursor = 0;
  const paths = glyphs.map((glyph, i) => {
    const pos = positions[i];
    const path = `<path transform="translate(${cursor + pos.xOffset} ${pos.yOffset})" d="${glyph.path.toSVG()}"/>`;
    cursor += pos.xAdvance;
    return path;
  });
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})" fill="${color}">${paths.join('')}</g>`;
}

function headline(title: string) {
  const words = title.trim().split(/\s+/);
  for (let size = 96; size >= 32; size -= 2) {
    const width = (s: string) => (serif.layout(s).advanceWidth * size) / serif.unitsPerEm;
    const wrap = (limit: number) => {
      const lines: string[] = [];
      for (const word of words) {
        const last = lines.at(-1);
        if (last && width(last + ' ' + word) <= limit) lines[lines.length - 1] += ' ' + word;
        else lines.push(word);
      }
      return lines;
    };
    let lines = wrap(735);
    if (lines.length * size > 300 || lines.some((line) => width(line) > 735)) continue;
    // Balance lines without adding another row.
    for (let limit = 725; limit > 0; limit -= 10) {
      const balanced = wrap(limit);
      if (balanced.length > lines.length) break;
      lines = balanced;
      if (lines.length === words.length) break;
    }
    return lines
      .map((line, i) =>
        text(serif, line, size, 72, 315 + size * (i - (lines.length - 1) / 2 + 0.28)),
      )
      .join('');
  }
  throw new Error(`Title too long for social card: ${title}`);
}

export function renderCard({
  title,
  app,
  category,
}: {
  title: string;
  app?: keyof typeof apps;
  category?: string;
}) {
  const project = app && apps[app];
  const accent = project?.color ?? '#ddd8cc';
  const label =
    [project?.name, category].filter(Boolean).join('  /  ') || 'Software development & agentic AI';
  const lines = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    return `<path d="M ${585 + 795 * t} 710 C ${1260 - 640 * t} 450 ${480 + 1080 * t} 190 ${1020 + 410 * t} -70" />`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <radialGradient id="light" cx="96%" cy="50%" r="47%">
        <stop stop-color="${accent}" stop-opacity=".16"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="#101010"/>
    <rect width="1200" height="630" fill="url(#light)"/>
    <g stroke="${accent}" stroke-width="2" opacity=".82" fill="none">${lines.join('')}</g>
    <g transform="translate(72 63) scale(1.65)">${logo}</g>
    ${title === 'strykr.dev' ? '' : text(brand, 'strykr.dev', 36, 125, 95)}
    ${headline(title)}
    <path d="M74 552h46" stroke="${accent}" stroke-width="3"/>
    ${text(mono, label, 24, 142, 560, accent)}
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
