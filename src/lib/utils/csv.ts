function neutralizeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(str);
  const safe = needsFormulaGuard ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const headLine = headers.map(neutralizeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(neutralizeCsvCell).join(","));
  return [headLine, ...bodyLines].join("\r\n");
}
