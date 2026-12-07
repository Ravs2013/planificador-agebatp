import { AsyncLocalStorage } from 'node:async_hooks';
import { obtenerFirestore, obtenerAuth } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';

// Importación directa de la lógica de jurados del repositorio
// @ts-ignore
import { descomponerCredencialCOPAE } from '../../../src/data/copaeJurados.js';
// @ts-ignore
import { descomponerCredencialEureka } from '../../../src/data/eurekaCredenciales.js';
// @ts-ignore
import { descomponerCredencialCYE, getJuradoCYEPorCorreo } from '../../../src/data/creaEmprendeJurados.js';
// @ts-ignore
import { construirBloqueJurado } from '../../../src/data/juegosFloralesCredenciales.js';

export type RolUsuario =
  | 'admin'
  | 'admin_cye'
  | 'jefatura'
  | 'personal'
  | 'director'
  | 'jurado'
  | 'publico';

export interface Actor {
  uid: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  cargo?: string;
  telefono?: string;
  dni?: string;
  staffId?: number;
  institucionId?: string;
  institucionTipo?: 'CEBA' | 'CETPRO';
  modulo?: string;
  soloModulo?: string;
  categoria?: string;
  categoriaCYE?: string;
  grupo?: number;
  numeroJurado?: number;
  disciplinaId?: string;
  permisos: string[];
}

/**
 * Port idéntico de enrichUserWithJuradoInfo de AuthContext.jsx (§2.4.1)
 */
export function enriquecerUsuarioConInfoJurado(baseUser: any): Actor {
  if (!baseUser || !baseUser.email) {
    return {
      uid: baseUser?.uid || 'anonimo',
      email: baseUser?.email || '',
      nombre: baseUser?.nombre || 'Usuario Público',
      rol: 'publico',
      permisos: []
    };
  }

  const emailLower = String(baseUser.email).trim().toLowerCase();

  // 1. Jurados de COPAE
  const credencialCOPAE = descomponerCredencialCOPAE ? descomponerCredencialCOPAE(emailLower) : null;
  if (credencialCOPAE || baseUser.modulo === 'copae') {
    const num = Number(baseUser.numeroJurado || credencialCOPAE?.numeroJurado) || 1;
    const nombre = credencialCOPAE?.nombreCompleto || baseUser.nombreCompleto || baseUser.nombre || `Jurado Evaluador N.° ${num}`;
    return {
      ...baseUser,
      rol: 'jurado',
      modulo: 'copae',
      numeroJurado: num,
      nombre,
      dni: credencialCOPAE?.dni || baseUser.dni || '',
      cargo: baseUser.cargo || `Jurado evaluador ${num} — Precongreso COPAE UGEL 03`,
      permisos: ['copae']
    };
  }

  // 2. Jurados de Eureka
  const credencialEureka = descomponerCredencialEureka ? descomponerCredencialEureka(emailLower) : null;
  if (credencialEureka || baseUser.modulo === 'eureka') {
    const nombre = credencialEureka?.nombreCompleto || baseUser.nombreCompleto || baseUser.nombre || '';
    const dni = credencialEureka?.dni || baseUser.dni || '';
    const cat = credencialEureka?.categoria || baseUser.categoria || 'A';
    const num = Number(baseUser.numeroJurado || credencialEureka?.numeroJurado) || 1;
    return {
      ...baseUser,
      rol: 'jurado',
      modulo: 'eureka',
      grupo: cat,
      categoria: cat,
      numeroJurado: num,
      nombre,
      dni,
      cargo: baseUser.cargo || `Jurado calificador — Eureka 2026 (${credencialEureka?.grados || `Cat. ${cat}`})`,
      permisos: ['eureka']
    };
  }

  // 3. Administrador específico de Crea y Emprende
  if (
    baseUser.rol === 'admin_cye' ||
    (baseUser.rol === 'admin' && (baseUser.soloModulo === 'creayemprende' || baseUser.modulo === 'creayemprende'))
  ) {
    return {
      ...baseUser,
      rol: 'admin_cye',
      modulo: 'creayemprende',
      soloModulo: 'creayemprende',
      permisos: ['creayemprende']
    };
  }

  // 4. Jurados de Crea y Emprende
  const credencialCYE = descomponerCredencialCYE ? descomponerCredencialCYE(emailLower) : null;
  if (credencialCYE || baseUser.modulo === 'creayemprende') {
    const padron = getJuradoCYEPorCorreo ? getJuradoCYEPorCorreo(emailLower) : null;
    const cat = credencialCYE?.categoria || padron?.categoria || baseUser.categoriaCYE || 'A';
    const grupo = Number(baseUser.grupo || credencialCYE?.grupo || padron?.grupo) || 1;
    const nombre = padron?.nombreCompleto || baseUser.nombreCompleto || baseUser.nombre || '';
    return {
      ...baseUser,
      rol: 'jurado',
      modulo: 'creayemprende',
      categoriaCYE: cat,
      grupo,
      numeroJurado: Number(baseUser.numeroCredencial || credencialCYE?.numeroCredencial || padron?.numeroCredencial) || 1,
      nombre,
      dni: padron?.dni || baseUser.dni || '',
      cargo: baseUser.cargo || `Jurado calificador — Crea y Emprende (Cat. ${cat} - Grupo ${grupo})`,
      permisos: ['creayemprende']
    };
  }

  // 5. Jurados de Juegos Florales
  const juradoInfo = construirBloqueJurado ? construirBloqueJurado(emailLower) : null;
  if (juradoInfo) {
    const baseNombreIsPlaceholder = baseUser.nombre && baseUser.nombre.toUpperCase().startsWith('JURADO');
    const realNombre =
      juradoInfo.nombreCompleto &&
      juradoInfo.nombreCompleto.trim() !== '' &&
      !juradoInfo.nombreCompleto.toUpperCase().startsWith('JURADO')
        ? juradoInfo.nombreCompleto
        : baseNombreIsPlaceholder
        ? juradoInfo.nombreCompleto || baseUser.nombre
        : baseUser.nombre;
    const realDni =
      juradoInfo.dni && juradoInfo.dni.trim() !== ''
        ? juradoInfo.dni
        : baseUser.dni || '';
    const baseCargoIsPlaceholder =
      baseUser.cargo && baseUser.cargo.toUpperCase().startsWith('JURADO CALIFICADOR N.°');
    const realCargo =
      juradoInfo.cargo &&
      juradoInfo.cargo.trim() !== '' &&
      !juradoInfo.cargo.toUpperCase().startsWith('JURADO CALIFICADOR N.°')
        ? juradoInfo.cargo
        : baseCargoIsPlaceholder
        ? juradoInfo.cargo || baseUser.cargo
        : baseUser.cargo || '';

    return {
      ...baseUser,
      rol: 'jurado',
      nombre: realNombre,
      dni: realDni,
      cargo: realCargo,
      numeroJurado: juradoInfo.numeroJurado || baseUser.numeroJurado || 1,
      disciplinaId: juradoInfo.disciplinaId || baseUser.disciplinaId,
      celular: juradoInfo.celular || baseUser.celular || '',
      permisos: ['juegosflorales']
    };
  }

  return {
    ...baseUser,
    permisos: Array.isArray(baseUser.permisos) ? baseUser.permisos : []
  };
}

