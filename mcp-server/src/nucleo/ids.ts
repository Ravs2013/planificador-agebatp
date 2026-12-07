let ultimoEpoch = 0;

/**
 * Genera un timestamp epoch monotónico garantizando que llamadas sucesivas
 * dentro del mismo proceso nunca repitan el mismo valor.
 */
export function epochMonotonico(): number {
  const ahora = Date.now();
  if (ahora <= ultimoEpoch) {
    ultimoEpoch += 1;
  } else {
    ultimoEpoch = ahora;
  }
  return ultimoEpoch;
}

export function idActividad(): string {
  return `ACT-${epochMonotonico()}`;
}

export function idInforme(): string {
  return `INF-${epochMonotonico()}`;
}

export function idReunion(): string {
  return `REU-${epochMonotonico()}`;
}

export function idSinad(): string {
  return `SINAD-${epochMonotonico()}`;
}

/**
 * Función slugify idéntica a la función interna de src/firebase/db.js
 */
export function slugify(text: string): string {
  return (
    (text || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 60) || `auto-${epochMonotonico()}`
  );
}

/**
 * ID determinista para instituciones CEBA según precedencia canónica:
 * codigoModularAvanzado -> codigoModularInicialIntermedio -> codModular -> local-<codigoLocal> -> slugify(nombre)
 */
export function getCebaId(item: {
  codigoModularAvanzado?: string | number | null;
  codigoModularInicialIntermedio?: string | number | null;
  codModular?: string | number | null;
  codigoLocal?: string | number | null;
  nombre?: string | null;
}): string {
  return (
    (item.codigoModularAvanzado && String(item.codigoModularAvanzado).trim()) ||
    (item.codigoModularInicialIntermedio && String(item.codigoModularInicialIntermedio).trim()) ||
    (item.codModular && String(item.codModular).trim()) ||
    (item.codigoLocal && `local-${String(item.codigoLocal).trim()}`) ||
    slugify(item.nombre || '')
  );
}

/**
 * ID determinista para instituciones CETPRO según precedencia canónica:
 * codigoModular -> codModular -> local-<codigoLocal> -> slugify(nombre)
 */
export function getCetproId(item: {
  codigoModular?: string | number | null;
  codModular?: string | number | null;
  codigoLocal?: string | number | null;
  nombre?: string | null;
}): string {
  return (
    (item.codigoModular && String(item.codigoModular).trim()) ||
    (item.codModular && String(item.codModular).trim()) ||
    (item.codigoLocal && `local-${String(item.codigoLocal).trim()}`) ||
    slugify(item.nombre || '')
  );
}

/**
 * Generador canónico de slug para fichas de monitoreo (identico a parseFichaMonitoreo.js)
 */
export function generateFichaSlug(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Quitar tildes
    .replace(/[^a-z0-9\-]/g, '-')   // Reemplazar no alfanuméricos por guion
    .replace(/-+/g, '-')             // Colapsar guiones consecutivos
    .replace(/^-+|-+$/g, '');        // Recortar guiones en los extremos
}
