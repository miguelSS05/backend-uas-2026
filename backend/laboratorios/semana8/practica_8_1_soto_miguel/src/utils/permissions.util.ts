/**
 * Evalúa de forma pura y determinista si los derechos del sujeto satisfacen
 * un permiso requerido en nomenclatura estándar `dominio:acción`.
 *
 * Soporta coincidencia exacta ("rooms:create"), comodín total de dominio
 * ("rooms:*") y comodín maestro ("*:*"). Aplica política Fail-Closed.
 */
export function hasPermission(userRights: readonly string[], requiredRight: string): boolean {
  if (!Array.isArray(userRights) || userRights.length === 0) {
    return false;
  }

  const normalizedRequired = requiredRight.trim().toLowerCase();
  const requiredParts = normalizedRequired.split(':');
  if (requiredParts.length !== 2 || !requiredParts[0] || !requiredParts[1]) {
    return false;
  }

  const [requiredDomain] = requiredParts;
  const domainWildcard = `${requiredDomain}:*`;

  return userRights.some((rawRight) => {
    if (typeof rawRight !== 'string') return false;
    const right = rawRight.trim().toLowerCase();
    return (
      right === '*' ||
      right === '*:*' ||
      right === normalizedRequired ||
      right === domainWildcard
    );
  });
}
