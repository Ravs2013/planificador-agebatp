import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
import { hoyEnLimaStr } from '../nucleo/fechas.js';

function coleccionDirector(programa: 'EBA' | 'ETP'): string {
  return programa === 'ETP' ? 'monitoreoDirectorEtp' : 'monitoreoDirectorEba';
}

export function registrarHerramientasMonitoreoDirector(servidor: McpServer) {
  // 1. monitoreo_director_listar
  definirHerramienta(
    servidor,
    'monitoreo_director_listar',
    'Lista las fichas de monitoreo a directivos de CEBA o CETPRO.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      institucionId: z.string().optional(),
      ano: z.number().int().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const colName = coleccionDirector(args.programa);
      const snap = await obtenerFirestore().collection(colName).orderBy('fechaEjecucionISO', 'desc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.institucionId) {
        list = list.filter(f => f.institucionId === args.institucionId || f.cebaId === args.institucionId || f.cetproId === args.institucionId);
      }
      if (args.ano) {
        list = list.filter(f => typeof f.fechaEjecucionISO === 'string' && f.fechaEjecucionISO.startsWith(String(args.ano)));
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, f => f.id);
    }
  );

  // 2. monitoreo_director_obtener
  definirHerramienta(
    servidor,
    'monitoreo_director_obtener',
    'Obtiene la ficha de monitoreo de gestion directiva por su ID y programa.',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1)
    },
    async (args) => {
      const colName = coleccionDirector(args.programa);
      const snap = await obtenerFirestore().collection(colName).doc(args.id).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha directiva ${args.id} no existe en ${args.programa}.`);

      return {
        id: snap.id,
        programa: args.programa,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. monitoreo_director_crear
  definirHerramienta(
    servidor,
    'monitoreo_director_crear',
    'Crea una ficha de monitoreo a la gestion escolar y directiva institucional.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      institucionId: z.string().min(1),
      institucionNombre: z.string().min(3),
      directorNombre: z.string().min(3),
      directorDni: z.string().length(8),
      especialistaNombre: z.string().min(3),
      fechaEjecucionISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(hoyEnLimaStr()),
      dimensiones: z.record(z.string(), z.any()).default({}),
      compromisos: z.array(z.string()).default([])
    },
    async (args, contexto) => {
      const colName = coleccionDirector(args.programa);
      const id = `DIR-${args.programa}-${Date.now()}`;

      const payload = {
        id,
        programa: args.programa,
        institucionId: args.institucionId,
        institucionNombre: args.institucionNombre,
        directorNombre: args.directorNombre,
        directorDni: args.directorDni,
        especialistaNombre: args.especialistaNombre,
        fechaEjecucionISO: args.fechaEjecucionISO,
        dimensiones: args.dimensiones,
        compromisos: args.compromisos,
        cargadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      await obtenerFirestore().collection(colName).doc(id).set(payload);
      return {
        mensaje: 'Ficha de monitoreo directivo creada.',
        id
      };
    }
  );

  // 4. monitoreo_director_actualizar
  definirHerramienta(
    servidor,
    'monitoreo_director_actualizar',
    'Actualiza campos o dimensiones de la ficha de monitoreo directivo.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args) => {
      const colName = coleccionDirector(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      await ref.update({
        ...args.datos,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Ficha directiva ${args.id} actualizada con exito.`
      };
    }
  );

  // 5. monitoreo_director_eliminar
  definirHerramienta(
    servidor,
    'monitoreo_director_eliminar',
    'Elimina una ficha de monitoreo directivo enviandola a la papelera mcpPapelera.',
    'monitoreo:eliminar',
    true, // Requiere confirmacion
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const colName = coleccionDirector(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha directiva ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera(colName, args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Ficha directiva ${args.id} eliminada y respaldada en papelera.`,
        idPapelera
      };
    }
  );

  // 6. monitoreo_director_dimension_calificar
  definirHerramienta(
    servidor,
    'monitoreo_director_dimension_calificar',
    'Asigna calificacion o estado de cumplimiento a una dimension de gestion directiva.',
    'monitoreo:escribir',
    false,
    {
      programa: z.enum(['EBA', 'ETP']),
      id: z.string().min(1),
      dimensionClave: z.string().min(1),
      cumple: z.boolean(),
      evidencia: z.string().optional()
    },
    async (args) => {
      const colName = coleccionDirector(args.programa);
      const ref = obtenerFirestore().collection(colName).doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Ficha ${args.id} no existe.`);

      await ref.update({
        [`dimensiones.${args.dimensionClave}`]: {
          cumple: args.cumple,
          evidencia: args.evidencia || '',
          fecha: hoyEnLimaStr()
        },
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Dimension ${args.dimensionClave} actualizada en ficha directiva ${args.id}.`
      };
    }
  );

  // 7. monitoreo_director_estadisticas
  definirHerramienta(
    servidor,
    'monitoreo_director_estadisticas',
    'Calcula porcentaje general de cumplimiento de instrumentos de gestion escolar (PEI, PAT, RI, PCI).',
    'monitoreo:leer',
    false,
    {
      programa: z.enum(['EBA', 'ETP'])
    },
    async (args) => {
      const colName = coleccionDirector(args.programa);
      const snap = await obtenerFirestore().collection(colName).get();
      const list = snap.docs.map(d => d.data());

      let totalDimensionesEvaluadas = 0;
      let totalCumplidas = 0;

      list.forEach(f => {
        const dims = f.dimensiones || {};
        Object.values(dims).forEach((dVal: any) => {
          totalDimensionesEvaluadas++;
          if (dVal?.cumple === true || dVal === true) {
            totalCumplidas++;
          }
        });
      });

      const porcentaje = totalDimensionesEvaluadas > 0 ? Number(((totalCumplidas / totalDimensionesEvaluadas) * 100).toFixed(1)) : 0;

      return {
        programa: args.programa,
        totalFichasDirectivas: list.length,
        totalDimensionesEvaluadas,
        totalCumplidas,
        porcentajeCumplimientoGeneral: `${porcentaje}%`
      };
    }
  );
}
