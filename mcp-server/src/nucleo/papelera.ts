import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { Actor } from '../auth/actor.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { epochMonotonico } from './ids.js';
import { ErrorNegocio } from './errores.js';

export interface EntradaPapelera {
  coleccion: string;
  idDoc: string;
  ruta: string;
  datos: any;
  subcolecciones?: Record<string, any[]>;
  eliminadoPor: {
    uid: string;
    nombre: string;
    rol: string;
  };
  motivo: string;
  herramienta: string;
  restaurado: boolean;
}

/**
 * Envía un documento y sus subcolecciones a la papelera antes de su eliminación definitiva
 */
export async function enviarAPapelera(
  coleccion: string,
  idDoc: string,
  actor: Actor,
  motivo: string,
  herramienta: string
): Promise<string> {
  const db = obtenerFirestore();
  const docRef = db.collection(coleccion).doc(idDoc);
  const snap = await docRef.get();

  if (!snap.exists) {
    throw new ErrorNegocio(
      'NO_ENCONTRADO',
      `El documento '${idDoc}' en la colección '${coleccion}' no existe.`,
      'Verifique el identificador antes de eliminar.'
    );
  }

  const datos = normalizarTimestamps(snap.data() || {});

  // Copiar subcolecciones conocidas (ej. actividades/{id}/evidencias)
  const subcolecciones: Record<string, any[]> = {};
  if (coleccion === 'actividades') {
    const evSnap = await docRef.collection('evidencias').get();
    if (!evSnap.empty) {
      subcolecciones.evidencias = evSnap.docs.map((d) => ({
        id: d.id,
        ...normalizarTimestamps(d.data())
      }));
    }
  }

  const epoch = epochMonotonico();
  const idPapelera = `${coleccion}__${idDoc}__${epoch}`;
  const papeleraRef = db.collection('mcpPapelera').doc(idPapelera);

  await papeleraRef.set({
    coleccion,
    idDoc,
    ruta: `${coleccion}/${idDoc}`,
    datos,
    subcolecciones,
    eliminadoPor: {
      uid: actor.uid,
      nombre: actor.nombre,
      rol: actor.rol
    },
    motivo,
    eliminadoEn: FieldValue.serverTimestamp(),
    herramienta,
    restaurado: false
  });

  return idPapelera;
}

/**
 * Restaura un documento desde la papelera hacia su colección de origen
 */
export async function restaurarDePapelera(
  idPapelera: string,
  actor: Actor,
  sobrescribir: boolean = false
): Promise<{ coleccion: string; idDoc: string }> {
  const db = obtenerFirestore();
  const papeleraRef = db.collection('mcpPapelera').doc(idPapelera);
  const snap = await papeleraRef.get();

  if (!snap.exists) {
    throw new ErrorNegocio(
      'NO_ENCONTRADO',
      `No se encontró el registro '${idPapelera}' en la papelera.`,
      'Consulte papelera_listar para obtener los registros existentes.'
    );
  }

  const entry = snap.data() as EntradaPapelera;
  const targetRef = db.collection(entry.coleccion).doc(entry.idDoc);
  const targetSnap = await targetRef.get();

  if (targetSnap.exists && !sobrescribir) {
    throw new ErrorNegocio(
      'CONFLICTO_CONCURRENCIA',
      `El documento '${entry.idDoc}' ya existe en la colección '${entry.coleccion}'.`,
      'Especifique sobrescribir: true con confirmación para reemplazar el documento actual.'
    );
  }

  // Restaurar documento
  await targetRef.set({
    ...entry.datos,
    restauradoPor: actor.nombre,
    restauradoEn: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });

  // Restaurar subcolecciones si existían
  if (entry.subcolecciones?.evidencias) {
    const batch = db.batch();
    for (const ev of entry.subcolecciones.evidencias) {
      const { id: evId, ...evData } = ev;
      const evRef = targetRef.collection('evidencias').doc(evId);
      batch.set(evRef, {
        ...evData,
        updatedAt: FieldValue.serverTimestamp()
      });
    }
    await batch.commit();
  }

  // Marcar en papelera como restaurado
  await papeleraRef.update({
    restaurado: true,
    restauradoPor: actor.nombre,
    restauradoEn: FieldValue.serverTimestamp()
  });

  return { coleccion: entry.coleccion, idDoc: entry.idDoc };
}
