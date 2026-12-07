import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
// @ts-ignore
import { matchPerson, classifyDoc, semanaDeFila, movimientoHash, computePersonas, CAT_LABEL } from '../../../src/utils/esinadHelpers.js';
import * as XLSX from 'xlsx';

export function registrarHerramientasProduccionEsinad(servidor: McpServer) {
  // 1. produccion_semanas_listar
  definirHerramienta(
    servidor,
    'produccion_semanas_listar',
    'Lista las semanas epidemiologicas/laborales ISO registradas en E-SINAD.',
    'monitoreo:leer',
    false,
    {
      limite: z.number().int().min(1).max(100).default(52),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'desc').get();
      const list = snap.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          semana: data.semana || d.id,
          totalDocumentos: Array.isArray(data.documentos) ? data.documentos.length : 0,
          totalMovimientos: Array.isArray(data.movimientos) ? data.movimientos.length : 0,
          totalPersonas: Array.isArray(data.personas) ? data.personas.length : 0,
          actualizadoEn: data.updatedAt
        };
      });

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, s => s.id);
    }
  );

  // 2. produccion_semana_obtener
  definirHerramienta(
    servidor,
    'produccion_semana_obtener',
    'Obtiene los documentos, movimientos y productividad por persona para una semana ISO.',
    'monitoreo:leer',
    false,
    {
      semana: z.string().regex(/^\d{4}-W\d{2}$/, 'Formato YYYY-Www (ej. 2026-W23)')
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').doc(args.semana).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Semana ${args.semana} no existe en E-SINAD.`);

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. produccion_semana_crear
  definirHerramienta(
    servidor,
    'produccion_semana_crear',
    'Inicializa o crea manualmente un registro semanal de produccion E-SINAD.',
    'monitoreo:escribir',
    false,
    {
      semana: z.string().regex(/^\d{4}-W\d{2}$/)
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('esinadSemanas').doc(args.semana);
      const snap = await ref.get();
      if (snap.exists) throw new ErrorNegocio('CONFLICTO', `La semana ${args.semana} ya existe.`);

      const payload = {
        semana: args.semana,
        documentos: [],
        movimientos: [],
        personas: computePersonas([], []),
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.set(payload);
      return {
        mensaje: `Semana ${args.semana} inicializada exitosamente.`,
        semana: args.semana
      };
    }
  );

  // 4. produccion_semana_importar_excel
  definirHerramienta(
    servidor,
    'produccion_semana_importar_excel',
    'Importa el archivo Excel de reporte E-SINAD clasificando automaticamente documentos y especialistas.',
    'monitoreo:escribir',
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
      if (!primerHoja) throw new ErrorNegocio('VALIDACION', 'El archivo no contiene hojas de calculo.');

      const filas: any[] = XLSX.utils.sheet_to_json(wb.Sheets[primerHoja]);
      if (filas.length === 0) throw new ErrorNegocio('VALIDACION', 'El archivo no contiene filas.');

      // Procesar por semanas
      const porSemana: Record<string, { docs: any[]; movs: any[] }> = {};

      filas.forEach((r, idx) => {
        const semId = semanaDeFila(r);
        if (!porSemana[semId]) porSemana[semId] = { docs: [], movs: [] };

        const matched = matchPerson(r.destino || r.remiteOficina || r.usuario || r.responsable);
        const personId = matched ? matched.id : null;
        const categoria = classifyDoc(r.tipoDocumento);

        const mov = {
          id: `MOV-${Date.now()}-${idx}`,
          expediente: String(r.expediente || r.numeroExpediente || ''),
          tipoDocumento: String(r.tipoDocumento || ''),
          fechaDerivacion: String(r.fechaDerivacion || ''),
          fechaIngreso: String(r.fechaIngreso || ''),
          destino: String(r.destino || ''),
          remiteOficina: String(r.remiteOficina || ''),
          personId,
          hash: movimientoHash(r)
        };
        porSemana[semId].movs.push(mov);

        if (categoria && personId) {
          porSemana[semId].docs.push({
            id: `DOC-${Date.now()}-${idx}`,
            expediente: mov.expediente,
            tipoDocumento: mov.tipoDocumento,
            categoria: CAT_LABEL[categoria] || categoria,
            fecha: mov.fechaDerivacion || mov.fechaIngreso,
            personId
          });
        }
      });

      const batch = obtenerFirestore().batch();
      const semanasAfectadas: string[] = [];

      for (const [semId, datos] of Object.entries(porSemana)) {
        const ref = obtenerFirestore().collection('esinadSemanas').doc(semId);
        const personas = computePersonas(datos.docs, datos.movs);

        batch.set(ref, {
          semana: semId,
          documentos: datos.docs,
          movimientos: datos.movs,
          personas,
          actualizadoPor: contexto.actor.email,
          updatedAt: FieldValue.serverTimestamp()
        }, { merge: true });

        semanasAfectadas.push(semId);
      }

      await batch.commit();

      return {
        mensaje: `Se importaron datos para ${semanasAfectadas.length} semanas E-SINAD.`,
        semanas: semanasAfectadas,
        totalFilasLeidas: filas.length
      };
    }
  );

  // 5. produccion_persona_resumen
  definirHerramienta(
    servidor,
    'produccion_persona_resumen',
    'Calcula la productividad total de un miembro del equipo E-SINAD a lo largo de las semanas.',
    'monitoreo:leer',
    false,
    {
      personId: z.number().int().min(1).max(10)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').get();
      let totalInformes = 0;
      let totalOficios = 0;
      let totalOficiosMultiples = 0;
      let totalMemorandums = 0;
      let totalMovimientos = 0;

      snap.docs.forEach(d => {
        const personas: any[] = d.data().personas || [];
        const pers = personas.find(p => p.personId === args.personId);
        if (pers) {
          totalInformes += Number(pers.informes || 0);
          totalOficios += Number(pers.oficios || 0);
          totalOficiosMultiples += Number(pers.oficiosMultiples || 0);
          totalMemorandums += Number(pers.memorandums || 0);
          totalMovimientos += Number(pers.procesadosSinad || 0);
        }
      });

      return {
        personId: args.personId,
        totalSemanasAnalizadas: snap.size,
        totalInformes,
        totalOficios,
        totalOficiosMultiples,
        totalMemorandums,
        totalDocumentosEmitidos: totalInformes + totalOficios + totalOficiosMultiples + totalMemorandums,
        totalMovimientosProcesados: totalMovimientos
      };
    }
  );

  // 6. produccion_ranking_especialistas
  definirHerramienta(
    servidor,
    'produccion_ranking_especialistas',
    'Genera el ranking de productividad del equipo ordenado por documentos resueltos.',
    'monitoreo:leer',
    false,
    {},
    async () => {
      const snap = await obtenerFirestore().collection('esinadSemanas').get();
      const rankingMap: Record<number, any> = {};

      snap.docs.forEach(d => {
        const personas: any[] = d.data().personas || [];
        personas.forEach(p => {
          if (!rankingMap[p.personId]) {
            rankingMap[p.personId] = {
              personId: p.personId,
              nombre: p.shortName,
              rol: p.rol,
              tipo: p.tipo,
              totalReal: 0,
              informes: 0,
              oficios: 0,
              oficiosMultiples: 0,
              memorandums: 0,
              movimientos: 0
            };
          }
          rankingMap[p.personId].totalReal += Number(p.totalReal || 0);
          rankingMap[p.personId].informes += Number(p.informes || 0);
          rankingMap[p.personId].oficios += Number(p.oficios || 0);
          rankingMap[p.personId].oficiosMultiples += Number(p.oficiosMultiples || 0);
          rankingMap[p.personId].memorandums += Number(p.memorandums || 0);
          rankingMap[p.personId].movimientos += Number(p.procesadosSinad || 0);
        });
      });

      const ranking = Object.values(rankingMap).sort((a: any, b: any) => b.totalReal - a.totalReal);
      return {
        totalEspecialistas: ranking.length,
        ranking
      };
    }
  );

  // 7. produccion_tipos_documentos
  definirHerramienta(
    servidor,
    'produccion_tipos_documentos',
    'Calcula la distribucion por tipo de documento oficial procesado en E-SINAD.',
    'monitoreo:leer',
    false,
    {
      semana: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').get();
      let docs: any[] = [];

      snap.docs.forEach(d => {
        if (!args.semana || d.id === args.semana) {
          const docList = d.data().documentos || [];
          docs.push(...docList);
        }
      });

      const distribucion: Record<string, number> = {};
      docs.forEach(d => {
        const cat = d.categoria || 'Otros';
        distribucion[cat] = (distribucion[cat] || 0) + 1;
      });

      return {
        filtroSemana: args.semana || 'todas',
        totalDocumentos: docs.length,
        distribucion
      };
    }
  );

  // 8. produccion_cuello_botella
  definirHerramienta(
    servidor,
    'produccion_cuello_botella',
    'Detecta expedientes o movimientos con dias de retraso en la atencion documental.',
    'monitoreo:leer',
    false,
    {
      semana: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').get();
      let movs: any[] = [];

      snap.docs.forEach(d => {
        if (!args.semana || d.id === args.semana) {
          const mList = d.data().movimientos || [];
          movs.push(...mList);
        }
      });

      const retenidos = movs.filter(m => !m.destino || m.destino.includes('PENDIENTE'));

      return {
        filtroSemana: args.semana || 'todas',
        totalMovimientosAnalizados: movs.length,
        totalRetenidos: retenidos.length,
        muestraRetenidos: retenidos.slice(0, 10)
      };
    }
  );

  // 9. produccion_eliminar_semana
  definirHerramienta(
    servidor,
    'produccion_eliminar_semana',
    'Elimina un registro semanal de E-SINAD enviandolo a la papelera mcpPapelera.',
    'monitoreo:eliminar',
    true, // Requiere confirmacion
    {
      semana: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('esinadSemanas').doc(args.semana);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Semana ${args.semana} no existe.`);

      const idPapelera = await enviarAPapelera('esinadSemanas', args.semana, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Semana ${args.semana} eliminada y respaldada en papelera.`,
        idPapelera
      };
    }
  );

  // 10. produccion_exportar_semana
  definirHerramienta(
    servidor,
    'produccion_exportar_semana',
    'Exporta el reporte detallado de una semana E-SINAD a Excel en mcp-server/salidas/.',
    'monitoreo:exportar',
    false,
    {
      semana: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').doc(args.semana).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Semana ${args.semana} no existe.`);

      const data = snap.data()!;
      const wb = XLSX.utils.book_new();

      // Hoja de Resumen de Productividad
      const wsPersonas = XLSX.utils.json_to_sheet(data.personas || []);
      XLSX.utils.book_append_sheet(wb, wsPersonas, 'Productividad Especialistas');

      // Hoja de Documentos
      const wsDocs = XLSX.utils.json_to_sheet(data.documentos || []);
      XLSX.utils.book_append_sheet(wb, wsDocs, 'Documentos Clasificados');

      const nombre = `esinad_${args.semana}_${Date.now()}.xlsx`;
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      const guardado = await guardarArchivoSalida(nombre, buffer);

      return {
        mensaje: `Reporte semanal exportado correctamente en Excel.`,
        ruta: guardado.rutaRelativa
      };
    }
  );

  // 11. produccion_movimiento_deduplicar
  definirHerramienta(
    servidor,
    'produccion_movimiento_deduplicar',
    'Audita los movimientos de una semana contra duplicidad segun el hash estandar.',
    'monitoreo:leer',
    false,
    {
      semana: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').doc(args.semana).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Semana ${args.semana} no existe.`);

      const movs: any[] = snap.data()!.movimientos || [];
      const hashSet = new Set<string>();
      let duplicados = 0;

      movs.forEach(m => {
        const h = m.hash || movimientoHash(m);
        if (hashSet.has(h)) duplicados++;
        else hashSet.add(h);
      });

      return {
        semana: args.semana,
        totalMovimientos: movs.length,
        movimientosUnicos: hashSet.size,
        duplicadosDetectados: duplicados
      };
    }
  );

  // 12. produccion_comparativo_mensual
  definirHerramienta(
    servidor,
    'produccion_comparativo_mensual',
    'Compara la produccion documental entre semanas consecutivas de un mes.',
    'monitoreo:leer',
    false,
    {
      ano: z.number().int().default(2026)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'asc').get();
      const semanas = snap.docs
        .map(d => d.data())
        .filter(s => typeof s.semana === 'string' && s.semana.startsWith(String(args.ano)));

      const comparativo = semanas.map(s => ({
        semana: s.semana,
        totalDocumentos: Array.isArray(s.documentos) ? s.documentos.length : 0,
        totalMovimientos: Array.isArray(s.movimientos) ? s.movimientos.length : 0
      }));

      return {
        ano: args.ano,
        totalSemanas: comparativo.length,
        comparativo
      };
    }
  );
}
