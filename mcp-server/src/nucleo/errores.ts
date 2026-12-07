export type CodigoErrorNegocio =
  | 'PERMISO_DENEGADO'
  | 'NO_ENCONTRADO'
  | 'VALIDACION'
  | 'AMBIGUO'
  | 'CONFLICTO_CONCURRENCIA'
  | 'SOLO_LECTURA'
  | 'REQUIERE_CONFIRMACION'
  | 'INTEGRACION_NO_CONFIGURADA'
  | 'INTEGRACION_FALLIDA'
  | 'PANEL_SELLADO'
  | 'LIMITE_EXCEDIDO'
  | 'NO_SOPORTADO'
  | 'ERROR_INTERNO';

export interface DetalleErrorNegocio {
  codigo: CodigoErrorNegocio;
  mensaje: string;
  sugerencia: string;
  detalles?: any;
}

export class ErrorNegocio extends Error {
  public codigo: CodigoErrorNegocio;
  public sugerencia: string;
  public detalles?: any;

  constructor(
    codigo: CodigoErrorNegocio,
    mensaje: string,
    sugerencia: string,
    detalles?: any
  ) {
    super(mensaje);
    this.name = 'ErrorNegocio';
    this.codigo = codigo;
    this.sugerencia = sugerencia;
    this.detalles = detalles;
  }
}

export function crearRespuestaError(
  codigo: CodigoErrorNegocio,
  mensaje: string,
  sugerencia: string,
  detalles?: any
) {
  const structuredContent: DetalleErrorNegocio = {
    codigo,
    mensaje,
    sugerencia,
    detalles
  };

  const textoResumen = `Error [${codigo}]: ${mensaje}\nSugerencia: ${sugerencia}${
    detalles ? '\nDetalles: ' + JSON.stringify(detalles, null, 2) : ''
  }`;

  return {
    isError: true,
    content: [{ type: 'text', text: textoResumen }],
    structuredContent
  };
}
