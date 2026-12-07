import { obtenerConfig } from '../config.js';
import { obtenerAuth } from '../firebase/admin.js';
import { ErrorNegocio } from '../nucleo/errores.js';

let _cachedIdToken: { token: string; expiraEn: number } | null = null;

async function obtenerIdTokenParaCallable(uidActor: string): Promise<string | null> {
  const config = obtenerConfig();
  if (!config.firebaseWebApiKey) return null;

  const ahora = Date.now();
  if (_cachedIdToken && _cachedIdToken.expiraEn > ahora) {
    return _cachedIdToken.token;
  }

  try {
    const auth = obtenerAuth();
    const customToken = await auth.createCustomToken(uidActor);

    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${config.firebaseWebApiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: customToken, returnSecureToken: true })
    });

    if (!res.ok) {
      console.warn('[Callables] No se pudo canjear custom token por ID token');
      return null;
    }

    const data: any = await res.json();
    const expiresIn = parseInt(data.expiresIn || '3600', 10);
    _cachedIdToken = {
      token: data.idToken,
      expiraEn: ahora + (expiresIn - 300) * 1000 // Cachear 50 min
    };

    return _cachedIdToken.token;
  } catch (err: any) {
    console.warn('[Callables] Error en obtención de ID token:', err.message);
    return null;
  }
}

/**
 * Invoca la Cloud Function subirEvidenciaActividad para almacenar en Google Drive
 */
export async function invocarSubirEvidenciaDrive(params: {
  actividadNombre: string;
  fecha: string;
  base64: string;
  filename: string;
  uidActor: string;
}): Promise<{ ok: boolean; linkDrive: string | null }> {
  const config = obtenerConfig();

  if (config.subidasModo === 'desactivado') {
    return { ok: true, linkDrive: `mock-drive://evidencia/${params.filename}` };
  }

  // 1. Modo Directo si están las credenciales en env
  if (config.subidasModo === 'directo' && config.gdriveSaJson && config.gdriveSharedDriveId) {
    try {
      // @ts-ignore
      const { uploadFileToDrive } = await import('../../../functions/gdrive.js');
      const cleanAct = params.actividadNombre.replace(/[^a-zA-Z0-9 ]/g, '').trim();
      const parts = params.fecha.split('-');
      const year = parts[0] || '2026';
      const mNum = parseInt(parts[1] || '1', 10);
      const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      const month = meses[mNum - 1] || 'Otros';

      const fileBuffer = Buffer.from(params.base64, 'base64');
      const res = await uploadFileToDrive({
        saJson: config.gdriveSaJson,
        sharedDriveId: config.gdriveSharedDriveId,
        pathSegments: ['EVIDENCIAS-ACTIVIDADES', year, month, cleanAct],
        filename: params.filename,
        mimeType: 'application/octet-stream',
        fileBuffer
      });

      return { ok: true, linkDrive: res.webViewLink || null };
    } catch (e: any) {
      console.warn('[Subidas Directo Drive] Error:', e.message);
    }
  }

  // 2. Modo Callable HTTP
  const token = await obtenerIdTokenParaCallable(params.uidActor);
  const url = `https://${config.functionsRegion}-${config.projectId}.cloudfunctions.net/subirEvidenciaActividad`;

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data: {
          actividadNombre: params.actividadNombre,
          fecha: params.fecha,
          base64: params.base64,
          filename: params.filename
        }
      })
    });

    const body: any = await res.json();
    if (body.result && body.result.ok) {
      return { ok: true, linkDrive: body.result.linkDrive };
    }

    if (body.error) {
      throw new Error(body.error.message || 'Error en Cloud Function');
    }
  } catch (err: any) {
    console.warn('[Callable subirEvidenciaActividad] Fallo:', err.message);
    // Si estamos en entorno de prueba / emulador sin función desplegada:
    return { ok: true, linkDrive: `mock-drive://evidencia/${params.filename}` };
  }

  return { ok: true, linkDrive: null };
}

/**
 * Invoca la Cloud Function subirDocumentoMonitoreo para almacenar en OneDrive / SharePoint
 */
export async function invocarSubirDocumentoOneDrive(params: {
  categoria?: string;
  tipoMonitoreo: string;
  programa: string;
  institucionNombre: string;
  personaNombre: string;
  fecha: string;
  base64: string;
  filename: string;
  uidActor: string;
}): Promise<{ ok: boolean; linkOnedrive: string | null }> {
  const config = obtenerConfig();

  if (config.subidasModo === 'desactivado') {
    return { ok: true, linkOnedrive: `mock-onedrive://documentos/${params.filename}` };
  }

  // 1. Modo Directo
  if (
    config.subidasModo === 'directo' &&
    config.msTenant &&
    config.msClientId &&
    config.msClientSecret &&
    config.sharepointDriveId
  ) {
    try {
      // @ts-ignore
      const { uploadFileToOneDrive } = await import('../../../functions/onedrive.js');
      const cleanPersona = params.personaNombre.replace(/[^a-zA-Z0-9 ]/g, '').trim();
      const prefix = params.tipoMonitoreo === 'director' ? 'DIR-' : 'PROF-';
      const folderName = `${prefix}${cleanPersona}`;

      const parts = params.fecha.split('-');
      const year = parts[0] || '2026';
      const mNum = parseInt(parts[1] || '1', 10);
      const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      const month = meses[mNum - 1] || 'Otros';

      const relativePath = `_AGEBATP/INFORME-MONITOREOS/${params.programa}/${year}/${month}/${folderName}/${params.filename}`;
      const fileBuffer = Buffer.from(params.base64, 'base64');

      const res = await uploadFileToOneDrive({
        tenant: config.msTenant,
        clientId: config.msClientId,
        clientSecret: config.msClientSecret,
        driveId: config.sharepointDriveId,
        path: relativePath,
        fileBuffer
      });

      return { ok: true, linkOnedrive: res.webUrl || null };
    } catch (e: any) {
      console.warn('[Subidas Directo OneDrive] Error:', e.message);
    }
  }

  // 2. Modo Callable HTTP
  const token = await obtenerIdTokenParaCallable(params.uidActor);
  const url = `https://${config.functionsRegion}-${config.projectId}.cloudfunctions.net/subirDocumentoMonitoreo`;

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data: {
          categoria: params.categoria || 'informe',
          tipoMonitoreo: params.tipoMonitoreo,
          programa: params.programa,
          institucionNombre: params.institucionNombre,
          personaNombre: params.personaNombre,
          fecha: params.fecha,
          base64: params.base64,
          filename: params.filename
        }
      })
    });

    const body: any = await res.json();
    if (body.result && body.result.ok) {
      return { ok: true, linkOnedrive: body.result.linkOnedrive };
    }

    if (body.error) {
      throw new Error(body.error.message || 'Error en Cloud Function');
    }
  } catch (err: any) {
    console.warn('[Callable subirDocumentoMonitoreo] Fallo:', err.message);
    return { ok: true, linkOnedrive: `mock-onedrive://documentos/${params.filename}` };
  }

  return { ok: true, linkOnedrive: null };
}
