import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { obtenerConfig } from '../config.js';
import { inicializarFirebase, obtenerFirestore } from '../firebase/admin.js';
import { ahoraEnLima, hoyEnLimaStr, horaEnLimaStr, calcularSemanaISO, calcularSLAActividad } from '../nucleo/fechas.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { generarTokenConfirmacion } from '../nucleo/confirmacion.js';
import { restaurarDePapelera } from '../nucleo/papelera.js';
import { enmascararDni, enmascararCelular, enmascararCorreo } from '../nucleo/enmascarar.js';
import { ErrorNegocio } from '../nucleo/errores.js';

// Importación de constantes del repositorio
// @ts-ignore
import { priorityConfig, statusConfig, typeConfig, ESPECIALISTAS_MONITOREO, JEFATURA_AGEBATP } from '../../../src/data/constants.js';
// @ts-ignore
import { PERSONAL_ESINAD, CAT_LABEL } from '../../../src/utils/esinadHelpers.js';
// @ts-ignore
import { FICHA_GESTION_ITEMS } from '../../../src/data/fichaGestionItems.js';
// @ts-ignore
import { ANTECEDENTES_2026, ANALISIS_BOILERPLATE_2026 } from '../../../src/data/antecedentes2026.js';

export function registrarHerramientasSistema(servidor: McpServer) {
  const config = obtenerConfig();

  // 1. sistema_estado [L] (todos)
  definirHerramienta(servidor, {
    nombre: 'sistema_estado',
    titulo: 'Estado General del Sistema y Conexión',
    descripcion:
      'Devuelve la fecha, hora y semana ISO actuales en Lima, el entorno (EMULADOR o PRODUCCIÓN), modo solo lectura, actor actual, estado de integraciones y conteo total de documentos por colección.',
    marcas: ['L'],
    capacidad: 'planificador_leer',
    entrada: {},
    ejecutar: async (_args, { actor }) => {
      const { esEmulador } = inicializarFirebase();
      const db = obtenerFirestore();

      const colecciones = [
        'actividades',
        'usuarios',
        'directorioCeba',
        'directorioCetpro',
        'monitoreoDocenteEba',
        'monitoreoDocenteEtp',
        'monitoreoDirectorEba',
        'monitoreoDirectorEtp',
        'informesMonitoreo',
        'esinadSemanas',
        'reclamaciones',
        'mcpAuditoria',
        'mcpPapelera'
      ];

      const conteos: Record<string, number> = {};
      await Promise.all(
        colecciones.map(async (col) => {
          try {
            const countSnap = await db.collection(col).count().get();
            conteos[col] = countSnap.data().count;
          } catch {
            conteos[col] = -1;
          }
        })
      );

      const ahora = ahoraEnLima();
      const hoyStr = hoyEnLimaStr(ahora);
      const horaStr = horaEnLimaStr(ahora);
      const semanaStr = calcularSemanaISO(ahora);

      const resumen = [
        `=== ESTADO DEL SISTEMA AGEBATP (UGEL 03) ===`,
        `Fecha en Lima: ${hoyStr} ${horaStr}`,
        `Semana ISO: ${semanaStr}`,
        `Ambiente: ${esEmulador ? 'EMULADOR LOCAL' : 'PRODUCCIÓN (FIRESTORE CLOUD)'}`,
        `Modo Solo Lectura: ${config.soloLectura ? 'ACTIVADO (Escrituras bloqueadas)' : 'DESACTIVADO (Escrituras permitidas)'}`,
        `Actor: ${actor.nombre} (${actor.rol}) [${actor.email}]`,
        `Perfil Activo: ${config.perfil}`,
        `Integraciones: n8n=${config.n8nBaseUrl ? 'Configurado' : 'No configurado'}, IA=${config.iaProveedor}, Subidas=${config.subidasModo}`,
        `Colecciones Principales: Actividades=${conteos.actividades || 0}, Docentes EBA=${conteos.monitoreoDocenteEba || 0}, Docentes ETP=${conteos.monitoreoDocenteEtp || 0}, Informes=${conteos.informesMonitoreo || 0}, CEBAs=${conteos.directorioCeba || 0}, CETPROs=${conteos.directorioCetpro || 0}`
      ].join('\n');

      return {
        resumen,
        fecha: hoyStr,
        hora: horaStr,
        semanaIso: semanaStr,
        ambiente: esEmulador ? 'EMULADOR' : 'PRODUCCION',
        soloLectura: config.soloLectura,
        actor: {
          uid: actor.uid,
          nombre: actor.nombre,
          rol: actor.rol,
          email: actor.email,
          permisos: actor.permisos
        },
        perfil: config.perfil,
        integraciones: {
          n8n: Boolean(config.n8nBaseUrl),
          iaProveedor: config.iaProveedor,
          subidasModo: config.subidasModo
        },
        documentosPorColeccion: conteos
      };
    }
  });

  // 2. sistema_quien_soy [L] (todos)
  definirHerramienta(servidor, {
    nombre: 'sistema_quien_soy',
    titulo: 'Identidad y Capacidades del Actor',
    descripcion:
      'Devuelve el usuario identificado en la sesión actual, su rol enriquecido, institución asignada, capacidades autorizadas y denegadas.',
    marcas: ['L'],
    capacidad: 'planificador_leer',
    entrada: {},
    ejecutar: async (_args, { actor }) => {
      const capacidadesTodas = [
        'planificador_leer',
        'actividad_escribir',
        'actividad_eliminar',
        'personal_escribir',
        'personal_reasignar',
        'esinad_gestionar',
        'esinad_eliminar',
        'produccion_registrar',
        'produccion_acumulado_editar',
        'monitoreo_leer',
        'monitoreo_escribir',
        'informe_gestionar',
        'informe_eliminar',
        'directorio_leer',
        'directorio_editar',
        'directorio_administrar',
        'reclamaciones_administrar',
        'concursos_leer',
        'concursos_sortear',
        'concursos_reabrir',
        'auditoria_leer',
        'sistema_administrar'
      ];

      const autorizadas: string[] = [];
      const denegadas: string[] = [];

      for (const cap of capacidadesTodas) {
        try {
          // Evaluar sin contexto restrictivo
          if (actor.rol === 'admin') autorizadas.push(cap);
          else if (actor.rol === 'jefatura') {
            if (['personal_escribir', 'reclamaciones_administrar', 'sistema_administrar'].includes(cap)) denegadas.push(cap);
            else autorizadas.push(cap);
          } else if (actor.rol === 'personal') {
            if (['planificador_leer', 'actividad_escribir', 'actividad_eliminar', 'esinad_gestionar', 'produccion_registrar', 'monitoreo_leer', 'informe_gestionar', 'informe_eliminar', 'directorio_leer', 'concursos_leer'].includes(cap)) autorizadas.push(cap);
            else denegadas.push(cap);
          } else if (actor.rol === 'director') {
            if (['directorio_leer', 'directorio_editar'].includes(cap)) autorizadas.push(cap + ' (solo su IE)');
            else denegadas.push(cap);
          } else if (actor.rol === 'jurado') {
            if (cap === 'concursos_leer') autorizadas.push(cap + ' (su concurso)');
            else denegadas.push(cap);
          } else {
            denegadas.push(cap);
          }
        } catch {
          denegadas.push(cap);
        }
      }

      return {
        actor,
        capacidadesAutorizadas: autorizadas,
        capacidadesDenegadas: denegadas
      };
    }
  });

  // 3. sistema_catalogos [L]
  definirHerramienta(servidor, {
    nombre: 'sistema_catalogos',
    titulo: 'Catálogos Institucionales y Constantes',
    descripcion:
      'Devuelve los catálogos del sistema: typeConfig, priorityConfig, statusConfig, roles, programas, especialistas de monitoreo, jefatura, personal E-SINAD, antecedentes 2026 e ítems de gestión.',
    marcas: ['L'],
    capacidad: 'planificador_leer',
    entrada: {
      seccion: z
        .enum(['todos', 'actividades', 'personal', 'monitoreo', 'directorio', 'legal'])
        .default('todos')
        .describe('Sección específica a consultar')
    },
    ejecutar: async (args) => {
      const sec = args.seccion;
      const res: Record<string, any> = {};

      if (sec === 'todos' || sec === 'actividades') {
        res.actividades = {
          typeConfig,
          priorityConfig,
          statusConfig
        };
      }

      if (sec === 'todos' || sec === 'personal') {
        res.personal = {
          especialistasMonitoreo: (ESPECIALISTAS_MONITOREO || []).map((e: any) => ({
            id: e.id,
            nombre: e.nombre,
            cargo: e.cargo,
            programa: e.programa,
            institucionTipo: e.institucionTipo
          })),
          jefatura: JEFATURA_AGEBATP,
          personalEsinad: PERSONAL_ESINAD
        };
      }

      if (sec === 'todos' || sec === 'monitoreo') {
        res.monitoreo = {
          categoriasEsinad: CAT_LABEL,
          fichaGestionItemsConteo: Array.isArray(FICHA_GESTION_ITEMS) ? FICHA_GESTION_ITEMS.length : 0
        };
      }

      if (sec === 'todos' || sec === 'legal') {
        res.legal = {
          antecedentes2026: ANTECEDENTES_2026,
          analisisBoilerplate: ANALISIS_BOILERPLATE_2026
        };
      }

      return res;
    }
  });

  // 4. sistema_buscar_global [L]
  definirHerramienta(servidor, {
    nombre: 'sistema_buscar_global',
    titulo: 'Búsqueda Global en Todas las Colecciones',
    descripcion:
      'Busca un término de texto en actividades, directorio CEBA/CETPRO, personal nominal, informes y expedientes.',
    marcas: ['L'],
    capacidad: 'planificador_leer',
    entrada: {
      consulta: z.string().min(2).describe('Texto a buscar (mínimo 2 caracteres)'),
      limitePorColeccion: z.number().int().min(1).max(20).default(5)
    },
    ejecutar: async (args) => {
      const q = args.consulta.trim().toLowerCase();
      const lim = args.limitePorColeccion;
      const db = obtenerFirestore();

      const [actSnap, cebaSnap, cetproSnap, infSnap, sinadSnap] = await Promise.all([
        db.collection('actividades').limit(150).get(),
        db.collection('directorioCeba').limit(150).get(),
        db.collection('directorioCetpro').limit(150).get(),
        db.collection('informesMonitoreo').limit(150).get(),
        db.collection('esinadSemanas').limit(50).get()
      ]);

      const actividades = actSnap.docs
        .map((d) => ({ id: d.id, ...normalizarTimestamps(d.data()) }))
        .filter((a: any) =>
          String(a.title || '').toLowerCase().includes(q) ||
          String(a.description || '').toLowerCase().includes(q) ||
          String(a.location || '').toLowerCase().includes(q)
        )
        .slice(0, lim)
        .map((a: any) => ({
          id: a.id,
          tipo: 'actividad',
          titulo: a.title,
          fecha: a.date,
          herramientaSugerida: 'actividad_obtener'
        }));

      const directorioCeba = cebaSnap.docs
        .map((d) => ({ id: d.id, ...normalizarTimestamps(d.data()) }))
        .filter((c: any) =>
          String(c.nombre || '').toLowerCase().includes(q) ||
          String(c.codigoModularAvanzado || '').toLowerCase().includes(q) ||
          String(c.dni || '').toLowerCase().includes(q) ||
          String(c.directorNombreCompleto || '').toLowerCase().includes(q)
        )
        .slice(0, lim)
        .map((c: any) => ({
          id: c.id,
          tipo: 'CEBA',
          nombre: c.nombre,
          distrito: c.distrito,
          herramientaSugerida: 'directorio_obtener'
        }));

      const directorioCetpro = cetproSnap.docs
        .map((d) => ({ id: d.id, ...normalizarTimestamps(d.data()) }))
        .filter((c: any) =>
          String(c.nombre || '').toLowerCase().includes(q) ||
          String(c.codigoModular || '').toLowerCase().includes(q) ||
          String(c.dni || '').toLowerCase().includes(q)
        )
        .slice(0, lim)
        .map((c: any) => ({
          id: c.id,
          tipo: 'CETPRO',
          nombre: c.nombre,
          distrito: c.distrito,
          herramientaSugerida: 'directorio_obtener'
        }));

      const informes = infSnap.docs
        .map((d) => ({ id: d.id, ...normalizarTimestamps(d.data()) }))
        .filter((inf: any) =>
          String(inf.institucionNombre || '').toLowerCase().includes(q) ||
          String(inf.especialistaNombre || '').toLowerCase().includes(q) ||
          String(inf.id || '').toLowerCase().includes(q)
        )
        .slice(0, lim)
        .map((inf: any) => ({
          id: inf.id,
          tipo: 'informe',
          institucion: inf.institucionNombre,
          especialista: inf.especialistaNombre,
          estado: inf.estado,
          herramientaSugerida: 'informe_obtener'
        }));

      return {
        consulta: args.consulta,
        totalEncontrados:
          actividades.length + directorioCeba.length + directorioCetpro.length + informes.length,
        resultados: {
          actividades,
          directorioCeba,
          directorioCetpro,
          informes
        }
      };
    }
  });

  // 5. sistema_alertas [L]
  definirHerramienta(servidor, {
    nombre: 'sistema_alertas',
    titulo: 'Panel de Alertas y Semáforos en Tiempo Real',
    descripcion:
      'Detecta actividades vencidas o en SLA crítico, por vencer en N días, actividades sin personal asignado, informes en borrador estancados e inconsistencias.',
    marcas: ['L'],
    capacidad: 'planificador_leer',
    entrada: {
      diasAnticipacion: z.number().int().min(1).max(30).default(3).describe('Días para considerar por vencer'),
      limite: z.number().int().default(50)
    },
    ejecutar: async (args) => {
      const db = obtenerFirestore();
      const hoyStr = hoyEnLimaStr();
      const limiteVencer = new Date(Date.now() + args.diasAnticipacion * 86400000)
        .toISOString()
        .slice(0, 10);

      const [actSnap, infSnap, cebaSnap] = await Promise.all([
        db.collection('actividades').where('status', '!=', 'completado').get(),
        db.collection('informesMonitoreo').where('estado', '==', 'borrador').get(),
        db.collection('directorioCeba').where('fichaPendiente', '==', true).get()
      ]);

      const actividadesCriticas: any[] = [];
      const actividadesPorVencer: any[] = [];
      const actividadesSinAsignar: any[] = [];

      actSnap.docs.forEach((d) => {
        const act = { id: d.id, ...normalizarTimestamps(d.data()) } as any;
        const sla = calcularSLAActividad(act.endDate || act.date, act.progress || 0);

        if (sla.estado === 'danger') {
          actividadesCriticas.push({
            id: act.id,
            titulo: act.title,
            fechaFin: act.endDate || act.date,
            horasRetraso: sla.horasRetraso,
            asignados: act.assigned || []
          });
        } else if (act.date >= hoyStr && act.date <= limiteVencer) {
          actividadesPorVencer.push({
            id: act.id,
            titulo: act.title,
            fecha: act.date,
            progreso: act.progress || 0
          });
        }

        if (!act.assigned || act.assigned.length === 0) {
          actividadesSinAsignar.push({
            id: act.id,
            titulo: act.title,
            fecha: act.date
          });
        }
      });

      const informesEstancados = infSnap.docs.map((d) => {
        const inf = d.data();
        return {
          id: d.id,
          institucion: inf.institucionNombre,
          especialista: inf.especialistaNombre,
          fecha: inf.fecha
        };
      });

      const fichasPendientesDirectorio = cebaSnap.docs.map((d) => ({
        id: d.id,
        nombre: d.data().nombre,
        distrito: d.data().distrito
      }));

      return {
        totalAlertas:
          actividadesCriticas.length +
          actividadesPorVencer.length +
          actividadesSinAsignar.length +
          informesEstancados.length +
          fichasPendientesDirectorio.length,
        actividadesCriticas,
        actividadesPorVencer,
        actividadesSinAsignar,
        informesEstancados,
        fichasPendientesDirectorio
      };
    }
  });

  // 6. sistema_validar_integridad [L] y [D] con corregir (solo admin)
  definirHerramienta(servidor, {
    nombre: 'sistema_validar_integridad',
    titulo: 'Auditor de Integridad Estructural de Firestore',
    descripcion:
      'Examina la base de datos detectando documentos sin campos de orden requeridos por orderBy, desincronización de espejos (progress/progreso, status/estado), fechas ISO faltantes y asignaciones huérfanas.',
    marcas: ['L'],
    capacidad: 'sistema_administrar',
    entrada: {
      corregir: z.boolean().default(false).describe('Aplica correcciones deterministas en Firestore'),
      confirmar: z.boolean().default(false),
      motivo: z.string().optional()
    },
    ejecutar: async (args) => {
      const db = obtenerFirestore();
      const inconsistencias: any[] = [];
      const correcciones: any[] = [];

      const actSnap = await db.collection('actividades').get();
      const batch = db.batch();
      let hayCorrecciones = false;

      actSnap.docs.forEach((docSnap) => {
        const d = docSnap.data();
        const id = docSnap.id;
        const updates: Record<string, any> = {};

        // 1. Campo de orden requerido date
        if (!d.date) {
          inconsistencias.push({ id, coleccion: 'actividades', problema: 'Falta campo date (requerido para orderBy)' });
        }

        // 2. Espejos progreso/progress
        if (d.progress !== d.progreso) {
          const valor = d.progress ?? d.progreso ?? 0;
          inconsistencias.push({ id, coleccion: 'actividades', problema: `Desincronización progreso (${d.progreso}) vs progress (${d.progress})` });
          updates.progress = valor;
          updates.progreso = valor;
        }

        // 3. Espejos status/estado
        if (d.status !== d.estado) {
          const valor = d.status ?? d.estado ?? 'pendiente';
          inconsistencias.push({ id, coleccion: 'actividades', problema: `Desincronización estado (${d.estado}) vs status (${d.status})` });
          updates.status = valor;
          updates.estado = valor;
        }

        // 4. endDate faltante
        if (!d.endDate && d.date) {
          updates.endDate = d.date;
        }

        if (Object.keys(updates).length > 0 && args.corregir && args.confirmar) {
          batch.update(docSnap.ref, updates);
          correcciones.push({ id, coleccion: 'actividades', updates });
          hayCorrecciones = true;
        }
      });

      if (args.corregir && !args.confirmar) {
        const token = generarTokenConfirmacion('sistema_validar_integridad', { corregir: true });
        return {
          requiereConfirmacion: true,
          mensaje: 'Se detectaron inconsistencias para corregir. Para aplicar, invoque con confirmar: true y tokenConfirmacion.',
          inconsistenciasDetectadas: inconsistencias.length,
          tokenConfirmacion: token,
          inconsistencias
        };
      }

      if (hayCorrecciones) {
        await batch.commit();
      }

      return {
        inconsistenciasDetectadas: inconsistencias.length,
        correccionesAplicadas: correcciones.length,
        inconsistencias,
        correcciones
      };
    }
  });

  // 7. auditoria_listar [L] (admin, jefatura)
  definirHerramienta(servidor, {
    nombre: 'auditoria_listar',
    titulo: 'Listar Registro de Auditoría de Operaciones',
    descripcion:
      'Consulta las operaciones registradas en mcpAuditoria con filtros por herramienta, actor, colección y fechas.',
    marcas: ['L'],
    capacidad: 'auditoria_leer',
    entrada: {
      herramienta: z.string().optional().describe('Filtrar por nombre de herramienta'),
      coleccion: z.string().optional().describe('Filtrar por colección afectada'),
      limite: z.number().int().min(1).max(200).default(50),
      cursor: z.string().optional()
    },
    ejecutar: async (args) => {
      const db = obtenerFirestore();
      let query = db.collection('mcpAuditoria').orderBy('en', 'desc').limit(args.limite * 2);

      if (args.herramienta) {
        query = query.where('herramienta', '==', args.herramienta);
      }
      if (args.coleccion) {
        query = query.where('coleccion', '==', args.coleccion);
      }

      const snap = await query.get();
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...normalizarTimestamps(d.data())
      }));

      return paginarArreglo(items, { limite: args.limite, cursor: args.cursor });
    }
  });

  // 8. papelera_listar [L] (solo admin)
  definirHerramienta(servidor, {
    nombre: 'papelera_listar',
    titulo: 'Listar Documentos en Papelera de Reciclaje',
    descripcion:
      'Muestra los documentos enviados a la papelera (mcpPapelera) antes de su eliminación, con fecha y motivo.',
    marcas: ['L'],
    capacidad: 'sistema_administrar',
    entrada: {
      coleccion: z.string().optional().describe('Filtrar por colección'),
      soloNoRestaurados: z.boolean().default(true),
      limite: z.number().int().min(1).max(200).default(50),
      cursor: z.string().optional()
    },
    ejecutar: async (args) => {
      const db = obtenerFirestore();
      let query = db.collection('mcpPapelera').orderBy('eliminadoEn', 'desc').limit(args.limite * 2);

      if (args.coleccion) {
        query = query.where('coleccion', '==', args.coleccion);
      }
      if (args.soloNoRestaurados) {
        query = query.where('restaurado', '==', false);
      }

      const snap = await query.get();
      const items = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          coleccion: data.coleccion,
          idDoc: data.idDoc,
          ruta: data.ruta,
          motivo: data.motivo,
          eliminadoPor: data.eliminadoPor,
          eliminadoEn: data.eliminadoEn?.toDate ? data.eliminadoEn.toDate().toISOString() : data.eliminadoEn,
          restaurado: data.restaurado,
          tieneSubcolecciones: Boolean(data.subcolecciones && Object.keys(data.subcolecciones).length > 0)
        };
      });

      return paginarArreglo(items, { limite: args.limite, cursor: args.cursor });
    }
  });

  // 9. papelera_restaurar [W] (solo admin)
  definirHerramienta(servidor, {
    nombre: 'papelera_restaurar',
    titulo: 'Restaurar Documento desde la Papelera',
    descripcion:
      'Restaura un documento eliminado y sus subcolecciones desde mcpPapelera hacia su colección de origen.',
    marcas: ['W'],
    capacidad: 'sistema_administrar',
    entrada: {
      idPapelera: z.string().describe('ID del registro en mcpPapelera (ej. actividades__ACT-123__1700000000000)'),
      sobrescribir: z.boolean().default(false).describe('Sobrescribe si el documento ya volvió a existir')
    },
    ejecutar: async (args, { actor }) => {
      const res = await restaurarDePapelera(args.idPapelera, actor, args.sobrescribir);
      return {
        mensaje: `Documento '${res.idDoc}' de la colección '${res.coleccion}' restaurado exitosamente.`,
        coleccion: res.coleccion,
        idDoc: res.idDoc
      };
    }
  });

  // 10. papelera_purgar [D] (solo admin)
  definirHerramienta(servidor, {
    nombre: 'papelera_purgar',
    titulo: 'Purgar Registros Antiguos de la Papelera',
    descripcion:
      'Elimina definitivamente los registros de la papelera con más de N días de antigüedad (por defecto 30 días).',
    marcas: ['D'],
    capacidad: 'sistema_administrar',
    entrada: {
      diasAntiguedad: z.number().int().min(1).default(30),
      confirmar: z.boolean().default(false),
      motivo: z.string().optional(),
      tokenConfirmacion: z.string().optional()
    },
    ejecutar: async (args) => {
      const db = obtenerFirestore();
      const limiteEpoch = Date.now() - args.diasAntiguedad * 86400000;
      const snap = await db.collection('mcpPapelera').get();

      const candidatos = snap.docs.filter((d) => {
        const elEpoch = d.data().eliminadoEn?.toMillis ? d.data().eliminadoEn.toMillis() : 0;
        return elEpoch > 0 && elEpoch < limiteEpoch;
      });

      if (!args.confirmar) {
        const token = generarTokenConfirmacion('papelera_purgar', { diasAntiguedad: args.diasAntiguedad });
        return {
          requiereConfirmacion: true,
          vistaPrevia: {
            diasAntiguedad: args.diasAntiguedad,
            registrosAEliminar: candidatos.length,
            ids: candidatos.slice(0, 10).map((d) => d.id)
          },
          tokenConfirmacion: token
        };
      }

      const batch = db.batch();
      candidatos.forEach((d) => batch.delete(d.ref));
      await batch.commit();

      return {
        mensaje: `Se purgaron definitivamente ${candidatos.length} registros con más de ${args.diasAntiguedad} días de antigüedad.`,
        totalPurgados: candidatos.length
      };
    }
  });
}
