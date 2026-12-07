import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import * as XLSX from 'xlsx';

export function registrarHerramientasReclamaciones(servidor: McpServer) {
  // 1. reclamacion_listar
  definirHerramienta(
    servidor,
    'reclamacion_listar',
    'Lista las reclamaciones y quejas registradas en el Libro de Reclamaciones virtual.',
    'sistema:admin',
    false,
    {
      estado: z.enum(['pendiente', 'en_tramite', 'atendida', 'desestimada', 'TODOS']).default('TODOS'),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('reclamaciones').orderBy('createdAt', 'desc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.estado !== 'TODOS') {
        list = list.filter(r => (r.estado || 'pendiente') === args.estado);
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, r => r.id);
    }
  );

  // 2. reclamacion_obtener
  definirHerramienta(
    servidor,
    'reclamacion_obtener',
    'Obtiene los detalles completos de una reclamacion por su identificador o codigo de registro.',
    'sistema:admin',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('reclamaciones').doc(args.id).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Reclamacion ${args.id} no existe.`);

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. reclamacion_actualizar_estado
  definirHerramienta(
    servidor,
    'reclamacion_actualizar_estado',
    'Actualiza el estado de atencion de una reclamacion y anade respuesta formal.',
    'sistema:admin',
    false,
    {
      id: z.string().min(1),
      nuevoEstado: z.enum(['en_tramite', 'atendida', 'desestimada']),
      respuesta: z.string().min(5, 'Respuesta motivada requerida')
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('reclamaciones').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Reclamacion ${args.id} no existe.`);

      await ref.update({
        estado: args.nuevoEstado,
        respuestaOficial: args.respuesta,
        atendidoPor: contexto.actor.email,
        atendidoEn: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Reclamacion ${args.id} actualizada a ${args.nuevoEstado}.`
      };
    }
  );

  // 4. reclamacion_exportar
  definirHerramienta(
    servidor,
    'reclamacion_exportar',
    'Exporta el libro de reclamaciones a formato Excel (.xlsx) en mcp-server/salidas/.',
    'sistema:admin',
    false,
    {
      formato: z.enum(['xlsx', 'csv']).default('xlsx')
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('reclamaciones').orderBy('createdAt', 'desc').get();
      const filas = snap.docs.map((d, i) => {
        const r = d.data();
        return {
          'N°': i + 1,
          ID: d.id,
          Codigo: r.codigo || d.id,
          Fecha: r.fecha || '',
          Reclamante: `${r.nombres || ''} ${r.apellidos || ''}`.trim(),
          DNI: r.dni || '',
          Telefono: r.telefono || '',
          Email: r.email || '',
          Tipo: r.tipo || 'RECLAMO',
          Detalle: r.detalle || r.motivo || '',
          Estado: r.estado || 'pendiente',
          Respuesta: r.respuestaOficial || ''
        };
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(filas);
      XLSX.utils.book_append_sheet(wb, ws, 'Libro de Reclamaciones');

      const ext = args.formato === 'csv' ? 'csv' : 'xlsx';
      const nombre = `reclamaciones_${Date.now()}.${ext}`;

      const buffer = args.formato === 'csv'
        ? Buffer.from(XLSX.utils.sheet_to_csv(ws), 'utf-8')
        : XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const guardado = await guardarArchivoSalida(nombre, buffer);
      return {
        mensaje: `Reclamaciones exportadas en ${ext.toUpperCase()}.`,
        totalReclamaciones: filas.length,
        ruta: guardado.rutaRelativa
      };
    }
  );
}
