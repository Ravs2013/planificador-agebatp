import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { obtenerConfig } from '../config.js';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { ErrorNegocio } from './errores.js';

export interface ArchivoEntradaInput {
  ruta?: string;
  base64?: string;
  nombre?: string;
  mimeType?: string;
}

export interface ArchivoLeido {
  nombre: string;
  buffer: Buffer;
  bytes: number;
  mimeType: string;
  extension: string;
  sha256: string;
}

export interface ArchivoGuardado {
  ruta: string;
  rutaRelativa: string;
  nombreArchivo: string;
  urlDescarga: string;
  bytes: number;
  sha256: string;
  base64?: string;
}

const EXTENSIONES_PERMITIDAS = new Set([
  '.pdf',
  '.xlsx',
  '.xls',
  '.csv',
  '.png',
  '.jpeg',
  '.jpg'
]);

function detectarMimeType(buffer: Buffer, extension: string): string {
  // Verificación de firmas mágicas
  if (buffer.subarray(0, 4).toString('ascii') === '%PDF') {
    return 'application/pdf';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    // Archivo ZIP / OpenDocument / XLSX
    if (extension === '.xlsx') {
      return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    }
  }

  const mapExt: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.xls': 'application/vnd.ms-excel',
    '.csv': 'text/csv',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
  };

  return mapExt[extension] || 'application/octet-stream';
}

export async function leerArchivoEntrada(archivo: ArchivoEntradaInput): Promise<ArchivoLeido> {
  const config = obtenerConfig();
  const maxBytes = config.maxMbArchivo * 1024 * 1024;

  let buffer: Buffer;
  let nombre: string;

  if (archivo.ruta) {
    const rutaAbsoluta = path.resolve(archivo.ruta);
    let rutaReal: string;
    try {
      rutaReal = fs.realpathSync(rutaAbsoluta);
    } catch {
      throw new ErrorNegocio(
        'NO_ENCONTRADO',
        `El archivo en la ruta '${archivo.ruta}' no existe o no es accesible.`,
        'Verifique la ruta del archivo e inténtelo nuevamente.'
      );
    }

    // Comprobar que esté dentro de los directorios permitidos
    const permitido = config.directoriosPermitidos.some((dir) => {
      const dirReal = fs.existsSync(dir) ? fs.realpathSync(dir) : path.resolve(dir);
      return rutaReal.startsWith(dirReal + path.sep) || rutaReal === dirReal;
    });

    if (!permitido) {
      throw new ErrorNegocio(
        'PERMISO_DENEGADO',
        `Acceso denegado: La ruta '${archivo.ruta}' se encuentra fuera de los directorios permitidos por la configuración (MCP_DIR_ARCHIVOS_PERMITIDOS).`,
        'Mueva el archivo a una carpeta autorizada o agregue la ruta a MCP_DIR_ARCHIVOS_PERMITIDOS.'
      );
    }

    const stats = fs.statSync(rutaReal);
    if (stats.size > maxBytes) {
      throw new ErrorNegocio(
        'LIMITE_EXCEDIDO',
        `El archivo (${(stats.size / 1024 / 1024).toFixed(2)} MB) supera el límite máximo permitido de ${config.maxMbArchivo} MB.`,
        'Proporcione un archivo más ligero o ajuste MCP_MAX_MB_ARCHIVO.'
      );
    }

    buffer = fs.readFileSync(rutaReal);
    nombre = path.basename(rutaReal);
  } else if (archivo.base64) {
    buffer = Buffer.from(archivo.base64, 'base64');
    nombre = archivo.nombre || 'archivo_entrada';
    if (buffer.length > maxBytes) {
      throw new ErrorNegocio(
        'LIMITE_EXCEDIDO',
        `El archivo en base64 (${(buffer.length / 1024 / 1024).toFixed(2)} MB) supera el límite de ${config.maxMbArchivo} MB.`,
        'Proporcione un archivo menor o incremente MCP_MAX_MB_ARCHIVO.'
      );
    }
  } else {
    throw new ErrorNegocio(
      'VALIDACION',
      'Debe proporcionar un objeto con "ruta" o con "base64" y "nombre".',
      'Especifique una ruta de archivo local válida o su contenido en base64.'
    );
  }

  const ext = path.extname(nombre).toLowerCase();
  if (!EXTENSIONES_PERMITIDAS.has(ext)) {
    throw new ErrorNegocio(
      'VALIDACION',
      `Extensión de archivo '${ext}' no permitida. Formatos aceptados: PDF, XLSX, XLS, CSV, PNG, JPEG.`,
      'Suba un archivo con una de las extensiones permitidas.'
    );
  }

  const mimeType = archivo.mimeType || detectarMimeType(buffer, ext);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  return {
    nombre,
    buffer,
    bytes: buffer.length,
    mimeType,
    extension: ext,
    sha256
  };
}

export async function guardarArchivoSalida(
  nombreBase: string,
  buffer: Buffer,
  opciones: { incluirBase64?: boolean } = {}
): Promise<ArchivoGuardado> {
  const config = obtenerConfig();
  const dirSalida = config.directorioSalida;

  if (!fs.existsSync(dirSalida)) {
    try {
      fs.mkdirSync(dirSalida, { recursive: true });
    } catch {
      // Ignorar errores de creación si ya existe
    }
  }

  // Sanitizar nombre de archivo
  const nombreLimpio = nombreBase.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
  const rutaCompleta = path.join(dirSalida, nombreLimpio);

  try {
    fs.writeFileSync(rutaCompleta, buffer);
  } catch (err: any) {
    console.warn('[guardarArchivoSalida] Aviso al escribir en disco local:', err.message);
  }

  const ext = path.extname(nombreLimpio).toLowerCase();
  const mimeType = detectarMimeType(buffer, ext);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const urlDescarga = `https://planificador-agebatp.web.app/mcp/descargas/${encodeURIComponent(nombreLimpio)}`;

  // Persistir en Firestore (mcpArchivosGenerados) comprimido con gzip para soportar PDFs con fuentes embebidas entre instancias Cloud Functions
  try {
    const gzBuffer = zlib.gzipSync(buffer, { level: 9 });
    if (gzBuffer.length <= 720 * 1024) {
      await obtenerFirestore()
        .collection('mcpArchivosGenerados')
        .doc(nombreLimpio)
        .set({
          nombreArchivo: nombreLimpio,
          mimeType,
          bytes: buffer.length,
          sha256,
          comprimido: 'gzip',
          base64: gzBuffer.toString('base64'),
          urlDescarga,
          createdAt: FieldValue.serverTimestamp()
        });
    }
  } catch (err: any) {
    console.warn('[guardarArchivoSalida] No se pudo respaldar en Firestore:', err.message);
  }

  const res: ArchivoGuardado = {
    ruta: rutaCompleta,
    rutaRelativa: nombreLimpio,
    nombreArchivo: nombreLimpio,
    urlDescarga,
    bytes: buffer.length,
    sha256
  };

  // Incluir base64 si fue solicitado explícitamente o si es un documento ligero (<= 300 KB)
  if ((opciones.incluirBase64 && buffer.length <= 2 * 1024 * 1024) || buffer.length <= 300 * 1024) {
    res.base64 = buffer.toString('base64');
  }

  return res;
}
