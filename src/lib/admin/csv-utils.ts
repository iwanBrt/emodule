/**
 * Menetralkan potensi CSV / Spreadsheet Formula Injection (CWE-1236)
 * pada sel teks yang berasal dari input pengguna sebelum diekspor ke CSV.
 */
export function sanitizeCsvCell(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }
  const trimmedStart = value.replace(/^[\u0000-\u0020]+/, "");
  if (/^[=+\-@\t\r]/.test(value) || /^[=+\-@]/.test(trimmedStart)) {
    return `'${value}`;
  }
  return value;
}

export function sanitizeCsvRows<T extends Record<string, unknown>>(
  rows: T[]
): Record<string, unknown>[] {
  return rows.map((row) => {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(row)) {
      clean[key] = sanitizeCsvCell(val);
    }
    return clean;
  });
}
