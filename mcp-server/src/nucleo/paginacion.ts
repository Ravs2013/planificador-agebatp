export interface OpcionesPaginacion {
  limite?: number;
  cursor?: string;
  orden?: 'asc' | 'desc';
}

export interface ResultadoPaginado<T> {
  total: number;
  devueltos: number;
  siguienteCursor: string | null;
  items: T[];
}

export function paginarArreglo<T extends { id?: string }>(
  items: T[],
  opciones: OpcionesPaginacion = {}
): ResultadoPaginado<T> {
  const limite = Math.min(Math.max(opciones.limite || 50, 1), 200);
  const total = items.length;

  let inicio = 0;
  if (opciones.cursor) {
    try {
      const decoded = Buffer.from(opciones.cursor, 'base64').toString('utf-8');
      const idx = items.findIndex((it) => (it.id ? it.id === decoded : false));
      if (idx !== -1) {
        inicio = idx + 1;
      }
    } catch {
      // Ignorar cursor corrupto y arrancar en 0
    }
  }

  const slice = items.slice(inicio, inicio + limite);
  let siguienteCursor: string | null = null;

  if (inicio + limite < total && slice.length > 0) {
    const ultimo = slice[slice.length - 1];
    if (ultimo && ultimo.id) {
      siguienteCursor = Buffer.from(ultimo.id).toString('base64');
    }
  }

  return {
    total,
    devueltos: slice.length,
    siguienteCursor,
    items: slice
  };
}
