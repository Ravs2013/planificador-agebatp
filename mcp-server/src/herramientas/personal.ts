import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, obtenerAuth, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
import { ahoraEnLima, hoyEnLimaStr } from '../nucleo/fechas.js';

export function registrarHerramientasPersonal(servidor: McpServer) {
  // 1. personal_listar
  definirHerramienta(
    servidor,
    'personal_listar',
    'Lista el equipo de especialistas y personal de AGEBATP registrado en el sistema.',
    'personal:leer',
    false,
    {
      soloActivos: z.boolean().default(true),
      programa: z.enum(['EBA', 'ETP', 'TODOS']).default('TODOS'),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('usuarios').get();
      let usuarios = snap.docs.map(d => ({ uid: d.id, ...normalizarTimestamps(d.data()) }));

      // Filtrar por roles de personal de UGEL
      const rolesStaff = new Set(['personal', 'jefatura', 'admin']);
      usuarios = usuarios.filter(u => rolesStaff.has(u.rol));

      if (args.soloActivos) {
        usuarios = usuarios.filter(u => u.activo !== false);
      }
      if (args.programa !== 'TODOS') {
        usuarios = usuarios.filter(u => (u.programa === args.programa) || (u.cargo && u.cargo.includes(args.programa)));
      }

      return paginarArreglo(usuarios, { limite: args.limite, cursor: args.cursor }, u => u.uid);
    }
  );

  // 2. personal_obtener
  definirHerramienta(
    servidor,
    'personal_obtener',
    'Obtiene la ficha de un especialista o miembro del personal por su UID o correo electronico.',
    'personal:leer',
    false,
    {
      identificador: z.string().min(1, 'UID o correo requerido')
    },
    async (args) => {
      let docRef = obtenerFirestore().collection('usuarios').doc(args.identificador);
      let snap = await docRef.get();

      if (!snap.exists) {
        // Buscar por email
        const q = await obtenerFirestore().collection('usuarios').where('email', '==', args.identificador.toLowerCase()).limit(1).get();
        if (q.empty) {
          throw new ErrorNegocio('NO_ENCONTRADO', `Personal ${args.identificador} no encontrado.`);
        }
        snap = q.docs[0];
      }

      const usuario = { uid: snap.id, ...normalizarTimestamps(snap.data()) };

      // Contar actividades asignadas
      const actsSnap = await obtenerFirestore().collection('actividades').get();
      const actividades = actsSnap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter((a: any) => {
          const asignados = Array.isArray(a.assigned) ? a.assigned.map(String) : [];
          return asignados.includes(usuario.uid) || asignados.includes(String(usuario.staffId || ''));
        });

      return {
        personal: usuario,
        totalActividadesAsignadas: actividades.length,
        actividadesPendientes: actividades.filter((a: any) => (a.estado ?? a.status) !== 'completada').length
      };
    }
  );

  // 3. personal_carga_trabajo
  definirHerramienta(
    servidor,
    'personal_carga_trabajo',
    'Calcula la carga de trabajo y rendimiento de los especialistas basada en actividades asignadas.',
    'personal:leer',
    false,
    {
      personalId: z.string().optional(),
      mes: z.string().regex(/^\d{4}-\d{2}$/).optional()
    },
    async (args) => {
      const uSnap = await obtenerFirestore().collection('usuarios').get();
      const staffList = uSnap.docs
        .map(d => ({ uid: d.id, ...d.data() }))
        .filter((u: any) => ['personal', 'jefatura', 'admin'].includes(u.rol));

      const actSnap = await obtenerFirestore().collection('actividades').get();
      let actividades = actSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      if (args.mes) {
        actividades = actividades.filter((a: any) => typeof a.date === 'string' && a.date.startsWith(args.mes!));
      }

      const hoyLima = hoyEnLimaStr();
      const cargas: Record<string, any> = {};

      staffList.forEach((s: any) => {
        cargas[s.uid] = {
          uid: s.uid,
          nombre: s.nombre || s.email,
          cargo: s.cargo || 'Especialista',
          totalAsignadas: 0,
          completadas: 0,
          pendientes: 0,
          vencidas: 0,
          progresoPromedio: 0
        };
      });

      let sumProgreso = 0;
      actividades.forEach((a: any) => {
        const asignados: string[] = Array.isArray(a.assigned) ? a.assigned.map(String) : [];
        const estado = a.estado ?? a.status ?? 'pendiente';
        const progreso = Number(a.progreso ?? a.progress ?? 0);
        const vencida = estado !== 'completada' && a.date && a.date < hoyLima;

        asignados.forEach(idEsp => {
          if (cargas[idEsp]) {
            cargas[idEsp].totalAsignadas++;
            if (estado === 'completada') cargas[idEsp].completadas++;
            else cargas[idEsp].pendientes++;
            if (vencida) cargas[idEsp].vencidas++;
            sumProgreso += progreso;
          }
        });
      });

      const resultado = Object.values(cargas);
      resultado.forEach(c => {
        if (c.totalAsignadas > 0) {
          c.tasaCumplimiento = Math.round((c.completadas / c.totalAsignadas) * 100);
        } else {
          c.tasaCumplimiento = 100;
        }
      });

      if (args.personalId) {
        const individual = cargas[args.personalId];
        if (!individual) throw new ErrorNegocio('NO_ENCONTRADO', `Especialista ${args.personalId} no encontrado.`);
        return individual;
      }

      return {
        mesFiltro: args.mes || 'general',
        totalEspecialistas: resultado.length,
        resumenCarga: resultado
      };
    }
  );

  // 4. personal_crear
  definirHerramienta(
    servidor,
    'personal_crear',
    'Crea un nuevo especialista tanto en Firebase Auth como en la coleccion usuarios de Firestore.',
    'personal:escribir',
    false,
    {
      email: z.string().email(),
      nombre: z.string().min(3),
      dni: z.string().length(8, 'DNI de 8 digitos'),
      cargo: z.string().min(3),
      telefono: z.string().optional(),
      programa: z.enum(['EBA', 'ETP']).optional(),
      passwordInicial: z.string().min(6).optional()
    },
    async (args) => {
      // Verificar si el correo ya existe
      const q = await obtenerFirestore().collection('usuarios').where('email', '==', args.email.toLowerCase()).get();
      if (!q.empty) {
        throw new ErrorNegocio('CONFLICTO', `El usuario con correo ${args.email} ya existe en Firestore.`);
      }

      const auth = obtenerAuth();
      let userRecord;
      const pass = args.passwordInicial || `Ugel03.${args.dni}`;

      try {
        userRecord = await auth.createUser({
          email: args.email.toLowerCase(),
          password: pass,
          displayName: args.nombre,
          disabled: false
        });
      } catch (err: any) {
        if (err.code === 'auth/email-already-exists') {
          userRecord = await auth.getUserByEmail(args.email.toLowerCase());
        } else {
          throw new ErrorNegocio('ERROR_EXTERNO', `Error al crear usuario en Firebase Auth: ${err.message}`);
        }
      }

      const uid = userRecord.uid;
      const userData: Record<string, any> = {
        uid,
        email: args.email.toLowerCase(),
        nombre: args.nombre,
        dni: args.dni,
        cargo: args.cargo,
        rol: 'personal',
        activo: true,
        debeCambiarPassword: true,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };
      if (args.telefono) userData.telefono = args.telefono;
      if (args.programa) userData.programa = args.programa;

      await obtenerFirestore().collection('usuarios').doc(uid).set(userData);

      return {
        mensaje: 'Personal creado exitosamente en Auth y Firestore.',
        uid,
        email: args.email,
        claveInicial: pass
      };
    }
  );

  // 5. personal_actualizar
  definirHerramienta(
    servidor,
    'personal_actualizar',
    'Actualiza la informacion de perfil de un especialista.',
    'personal:escribir',
    false,
    {
      uid: z.string().min(1),
      datos: z.object({
        nombre: z.string().min(3).optional(),
        cargo: z.string().min(3).optional(),
        dni: z.string().length(8).optional(),
        telefono: z.string().optional(),
        programa: z.enum(['EBA', 'ETP']).optional(),
        activo: z.boolean().optional()
      })
    },
    async (args) => {
      const ref = obtenerFirestore().collection('usuarios').doc(args.uid);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Usuario ${args.uid} no existe.`);

      const patch: Record<string, any> = {
        ...args.datos,
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.update(patch);

      if (args.datos.nombre) {
        try {
          await obtenerAuth().updateUser(args.uid, { displayName: args.datos.nombre });
        } catch {
          // Ignorar error si no es posible actualizar auth
        }
      }

      return {
        mensaje: `Usuario ${args.uid} actualizado con exito.`,
        campos: Object.keys(args.datos)
      };
    }
  );

  // 6. personal_desactivar
  definirHerramienta(
    servidor,
    'personal_desactivar',
    'Desactiva el acceso de un especialista en Firebase Auth y marca activo=false en Firestore.',
    'personal:escribir',
    false,
    {
      uid: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args) => {
      const ref = obtenerFirestore().collection('usuarios').doc(args.uid);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Usuario ${args.uid} no existe.`);

      await ref.update({
        activo: false,
        motivoDesactivacion: args.motivo || 'Desactivado por administrador',
        desactivadoEn: ahoraEnLima().toISOString(),
        updatedAt: FieldValue.serverTimestamp()
      });

      try {
        await obtenerAuth().updateUser(args.uid, { disabled: true });
      } catch (err: any) {
        // En caso de que no exista en Auth
      }

      return {
        mensaje: `Acceso desactivado para el usuario ${args.uid}.`
      };
    }
  );

  // 7. personal_eliminar
  definirHerramienta(
    servidor,
    'personal_eliminar',
    'Elimina un especialista de Firestore enviandolo a la papelera y deshabilitando su cuenta en Auth.',
    'personal:eliminar',
    true, // Requiere confirmacion
    {
      uid: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('usuarios').doc(args.uid);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Usuario ${args.uid} no existe.`);

      const idPapelera = await enviarAPapelera('usuarios', args.uid, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      try {
        await obtenerAuth().updateUser(args.uid, { disabled: true });
      } catch {
        // continuar
      }

      return {
        mensaje: `Usuario ${args.uid} eliminado y respaldado en papelera.`,
        idPapelera
      };
    }
  );

  // 8. personal_reasignar_actividades
  definirHerramienta(
    servidor,
    'personal_reasignar_actividades',
    'Reasigna de forma masiva todas las actividades de un especialista a otro.',
    'actividades:escribir',
    false,
    {
      personalOrigenId: z.string().min(1),
      personalDestinoId: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').get();
      const batch = obtenerFirestore().batch();
      let reasignadas = 0;

      snap.docs.forEach(d => {
        const data = d.data();
        const asignados: string[] = Array.isArray(data.assigned) ? data.assigned.map(String) : [];
        if (asignados.includes(args.personalOrigenId)) {
          const nuevos = asignados.filter(id => id !== args.personalOrigenId);
          if (!nuevos.includes(args.personalDestinoId)) {
            nuevos.push(args.personalDestinoId);
          }
          batch.update(d.ref, {
            assigned: nuevos,
            asignados: nuevos,
            updatedAt: FieldValue.serverTimestamp()
          });
          reasignadas++;
        }
      });

      if (reasignadas > 0) {
        await batch.commit();
      }

      return {
        mensaje: `Se reasignaron ${reasignadas} actividades del especialista ${args.personalOrigenId} al especialista ${args.personalDestinoId}.`,
        totalReasignadas: reasignadas
      };
    }
  );

  // 9. usuario_listar
  definirHerramienta(
    servidor,
    'usuario_listar',
    'Lista las cuentas de usuario registradas en el sistema con filtro por rol.',
    'usuarios:leer',
    false,
    {
      rol: z.enum(['admin', 'jefatura', 'personal', 'director', 'jurado', 'publico', 'TODOS']).default('TODOS'),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('usuarios').get();
      let lista = snap.docs.map(d => ({ uid: d.id, ...aObjetoPlano(d.data()) }));

      if (args.rol !== 'TODOS') {
        lista = lista.filter(u => u.rol === args.rol);
      }

      return paginarArreglo(lista, { limite: args.limite, cursor: args.cursor }, u => u.uid);
    }
  );

  // 10. usuario_cambiar_rol
  definirHerramienta(
    servidor,
    'usuario_cambiar_rol',
    'Modifica el rol de un usuario del sistema (admin, jefatura, personal, director, jurado, publico).',
    'usuarios:escribir',
    false,
    {
      uid: z.string().min(1),
      nuevoRol: z.enum(['admin', 'jefatura', 'personal', 'director', 'jurado', 'publico'])
    },
    async (args) => {
      const ref = obtenerFirestore().collection('usuarios').doc(args.uid);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Usuario ${args.uid} no existe.`);

      const rolAnterior = snap.data()!.rol;
      await ref.update({
        rol: args.nuevoRol,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Rol de usuario ${args.uid} modificado exitosamente.`,
        rolAnterior,
        nuevoRol: args.nuevoRol
      };
    }
  );

  // 11. usuario_restablecer_acceso
  definirHerramienta(
    servidor,
    'usuario_restablecer_acceso',
    'Genera un enlace o restablece la contrasena de acceso para un usuario en Firebase Auth.',
    'usuarios:escribir',
    false,
    {
      email: z.string().email()
    },
    async (args) => {
      const link = await obtenerAuth().generatePasswordResetLink(args.email.toLowerCase());
      return {
        mensaje: 'Enlace de restablecimiento generado correctamente.',
        email: args.email,
        enlaceRestablecimiento: link
      };
    }
  );
}
