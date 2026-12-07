/**
 * Enmascara un número de DNI (8 dígitos) mostrando solo los últimos 4 dígitos.
 */
export function enmascararDni(dni?: string | null): string {
  if (!dni) return '';
  const str = String(dni).trim();
  if (str.length <= 4) return '****';
  return '****' + str.slice(-4);
}

/**
 * Enmascara un número de teléfono / celular mostrando solo los últimos 3 dígitos.
 */
export function enmascararCelular(telefono?: string | null): string {
  if (!telefono) return '';
  const str = String(telefono).trim();
  if (str.length <= 3) return '*****';
  return '*****' + str.slice(-3);
}

/**
 * Enmascara un correo electrónico personal (p. ej. gmail, hotmail) conservando solo la primera letra.
 * Los correos institucionales (@ugel03.gob.pe, @minedu.gob.pe) NO se enmascaran.
 */
export function enmascararCorreo(correo?: string | null): string {
  if (!correo) return '';
  const str = String(correo).trim().toLowerCase();
  if (str.endsWith('@ugel03.gob.pe') || str.endsWith('@minedu.gob.pe')) {
    return str;
  }
  const parts = str.split('@');
  if (parts.length !== 2 || !parts[0]) return '***@***';
  const name = parts[0]!;
  const domain = parts[1]!;
  const maskedName = name[0] + '***';
  return `${maskedName}@${domain}`;
}

/**
 * Enmascara una dirección exacta devolviendo solo el distrito o un texto genérico.
 */
export function enmascararDireccion(direccion?: string | null, distrito?: string | null): string {
  if (distrito && distrito !== 'Por confirmar') {
    return `[Dirección protegida — Distrito ${distrito}]`;
  }
  if (!direccion) return '';
  return '[Dirección reservada]';
}

/**
 * Enmascara un objeto de institución del directorio para vistas públicas o listados.
 */
export function enmascararInstitucionDirectorio(item: any, incluirSensibles: boolean = false): any {
  if (!item || incluirSensibles) return item;

  const res = { ...item };
  if (res.dni) res.dni = enmascararDni(res.dni);
  if (res.celular) res.celular = enmascararCelular(res.celular);
  if (res.correoPersonal) res.correoPersonal = enmascararCorreo(res.correoPersonal);
  if (Array.isArray(res.correosPersonales)) {
    res.correosPersonales = res.correosPersonales.map(enmascararCorreo);
  }

  // En personal nominal
  if (Array.isArray(res.personal)) {
    res.personal = res.personal.map((p: any) => ({
      ...p,
      dni: p.dni ? enmascararDni(p.dni) : p.dni
    }));
  }

  return res;
}

/**
 * Enmascara reclamos del libro de reclamaciones.
 */
export function enmascararReclamo(item: any, incluirSensibles: boolean = false): any {
  if (!item || incluirSensibles) return item;
  const res = { ...item };
  if (res.documentoNumero) res.documentoNumero = enmascararDni(res.documentoNumero);
  if (res.telefono) res.telefono = enmascararCelular(res.telefono);
  if (res.email) res.email = enmascararCorreo(res.email);
  if (res.direccion) res.direccion = enmascararDireccion(res.direccion);
  if (res.representanteDocumento) res.representanteDocumento = enmascararDni(res.representanteDocumento);
  return res;
}
