/**
 * Lightweight RFC-4180 CSV parser supporting quoted fields and escaped quotes.
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseSpeciesCSV(csvText) {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const rows = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCSVLine(lines[i]);
    if (values.length < headers.length) continue;

    const record = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? '';
    });

    const parsedScore = Number(record.priority_score);
    record.priority_score = Number.isFinite(parsedScore) ? parsedScore : 0;

    const parsedFreq = record.ebird_avg_freq === '' ? null : Number(record.ebird_avg_freq);
    record.ebird_avg_freq = Number.isFinite(parsedFreq) ? parsedFreq : null;

    rows.push(record);
  }

  // Default sort: priority_score descending, then common_name ascending
  rows.sort((a, b) => {
    if (b.priority_score !== a.priority_score) {
      return b.priority_score - a.priority_score;
    }
    return a.common_name.localeCompare(b.common_name);
  });

  return rows;
}
