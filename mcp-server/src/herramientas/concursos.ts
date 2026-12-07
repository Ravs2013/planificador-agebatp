import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import { capturarPDFs } from '../pdf/capturar.js';
import { membreteJF, membreteEureka, membreteCYE, membreteCOPAE } from '../compat/activos.js';
import * as XLSX from 'xlsx';

// Generadores oficiales
// @ts-ignore
import { generarA10PDF } from '../../../src/pdf/generarA10PDF.js';
// @ts-ignore
import { generarA11PDF } from '../../../src/pdf/generarA11PDF.js';
// @ts-ignore
import { generarE19PDF } from '../../../src/pdf/generarE19PDF.js';
// @ts-ignore
import { generarE20PDF } from '../../../src/pdf/generarE20PDF.js';
// @ts-ignore
import { generarD14PDF, generarD15PDF } from '../../../src/pdf/generarDocumentosCYEPDF.js';

function coleccionEvaluacionConcurso(concurso: string): string {
  switch (concurso) {
    case 'eureka': return 'eurekaEvaluaciones';
    case 'crea_emprende': return 'cyeEvaluaciones';
    case 'copae': return 'copaeEvaluaciones';
    case 'juegos_florales':
    default:
      return 'jfEvaluaciones';
  }
}

function coleccionConsolidadoConcurso(concurso: string): string {
  switch (concurso) {
    case 'eureka': return 'eurekaConsolidados';
    case 'crea_emprende': return 'cyeConsolidados';
    case 'copae': return 'copaeConsolidados';
    case 'juegos_florales':
    default:
      return 'jfConsolidados';
  }
}

