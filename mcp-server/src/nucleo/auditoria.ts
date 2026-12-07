import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { Actor } from '../auth/actor.js';

export type OperacionAuditoria =
  | 'crear'
  | 'actualizar'
  | 'eliminar'
  | 'importar'
  | 'restaurar'
  | 'notificar'
  | 'subir'
  | 'generar'
  | 'consultar';

export interface RegistroAuditoria {
  herramienta: string;
  actor: {
    uid: string;
    nombre: string;
    rol: string;
    email: string;
  };
  coleccion?: string;
  idDoc?: string;
  operacion: OperacionAuditoria;
  camposModificados?: string[];
  antes?: any;
  despues?: any;
  integraciones?: {
    n8n?: string;
    subida?: string;
    ia?: string;
  };
  transporte?: string;
  duracionMs: number;
  ok: boolean;
  error?: string;
}

function sanitizarParaAuditoria(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.slice(0, 10).map(sanitizarParaAuditoria);
  }

  const res: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    const kLower = key.toLowerCase();
    if (
      kLower.includes('password') ||
      kLower.includes('contrasena') ||
      kLower.includes('secret') ||
      kLower.includes('token') ||
      kLower.includes('base64') ||
      kLower.includes('bytes')
    ) {
      res[key] = '[RESERVADO]';
    } else if (typeof val === 'string' && val.length > 250) {
      res[key] = val.substring(0, 250) + '... [recortado]';
    } else {
      res[key] = sanitizarParaAuditoria(val);
    }
  }
  return res;
}

export async function registrarAuditoria(registro: RegistroAuditoria): Promise<void> {
  try {
    const db = obtenerFirestore();
    const docData = {
      en: FieldValue.serverTimestamp(),
      herramienta: registro.herramienta,
      actor: {
        uid: registro.actor.uid,
        nombre: registro.actor.nombre,
        rol: registro.actor.rol,
        email: registro.actor.email
      },
      coleccion: registro.coleccion || null,
      idDoc: registro.idDoc || null,
      operacion: registro.operacion,
      camposModificados: registro.camposModificados || [],
      antes: sanitizarParaAuditoria(registro.antes) || null,
      despues: sanitizarParaAuditoria(registro.despues) || null,
      integraciones: registro.integraciones || {},
      transporte: registro.transporte || 'stdio',
      duracionMs: registro.duracionMs,
      ok: registro.ok,
      error: registro.error || null
    };

    await db.collection('mcpAuditoria').add(docData);
  } catch (err) {
    console.error('Error al registrar auditoría MCP:', err);
  }
}
