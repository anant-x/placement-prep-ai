import { isValidEmail, normalizeEmail } from "@/lib/requestSecurity";

export type ParsedInstitutionCsv = {
  emails: string[];
  invalidRows: number[];
};

export function parseInstitutionEmailCsv(source: string): ParsedInstitutionCsv {
  const rows = parseCsvRows(source);
  if (rows.length === 0) return { emails: [], invalidRows: [] };

  const headerIndex = rows[0].findIndex((cell) => cell.trim().toLowerCase() === "email");
  const emailColumn = headerIndex >= 0 ? headerIndex : 0;
  const firstDataRow = headerIndex >= 0 ? 1 : 0;
  const emails = new Set<string>();
  const invalidRows: number[] = [];

  rows.slice(firstDataRow).forEach((row, index) => {
    if (row.every((cell) => !cell.trim())) return;
    const email = normalizeEmail(row[emailColumn]);
    if (!isValidEmail(email)) {
      invalidRows.push(index + firstDataRow + 1);
      return;
    }
    emails.add(email);
  });

  return { emails: [...emails], invalidRows };
}

function parseCsvRows(source: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}
