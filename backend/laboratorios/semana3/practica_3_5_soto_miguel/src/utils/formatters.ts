/**
 * Convierte un tamaño en bytes a una cadena legible (B, KB, MB, GB, TB).
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  const unit = sizes[index] ?? 'B';
  const value = parseFloat((bytes / Math.pow(k, index)).toFixed(2));
  return `${value} ${unit}`;
}

/**
 * Formatea los bits de permisos POSIX (st_mode) a notación simbólica y octal (ej. "rwxr-xr-x (755)").
 */
export function formatPermissions(mode: number): string {
  const octalNum = mode & 0o777;
  const octal = octalNum.toString(8).padStart(3, '0');

  const flags: ReadonlyArray<readonly [number, string]> = [
    [0o400, 'r'], [0o200, 'w'], [0o100, 'x'],
    [0o040, 'r'], [0o020, 'w'], [0o010, 'x'],
    [0o004, 'r'], [0o002, 'w'], [0o001, 'x'],
  ];

  const symbolic = flags
    .map(([mask, char]) => ((octalNum & mask) !== 0 ? char : '-'))
    .join('');

  return `${symbolic} (${octal})`;
}
