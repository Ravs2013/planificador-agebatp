import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
import { hoyEnLimaStr } from '../nucleo/fechas.js';
import { generateFichaSlug } from '../nucleo/ids.js';
import * as XLSX from 'xlsx';

function coleccionDocente(programa: 'EBA' | 'ETP'): string {
  return programa === 'ETP' ? 'monitoreoDocenteEtp' : 'monitoreoDocenteEba';
}

export function registrarHerramientasMonitoreoDocente(servidor: McpServer) {
  // 1. monitoreo_docente_listar
  definirHerramienta(
    servidor,
    'monitoreo_docente_listar',
    'Lista las fichas de monitoreo docente (EBA o ETP) con filtros de fecha, institucion, docente o especialista.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      institucionId: z.string().optional(),
      docenteDni: z.string().optional(),
      especialistaId: z.string().optional(),
      ano: z.number().int().optional(),
      mes: z.number().int().min(1).max(12).optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).orderBy('fechaEjecucionISO', 'desc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.institucionId) {
        list = list.filter(f => f.institucionId === args.institucionId || f.cebaId === args.institucionId || f.cetproId === args.institucionId);
      }
      if (args.docenteDni) {
        list = list.filter(f => f.docenteDni === args.docenteDni);
      }
      if (args.especialistaId) {
        list = list.filter(f => String(f.especialistaId) === args.especialistaId);
      }
      if (args.ano) {
        list = list.filter(f => typeof f.fechaEjecucionISO === 'string' && f.fechaEjecucionISO.startsWith(String(args.ano)));
      }
      if (args.mes) {
        const mesStr = `-${String(args.mes).padStart(2, '0')}-`;
        list = list.filter(f => typeof f.fechaEjecucionISO === 'string' && f.fechaEjecucionISO.includes(mesStr));
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, f => f.id);
    }
  );

  // 2. monitoreo_docente_obtener
  definirHerramienta(
    servidor,
    'monitoreo_docente_obtener',
    'Obtiene los detalles completos de una ficha de monitoreo docente por su ID y programa.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1)
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).doc(args.id).get();
      if (!snap.exists) {
        throw new ErrorNegocio('NO_ENCONTRADO', `Ficha docente ${args.id} no existe en ${args.programa}.`);
      }

      return {
        id: snap.id,
        programa: args.programa,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. monitoreo_docente_crear
  definirHerramienta(
    servidor,
    'monitoreo_docente_crear',
    'Crea una nueva ficha de monitoreo docente en EBA o ETP calculando puntajes y nivel promedio.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      institucionId: z.string().min(1),
      institucionNombre: z.string().min(2),
      docenteNombre: z.string().min(3),
      docenteDni: z.string().length(8),
      especialistaNombre: z.string().min(3),
      especialistaId: z.string().optional(),
      fechaEjecucionISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(hoyEnLimaStr()),
      areaCurricular: z.string().optional(),
      cicloGrado: z.string().optional(),
      rubricas: z.object({
        r1: z.number().int().min(1).max(4),
        r2: z.number().int().min(1).max(4),
        r3: z.number().int().min(1).max(4),
        r4: z.number().int().min(1).max(4),
        r5: z.number().int().min(1).max(4)
      }),
      compromisos: z.array(z.object({
        acuerdo: z.string().min(3),
        plazo: z.string().optional()
      })).default([]),
      observaciones: z.string().optional()
    },
    async (args, contexto) => {
      const colName = coleccionDocente(args.programa);
      const r = args.rubricas;
      const sumaPuntaje = r.r1 + r.r2 + r.r3 + r.r4 + r.r5;
      const promedio = Number((sumaPuntaje / 5).toFixed(2));

      const slugBase = `${args.programa}-${args.institucionNombre}-${args.docenteNombre}-${args.fechaEjecucionISO}`;
      const id = generateFichaSlug(slugBase) || `FICHA-${Date.now()}`;

      const payload: Record<string, any> = {
        id,
        programa: args.programa,
        institucionId: args.institucionId,
        institucionNombre: args.institucionNombre,
        docenteNombre: args.docenteNombre,
        docenteDni: args.docenteDni,
        especialistaNombre: args.especialistaNombre,
        especialistaId: args.especialistaId || contexto.actor.email,
        fechaEjecucionISO: args.fechaEjecucionISO,
        areaCurricular: args.areaCurricular || '',
        cicloGrado: args.cicloGrado || '',
        rubricas: {
          r1: { nivel: r.r1 },
          r2: { nivel: r.r2 },
          r3: { nivel: r.r3 },
          r4: { nivel: r.r4 },
          r5: { nivel: r.r5 }
        },
        puntajeTotal: sumaPuntaje,
        promedioNivel: promedio,
        compromisos: args.compromisos.map((c, i) => ({ id: `COMP-${i + 1}`, ...c, cumplido: false })),
        observaciones: args.observaciones || '',
        cargadoPor: contexto.actor.email,
        cargadoPorUid: contexto.actor.uid,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      if (args.programa === 'EBA') payload.cebaId = args.institucionId;
      else payload.cetproId = args.institucionId;

      await obtenerFirestore().collection(colName).doc(id).set(payload);

      return {
        mensaje: `Ficha de monitoreo docente creada con ID ${id}.`,
        id,
        puntajeTotal: sumaPuntaje,
        promedioNivel: promedio
      };
    }
  );

  // 4. monitoreo_docente_actualizar
  definirHerramienta(
    servidor,
    'monitoreo_docente_actualizar',
    'Actualiza campos generales o de rubricas de una ficha de monitoreo docente.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe en ${args.programa}.`);

      const patch = {
        ...args.datos,
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.update(patch);
      return {
        mensaje: `Ficha ${args.id} actualizada correctamente.`,
        campos: Object.keys(args.datos)
      };
    }
  );

  // 5. monitoreo_docente_eliminar
  definirHerramienta(
    servidor,
    'monitoreo_docente_eliminar',
    'Elimina una ficha de monitoreo docente enviandola a la papelera mcpPapelera.',
    'monitoreo:eliminar',
    true, // Requiere confirmacion
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const colName = coleccionDocente(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera(colName, args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Ficha docente ${args.id} eliminada y respaldada en papelera.`,
        idPapelera
      };
    }
  );

  // 6. monitoreo_docente_rubrica_calificar
  definirHerramienta(
    servidor,
    'monitoreo_docente_rubrica_calificar',
    'Establece o actualiza los puntajes de las 5 rubricas R1-R5 y recalcula puntaje y promedio.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      r1: z.number().int().min(1).max(4),
      r2: z.number().int().min(1).max(4),
      r3: z.number().int().min(1).max(4),
      r4: z.number().int().min(1).max(4),
      r5: z.number().int().min(1).max(4)
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      const suma = args.r1 + args.r2 + args.r3 + args.r4 + args.r5;
      const promedio = Number((suma / 5).toFixed(2));

      await ref.update({
        rubricas: {
          r1: { nivel: args.r1 },
          r2: { nivel: args.r2 },
          r3: { nivel: args.r3 },
          r4: { nivel: args.r4 },
          r5: { nivel: args.r5 }
        },
        puntajeTotal: suma,
        promedioNivel: promedio,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Rubricas calificadas y consolidadas.',
        puntajeTotal: suma,
        promedioNivel: promedio
      };
    }
  );

  // 7. monitoreo_docente_compromiso_gestionar
  definirHerramienta(
    servidor,
    'monitoreo_docente_compromiso_gestionar',
    'Agrega o marca como cumplido un compromiso asumido por el docente monitoreado.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      operacion: z.enum(['agregar', 'marcar_cumplido', 'eliminar']),
      compromisoId: z.string().optional(),
      acuerdo: z.string().optional(),
      plazo: z.string().optional(),
      cumplido: z.boolean().optional()
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      const data = snap.data()!;
      let compromisos: any[] = Array.isArray(data.compromisos) ? data.compromisos.slice() : [];

      if (args.operacion === 'agregar') {
        if (!args.acuerdo) throw new ErrorNegocio('VALIDACION', 'Acuerdo requerido para agregar compromiso.');
        compromisos.push({
          id: `COMP-${Date.now()}`,
          acuerdo: args.acuerdo,
          plazo: args.plazo || '',
          cumplido: false
        });
      } else if (args.operacion === 'marcar_cumplido') {
        if (!args.compromisoId) throw new ErrorNegocio('VALIDACION', 'compromisoId requerido.');
        const idx = compromisos.findIndex(c => c.id === args.compromisoId);
        if (idx !== -1) {
          compromisos[idx].cumplido = args.cumplido ?? true;
        }
      } else if (args.operacion === 'eliminar') {
        if (!args.compromisoId) throw new ErrorNegocio('VALIDACION', 'compromisoId requerido.');
        compromisos = compromisos.filter(c => c.id !== args.compromisoId);
      }

      await ref.update({
        compromisos,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Compromisos actualizados con operacion ${args.operacion}.`,
        totalCompromisos: compromisos.length
      };
    }
  );

  // 8. monitoreo_docente_firma_registrar
  definirHerramienta(
    servidor,
    'monitoreo_docente_firma_registrar',
    'Registra la firma digital en Base64 del especialista, docente o director.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      rolFirmante: z.enum(['especialista', 'docente', 'director']),
      firmaBase64: z.string().min(10)
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      await ref.update({
        [`firmas.${args.rolFirmante}`]: args.firmaBase64,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Firma de ${args.rolFirmante} registrada correctamente en ficha ${args.id}.`
      };
    }
  );

  // 9. monitoreo_docente_estadisticas
  definirHerramienta(
    servidor,
    'monitoreo_docente_estadisticas',
    'Calcula la distribucion de niveles (1, 2, 3, 4) por rubrica R1-R5 para EBA o ETP.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      ano: z.number().int().optional()
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).get();
      let list = snap.docs.map(d => d.data());

      if (args.ano) {
        list = list.filter(f => typeof f.fechaEjecucionISO === 'string' && f.fechaEjecucionISO.startsWith(String(args.ano)));
      }

      const nivelesR: Record<string, Record<number, number>> = {
        r1: { 1: 0, 2: 0, 3: 0, 4: 0 },
        r2: { 1: 0, 2: 0, 3: 0, 4: 0 },
        r3: { 1: 0, 2: 0, 3: 0, 4: 0 },
        r4: { 1: 0, 2: 0, 3: 0, 4: 0 },
        r5: { 1: 0, 2: 0, 3: 0, 4: 0 }
      };

      list.forEach(f => {
        const rubs = f.rubricas || {};
        ['r1', 'r2', 'r3', 'r4', 'r5'].forEach(rKey => {
          const niv = Number(rubs[rKey]?.nivel || rubs[rKey] || 0);
          if (niv >= 1 && niv <= 4) {
            nivelesR[rKey][niv]++;
          }
        });
      });

      return {
        programa: args.programa,
        totalFichas: list.length,
        distribucionPorRubrica: nivelesR
      };
    }
  );

  // 10. monitoreo_docente_cobertura
  definirHerramienta(
    servidor,
    'monitoreo_docente_cobertura',
    'Calcula la cobertura de monitoreo docente respecto al padron total de instituciones.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP'])
    },
    async (args) => {
      const colInst = args.programa === 'EBA' ? 'directorioCeba' : 'directorioCetpro';
      const colDoc = coleccionDocente(args.programa);

      const [instSnap, docSnap] = await Promise.all([
        obtenerFirestore().collection(colInst).get(),
        obtenerFirestore().collection(colDoc).get()
      ]);

      const instMonitoreadas = new Set<string>();
      docSnap.docs.forEach(d => {
        const instId = d.data().institucionId || d.data().cebaId || d.data().cetproId;
        if (instId) instMonitoreadas.add(instId);
      });

      const totalInst = instSnap.size;
      const totalMonitoreadas = instMonitoreadas.size;
      const porcentaje = totalInst > 0 ? Number(((totalMonitoreadas / totalInst) * 100).toFixed(1)) : 0;

      return {
        programa: args.programa,
        totalInstitucionesDirectorio: totalInst,
        institucionesMonitoreadas: totalMonitoreadas,
        porcentajeCobertura: `${porcentaje}%`,
        totalVisitasRegistradas: docSnap.size
      };
    }
  );

  // 11. monitoreo_docente_alertas_nivel
  definirHerramienta(
    servidor,
    'monitoreo_docente_alertas_nivel',
    'Identifica docentes o rubricas con niveles criticos (nivel 1 o 2) que requieren asistencia tecnica prioritaria.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP'])
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).get();

      const alertas: any[] = [];
      snap.docs.forEach(d => {
        const f = d.data();
        const rubs = f.rubricas || {};
        const rubricasCriticas: string[] = [];

        ['r1', 'r2', 'r3', 'r4', 'r5'].forEach(rk => {
          const niv = Number(rubs[rk]?.nivel || rubs[rk] || 0);
          if (niv === 1) rubricasCriticas.push(`${rk.toUpperCase()}: Nivel 1 (Muy Deficiente)`);
          else if (niv === 2) rubricasCriticas.push(`${rk.toUpperCase()}: Nivel 2 (En Proceso)`);
        });

        if (rubricasCriticas.length > 0) {
          alertas.push({
            fichaId: d.id,
            institucion: f.institucionNombre,
            docente: f.docenteNombre,
            docenteDni: f.docenteDni,
            fecha: f.fechaEjecucionISO,
            rubricasEnRiesgo: rubricasCriticas
          });
        }
      });

      return {
        programa: args.programa,
        totalDocentesEnRiesgo: alertas.length,
        alertas
      };
    }
  );

  // 12. monitoreo_docente_exportar_consolidado
  definirHerramienta(
    servidor,
    'monitoreo_docente_exportar_consolidado',
    'Exporta el consolidado de monitoreos docentes a formato Excel (.xlsx) en mcp-server/salidas/.',
    'monitoreo:exportar',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).orderBy('fechaEjecucionISO', 'desc').get();

      const filas = snap.docs.map((d, i) => {
        const f = d.data();
        const r = f.rubricas || {};
        return {
          'N°': i + 1,
          ID: d.id,
          Institucion: f.institucionNombre || '',
          Docente: f.docenteNombre || '',
          DNI: f.docenteDni || '',
          Fecha: f.fechaEjecucionISO || '',
          Especialista: f.especialistaNombre || '',
          R1: r.r1?.nivel ?? r.r1 ?? '',
          R2: r.r2?.nivel ?? r.r2 ?? '',
          R3: r.r3?.nivel ?? r.r3 ?? '',
          R4: r.r4?.nivel ?? r.r4 ?? '',
          R5: r.r5?.nivel ?? r.r5 ?? '',
          PuntajeTotal: f.puntajeTotal || '',
          Promedio: f.promedioNivel || ''
        };
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(filas);
      XLSX.utils.book_append_sheet(wb, ws, `Consolidado Docente ${args.programa}`);

      const nombre = args.nombreArchivo || `consolidado_docente_${args.programa.toLowerCase()}_${Date.now()}.xlsx`;
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const guardado = await guardarArchivoSalida(nombre, buffer);

      return {
        mensaje: 'Consolidado exportado correctamente.',
        totalFilas: filas.length,
        ruta: guardado.rutaRelativa
      };
    }
  );

  // 13. monitoreo_docente_importar_ficha
  definirHerramienta(
    servidor,
    'monitoreo_docente_importar_ficha',
    'Importa un lote o registro de monitoreo docente a partir de datos estructurados.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      registros: z.array(z.record(z.string(), z.any())).min(1)
    },
    async (args, contexto) => {
      const colName = coleccionDocente(args.programa);
      const batch = obtenerFirestore().batch();
      const creadas: string[] = [];

      args.registros.forEach((reg, i) => {
        const slug = generateFichaSlug(`${args.programa}-${reg.institucionNombre || reg.cebaId || ''}-${reg.docenteNombre || ''}-${i}`) || `F-${Date.now()}-${i}`;
        const ref = obtenerFirestore().collection(colName).doc(slug);
        batch.set(ref, {
          ...reg,
          id: slug,
          programa: args.programa,
          cargadoPor: contexto.actor.email,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        }, { merge: true });
        creadas.push(slug);
      });

      await batch.commit();
      return {
        mensaje: `Se importaron ${creadas.length} fichas docentes exitosamente.`,
        ids: creadas
      };
    }
  );

  // 14. monitoreo_docente_duplicar
  definirHerramienta(
    servidor,
    'monitoreo_docente_duplicar',
    'Duplica la estructura de una ficha para realizar una segunda visita de seguimiento al mismo docente.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      idOrigen: z.string().min(1),
      nuevaFechaISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    },
    async (args, contexto) => {
      const colName = coleccionDocente(args.programa);
      const snap = await obtenerFirestore().collection(colName).doc(args.idOrigen).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha origen ${args.idOrigen} no existe.`);

      const orig = snap.data()!;
      const nuevoId = `${args.idOrigen}-v2-${Date.now()}`;
      const nuevoData = {
        ...orig,
        id: nuevoId,
        fechaEjecucionISO: args.nuevaFechaISO,
        firmas: {},
        cargadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      await obtenerFirestore().collection(colName).doc(nuevoId).set(nuevoData);
      return {
        mensaje: 'Ficha duplicada para visita de seguimiento.',
        idNuevo: nuevoId
      };
    }
  );
}
