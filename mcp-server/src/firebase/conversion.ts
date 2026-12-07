import { Timestamp } from 'firebase-admin/firestore';

/**
 * Convierte de manera recursiva todos los objetos Timestamp de Firestore
 * a cadenas ISO 8601 UTC en cualquier objeto o arreglo, preservando cadenas y números.
 */
export function normalizarTimestamps<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;

  if (obj instanceof Timestamp) {
    return obj.toDate().toISOString() as unknown as T;
  }

  // Objeto estilo Firestore { _seconds, _nanoseconds } o con toDate()
  if (
    typeof obj === 'object' &&
    typeof (obj as any).toDate === 'function'
  ) {
    return (obj as any).toDate().toISOString() as unknown as T;
  }

  if (
    typeof obj === 'object' &&
    '_seconds' in (obj as any) &&
    '_nanoseconds' in (obj as any)
  ) {
    const s = (obj as any)._seconds;
    const ns = (obj as any)._nanoseconds;
    return new Date(s * 1000 + ns / 1000000).toISOString() as unknown as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => normalizarTimestamps(item)) as unknown as T;
  }

  if (typeof obj === 'object') {
    const res: Record<string, any> = {};
    for (const [key, val] of Object.entries(obj as Record<string, any>)) {
      res[key] = normalizarTimestamps(val);
    }
    return res as T;
  }

  return obj;
}
