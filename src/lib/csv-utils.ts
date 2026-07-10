/** Parse CSV text into header keys (lowercase) and row objects. */
export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = parseCsvRecords(text);
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = lines[0].map((h) => h.trim().toLowerCase());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i];
    if (!cells.some((c) => c.trim())) continue;
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = (cells[idx] ?? "").trim();
    });
    rows.push(row);
  }

  return { headers, rows };
}

function parseCsvRecords(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  const pushCell = () => {
    row.push(cell);
    cell = "";
  };

  const pushRow = () => {
    if (row.length > 0 || cell.length > 0) {
      pushCell();
      rows.push(row);
      row = [];
    } else if (cell.length > 0) {
      pushCell();
      rows.push([cell]);
      row = [];
    }
  };

  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      pushCell();
    } else if (ch === "\n") {
      pushCell();
      rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }

  pushCell();
  if (row.length > 0) rows.push(row);
  return rows;
}

/** Split list columns — use pipe `|` in CSV (commas stay inside course names). */
export function splitListField(value: string): string[] {
  if (!value.trim()) return [];
  return value
    .split(/[|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
