import crypto from 'node:crypto';
import { ErrorNegocio } from './errores.js';

interface TokenPayload {
  token: string;
  herramienta: string;
  hashParametros: string;
  expiraEn: number;
}

// Almacén en memoria de tokens de confirmación (válidos 10 minutos)
const tokensMemoria = new Map<string, TokenPayload>();

function limpiarTokensExpirados() {
  const ahora = Date.now();
  for (const [k, v] of tokensMemoria.entries()) {
    if (v.expiraEn < ahora) {
      tokensMemoria.delete(k);
    }
  }
}

export function generarTokenConfirmacion(herramienta: string, params: any): string {
  limpiarTokensExpirados();
  const hashParametros = crypto
    .createHash('sha256')
    .update(JSON.stringify(params || {}))
    .digest('hex');

  const randomStr = crypto.randomBytes(16).toString('hex');
  const token = `CONFIRM_${randomStr}`;

  tokensMemoria.set(token, {
    token,
    herramienta,
    hashParametros,
    expiraEn: Date.now() + 10 * 60 * 1000 // 10 min
  });

  return token;
}

export function validarTokenConfirmacion(
  token: string | undefined,
  herramienta: string,
  params: any
): void {
  if (!token) {
    throw new ErrorNegocio(
      'REQUIERE_CONFIRMACION',
      'Esta operación es destructiva y requiere confirmación explícita con token.',
      'Ejecute primero la herramienta sin confirmar: true para obtener la vista previa y el tokenConfirmacion.'
    );
  }

  limpiarTokensExpirados();
  const entry = tokensMemoria.get(token);

  if (!entry) {
    throw new ErrorNegocio(
      'REQUIERE_CONFIRMACION',
      'El token de confirmación proporcionado no existe o ha expirado (validez: 10 minutos).',
      'Genere una nueva vista previa y use el nuevo tokenConfirmacion.'
    );
  }

  if (entry.herramienta !== herramienta) {
    throw new ErrorNegocio(
      'REQUIERE_CONFIRMACION',
      `El token de confirmación no corresponde a la herramienta '${herramienta}'.`,
      'Asegúrese de usar el token generado por la misma herramienta.'
    );
  }

  const hashActual = crypto
    .createHash('sha256')
    .update(JSON.stringify(params || {}))
    .digest('hex');

  if (entry.hashParametros !== hashActual) {
    throw new ErrorNegocio(
      'REQUIERE_CONFIRMACION',
      'Los parámetros de la solicitud cambiaron respecto a la vista previa confirmada.',
      'Vuelva a solicitar una vista previa con los parámetros modificados.'
    );
  }

  // Token válido: consumir para que no se use dos veces
  tokensMemoria.delete(token);
}
