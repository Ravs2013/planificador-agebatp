import { ErrorNegocio } from './errores.js';

interface IdempotenciaEntry {
  resultado: any;
  expiraEn: number;
}

// Almacén en memoria de claves de idempotencia (validez: 24 horas)
const idempotenciaMemoria = new Map<string, IdempotenciaEntry>();

export function verificarIdempotencia(clave?: string): any | null {
  if (!clave) return null;
  const entry = idempotenciaMemoria.get(clave);
  if (!entry) return null;
  if (entry.expiraEn < Date.now()) {
    idempotenciaMemoria.delete(clave);
    return null;
  }
  return entry.resultado;
}

export function guardarIdempotencia(clave: string | undefined, resultado: any): void {
  if (!clave) return;
  idempotenciaMemoria.set(clave, {
    resultado,
    expiraEn: Date.now() + 24 * 60 * 60 * 1000 // 24 horas
  });
}

/**
 * Valida concurrencia optimista comparando esperadoUpdatedAt con el valor actual de Firestore
 */
export function validarConcurrencia(
  esperadoUpdatedAt: string | undefined,
  actualUpdatedAt: string | undefined,
  idDoc: string
): void {
  if (!esperadoUpdatedAt || !actualUpdatedAt) return;

  const esperado = new Date(esperadoUpdatedAt).getTime();
  const actual = new Date(actualUpdatedAt).getTime();

  // Si difiere en más de 1 segundo (tolerancia de precisión)
  if (Math.abs(esperado - actual) > 1000) {
    throw new ErrorNegocio(
      'CONFLICTO_CONCURRENCIA',
      `El documento '${idDoc}' fue modificado concurrentemente (updatedAt esperado: ${esperadoUpdatedAt}, vigente: ${actualUpdatedAt}).`,
      'Vuelva a consultar el documento actualizado e intente la edición sobre la última versión.',
      { esperadoUpdatedAt, actualUpdatedAt }
    );
  }
}
