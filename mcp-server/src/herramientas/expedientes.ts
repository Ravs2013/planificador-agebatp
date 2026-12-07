import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import * as XLSX from 'xlsx';

export function registrarHerramientasExpedientes(servidor: McpServer) {
  // 1. expediente_listar
  definirHerramienta(
    servidor,
    'expediente_listar',
    'Lista los expedientes registrados en el sistema con filtros opcionales de estado y especialista.',
    'planificador:leer',
    false,
    {
      estado: z.enum(['en_tramite', 'derivado', 'atendido', 'archivado', 'TODOS']).default('TODOS'),
      especialistaId: z.string().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      // Obtener desde esinadSemanas movimientos consolidados
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'desc').limit(12).get();
      const expMap = new Map<string, any>();

      snap.docs.forEach(d => {
        const movs: any[] = d.data().movimientos || [];
        movs.forEach(m => {
          if (!m.expediente) return;
          if (!expMap.has(m.expediente)) {
            expMap.set(m.expediente, {
              numero: m.expediente,
              tipoDocumento: m.tipoDocumento,
              fechaIngreso: m.fechaIngreso,
              fechaDerivacion: m.fechaDerivacion,
              destino: m.destino,
              remiteOficina: m.remiteOficina,
              personId: m.personId,
              semana: d.id,
              estado: m.destino && m.destino.includes('ARCHIVO') ? 'archivado' : 'en_tramite'
            });
          }
        });
      });

      let list = Array.from(expMap.values());
      if (args.estado !== 'TODOS') {
        list = list.filter(e => e.estado === args.estado);
      }
      if (args.especialistaId) {
        list = list.filter(e => String(e.personId) === args.especialistaId);
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, e => e.numero);
    }
  );

  // 2. expediente_obtener
  definirHerramienta(
    servidor,
    'expediente_obtener',
    'Obtiene el historial completo de movimientos y derivaciones de un expediente especifico.',
    'planificador:leer',
    false,
    {
      numeroExpediente: z.string().min(1, 'Numero de expediente requerido')
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').get();
      const movimientos: any[] = [];

      snap.docs.forEach(d => {
        const movs: any[] = d.data().movimientos || [];
        movs.forEach(m => {
          if (String(m.expediente).trim() === args.numeroExpediente.trim()) {
            movimientos.push({
              semana: d.id,
              ...m
            });
          }
        });
      });

      if (movimientos.length === 0) {
        throw new ErrorNegocio('NO_ENCONTRADO', `Expediente ${args.numeroExpediente} no encontrado en registros.`);
      }

      return {
        numeroExpediente: args.numeroExpediente,
        totalMovimientos: movimientos.length,
        movimientos
      };
    }
  );

  // 3. expediente_actualizar_estado
  definirHerramienta(
    servidor,
    'expediente_actualizar_estado',
    'Actualiza el estado de tramite de un expediente.',
    'planificador:escribir',
    false,
    {
      numeroExpediente: z.string().min(1),
      nuevoEstado: z.enum(['en_tramite', 'derivado', 'atendido', 'archivado']),
      observacion: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('expedientesEstado').doc(args.numeroExpediente);
      await ref.set({
        numeroExpediente: args.numeroExpediente,
        estado: args.nuevoEstado,
        observacion: args.observacion || '',
        actualizadoPor: contexto.actor.email,
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

      return {
        mensaje: `Estado del expediente ${args.numeroExpediente} actualizado a ${args.nuevoEstado}.`
      };
    }
  );

  // 4. expediente_buscar
  definirHerramienta(
    servidor,
    'expediente_buscar',
    'Busca expedientes por remitente, asunto, destino o codigo.',
    'planificador:leer',
    false,
    {
      criterio: z.string().min(2, 'Criterio de busqueda minimo de 2 caracteres')
    },
    async (args) => {
      const qLower = args.criterio.toLowerCase();
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'desc').limit(20).get();
      const coincidencias: any[] = [];

      snap.docs.forEach(d => {
        const movs: any[] = d.data().movimientos || [];
        movs.forEach(m => {
          const matchStr = [m.expediente, m.tipoDocumento, m.destino, m.remiteOficina].join(' ').toLowerCase();
          if (matchStr.includes(qLower)) {
            coincidencias.push({
              semana: d.id,
              ...m
            });
          }
        });
      });

      return {
        criterio: args.criterio,
        totalEncontrados: coincidencias.length,
        muestra: coincidencias.slice(0, 50)
      };
    }
  );

  // 5. expediente_alertas_vencimiento
  definirHerramienta(
    servidor,
    'expediente_alertas_vencimiento',
    'Identifica expedientes con mas de 30 dias de ingreso sin movimiento resolutivo.',
    'planificador:leer',
    false,
    {
      diasLimite: z.number().int().min(5).max(60).default(30)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'desc').limit(8).get();
      const alertas: any[] = [];
      const ahora = Date.now();

      snap.docs.forEach(d => {
        const movs: any[] = d.data().movimientos || [];
        movs.forEach(m => {
          if (!m.fechaIngreso) return;
          const [y, mes, dia] = m.fechaIngreso.split('-').map(Number);
          if (y && mes && dia) {
            const fIngreso = new Date(Date.UTC(y, mes - 1, dia)).getTime();
            const diasTranscurridos = Math.round((ahora - fIngreso) / (1000 * 60 * 60 * 24));
            if (diasTranscurridos > args.diasLimite && (!m.destino || !m.destino.includes('ARCHIVO'))) {
              alertas.push({
                expediente: m.expediente,
                fechaIngreso: m.fechaIngreso,
                diasTranscurridos,
                responsableActual: m.destino || 'Sin asignar'
              });
            }
          }
        });
      });

      return {
        diasUmbral: args.diasLimite,
        totalAlertas: alertas.length,
        alertas: alertas.slice(0, 30)
      };
    }
  );

  // 6. expediente_asignar
  definirHerramienta(
    servidor,
    'expediente_asignar',
    'Asigna formalmente un expediente a un especialista o asistente de AGEBATP.',
    'planificador:escribir',
    false,
    {
      numeroExpediente: z.string().min(1),
      personId: z.number().int().min(1).max(10),
      instruccion: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('expedientesAsignados').doc(args.numeroExpediente);
      await ref.set({
        numeroExpediente: args.numeroExpediente,
        personId: args.personId,
        instruccion: args.instruccion || '',
        asignadoPor: contexto.actor.email,
        fechaAsignacion: FieldValue.serverTimestamp()
      }, { merge: true });

      return {
        mensaje: `Expediente ${args.numeroExpediente} asignado exitosamente al especialista ${args.personId}.`
      };
    }
  );

  // 7. expediente_exportar
  definirHerramienta(
    servidor,
    'expediente_exportar',
    'Exporta el consolidado de expedientes a formato Excel (.xlsx) en mcp-server/salidas/.',
    'monitoreo:exportar',
    false,
    {
      formato: z.enum(['xlsx', 'csv']).default('xlsx')
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('esinadSemanas').orderBy('semana', 'desc').limit(8).get();
      const filas: any[] = [];
      let i = 1;

      snap.docs.forEach(d => {
        const movs: any[] = d.data().movimientos || [];
        movs.forEach(m => {
          filas.push({
            'N°': i++,
            Semana: d.id,
            Expediente: m.expediente,
            TipoDocumento: m.tipoDocumento,
            FechaIngreso: m.fechaIngreso || '',
            FechaDerivacion: m.fechaDerivacion || '',
            Destino: m.destino || '',
            Remitente: m.remiteOficina || ''
          });
        });
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(filas);
      XLSX.utils.book_append_sheet(wb, ws, 'Expedientes');

      const ext = args.formato === 'csv' ? 'csv' : 'xlsx';
      const nombre = `expedientes_${Date.now()}.${ext}`;

      const buffer = args.formato === 'csv'
        ? Buffer.from(XLSX.utils.sheet_to_csv(ws), 'utf-8')
        : XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const guardado = await guardarArchivoSalida(nombre, buffer);
      return {
        mensaje: `Expedientes exportados en ${ext.toUpperCase()}.`,
        totalFilas: filas.length,
        ruta: guardado.rutaRelativa
      };
    }
  );
}
