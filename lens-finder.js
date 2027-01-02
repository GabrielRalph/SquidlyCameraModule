// Optional: map labels to nicer keys. Unlisted labels are camelCased automatically.
const KEY_MAP = {
  'PART NO.': 'partNo',
  'TTL': 'ttl',
  'EFL': 'efl',
  'F/NO': 'fNo',
  'MBFL': 'mbfl',
  'SENSOR SIZE': 'size',
  '(D)': 'fovD',
  '(H)': 'fovH',
  '(V)': 'fovV',
  'TV-DISTORTION': 'tvDistortion',
  'MAX IMAGE CIRCLE': 'maxImageCircle',
  'DIAMENSIONS': 'dimensions', // typo on the site
  'DIMENSIONS': 'dimensions',
};

// These always go inside `sensors`, even when one cell spans every sensor.
const SENSOR_KEYS = new Set(['size', 'fovD', 'fovH', 'fovV', 'tvDistortion']);

// These are never converted to numbers.
const TEXT_KEYS = new Set(['partNo', 'size']);

// NFKC turns full-width characters into normal ones: "＜" -> "<", "℃" -> "°C"
const cleanText = (cell) =>
  cell.textContent.normalize('NFKC').replace(/\s+/g, ' ').trim();

function toKey(label) {
  const mapped = KEY_MAP[label.toUpperCase()];
  if (mapped) return mapped;
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/ (\w)/g, (_, c) => c.toUpperCase());
}

function parseValue(text, key) {
  if (text === '') return null;
  if (TEXT_KEYS.has(key)) return text;

  // "-20 ~ +75°C" -> { min: -20, max: 75 }
  const range = text.match(/^([+-]?\d+(?:\.\d+)?)\s*(?:°C?)?\s*~\s*([+-]?\d+(?:\.\d+)?)\s*°C?$/i);
  if (range) return { min: Number(range[1]), max: Number(range[2]) };

  // "21.15mm", "φ6.90mm", "132°", "2.2" -> number
  const single = text.match(/^[φΦØø⌀]?\s*([+-]?\d+(?:\.\d+)?)\s*(?:mm|°C?)?$/i);
  if (single) return Number(single[1]);

  return text;
}

// Lay cells out on a grid so that rowspan and colspan line up.
function toGrid(table) {
  const grid = [...table.rows].map(() => []);
  [...table.rows].forEach((row, r) => {
    let c = 0;
    for (const cell of row.cells) {
      while (grid[r][c]) c++;
      for (let y = 0; y < cell.rowSpan && r + y < grid.length; y++) {
        for (let x = 0; x < cell.colSpan; x++) grid[r + y][c + x] = cell;
      }
      c += cell.colSpan;
    }
  });
  return grid;
}

function parseLensTable(table) {
  const rows = toGrid(table)
    .filter((cells) => cells.length > 1)
    .map(([label, ...values]) => ({ key: toKey(cleanText(label)), values }))
    // Skip the "FOV | FOV" sub-header row
    .filter(({ key, values }) => key && !values.every((v) => cleanText(v).toUpperCase() === 'FOV'));

  // One sensor per distinct cell in the SENSOR SIZE row
  const sizeCells = rows.find(({ key }) => key === 'size')?.values ?? [];
  const sensorCols = sizeCells
    .map((_, i) => i)
    .filter((i) => sizeCells[i] !== sizeCells[i - 1]);

  const result = {};
  const sensors = sensorCols.map(() => ({}));

  for (const { key, values } of rows) {
    const isSplit = new Set(values).size > 1;
    if (sensors.length && (SENSOR_KEYS.has(key) || isSplit)) {
      sensorCols.forEach((col, i) => {
        sensors[i][key] = values[col] ? parseValue(cleanText(values[col]), key) : null;
      });
    } else {
      result[key] = parseValue(cleanText(values[0]), key);
    }
  }

  result.sensors = sensors;
  return result;
}