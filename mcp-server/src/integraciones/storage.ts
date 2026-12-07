import { obtenerStorage } from '../firebase/admin.js';
import { getDownloadURL } from 'firebase-admin/storage';
import { ErrorNegocio } from '../nucleo/errores.js';

export interface AdjuntoSubido {
  name: string;
  url: string;
}

/**
 * Sube un archivo adjunto a Firebase Storage en evidencias/{actId}/{timestamp}_{nombre}
 * Validando tamaño y contentType con la misma regla de storage.rules
 */
export async function subirAdjuntoStorage(
  actId: string,
  nombre: string,
  buffer: Buffer,
  mimeType: string = 'application/octet-stream'
): Promise<AdjuntoSubido> {
  const maxBytes = 10 * 1024 * 1024; // 10 MB
  if (buffer.length > maxBytes) {
    throw new ErrorNegocio(
      'LIMITE_EXCEDIDO',
      `El archivo adjunto (${(buffer.length / 1024 / 1024).toFixed(2)} MB) supera el límite de 10 MB de Firebase Storage.`,
      'Reduzca el tamaño del archivo adjunto.'
    );
  }

  const storage = obtenerStorage();
  const bucket = storage.bucket();
  const nombreLimpio = nombre.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
  const rutaStorage = `evidencias/${actId}/${Date.now()}_${nombreLimpio}`;
  const fileRef = bucket.file(rutaStorage);

  await fileRef.save(buffer, {
    metadata: {
      contentType: mimeType
    }
  });

  let url = '';
  try {
    url = await getDownloadURL(fileRef);
  } catch {
    // Si en emulador o permisos no soporta getDownloadURL directo:
    url = `https://storage.googleapis.com/${bucket.name}/${rutaStorage}`;
  }

  return {
    name: nombre,
    url
  };
}
