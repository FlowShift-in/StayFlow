/** A spreadsheet file that Excel opens with Indian names intact. */
export function toCsv(rows: string[][]): string {
  const cell = (value: string) => {
    // Excel runs text that starts with these characters as a formula.
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