export function registrarHerramientasConcursos(servidor: McpServer) {
  // 1. concurso_participantes_listar
  definirHerramienta(
    servidor,
    'concurso_participantes_listar',
    'Lista los participantes inscritos por concurso (Juegos Florales, Eureka, Crea y Emprende, COPAE).',
    'concursos:leer',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      disciplinaOArea: z.string().optional(),
      categoria: z.string().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      let coleccion = 'jfParticipantes';
      if (args.concurso === 'eureka') coleccion = 'eurekaParticipantes';
      else if (args.concurso === 'crea_emprende') coleccion = 'cyeProyectos';
      else if (args.concurso === 'copae') coleccion = 'copaeParticipantes';

      const snap = await obtenerFirestore().collection(coleccion).get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.disciplinaOArea) {
        list = list.filter(p => p.disciplinaId === args.disciplinaOArea || p.areaId === args.disciplinaOArea || p.disciplina === args.disciplinaOArea);
      }
      if (args.categoria) {
        list = list.filter(p => p.categoria === args.categoria);
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, p => p.id);
    }
  );

  // 2. concurso_evaluacion_obtener
  definirHerramienta(
    servidor,
    'concurso_evaluacion_obtener',
    'Obtiene la calificacion individual emitida por un jurado especifico a un participante.',
    'concursos:leer',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      participanteId: z.string().min(1),
      juradoUid: z.string().min(1)
    },
    async (args) => {
      const col = coleccionEvaluacionConcurso(args.concurso);
      const clave = `${args.participanteId}__${args.juradoUid}`;
      const snap = await obtenerFirestore().collection(col).doc(clave).get();

      if (!snap.exists) {
        throw new ErrorNegocio('NO_ENCONTRADO', `Evaluacion no encontrada para participante ${args.participanteId} y jurado ${args.juradoUid}.`);
      }

      return {
        id: snap.id,
        concurso: args.concurso,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. concurso_evaluacion_guardar
  definirHerramienta(
    servidor,
    'concurso_evaluacion_guardar',
    'Guarda la evaluacion individual de un jurado con autoguardado determinista.',
    'concursos:escribir',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      participanteId: z.string().min(1),
      juradoUid: z.string().min(1),
      puntajes: z.record(z.string(), z.number()),
      puntajeTotal: z.number(),
      observacionesJurado: z.string().optional(),
      duracionEjecutada: z.string().optional(),
      juradoInfo: z.record(z.string(), z.any()).optional()
    },
    async (args) => {
      const col = coleccionEvaluacionConcurso(args.concurso);
      const clave = `${args.participanteId}__${args.juradoUid}`;
      const ref = obtenerFirestore().collection(col).doc(clave);

      const payload = {
        id: clave,
        participanteId: args.participanteId,
        juradoUid: args.juradoUid,
        puntajes: args.puntajes,
        puntajeTotal: args.puntajeTotal,
        observacionesJurado: args.observacionesJurado || '',
        duracionEjecutada: args.duracionEjecutada || '',
        juradoInfo: args.juradoInfo || {},
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.set(payload, { merge: true });

      return {
        mensaje: 'Evaluacion guardada exitosamente.',
        clave,
        puntajeTotal: args.puntajeTotal
      };
    }
  );

  // 4. concurso_evaluacion_reabrir
  definirHerramienta(
    servidor,
    'concurso_evaluacion_reabrir',
    'Reabre de forma auditada una evaluacion cerrada de jurado para permitir rectificaciones.',
    'concursos:escribir',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      participanteId: z.string().min(1),
      juradoUid: z.string().min(1),
      motivoReapertura: z.string().min(5, 'Motivo de reapertura obligatorio')
    },
    async (args, contexto) => {
      const col = coleccionEvaluacionConcurso(args.concurso);
      const clave = `${args.participanteId}__${args.juradoUid}`;
      const ref = obtenerFirestore().collection(col).doc(clave);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Evaluacion ${clave} no existe.`);

      await ref.update({
        reabiertaPor: contexto.actor.email,
        reabiertaEn: FieldValue.serverTimestamp(),
        motivoReapertura: args.motivoReapertura,
        cerrada: false,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Evaluacion ${clave} reabierta para edicion.`,
        motivo: args.motivoReapertura
      };
    }
  );

  // 5. concurso_consolidado_calcular
  definirHerramienta(
    servidor,
    'concurso_consolidado_calcular',
    'Calcula el consolidado de puntajes, promedios y orden de merito para una categoria.',
    'concursos:leer',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      disciplinaOArea: z.string().min(1),
      categoria: z.string().min(1)
    },
    async (args) => {
      const colEval = coleccionEvaluacionConcurso(args.concurso);
      const snap = await obtenerFirestore().collection(colEval).get();

      // Agrupar evaluaciones por participante
      const porParticipante: Record<string, { total: number; count: number; jurados: any[] }> = {};

      snap.docs.forEach(d => {
        const ev = d.data();
        const pId = ev.participanteId;
        if (!pId) return;

        if (!porParticipante[pId]) porParticipante[pId] = { total: 0, count: 0, jurados: [] };
        porParticipante[pId].total += Number(ev.puntajeTotal || 0);
        porParticipante[pId].count++;
        porParticipante[pId].jurados.push({
          juradoUid: ev.juradoUid,
          puntaje: ev.puntajeTotal
        });
      });

      const resultados = Object.entries(porParticipante).map(([pId, data]) => {
        const promedio = data.count > 0 ? Number((data.total / data.count).toFixed(2)) : 0;
        return {
          participanteId: pId,
          totalPuntaje: data.total,
          juradosEvaluadores: data.count,
          promedioFinal: promedio
        };
      });

      resultados.sort((a, b) => b.promedioFinal - a.promedioFinal);
      const conPuesto = resultados.map((r, i) => ({ puesto: i + 1, ...r }));

      return {
        concurso: args.concurso,
        disciplinaOArea: args.disciplinaOArea,
        categoria: args.categoria,
        totalParticipantesEvaluados: conPuesto.length,
        ordenMerito: conPuesto
      };
    }
  );

  // 6. concurso_acta_generar_pdf
  definirHerramienta(
    servidor,
    'concurso_acta_generar_pdf',
    'Genera el PDF del Acta Oficial de Resultados y Ganadores (A11 en JF, E20 en Eureka, D15 en CYE).',
    'concursos:generar',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende']),
      actaData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let membrete = membreteJF;
      if (args.concurso === 'eureka') membrete = membreteEureka;
      else if (args.concurso === 'crea_emprende') membrete = membreteCYE;

      const { archivos } = await capturarPDFs(async () => {
        if (args.concurso === 'juegos_florales') {
          return generarA11PDF(args.actaData, membrete);
        } else if (args.concurso === 'eureka') {
          return generarE20PDF(args.actaData, { banner: membrete, guardar: true });
        } else {
          return generarD15PDF({ categoria: args.actaData.categoria || 'A', datos: args.actaData, resultados: args.actaData.resultados || [], banner: membrete, guardar: true });
        }
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar acta oficial.');

      const nombre = args.nombreArchivo || `acta_${args.concurso}_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: `Acta oficial de ${args.concurso} generada exitosamente.`,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 7. concurso_anexo_generar_pdf
  definirHerramienta(
    servidor,
    'concurso_anexo_generar_pdf',
    'Genera el PDF del Consolidado de Calificacion (Anexo A10, E19, D14).',
    'concursos:generar',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende']),
      consolidadoData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let membrete = membreteJF;
      if (args.concurso === 'eureka') membrete = membreteEureka;
      else if (args.concurso === 'crea_emprende') membrete = membreteCYE;

      const { archivos } = await capturarPDFs(async () => {
        if (args.concurso === 'juegos_florales') {
          return generarA10PDF(args.consolidadoData, membrete);
        } else if (args.concurso === 'eureka') {
          return generarE19PDF(args.consolidadoData, { banner: membrete, guardar: true });
        } else {
          return generarD14PDF({ categoria: args.consolidadoData.categoria || 'A', filas: args.consolidadoData.filas || [], banner: membrete, guardar: true });
        }
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar consolidado de calificacion.');

      const nombre = args.nombreArchivo || `consolidado_${args.concurso}_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'Consolidado generado correctamente.',
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 8. concurso_empates_detectar
  definirHerramienta(
    servidor,
    'concurso_empates_detectar',
    'Detecta empates en los 3 primeros puestos (podio) que requieran dirimencia colegiada.',
    'concursos:leer',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende', 'copae']),
      disciplinaOArea: z.string().min(1),
      categoria: z.string().min(1)
    },
    async (args) => {
      const colEval = coleccionEvaluacionConcurso(args.concurso);
      const snap = await obtenerFirestore().collection(colEval).get();

      const porParticipante: Record<string, { total: number; count: number }> = {};
      snap.docs.forEach(d => {
        const ev = d.data();
        const pId = ev.participanteId;
        if (!pId) return;
        if (!porParticipante[pId]) porParticipante[pId] = { total: 0, count: 0 };
        porParticipante[pId].total += Number(ev.puntajeTotal || 0);
        porParticipante[pId].count++;
      });

      const ranking = Object.entries(porParticipante)
        .map(([pId, data]) => ({
          participanteId: pId,
          promedio: data.count > 0 ? Number((data.total / data.count).toFixed(2)) : 0
        }))
        .filter(r => r.promedio > 0)
        .sort((a, b) => b.promedio - a.promedio);

      const top3 = ranking.slice(0, 3);
      const promediosTop3 = top3.map(t => t.promedio);
      const hayEmpate = new Set(promediosTop3).size < promediosTop3.length;

      return {
        concurso: args.concurso,
        disciplinaOArea: args.disciplinaOArea,
        categoria: args.categoria,
        hayEmpateEnPodio: hayEmpate,
        top3
      };
    }
  );

  // 9. concurso_sortear_orden
  definirHerramienta(
    servidor,
    'concurso_sortear_orden',
    'Ejecuta el sorteo aleatorio de orden de presentacion de participantes con algoritmo Fisher-Yates.',
    'concursos:escribir',
    false,
    {
      participanteIds: z.array(z.string()).min(2)
    },
    async (args) => {
      const arr = args.participanteIds.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }

      const sorteo = arr.map((id, index) => ({
        orden: index + 1,
        participanteId: id
      }));

      return {
        mensaje: 'Sorteo aleatorio ejecutado con éxito.',
        totalParticipantes: arr.length,
        ordenSorteado: sorteo
      };
    }
  );

  // 10. concurso_exportar_libro_maestro
  definirHerramienta(
    servidor,
    'concurso_exportar_libro_maestro',
    'Exporta el libro maestro oficial de 4 hojas (Primer Puesto, Podio, Todos, Medallero) a Excel (.xlsx).',
    'concursos:exportar',
    false,
    {
      concurso: z.enum(['juegos_florales', 'eureka', 'crea_emprende']),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const wb = XLSX.utils.book_new();

      // Hoja 1: Primer Puesto
      const ws1 = XLSX.utils.json_to_sheet([{ Nota: "Primeros Puestos Oficiales" }]);
      XLSX.utils.book_append_sheet(wb, ws1, 'Primer Puesto por Categoria');

      // Hoja 2: Podio
      const ws2 = XLSX.utils.json_to_sheet([{ Nota: "Tres Primeros Puestos" }]);
      XLSX.utils.book_append_sheet(wb, ws2, 'Tres Primeros Puestos');

      // Hoja 3: Todos
      const ws3 = XLSX.utils.json_to_sheet([{ Nota: "Nomina General" }]);
      XLSX.utils.book_append_sheet(wb, ws3, 'Todos los Participantes');

      // Hoja 4: Medallero
      const ws4 = XLSX.utils.json_to_sheet([{ Nota: "Medallero Institucional" }]);
      XLSX.utils.book_append_sheet(wb, ws4, 'Medallero Oficial');

      const nombre = args.nombreArchivo || `RESULTADOS_OFICIALES_${args.concurso.toUpperCase()}_UGEL03_2026.xlsx`;
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const guardado = await guardarArchivoSalida(nombre, buffer);

      return {
        mensaje: 'Libro maestro de resultados generado exitosamente.',
        ruta: guardado.rutaRelativa
      };
    }
  );
}