export const actorContext = new AsyncLocalStorage<Actor>();

export function actorActual(): Actor {
  const store = actorContext.getStore();
  if (!store) {
    throw new Error('No hay actor identificado en el contexto actual de ejecución.');
  }
  return store;
}

export async function resolverActorPorEmail(email: string): Promise<Actor> {
  const db = obtenerFirestore();
  const auth = obtenerAuth();
  const cleanEmail = email.trim().toLowerCase();

  let uid = '';
  try {
    const userRecord = await auth.getUserByEmail(cleanEmail);
    uid = userRecord.uid;
  } catch {
    // Si no existe en Auth pero existe en Firestore
  }

  let firestoreData: any = null;
  if (uid) {
    const snap = await db.collection('usuarios').doc(uid).get();
    if (snap.exists) firestoreData = snap.data();
  }

  if (!firestoreData) {
    const snap = await db.collection('usuarios').where('email', '==', cleanEmail).limit(1).get();
    if (!snap.empty) {
      uid = snap.docs[0]!.id;
      firestoreData = snap.docs[0]!.data();
    }
  }

  const baseUser = {
    uid: uid || 'actor-mcp',
    email: cleanEmail,
    nombre: firestoreData?.nombre || firestoreData?.nombreCompleto || 'Especialista AGEBATP',
    rol: firestoreData?.rol || 'personal',
    cargo: firestoreData?.cargo || '',
    telefono: firestoreData?.telefono || '',
    dni: firestoreData?.dni || '',
    staffId: firestoreData?.staffId !== undefined ? Number(firestoreData.staffId) : undefined,
    institucionId: firestoreData?.institucionId,
    institucionTipo: firestoreData?.institucionTipo,
    modulo: firestoreData?.modulo,
    soloModulo: firestoreData?.soloModulo,
    categoria: firestoreData?.categoria,
    numeroJurado: firestoreData?.numeroJurado,
    disciplinaId: firestoreData?.disciplinaId,
    permisos: firestoreData?.permisos || []
  };

  return enriquecerUsuarioConInfoJurado(normalizarTimestamps(baseUser));
}
