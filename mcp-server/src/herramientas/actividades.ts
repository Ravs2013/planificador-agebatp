import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import { ahoraEnLima, hoyEnLimaStr } from '../nucleo/fechas.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
import { enviarWebhookN8N } from '../integraciones/n8n.js';
import { subirAdjuntoStorage } from '../integraciones/storage.js';
import * as XLSX from 'xlsx';

function normalizarActividad(docId: string, data: any) {
  const progreso = (data.progreso !== undefined && data.progreso !== null)
    ? Number(data.progreso)
    : Number(data.progress ?? 0);
  const estado = data.estado ?? data.status ?? 'pendiente';
  const tipo = data.tipo ?? data.type ?? 'operativa';
  const asignados = Array.isArray(data.assigned) ? data.assigned : (Array.isArray(data.asignados) ? data.asignados : []);

  return {
    ...normalizarTimestamps(data),
    id: docId,
    progress: progreso,
    progreso: progreso,
    status: estado,
    estado: estado,
    type: tipo,
    tipo: tipo,
    assigned: asignados,
    asignados: asignados
  };
}

export function registrarHerramientasActividades(servidor: McpServer) {
  // 1. actividad_listar
  definirHerramienta(
    servidor,
    'actividad_listar',
    'Lista actividades del planificador con filtros opcionales de tipo, estado, mes, especialista y paginacion.',
    'actividades:leer',
    false,
    {
      tipo: z.enum(['estrategica', 'operativa', 'reunion', 'asistencia_tecnica', 'monitoreo', 'gestion']).optional(),
      estado: z.enum(['pendiente', 'en_proceso', 'completada', 'cancelada', 'retrasada']).optional(),
      mes: z.string().regex(/^\d{4}-\d{2}$/, 'Formato YYYY-MM').optional(),
      fechaInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      fechaFin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      personalId: z.union([z.string(), z.number()]).optional(),
      prioridad: z.enum(['alta', 'media', 'baja']).optional(),
      limite: z.number().int().min(1).max(200).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').orderBy('date', 'asc').get();
      let actividades = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      if (args.tipo) {
        actividades = actividades.filter(a => a.tipo === args.tipo || a.type === args.tipo);
      }
      if (args.estado) {
        actividades = actividades.filter(a => a.estado === args.estado || a.status === args.estado);
      }
      if (args.mes) {
        actividades = actividades.filter(a => typeof a.date === 'string' && a.date.startsWith(args.mes!));
      }
      if (args.fechaInicio) {
        actividades = actividades.filter(a => typeof a.date === 'string' && a.date >= args.fechaInicio!);
      }
      if (args.fechaFin) {
        actividades = actividades.filter(a => typeof a.date === 'string' && a.date <= args.fechaFin!);
      }
      if (args.personalId !== undefined) {
        const idBuscado = String(args.personalId);
        actividades = actividades.filter(a => a.assigned.map(String).includes(idBuscado));
      }
      if (args.prioridad) {
        actividades = actividades.filter(a => a.priority === args.prioridad || a.prioridad === args.prioridad);
      }

      const paginado = paginarArreglo(actividades, { limite: args.limite, cursor: args.cursor }, (a) => a.id);
      return paginado;
    }
  );

  // 2. actividad_obtener
  definirHerramienta(
    servidor,
    'actividad_obtener',
    'Obtiene los detalles completos de una actividad por su ID, incluyendo subcoleccion de evidencias.',
    'actividades:leer',
    false,
    {
      id: z.string().min(1, 'ID de actividad requerido')
    },
    async (args) => {
      const docRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await docRef.get();
      if (!snap.exists) {
        throw new ErrorNegocio('NO_ENCONTRADO', `La actividad ${args.id} no existe.`);
      }
      const act = normalizarActividad(snap.id, snap.data());

      // Obtener evidencias
      const evSnap = await docRef.collection('evidencias').orderBy('createdAt', 'desc').get();
      const evidencias = evSnap.docs.map(d => ({
        id: d.id,
        ...normalizarTimestamps(d.data())
      }));

      return {
        actividad: act,
        evidencias,
        totalEvidencias: evidencias.length
      };
    }
  );

  // 3. actividad_crear
  definirHerramienta(
    servidor,
    'actividad_crear',
    'Crea una nueva actividad en el planificador mensual con espejo de campos de progreso y estado.',
    'actividades:escribir',
    false,
    {
      id: z.string().optional(),
      title: z.string().min(3, 'Titulo de actividad requerido'),
      type: z.enum(['estrategica', 'operativa', 'reunion', 'asistencia_tecnica', 'monitoreo', 'gestion']).default('operativa'),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato YYYY-MM-DD'),
      endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      time: z.string().optional(),
      location: z.string().optional(),
      priority: z.enum(['alta', 'media', 'baja']).default('media'),
      assigned: z.array(z.union([z.string(), z.number()])).default([]),
      checklist: z.union([z.array(z.any()), z.record(z.string(), z.any())]).default([]),
      observaciones: z.string().optional()
    },
    async (args, contexto) => {
      const id = args.id || `ACT-${Date.now()}`;
      const docRef = obtenerFirestore().collection('actividades').doc(id);
      const existe = await docRef.get();
      if (existe.exists) {
        throw new ErrorNegocio('CONFLICTO', `Ya existe una actividad con identificador ${id}.`);
      }

      const docData: Record<string, any> = {
        id,
        title: args.title,
        type: args.type,
        tipo: args.type,
        date: args.date,
        location: args.location || '',
        priority: args.priority,
        prioridad: args.priority,
        assigned: args.assigned,
        asignados: args.assigned,
        checklist: args.checklist,
        progress: 0,
        progreso: 0,
        status: 'pendiente',
        estado: 'pendiente',
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };
      if (args.endDate) docData.endDate = args.endDate;
      if (args.time) docData.time = args.time;
      if (args.observaciones) docData.observaciones = args.observaciones;

      await docRef.set(docData);
      return {
        mensaje: 'Actividad creada con exito.',
        id,
        actividad: normalizarActividad(id, docData)
      };
    }
  );

  // 4. actividad_crear_lote
  definirHerramienta(
    servidor,
    'actividad_crear_lote',
    'Crea un lote de hasta 50 actividades en una unica transaccion atómica.',
    'actividades:escribir',
    false,
    {
      actividades: z.array(z.object({
        id: z.string().optional(),
        title: z.string().min(3),
        type: z.enum(['estrategica', 'operativa', 'reunion', 'asistencia_tecnica', 'monitoreo', 'gestion']).default('operativa'),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().optional(),
        time: z.string().optional(),
        location: z.string().optional(),
        priority: z.enum(['alta', 'media', 'baja']).default('media'),
        assigned: z.array(z.union([z.string(), z.number()])).default([]),
        checklist: z.union([z.array(z.any()), z.record(z.string(), z.any())]).default([])
      })).min(1).max(50)
    },
    async (args, contexto) => {
      const batch = obtenerFirestore().batch();
      const creadas: string[] = [];
      const timestamp = FieldValue.serverTimestamp();

      for (let i = 0; i < args.actividades.length; i++) {
        const item = args.actividades[i];
        const id = item.id || `ACT-${Date.now()}-${i}`;
        const ref = obtenerFirestore().collection('actividades').doc(id);
        const data = {
          ...item,
          id,
          tipo: item.type,
          prioridad: item.priority,
          asignados: item.assigned,
          progress: 0,
          progreso: 0,
          status: 'pendiente',
          estado: 'pendiente',
          creadoPor: contexto.actor.email,
          createdAt: timestamp,
          updatedAt: timestamp
        };
        batch.set(ref, data);
        creadas.push(id);
      }

      await batch.commit();
      return {
        mensaje: `Se crearon ${creadas.length} actividades en lote.`,
        ids: creadas
      };
    }
  );

  // 5. actividad_crear_recurrente
  definirHerramienta(
    servidor,
    'actividad_crear_recurrente',
    'Genera actividades recurrentes (semanal, quincenal, mensual) en un rango de fechas.',
    'actividades:escribir',
    false,
    {
      plantilla: z.object({
        title: z.string().min(3),
        type: z.enum(['estrategica', 'operativa', 'reunion', 'asistencia_tecnica', 'monitoreo', 'gestion']).default('operativa'),
        time: z.string().optional(),
        location: z.string().optional(),
        priority: z.enum(['alta', 'media', 'baja']).default('media'),
        assigned: z.array(z.union([z.string(), z.number()])).default([])
      }),
      frecuencia: z.enum(['semanal', 'quincenal', 'mensual']),
      fechaInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      fechaFin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    },
    async (args, contexto) => {
      const fechas: string[] = [];
      const [y1, m1, d1] = args.fechaInicio.split('-').map(Number);
      const [y2, m2, d2] = args.fechaFin.split('-').map(Number);
      let curr = new Date(Date.UTC(y1, m1 - 1, d1, 12, 0, 0));
      const fin = new Date(Date.UTC(y2, m2 - 1, d2, 12, 0, 0));

      while (curr <= fin) {
        fechas.push(curr.toISOString().slice(0, 10));
        if (args.frecuencia === 'semanal') {
          curr.setUTCDate(curr.getUTCDate() + 7);
        } else if (args.frecuencia === 'quincenal') {
          curr.setUTCDate(curr.getUTCDate() + 14);
        } else {
          curr.setUTCMonth(curr.getUTCMonth() + 1);
        }
      }

      if (fechas.length > 50) {
        throw new ErrorNegocio('VALIDACION', `La recurrencia genera ${fechas.length} actividades (maximo permitido: 50).`);
      }

      const batch = obtenerFirestore().batch();
      const creadas: string[] = [];
      const ts = FieldValue.serverTimestamp();

      fechas.forEach((f, idx) => {
        const id = `ACT-REC-${Date.now()}-${idx + 1}`;
        const ref = obtenerFirestore().collection('actividades').doc(id);
        batch.set(ref, {
          ...args.plantilla,
          id,
          date: f,
          tipo: args.plantilla.type,
          prioridad: args.plantilla.priority,
          asignados: args.plantilla.assigned,
          checklist: [],
          progress: 0,
          progreso: 0,
          status: 'pendiente',
          estado: 'pendiente',
          creadoPor: contexto.actor.email,
          createdAt: ts,
          updatedAt: ts
        });
        creadas.push(id);
      });

      await batch.commit();
      return {
        mensaje: `Se crearon ${creadas.length} actividades recurrentes.`,
        fechasGeneradas: fechas,
        ids: creadas
      };
    }
  );

  // 6. actividad_importar_archivo
  definirHerramienta(
    servidor,
    'actividad_importar_archivo',
    'Importa actividades desde un archivo Excel o CSV (base64 o ruta local).',
    'actividades:escribir',
    false,
    {
      archivoBase64: z.string().optional(),
      rutaLocal: z.string().optional()
    },
    async (args, contexto) => {
      let buffer: Buffer;
      if (args.archivoBase64) {
        buffer = Buffer.from(args.archivoBase64, 'base64');
      } else if (args.rutaLocal) {
        const fs = await import('node:fs/promises');
        buffer = await fs.readFile(args.rutaLocal);
      } else {
        throw new ErrorNegocio('VALIDACION', 'Debe proporcionar archivoBase64 o rutaLocal.');
      }

      const wb = XLSX.read(buffer, { type: 'buffer' });
      const primerHoja = wb.SheetNames[0];
      if (!primerHoja) throw new ErrorNegocio('VALIDACION', 'El libro no contiene hojas.');
      const filas: any[] = XLSX.utils.sheet_to_json(wb.Sheets[primerHoja]);

      if (filas.length === 0) throw new ErrorNegocio('VALIDACION', 'El archivo no contiene filas.');
      if (filas.length > 50) throw new ErrorNegocio('VALIDACION', `El archivo contiene ${filas.length} filas (maximo 50).`);

      const batch = obtenerFirestore().batch();
      const creadas: string[] = [];
      const ts = FieldValue.serverTimestamp();

      filas.forEach((f, idx) => {
        const title = f.Titulo || f.title || f.Actividad || f.nombre || `Actividad importada ${idx + 1}`;
        const date = f.Fecha || f.date || hoyCadenaLima();
        const type = f.Tipo || f.type || 'operativa';
        const priority = f.Prioridad || f.priority || 'media';
        const id = `ACT-IMP-${Date.now()}-${idx + 1}`;
        const ref = obtenerFirestore().collection('actividades').doc(id);

        batch.set(ref, {
          id,
          title: String(title),
          date: String(date),
          type: String(type).toLowerCase(),
          tipo: String(type).toLowerCase(),
          priority: String(priority).toLowerCase(),
          prioridad: String(priority).toLowerCase(),
          assigned: [],
          asignados: [],
          checklist: [],
          progress: 0,
          progreso: 0,
          status: 'pendiente',
          estado: 'pendiente',
          creadoPor: contexto.actor.email,
          createdAt: ts,
          updatedAt: ts
        });
        creadas.push(id);
      });

      await batch.commit();
      return {
        mensaje: `Se importaron ${creadas.length} actividades con exito.`,
        ids: creadas
      };
    }
  );

  // 7. actividad_actualizar
  definirHerramienta(
    servidor,
    'actividad_actualizar',
    'Actualiza campos de una actividad manteniendo sincronizados los espejos de datos.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.object({
        title: z.string().min(3).optional(),
        type: z.enum(['estrategica', 'operativa', 'reunion', 'asistencia_tecnica', 'monitoreo', 'gestion']).optional(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        endDate: z.string().optional(),
        time: z.string().optional(),
        location: z.string().optional(),
        priority: z.enum(['alta', 'media', 'baja']).optional(),
        assigned: z.array(z.union([z.string(), z.number()])).optional(),
        checklist: z.union([z.array(z.any()), z.record(z.string(), z.any())]).optional(),
        progress: z.number().min(0).max(100).optional(),
        status: z.enum(['pendiente', 'en_proceso', 'completada', 'cancelada', 'retrasada']).optional(),
        observaciones: z.string().optional()
      })
    },
    async (args) => {
      const docRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await docRef.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const patch: Record<string, any> = {
        updatedAt: FieldValue.serverTimestamp()
      };

      const d = args.datos;
      if (d.title !== undefined) patch.title = d.title;
      if (d.type !== undefined) { patch.type = d.type; patch.tipo = d.type; }
      if (d.date !== undefined) patch.date = d.date;
      if (d.endDate !== undefined) patch.endDate = d.endDate;
      if (d.time !== undefined) patch.time = d.time;
      if (d.location !== undefined) patch.location = d.location;
      if (d.priority !== undefined) { patch.priority = d.priority; patch.prioridad = d.priority; }
      if (d.assigned !== undefined) { patch.assigned = d.assigned; patch.asignados = d.assigned; }
      if (d.checklist !== undefined) patch.checklist = d.checklist;
      if (d.progress !== undefined) { patch.progress = d.progress; patch.progreso = d.progress; }
      if (d.status !== undefined) { patch.status = d.status; patch.estado = d.status; }
      if (d.observaciones !== undefined) patch.observaciones = d.observaciones;

      await docRef.update(patch);
      return {
        mensaje: `Actividad ${args.id} actualizada correctamente.`,
        camposModificados: Object.keys(patch).filter(k => k !== 'updatedAt')
      };
    }
  );

  // 8. actividad_reprogramar
  definirHerramienta(
    servidor,
    'actividad_reprogramar',
    'Reprograma la fecha u hora de una actividad registrando el motivo en auditoria.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      nuevaFecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      nuevaFechaFin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      nuevaHora: z.string().optional(),
      motivo: z.string().min(5, 'Motivo de reprogramacion requerido')
    },
    async (args, contexto) => {
      const docRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await docRef.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const antData = snap.data()!;
      const updateData: Record<string, any> = {
        date: args.nuevaFecha,
        updatedAt: FieldValue.serverTimestamp(),
        reprogramada: {
          fechaAnterior: antData.date || null,
          horaAnterior: antData.time || null,
          motivo: args.motivo,
          por: contexto.actor.email,
          en: ahoraEnLima().toISOString()
        }
      };
      if (args.nuevaFechaFin) updateData.endDate = args.nuevaFechaFin;
      if (args.nuevaHora !== undefined) updateData.time = args.nuevaHora;

      await docRef.update(updateData);
      return {
        mensaje: `Actividad ${args.id} reprogramada al ${args.nuevaFecha}.`,
        motivo: args.motivo
      };
    }
  );

  // 9. actividad_duplicar
  definirHerramienta(
    servidor,
    'actividad_duplicar',
    'Duplica una actividad existente asignandole una nueva fecha y nuevo ID.',
    'actividades:escribir',
    false,
    {
      idOrigen: z.string().min(1),
      nuevaFecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      nuevoTitulo: z.string().optional()
    },
    async (args, contexto) => {
      const snap = await obtenerFirestore().collection('actividades').doc(args.idOrigen).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad origen ${args.idOrigen} no existe.`);

      const orig = snap.data()!;
      const nuevoId = `ACT-DUP-${Date.now()}`;
      const nuevoData = {
        ...orig,
        id: nuevoId,
        title: args.nuevoTitulo || `${orig.title} (Copia)`,
        date: args.nuevaFecha,
        progress: 0,
        progreso: 0,
        status: 'pendiente',
        estado: 'pendiente',
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };
      delete nuevoData.reprogramada;

      await obtenerFirestore().collection('actividades').doc(nuevoId).set(nuevoData);
      return {
        mensaje: 'Actividad duplicada con exito.',
        idNuevo: nuevoId,
        actividad: normalizarActividad(nuevoId, nuevoData)
      };
    }
  );

  // 10. actividad_eliminar
  definirHerramienta(
    servidor,
    'actividad_eliminar',
    'Elimina una actividad moviendola a la papelera mcpPapelera para permitir recuperacion.',
    'actividades:eliminar',
    true, // Requiere confirmación
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const docRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await docRef.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera('actividades', args.id, snap.data()!, contexto.actor.email, args.motivo);
      await docRef.delete();

      return {
        mensaje: `Actividad ${args.id} eliminada y enviada a la papelera.`,
        idPapelera
      };
    }
  );

  // 11. actividad_eliminar_lote
  definirHerramienta(
    servidor,
    'actividad_eliminar_lote',
    'Elimina multiples actividades en lote enviandolas a la papelera.',
    'actividades:eliminar',
    true,
    {
      ids: z.array(z.string()).min(1).max(30),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const batch = obtenerFirestore().batch();
      const eliminadas: string[] = [];

      for (const id of args.ids) {
        const ref = obtenerFirestore().collection('actividades').doc(id);
        const snap = await ref.get();
        if (snap.exists) {
          await enviarAPapelera('actividades', id, snap.data()!, contexto.actor.email, args.motivo);
          batch.delete(ref);
          eliminadas.push(id);
        }
      }

      await batch.commit();
      return {
        mensaje: `Se eliminaron ${eliminadas.length} actividades.`,
        idsEliminadas: eliminadas
      };
    }
  );

  // 12. actividad_asignar_personal
  definirHerramienta(
    servidor,
    'actividad_asignar_personal',
    'Asigna o desasigna especialistas a una actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      operacion: z.enum(['establecer', 'agregar', 'remover']),
      personalIds: z.array(z.union([z.string(), z.number()])).min(1)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const actual: (string | number)[] = (snap.data()!.assigned || []).slice();
      let nuevo: (string | number)[] = [];

      if (args.operacion === 'establecer') {
        nuevo = args.personalIds;
      } else if (args.operacion === 'agregar') {
        const set = new Set(actual.map(String));
        args.personalIds.forEach(id => set.add(String(id)));
        nuevo = Array.from(set);
      } else {
        const aRemover = new Set(args.personalIds.map(String));
        nuevo = actual.filter(id => !aRemover.has(String(id)));
      }

      await ref.update({
        assigned: nuevo,
        asignados: nuevo,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Especialistas actualizados para la actividad ${args.id}.`,
        asignados: nuevo
      };
    }
  );

  // 13. actividad_accion_agregar
  definirHerramienta(
    servidor,
    'actividad_accion_agregar',
    'Agrega una tarea o accion al checklist de la actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      texto: z.string().min(2, 'Texto de accion requerido')
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      let checklist = Array.isArray(data.checklist) ? data.checklist.slice() : [];
      const accionId = `ACC-${Date.now()}`;
      checklist.push({
        id: accionId,
        texto: args.texto,
        completada: false,
        fechaCreacion: hoyEnLimaStr()
      });

      await ref.update({
        checklist,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Accion agregada al checklist.',
        accionId,
        totalAcciones: checklist.length
      };
    }
  );

  // 14. actividad_accion_editar
  definirHerramienta(
    servidor,
    'actividad_accion_editar',
    'Edita el texto de una accion existente del checklist.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      accionId: z.string().min(1),
      nuevoTexto: z.string().min(2)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      if (!Array.isArray(data.checklist)) throw new ErrorNegocio('VALIDACION', 'La actividad no tiene checklist en formato de lista.');

      const idx = data.checklist.findIndex((item: any) => item.id === args.accionId);
      if (idx === -1) throw new ErrorNegocio('NO_ENCONTRADO', `Accion ${args.accionId} no encontrada.`);

      const checklist = data.checklist.slice();
      checklist[idx] = { ...checklist[idx], texto: args.nuevoTexto };

      await ref.update({
        checklist,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Accion actualizada correctamente.',
        accionId: args.accionId
      };
    }
  );

  // 15. actividad_accion_eliminar
  definirHerramienta(
    servidor,
    'actividad_accion_eliminar',
    'Elimina una accion del checklist de la actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      accionId: z.string().min(1)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      if (!Array.isArray(data.checklist)) throw new ErrorNegocio('VALIDACION', 'La actividad no tiene checklist en formato lista.');

      const nuevoChecklist = data.checklist.filter((item: any) => item.id !== args.accionId);
      await ref.update({
        checklist: nuevoChecklist,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Accion eliminada del checklist.',
        restantes: nuevoChecklist.length
      };
    }
  );

  // 16. actividad_accion_reordenar
  definirHerramienta(
    servidor,
    'actividad_accion_reordenar',
    'Reordena la lista de acciones del checklist segun el orden de IDs especificado.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      ordenAccionIds: z.array(z.string()).min(1)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      if (!Array.isArray(data.checklist)) throw new ErrorNegocio('VALIDACION', 'El checklist no es un arreglo.');

      const map = new Map<string, any>();
      data.checklist.forEach((item: any) => map.set(item.id, item));

      const reordenado: any[] = [];
      args.ordenAccionIds.forEach(accId => {
        if (map.has(accId)) {
          reordenado.push(map.get(accId));
          map.delete(accId);
        }
      });
      map.forEach(item => reordenado.push(item));

      await ref.update({
        checklist: reordenado,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Checklist reordenado con exito.',
        totalAcciones: reordenado.length
      };
    }
  );

  // 17. actividad_checklist_marcar
  definirHerramienta(
    servidor,
    'actividad_checklist_marcar',
    'Marca o desmarca una accion del checklist y recalcula el progreso automaticamente.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      accionId: z.string().min(1),
      marcado: z.boolean()
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      let checklist = Array.isArray(data.checklist) ? data.checklist.slice() : [];
      const idx = checklist.findIndex((c: any) => c.id === args.accionId);
      if (idx !== -1) {
        checklist[idx] = { ...checklist[idx], completada: args.marcado, checked: args.marcado };
      }

      // Conteo de evidencias
      const evSnap = await ref.collection('evidencias').get();
      const cantEvidencias = evSnap.size;

      const totalAcciones = checklist.length;
      let nuevoProgreso = 0;
      if (totalAcciones > 0) {
        const marcadas = checklist.filter((c: any) => c.completada || c.checked).length;
        nuevoProgreso = Math.min(100, Math.round((Math.max(marcadas, cantEvidencias) / totalAcciones) * 100));
      }

      const nuevoEstado = nuevoProgreso === 100 ? 'completada' : (nuevoProgreso > 0 ? 'en_proceso' : (data.status || 'pendiente'));

      await ref.update({
        checklist,
        progress: nuevoProgreso,
        progreso: nuevoProgreso,
        status: nuevoEstado,
        estado: nuevoEstado,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Accion marcada como ${args.marcado ? 'completada' : 'pendiente'}.`,
        progreso: nuevoProgreso,
        estado: nuevoEstado
      };
    }
  );

  // 18. actividad_progreso_establecer
  definirHerramienta(
    servidor,
    'actividad_progreso_establecer',
    'Establece manualmente el porcentaje de progreso (0-100) y ajusta el estado a completada si llega al 100%.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      progreso: z.number().int().min(0).max(100)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const estado = args.progreso === 100 ? 'completada' : (args.progreso > 0 ? 'en_proceso' : 'pendiente');

      await ref.update({
        progress: args.progreso,
        progreso: args.progreso,
        status: estado,
        estado: estado,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Progreso establecido en ${args.progreso}%.`,
        estado
      };
    }
  );

  // 19. actividad_progreso_recalcular
  definirHerramienta(
    servidor,
    'actividad_progreso_recalcular',
    'Recalcula el progreso de la actividad a partir del conteo de checklist y evidencias adjuntas.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const data = snap.data()!;
      const checklist = Array.isArray(data.checklist) ? data.checklist : [];
      const evSnap = await ref.collection('evidencias').get();
      const cantEvidencias = evSnap.size;

      const totalAcciones = checklist.length;
      let progreso = 0;
      if (totalAcciones > 0) {
        const marcadas = checklist.filter((c: any) => c.completada || c.checked).length;
        progreso = Math.min(100, Math.round((Math.max(marcadas, cantEvidencias) / totalAcciones) * 100));
      } else if (cantEvidencias > 0) {
        progreso = 100;
      }

      const estado = progreso === 100 ? 'completada' : (progreso > 0 ? 'en_proceso' : 'pendiente');

      await ref.update({
        progress: progreso,
        progreso: progreso,
        status: estado,
        estado: estado,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Progreso recalculado con exito.',
        progreso,
        estado,
        totalAcciones,
        cantEvidencias
      };
    }
  );

  // 20. actividad_evidencia_subir
  definirHerramienta(
    servidor,
    'actividad_evidencia_subir',
    'Sube un archivo de evidencia a Cloud Storage y registra la entrada en la subcoleccion de la actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      nombreArchivo: z.string().min(3),
      contenidoBase64: z.string().min(1),
      tipoMime: z.string().default('application/pdf'),
      descripcion: z.string().optional()
    },
    async (args, contexto) => {
      const actRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await actRef.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const buffer = Buffer.from(args.contenidoBase64, 'base64');
      const resultadoStorage = await subirAdjuntoStorage(args.id, args.nombreArchivo, buffer, args.tipoMime);

      const evRef = actRef.collection('evidencias').doc();
      const evData = {
        id: evRef.id,
        name: args.nombreArchivo,
        url: resultadoStorage.url,
        rutaStorage: `evidencias/${args.id}/${args.nombreArchivo}`,
        tipoMime: args.tipoMime,
        tamanoBytes: buffer.length,
        descripcion: args.descripcion || '',
        uploadedBy: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp()
      };
      await evRef.set(evData);

      return {
        mensaje: 'Evidencia subida correctamente.',
        evidenciaId: evRef.id,
        url: resultadoStorage.url
      };
    }
  );

  // 21. actividad_evidencia_listar
  definirHerramienta(
    servidor,
    'actividad_evidencia_listar',
    'Lista todas las evidencias adjuntas a una actividad.',
    'actividades:leer',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const actRef = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await actRef.collection('evidencias').orderBy('createdAt', 'desc').get();
      const evidencias = snap.docs.map(d => ({
        id: d.id,
        ...normalizarTimestamps(d.data())
      }));

      return {
        total: evidencias.length,
        evidencias
      };
    }
  );

  // 22. actividad_evidencia_eliminar
  definirHerramienta(
    servidor,
    'actividad_evidencia_eliminar',
    'Elimina un registro de evidencia de la subcoleccion de la actividad.',
    'actividades:eliminar',
    false,
    {
      actividadId: z.string().min(1),
      evidenciaId: z.string().min(1)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.actividadId).collection('evidencias').doc(args.evidenciaId);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Evidencia ${args.evidenciaId} no existe.`);

      await ref.delete();
      return {
        mensaje: `Evidencia ${args.evidenciaId} eliminada correctamente.`
      };
    }
  );

  // 23. actividad_adjunto_gestionar
  definirHerramienta(
    servidor,
    'actividad_adjunto_gestionar',
    'Enlaza o desenlaza un enlace externo de Google Drive o OneDrive a una actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      servicio: z.enum(['drive', 'onedrive']),
      enlace: z.string().url().nullable()
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actividades').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const campo = args.servicio === 'drive' ? 'linkDrive' : 'linkOnedrive';
      await ref.update({
        [campo]: args.enlace,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Enlace ${args.servicio} actualizado en la actividad ${args.id}.`,
        enlace: args.enlace
      };
    }
  );

  // 24. calendario_mes
  definirHerramienta(
    servidor,
    'calendario_mes',
    'Obtiene la vista de calendario agrupada por dias para un ano y mes especifico.',
    'actividades:leer',
    false,
    {
      ano: z.number().int().min(2024).max(2030),
      mes: z.number().int().min(1).max(12)
    },
    async (args) => {
      const mesPrefijo = `${args.ano}-${String(args.mes).padStart(2, '0')}`;
      const snap = await obtenerFirestore().collection('actividades').orderBy('date', 'asc').get();
      const filtradas = snap.docs
        .map(d => normalizarActividad(d.id, d.data()))
        .filter(a => typeof a.date === 'string' && a.date.startsWith(mesPrefijo));

      const dias: Record<string, any[]> = {};
      filtradas.forEach(a => {
        if (!dias[a.date]) dias[a.date] = [];
        dias[a.date].push({
          id: a.id,
          title: a.title,
          tipo: a.tipo,
          prioridad: a.prioridad,
          estado: a.estado,
          progreso: a.progreso,
          assigned: a.assigned,
          time: a.time
        });
      });

      return {
        ano: args.ano,
        mes: args.mes,
        mesClave: mesPrefijo,
        totalActividades: filtradas.length,
        diasConActividad: Object.keys(dias).length,
        dias
      };
    }
  );

  // 25. agenda_consultar
  definirHerramienta(
    servidor,
    'agenda_consultar',
    'Consulta la agenda de actividades para una fecha o rango especifico.',
    'actividades:leer',
    false,
    {
      fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      fechaHasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      personalId: z.union([z.string(), z.number()]).optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').orderBy('date', 'asc').get();
      let lista = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      const fFin = args.fechaHasta || args.fecha;
      lista = lista.filter(a => typeof a.date === 'string' && a.date >= args.fecha && a.date <= fFin);

      if (args.personalId !== undefined) {
        const pIdStr = String(args.personalId);
        lista = lista.filter(a => a.assigned.map(String).includes(pIdStr));
      }

      return {
        desde: args.fecha,
        hasta: fFin,
        total: lista.length,
        actividades: lista
      };
    }
  );

  // 26. actividad_alertas_sla
  definirHerramienta(
    servidor,
    'actividad_alertas_sla',
    'Detecta actividades vencidas o proximas a vencer segun la hora actual de Lima.',
    'actividades:leer',
    false,
    {
      diasMargen: z.number().int().min(1).max(30).default(3)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').get();
      const actividades = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      const hoyLima = hoyEnLimaStr();
      const [y, m, d] = hoyLima.split('-').map(Number);
      const fechaHoy = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

      const vencidas: any[] = [];
      const porVencer: any[] = [];

      actividades.forEach(a => {
        if (a.estado === 'completada' || a.estado === 'cancelada') return;
        if (!a.date) return;

        const [ay, am, ad] = a.date.split('-').map(Number);
        const fAct = new Date(Date.UTC(ay, am - 1, ad, 12, 0, 0));
        const diffDias = Math.round((fAct.getTime() - fechaHoy.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDias < 0) {
          vencidas.push({ ...a, diasRetraso: Math.abs(diffDias) });
        } else if (diffDias <= args.diasMargen) {
          porVencer.push({ ...a, diasRestantes: diffDias });
        }
      });

      return {
        fechaCorteLima: hoyLima,
        totalVencidas: vencidas.length,
        totalPorVencer: porVencer.length,
        vencidas,
        porVencer
      };
    }
  );

  // 27. actividad_conflictos
  definirHerramienta(
    servidor,
    'actividad_conflictos',
    'Detecta cruces de horario o sobrecarga de actividades para especialistas en una fecha dada.',
    'actividades:leer',
    false,
    {
      fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').where('date', '==', args.fecha).get();
      const actividades = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      const porEspecialista: Record<string, any[]> = {};
      actividades.forEach(a => {
        a.assigned.forEach((espId: any) => {
          const k = String(espId);
          if (!porEspecialista[k]) porEspecialista[k] = [];
          porEspecialista[k].push({
            id: a.id,
            title: a.title,
            time: a.time,
            tipo: a.tipo
          });
        });
      });

      const conflictos: any[] = [];
      Object.entries(porEspecialista).forEach(([espId, acts]) => {
        if (acts.length > 2) {
          conflictos.push({
            especialistaId: espId,
            tipoConflicto: 'SOBRECARGA',
            descripcion: `Tiene ${acts.length} actividades programadas el mismo dia.`,
            actividades: acts
          });
        }
      });

      return {
        fecha: args.fecha,
        conflictosDetectados: conflictos.length,
        conflictos
      };
    }
  );

  // 28. actividad_estadisticas
  definirHerramienta(
    servidor,
    'actividad_estadisticas',
    'Genera metricas consolidadas de actividades por tipo, estado, prioridad y mes.',
    'actividades:leer',
    false,
    {
      mes: z.string().regex(/^\d{4}-\d{2}$/).optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').get();
      let acts = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      if (args.mes) {
        acts = acts.filter(a => typeof a.date === 'string' && a.date.startsWith(args.mes!));
      }

      const total = acts.length;
      const porEstado: Record<string, number> = {};
      const porTipo: Record<string, number> = {};
      const porPrioridad: Record<string, number> = {};
      let sumaProgreso = 0;

      acts.forEach(a => {
        porEstado[a.estado] = (porEstado[a.estado] || 0) + 1;
        porTipo[a.tipo] = (porTipo[a.tipo] || 0) + 1;
        porPrioridad[a.prioridad] = (porPrioridad[a.prioridad] || 0) + 1;
        sumaProgreso += Number(a.progreso || 0);
      });

      return {
        filtroMes: args.mes || 'todos',
        totalActividades: total,
        promedioProgreso: total > 0 ? Math.round(sumaProgreso / total) : 0,
        porEstado,
        porTipo,
        porPrioridad
      };
    }
  );

  // 29. actividad_exportar
  definirHerramienta(
    servidor,
    'actividad_exportar',
    'Exporta actividades a un archivo Excel (.xlsx) o CSV guardado en mcp-server/salidas/.',
    'actividades:exportar',
    false,
    {
      formato: z.enum(['xlsx', 'csv']).default('xlsx'),
      mes: z.string().regex(/^\d{4}-\d{2}$/).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').orderBy('date', 'asc').get();
      let acts = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      if (args.mes) {
        acts = acts.filter(a => typeof a.date === 'string' && a.date.startsWith(args.mes!));
      }

      const filas = acts.map((a, i) => ({
        'N°': i + 1,
        ID: a.id,
        Titulo: a.title,
        Tipo: a.tipo,
        Fecha: a.date,
        Hora: a.time || '',
        Lugar: a.location || '',
        Prioridad: a.prioridad,
        Estado: a.estado,
        Progreso: `${a.progreso}%`,
        Asignados: a.assigned.join(', ')
      }));

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(filas);
      XLSX.utils.book_append_sheet(wb, ws, 'Actividades');

      const ext = args.formato === 'csv' ? 'csv' : 'xlsx';
      const nombre = args.nombreArchivo || `actividades_${args.mes || 'general'}_${Date.now()}.${ext}`;

      const buffer = args.formato === 'csv'
        ? Buffer.from(XLSX.utils.sheet_to_csv(ws), 'utf-8')
        : XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const guardado = await guardarArchivoSalida(nombre, buffer);
      return {
        mensaje: `Actividades exportadas correctamente en ${ext.toUpperCase()}.`,
        totalExportadas: filas.length,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 30. actividad_exportar_ics
  definirHerramienta(
    servidor,
    'actividad_exportar_ics',
    'Exporta las actividades en formato iCalendar (.ics) para sincronizacion con Google Calendar o Outlook.',
    'actividades:exportar',
    false,
    {
      mes: z.string().regex(/^\d{4}-\d{2}$/).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').orderBy('date', 'asc').get();
      let acts = snap.docs.map(d => normalizarActividad(d.id, d.data()));

      if (args.mes) {
        acts = acts.filter(a => typeof a.date === 'string' && a.date.startsWith(args.mes!));
      }

      let ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//AGEBATP UGEL 03//Planificador 2026//ES',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH'
      ];

      acts.forEach(a => {
        if (!a.date) return;
        const dt = a.date.replace(/-/g, '');
        ics.push(
          'BEGIN:VEVENT',
          `UID:${a.id}@planificador-agebatp.gob.pe`,
          `DTSTAMP:${dt}T120000Z`,
          `DTSTART;VALUE=DATE:${dt}`,
          `SUMMARY:${a.title.replace(/[\n\r,]/g, ' ')}`,
          `DESCRIPTION:Estado: ${a.estado} | Progreso: ${a.progreso}%`,
          `STATUS:${a.estado === 'completada' ? 'CONFIRMED' : 'TENTATIVE'}`,
          'END:VEVENT'
        );
      });

      ics.push('END:VCALENDAR');
      const contenido = ics.join('\r\n');
      const nombre = args.nombreArchivo || `calendario_${args.mes || 'general'}_${Date.now()}.ics`;
      const guardado = await guardarArchivoSalida(nombre, Buffer.from(contenido, 'utf-8'));

      return {
        mensaje: 'Calendario exportado en formato iCalendar (.ics).',
        totalEventos: acts.length,
        ruta: guardado.rutaRelativa
      };
    }
  );

  // 31. actividad_notificar
  definirHerramienta(
    servidor,
    'actividad_notificar',
    'Envia una notificacion por webhook de n8n para alertar sobre la creacion o estado de una actividad.',
    'actividades:escribir',
    false,
    {
      id: z.string().min(1),
      tipoEvento: z.enum(['creacion', 'reprogramacion', 'vencimiento', 'completada'])
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actividades').doc(args.id).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Actividad ${args.id} no existe.`);

      const act = normalizarActividad(snap.id, snap.data());
      const res = await enviarWebhookN8N('notificacion_actividad', {
        evento: args.tipoEvento,
        actividad: act
      });

      return {
        mensaje: 'Notificacion enviada a webhook de n8n.',
        despachado: res.despachado,
        evento: args.tipoEvento
      };
    }
  );
}
