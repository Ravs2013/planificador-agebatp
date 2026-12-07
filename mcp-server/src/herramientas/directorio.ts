import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { obtenerFirestore, obtenerAuth, FieldValue } from '../firebase/admin.js';
import { normalizarTimestamps } from '../firebase/conversion.js';
import { definirHerramienta } from '../nucleo/herramienta.js';
import { ErrorNegocio } from '../nucleo/errores.js';
import { paginarArreglo } from '../nucleo/paginacion.js';
import { guardarArchivoSalida } from '../nucleo/archivos.js';
import { enviarAPapelera } from '../nucleo/papelera.js';
import { getCebaId, getCetproId } from '../nucleo/ids.js';
// @ts-ignore
import { parseDirectorioCebaV2, parseDirectorioCetproV2 } from '../../../src/utils/directorioExcel.js';
import * as XLSX from 'xlsx';

const CAMPOS_LEGACY_CEBA = [
  "alumnosInicial", "alumnosIntermedio", "alumnosAvanzado",
  "docentesInicial", "docentesIntermedio", "docentesAvanzado",
  "aulasInicial", "aulasIntermedio", "aulasAvanzado",
  "cicloInicialPresencial", "cicloIntermedioPresencial", "cicloAvanzadoPresencial",
  "cicloInicialSemipresencial", "cicloIntermedioSemipresencial", "cicloAvanzadoSemipresencial",
  "cicloInicialDistancia", "cicloIntermedioDistancia", "cicloAvanzadoDistancia"
];

export function registrarHerramientasDirectorio(servidor: McpServer) {
  // 1. directorio_ceba_listar
  definirHerramienta(
    servidor,
    'directorio_ceba_listar',
    'Lista las instituciones CEBA con filtros opcionales de distrito, gestion y paginacion.',
    'directorio:leer',
    false,
    {
      distrito: z.string().optional(),
      tipoGestion: z.string().optional(),
      conPendientes: z.boolean().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('directorioCeba').orderBy('nombre', 'asc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.distrito) {
        list = list.filter(c => (c.distrito || '').toLowerCase() === args.distrito!.toLowerCase());
      }
      if (args.tipoGestion) {
        list = list.filter(c => (c.tipoGestion || '').toLowerCase() === args.tipoGestion!.toLowerCase());
      }
      if (args.conPendientes !== undefined) {
        list = list.filter(c => Boolean(c.fichaPendiente) === args.conPendientes);
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, c => c.id);
    }
  );

  // 2. directorio_ceba_obtener
  definirHerramienta(
    servidor,
    'directorio_ceba_obtener',
    'Obtiene los datos completos de un CEBA por su identificador o codigo modular.',
    'directorio:leer',
    false,
    {
      identificador: z.string().min(1, 'ID o codigo modular requerido')
    },
    async (args) => {
      let docRef = obtenerFirestore().collection('directorioCeba').doc(args.identificador);
      let snap = await docRef.get();

      if (!snap.exists) {
        const q = await obtenerFirestore().collection('directorioCeba')
          .where('codigoModularAvanzado', '==', args.identificador)
          .limit(1)
          .get();
        if (!q.empty) {
          snap = q.docs[0];
        } else {
          throw new ErrorNegocio('NO_ENCONTRADO', `Institucion CEBA ${args.identificador} no encontrada.`);
        }
      }

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. directorio_ceba_crear
  definirHerramienta(
    servidor,
    'directorio_ceba_crear',
    'Registra un nuevo CEBA con ID determinista segun precedencia oficial.',
    'directorio:escribir',
    false,
    {
      nombre: z.string().min(3, 'Nombre requerido'),
      codigoModularAvanzado: z.string().optional(),
      codigoModularInicialIntermedio: z.string().optional(),
      codigoLocal: z.string().optional(),
      tipoGestion: z.string().default('ESTATAL'),
      distrito: z.string().min(2),
      direccion: z.string().optional(),
      directorNombres: z.string().optional(),
      directorApellidoPaterno: z.string().optional(),
      directorApellidoMaterno: z.string().optional(),
      directorDni: z.string().optional(),
      directorCorreoInstitucional: z.string().email().optional(),
      directorCorreoPersonal: z.string().optional(),
      directorCelular: z.string().optional()
    },
    async (args, contexto) => {
      const payload: Record<string, any> = {
        nombre: args.nombre,
        tipoGestion: args.tipoGestion,
        distrito: args.distrito,
        direccion: args.direccion || '',
        sedes: [],
        areas: [],
        personal: [],
        actualizadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      if (args.codigoModularAvanzado) payload.codigoModularAvanzado = args.codigoModularAvanzado;
      if (args.codigoModularInicialIntermedio) payload.codigoModularInicialIntermedio = args.codigoModularInicialIntermedio;
      if (args.codigoLocal) payload.codigoLocal = args.codigoLocal;
      if (args.directorNombres) payload.nombres = args.directorNombres;
      if (args.directorApellidoPaterno) payload.apellidoPaterno = args.directorApellidoPaterno;
      if (args.directorApellidoMaterno) payload.apellidoMaterno = args.directorApellidoMaterno;
      if (args.directorDni) payload.dni = args.directorDni;
      if (args.directorCorreoInstitucional) payload.correoInstitucional = args.directorCorreoInstitucional;
      if (args.directorCorreoPersonal) payload.correoPersonal = args.directorCorreoPersonal;
      if (args.directorCelular) payload.celular = args.directorCelular;

      const id = getCebaId(payload);
      payload.id = id;

      await obtenerFirestore().collection('directorioCeba').doc(id).set(payload, { merge: true });

      return {
        mensaje: `CEBA registrado exitosamente con ID ${id}.`,
        id
      };
    }
  );

  // 4. directorio_ceba_actualizar
  definirHerramienta(
    servidor,
    'directorio_ceba_actualizar',
    'Actualiza campos generales o de infraestructura de un CEBA existente.',
    'directorio:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('directorioCeba').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `CEBA ${args.id} no existe.`);

      const patch: Record<string, any> = {
        ...args.datos,
        actualizadoPor: contexto.actor.email,
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.update(patch);
      return {
        mensaje: `CEBA ${args.id} actualizado con exito.`,
        campos: Object.keys(args.datos)
      };
    }
  );

  // 5. directorio_ceba_eliminar
  definirHerramienta(
    servidor,
    'directorio_ceba_eliminar',
    'Elimina un CEBA del directorio enviandolo a la papelera mcpPapelera.',
    'directorio:eliminar',
    true, // Requiere confirmacion
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('directorioCeba').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `CEBA ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera('directorioCeba', args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `CEBA ${args.id} eliminado y respaldado en papelera.`,
        idPapelera
      };
    }
  );

  // 6. directorio_cetpro_listar
  definirHerramienta(
    servidor,
    'directorio_cetpro_listar',
    'Lista las instituciones CETPRO con filtros opcionales de distrito, gestion y paginacion.',
    'directorio:leer',
    false,
    {
      distrito: z.string().optional(),
      tipoGestion: z.string().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('directorioCetpro').orderBy('nombre', 'asc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.distrito) {
        list = list.filter(c => (c.distrito || '').toLowerCase() === args.distrito!.toLowerCase());
      }
      if (args.tipoGestion) {
        list = list.filter(c => (c.tipoGestion || '').toLowerCase() === args.tipoGestion!.toLowerCase());
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, c => c.id);
    }
  );

  // 7. directorio_cetpro_obtener
  definirHerramienta(
    servidor,
    'directorio_cetpro_obtener',
    'Obtiene los datos completos de un CETPRO por su identificador o codigo modular.',
    'directorio:leer',
    false,
    {
      identificador: z.string().min(1)
    },
    async (args) => {
      let docRef = obtenerFirestore().collection('directorioCetpro').doc(args.identificador);
      let snap = await docRef.get();

      if (!snap.exists) {
        const q = await obtenerFirestore().collection('directorioCetpro')
          .where('codigoModular', '==', args.identificador)
          .limit(1)
          .get();
        if (!q.empty) {
          snap = q.docs[0];
        } else {
          throw new ErrorNegocio('NO_ENCONTRADO', `Institucion CETPRO ${args.identificador} no encontrada.`);
        }
      }

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 8. directorio_cetpro_crear
  definirHerramienta(
    servidor,
    'directorio_cetpro_crear',
    'Registra un nuevo CETPRO con ID determinista segun precedencia oficial.',
    'directorio:escribir',
    false,
    {
      nombre: z.string().min(3),
      codigoModular: z.string().optional(),
      codigoLocal: z.string().optional(),
      tipoGestion: z.string().default('ESTATAL'),
      distrito: z.string().min(2),
      direccion: z.string().optional(),
      directorNombres: z.string().optional(),
      directorApellidoPaterno: z.string().optional(),
      directorApellidoMaterno: z.string().optional(),
      directorDni: z.string().optional(),
      directorCorreoInstitucional: z.string().email().optional(),
      directorCorreoPersonal: z.string().optional(),
      directorCelular: z.string().optional()
    },
    async (args, contexto) => {
      const payload: Record<string, any> = {
        nombre: args.nombre,
        tipoGestion: args.tipoGestion,
        distrito: args.distrito,
        direccion: args.direccion || '',
        programas: [],
        talleres: [],
        modulosFormacionContinua: [],
        personal: [],
        actualizadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      if (args.codigoModular) payload.codigoModular = args.codigoModular;
      if (args.codigoLocal) payload.codigoLocal = args.codigoLocal;
      if (args.directorNombres) payload.nombres = args.directorNombres;
      if (args.directorApellidoPaterno) payload.apellidoPaterno = args.directorApellidoPaterno;
      if (args.directorApellidoMaterno) payload.apellidoMaterno = args.directorApellidoMaterno;
      if (args.directorDni) payload.dni = args.directorDni;
      if (args.directorCorreoInstitucional) payload.correoInstitucional = args.directorCorreoInstitucional;
      if (args.directorCorreoPersonal) payload.correoPersonal = args.directorCorreoPersonal;
      if (args.directorCelular) payload.celular = args.directorCelular;

      const id = getCetproId(payload);
      payload.id = id;

      await obtenerFirestore().collection('directorioCetpro').doc(id).set(payload, { merge: true });

      return {
        mensaje: `CETPRO registrado exitosamente con ID ${id}.`,
        id
      };
    }
  );

  // 9. directorio_cetpro_actualizar
  definirHerramienta(
    servidor,
    'directorio_cetpro_actualizar',
    'Actualiza campos generales o de infraestructura de un CETPRO existente.',
    'directorio:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('directorioCetpro').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `CETPRO ${args.id} no existe.`);

      const patch: Record<string, any> = {
        ...args.datos,
        actualizadoPor: contexto.actor.email,
        updatedAt: FieldValue.serverTimestamp()
      };

      await ref.update(patch);
      return {
        mensaje: `CETPRO ${args.id} actualizado con exito.`,
        campos: Object.keys(args.datos)
      };
    }
  );

  // 10. directorio_cetpro_eliminar
  definirHerramienta(
    servidor,
    'directorio_cetpro_eliminar',
    'Elimina un CETPRO del directorio enviandolo a la papelera mcpPapelera.',
    'directorio:eliminar',
    true, // Requiere confirmacion
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('directorioCetpro').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `CETPRO ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera('directorioCetpro', args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `CETPRO ${args.id} eliminado y respaldado en papelera.`,
        idPapelera
      };
    }
  );

  // 11. directorio_buscar
  definirHerramienta(
    servidor,
    'directorio_buscar',
    'Busqueda global en simultaneo sobre CEBAs y CETPROs por nombre, codigo modular, director o DNI.',
    'directorio:leer',
    false,
    {
      termino: z.string().min(2, 'Termino de busqueda minimo de 2 caracteres')
    },
    async (args) => {
      const qLower = args.termino.toLowerCase();
      const [cebaSnap, cetproSnap] = await Promise.all([
        obtenerFirestore().collection('directorioCeba').get(),
        obtenerFirestore().collection('directorioCetpro').get()
      ]);

      const match = (item: any) => {
        const str = [
          item.nombre,
          item.codigoModularAvanzado,
          item.codigoModularInicialIntermedio,
          item.codigoModular,
          item.codigoLocal,
          item.nombres,
          item.apellidoPaterno,
          item.apellidoMaterno,
          item.dni,
          item.distrito
        ].filter(Boolean).join(' ').toLowerCase();
        return str.includes(qLower);
      };

      const cebas = cebaSnap.docs.map(d => ({ tipo: 'CEBA', id: d.id, ...normalizarTimestamps(d.data()) })).filter(match);
      const cetpros = cetproSnap.docs.map(d => ({ tipo: 'CETPRO', id: d.id, ...normalizarTimestamps(d.data()) })).filter(match);

      return {
        termino: args.termino,
        totalCoincidencias: cebas.length + cetpros.length,
        cebas,
        cetpros
      };
    }
  );

  // 12. directorio_estadisticas
  definirHerramienta(
    servidor,
    'directorio_estadisticas',
    'Calcula estadisticas consolidadas de instituciones, matricula censo y plana docente de CEBA y CETPRO.',
    'directorio:leer',
    false,
    {},
    async () => {
      const [cebaSnap, cetproSnap] = await Promise.all([
        obtenerFirestore().collection('directorioCeba').get(),
        obtenerFirestore().collection('directorioCetpro').get()
      ]);

      const cebas = cebaSnap.docs.map(d => d.data());
      const cetpros = cetproSnap.docs.map(d => d.data());

      const distritosCeba: Record<string, number> = {};
      let totalEstudiantesCeba = 0;
      let totalDocentesCeba = 0;

      cebas.forEach(c => {
        const dist = (c.distrito || 'Por confirmar').trim();
        if (dist !== 'Por confirmar') distritosCeba[dist] = (distritosCeba[dist] || 0) + 1;
        totalEstudiantesCeba += Number(c.alumnosCenso || 0);
        totalDocentesCeba += Number(c.totalDocentes || 0);
      });

      const distritosCetpro: Record<string, number> = {};
      let totalEstudiantesCetpro = 0;
      let totalDocentesCetpro = 0;

      cetpros.forEach(c => {
        const dist = (c.distrito || 'Por confirmar').trim();
        if (dist !== 'Por confirmar') distritosCetpro[dist] = (distritosCetpro[dist] || 0) + 1;
        totalEstudiantesCetpro += Number(c.alumnosCenso || 0);
        totalDocentesCetpro += Number(c.totalDocentes || 0);
      });

      return {
        resumenCeba: {
          totalInstituciones: cebas.length,
          totalEstudiantesCenso: totalEstudiantesCeba,
          totalDocentes: totalDocentesCeba,
          distritos: distritosCeba
        },
        resumenCetpro: {
          totalInstituciones: cetpros.length,
          totalEstudiantesCenso: totalEstudiantesCetpro,
          totalDocentes: totalDocentesCetpro,
          distritos: distritosCetpro
        },
        totalGeneralInstituciones: cebas.length + cetpros.length
      };
    }
  );

  // 13. directorio_exportar
  definirHerramienta(
    servidor,
    'directorio_exportar',
    'Exporta el directorio completo de CEBA o CETPRO a formato Excel (.xlsx) o CSV en mcp-server/salidas/.',
    'directorio:exportar',
    false,
    {
      tipo: z.enum(['CEBA', 'CETPRO', 'AMBOS']),
      formato: z.enum(['xlsx', 'csv']).default('xlsx'),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const wb = XLSX.utils.book_new();

      if (args.tipo === 'CEBA' || args.tipo === 'AMBOS') {
        const snap = await obtenerFirestore().collection('directorioCeba').orderBy('nombre', 'asc').get();
        const filas = snap.docs.map((d, i) => {
          const c = d.data();
          const dir = [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(' ');
          return {
            'N°': i + 1,
            ID: d.id,
            Institucion: c.nombre,
            CodModularAvanzado: c.codigoModularAvanzado || '',
            CodModularInicial: c.codigoModularInicialIntermedio || '',
            CodLocal: c.codigoLocal || '',
            Gestion: c.tipoGestion || '',
            Distrito: c.distrito || '',
            Direccion: c.direccion || '',
            Director: dir,
            DNI: c.dni || '',
            CorreoInstitucional: c.correoInstitucional || '',
            Celular: c.celular || '',
            AlumnosCenso: c.alumnosCenso || '',
            TotalDocentes: c.totalDocentes || ''
          };
        });
        const ws = XLSX.utils.json_to_sheet(filas);
        XLSX.utils.book_append_sheet(wb, ws, 'Directorio CEBA');
      }

      if (args.tipo === 'CETPRO' || args.tipo === 'AMBOS') {
        const snap = await obtenerFirestore().collection('directorioCetpro').orderBy('nombre', 'asc').get();
        const filas = snap.docs.map((d, i) => {
          const c = d.data();
          const dir = [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(' ');
          return {
            'N°': i + 1,
            ID: d.id,
            Institucion: c.nombre,
            CodModular: c.codigoModular || '',
            CodLocal: c.codigoLocal || '',
            Gestion: c.tipoGestion || '',
            Distrito: c.distrito || '',
            Direccion: c.direccion || '',
            Director: dir,
            DNI: c.dni || '',
            CorreoInstitucional: c.correoInstitucional || '',
            Celular: c.celular || '',
            AlumnosCenso: c.alumnosCenso || '',
            TotalDocentes: c.totalDocentes || ''
          };
        });
        const ws = XLSX.utils.json_to_sheet(filas);
        XLSX.utils.book_append_sheet(wb, ws, 'Directorio CETPRO');
      }

      const ext = args.formato === 'csv' ? 'csv' : 'xlsx';
      const nombre = args.nombreArchivo || `directorio_${args.tipo.toLowerCase()}_${Date.now()}.${ext}`;

      const primerHoja = wb.SheetNames[0];
      const buffer = args.formato === 'csv'
        ? Buffer.from(XLSX.utils.sheet_to_csv(wb.Sheets[primerHoja]), 'utf-8')
        : XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const guardado = await guardarArchivoSalida(nombre, buffer);
      return {
        mensaje: `Directorio exportado en ${ext.toUpperCase()}.`,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 14. directorio_importar_excel
  definirHerramienta(
    servidor,
    'directorio_importar_excel',
    'Importa el padron institucional F-07-v2 desde Excel para CEBA o CETPRO.',
    'directorio:escribir',
    false,
    {
      tipo: z.enum(['CEBA', 'CETPRO']),
      archivoBase64: z.string().optional(),
      rutaLocal: z.string().optional(),
      vistaPrevia: z.boolean().default(true),
      limpiarLegacy: z.boolean().default(false)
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
      let resultado: { instituciones: any[]; incidencias: any[] };

      if (args.tipo === 'CEBA') {
        resultado = parseDirectorioCebaV2(wb, { fuente: 'MCP' });
      } else {
        resultado = parseDirectorioCetproV2(wb, { fuente: 'MCP' });
      }

      if (args.vistaPrevia) {
        return {
          modo: 'VISTA_PREVIA',
          tipo: args.tipo,
          totalInstitucionesLeidas: resultado.instituciones.length,
          totalIncidencias: resultado.incidencias.length,
          institucionesMuestra: resultado.instituciones.slice(0, 5).map(inst => ({
            id: args.tipo === 'CEBA' ? getCebaId(inst) : getCetproId(inst),
            nombre: inst.nombre,
            distrito: inst.distrito,
            gestion: inst.tipoGestion,
            director: inst.nombres ? `${inst.nombres} ${inst.apellidoPaterno || ''}` : inst.nombre
          })),
          incidencias: resultado.incidencias
        };
      }

      // Guardar en lotes en Firestore
      const coleccion = args.tipo === 'CEBA' ? 'directorioCeba' : 'directorioCetpro';
      const BATCH_SIZE = 400;
      let guardadas = 0;

      for (let i = 0; i < resultado.instituciones.length; i += BATCH_SIZE) {
        const chunk = resultado.instituciones.slice(i, i + BATCH_SIZE);
        const batch = obtenerFirestore().batch();

        chunk.forEach(inst => {
          const id = args.tipo === 'CEBA' ? getCebaId(inst) : getCetproId(inst);
          const ref = obtenerFirestore().collection(coleccion).doc(id);

          const payload = {
            ...inst,
            id,
            actualizadoPor: contexto.actor.email,
            actualizadoEn: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp()
          };

          if (args.tipo === 'CEBA' && args.limpiarLegacy) {
            CAMPOS_LEGACY_CEBA.forEach(k => { payload[k] = FieldValue.delete(); });
          }

          batch.set(ref, payload, { merge: true });
        });

        await batch.commit();
        guardadas += chunk.length;
      }

      return {
        modo: 'IMPORTADO_EXITOSO',
        tipo: args.tipo,
        totalInstitucionesGuardadas: guardadas,
        incidencias: resultado.incidencias
      };
    }
  );

  // 15. directorio_sublista_gestionar
  definirHerramienta(
    servidor,
    'directorio_sublista_gestionar',
    'Gestiona sublistas embebidas de una institucion (sedes, areas, programas, talleres, formacion continua, personal).',
    'directorio:escribir',
    false,
    {
      tipoInstitucion: z.enum(['CEBA', 'CETPRO']),
      idInstitucion: z.string().min(1),
      sublista: z.enum(['sedes', 'areas', 'personal', 'programas', 'talleres', 'modulosFormacionContinua']),
      operacion: z.enum(['listar', 'agregar', 'actualizar', 'eliminar']),
      indice: z.number().int().min(0).optional(),
      item: z.record(z.string(), z.any()).optional()
    },
    async (args) => {
      const coleccion = args.tipoInstitucion === 'CEBA' ? 'directorioCeba' : 'directorioCetpro';
      const ref = obtenerFirestore().collection(coleccion).doc(args.idInstitucion);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Institucion ${args.idInstitucion} no encontrada.`);

      const data = snap.data()!;
      let lista: any[] = Array.isArray(data[args.sublista]) ? data[args.sublista].slice() : [];

      if (args.operacion === 'listar') {
        return {
          institucionId: args.idInstitucion,
          sublista: args.sublista,
          totalElementos: lista.length,
          elementos: lista
        };
      }

      if (args.operacion === 'agregar') {
        if (!args.item) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar item para agregar.');
        lista.push(args.item);
      } else if (args.operacion === 'actualizar') {
        if (args.indice === undefined || args.indice >= lista.length) {
          throw new ErrorNegocio('VALIDACION', `Indice ${args.indice} fuera de rango.`);
        }
        if (!args.item) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar item para actualizar.');
        lista[args.indice] = { ...lista[args.indice], ...args.item };
      } else if (args.operacion === 'eliminar') {
        if (args.indice === undefined || args.indice >= lista.length) {
          throw new ErrorNegocio('VALIDACION', `Indice ${args.indice} fuera de rango.`);
        }
        lista.splice(args.indice, 1);
      }

      await ref.update({
        [args.sublista]: lista,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Sublista ${args.sublista} actualizada con operacion ${args.operacion}.`,
        totalElementos: lista.length
      };
    }
  );

  // 16. directorio_director_actualizar
  definirHerramienta(
    servidor,
    'directorio_director_actualizar',
    'Actualiza los datos del director de una institucion (nombre, DNI, correo, telefono).',
    'directorio:escribir',
    false,
    {
      tipoInstitucion: z.enum(['CEBA', 'CETPRO']),
      idInstitucion: z.string().min(1),
      nombres: z.string().min(2).optional(),
      apellidoPaterno: z.string().min(2).optional(),
      apellidoMaterno: z.string().optional(),
      dni: z.string().length(8).optional(),
      correoInstitucional: z.string().email().optional(),
      correoPersonal: z.string().optional(),
      celular: z.string().optional()
    },
    async (args) => {
      const col = args.tipoInstitucion === 'CEBA' ? 'directorioCeba' : 'directorioCetpro';
      const ref = obtenerFirestore().collection(col).doc(args.idInstitucion);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Institucion ${args.idInstitucion} no encontrada.`);

      const patch: Record<string, any> = { updatedAt: FieldValue.serverTimestamp() };
      if (args.nombres) patch.nombres = args.nombres;
      if (args.apellidoPaterno) patch.apellidoPaterno = args.apellidoPaterno;
      if (args.apellidoMaterno !== undefined) patch.apellidoMaterno = args.apellidoMaterno;
      if (args.dni) patch.dni = args.dni;
      if (args.correoInstitucional) patch.correoInstitucional = args.correoInstitucional;
      if (args.correoPersonal !== undefined) patch.correoPersonal = args.correoPersonal;
      if (args.celular !== undefined) patch.celular = args.celular;

      await ref.update(patch);
      return {
        mensaje: `Datos del director de ${args.idInstitucion} actualizados.`,
        campos: Object.keys(patch)
      };
    }
  );

  // 17. directorio_director_generar_credenciales
  definirHerramienta(
    servidor,
    'directorio_director_generar_credenciales',
    'Genera o verifica la cuenta de acceso en Firebase Auth para el director de una institucion.',
    'usuarios:escribir',
    false,
    {
      tipoInstitucion: z.enum(['CEBA', 'CETPRO']),
      idInstitucion: z.string().min(1)
    },
    async (args) => {
      const col = args.tipoInstitucion === 'CEBA' ? 'directorioCeba' : 'directorioCetpro';
      const snap = await obtenerFirestore().collection(col).doc(args.idInstitucion).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Institucion ${args.idInstitucion} no encontrada.`);

      const data = snap.data()!;
      const email = data.correoInstitucional;
      const dni = data.dni;
      const nombreCompleto = [data.nombres, data.apellidoPaterno, data.apellidoMaterno].filter(Boolean).join(' ') || data.nombre;

      if (!email || !dni) {
        throw new ErrorNegocio('VALIDACION', `La institucion ${args.idInstitucion} no cuenta con correo institucional y DNI registrados.`);
      }

      const auth = obtenerAuth();
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(email.toLowerCase());
      } catch {
        userRecord = await auth.createUser({
          email: email.toLowerCase(),
          password: dni,
          displayName: nombreCompleto,
          disabled: false
        });
      }

      // Guardar en coleccion usuarios de Firestore
      await obtenerFirestore().collection('usuarios').doc(userRecord.uid).set({
        uid: userRecord.uid,
        email: email.toLowerCase(),
        nombre: nombreCompleto,
        dni,
        rol: 'director',
        cargo: data.cargo || `Director de ${args.tipoInstitucion}`,
        institucionId: args.idInstitucion,
        institucionTipo: args.tipoInstitucion,
        debeCambiarPassword: false, // Bypass para directores segun AGENTS.md §2
        activo: true,
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

      return {
        mensaje: `Credenciales generadas/verificadas para el director de ${data.nombre}.`,
        email: email.toLowerCase(),
        clavePorDefecto: dni,
        uid: userRecord.uid
      };
    }
  );

  // 18. directorio_validar_consistencia
  definirHerramienta(
    servidor,
    'directorio_validar_consistencia',
    'Audita la integridad y consistencia de los datos del directorio institucional.',
    'directorio:leer',
    false,
    {},
    async () => {
      const [cebaSnap, cetproSnap] = await Promise.all([
        obtenerFirestore().collection('directorioCeba').get(),
        obtenerFirestore().collection('directorioCetpro').get()
      ]);

      const incidencias: any[] = [];

      cebaSnap.docs.forEach(d => {
        const c = d.data();
        if (!c.codigoModularAvanzado && !c.codigoModularInicialIntermedio) {
          incidencias.push({ tipo: 'CEBA', id: d.id, nombre: c.nombre, problema: 'Falta codigo modular' });
        }
        if (!c.distrito || c.distrito === 'Por confirmar') {
          incidencias.push({ tipo: 'CEBA', id: d.id, nombre: c.nombre, problema: 'Distrito sin confirmar' });
        }
        if (!c.correoInstitucional) {
          incidencias.push({ tipo: 'CEBA', id: d.id, nombre: c.nombre, problema: 'Sin correo institucional' });
        }
      });

      cetproSnap.docs.forEach(d => {
        const c = d.data();
        if (!c.codigoModular) {
          incidencias.push({ tipo: 'CETPRO', id: d.id, nombre: c.nombre, problema: 'Falta codigo modular' });
        }
        if (!c.distrito || c.distrito === 'Por confirmar') {
          incidencias.push({ tipo: 'CETPRO', id: d.id, nombre: c.nombre, problema: 'Distrito sin confirmar' });
        }
      });

      return {
        totalInstitucionesRevisadas: cebaSnap.size + cetproSnap.size,
        totalIncidencias: incidencias.length,
        incidencias
      };
    }
  );

  // 19. directorio_auditar_perifericos
  definirHerramienta(
    servidor,
    'directorio_auditar_perifericos',
    'Lista y audita todas las sedes perifericas de los CEBAs y talleres desconcentrados de CETPROs.',
    'directorio:leer',
    false,
    {},
    async () => {
      const snap = await obtenerFirestore().collection('directorioCeba').get();
      const perifericos: any[] = [];

      snap.docs.forEach(d => {
        const c = d.data();
        const sedes = Array.isArray(c.sedes) ? c.sedes : [];
        sedes.forEach((s: any, idx: number) => {
          perifericos.push({
            cebaId: d.id,
            cebaNombre: c.nombre,
            sedeNumero: idx + 1,
            tipoSede: s.tipoSede || 'PERIFERICO',
            direccion: s.direccion || '',
            formaAtencion: s.formaAtencion || '',
            dias: s.dias || '',
            horario: s.horario || ''
          });
        });
      });

      return {
        totalPerifericos: perifericos.length,
        perifericos
      };
    }
  );

  // 20. directorio_programas_cetpro
  definirHerramienta(
    servidor,
    'directorio_programas_cetpro',
    'Lista y agrupa todos los programas tecnicos y modulos formativos impartidos en los CETPROs.',
    'directorio:leer',
    false,
    {},
    async () => {
      const snap = await obtenerFirestore().collection('directorioCetpro').get();
      const programasConsolidados: Record<string, { totalCetpros: number; cetpros: string[]; estudiantes: number }> = {};

      snap.docs.forEach(d => {
        const c = d.data();
        const progs = Array.isArray(c.programas) ? c.programas : [];
        progs.forEach((p: any) => {
          const progNom = (p.programa || 'Sin nombre').trim();
          if (!programasConsolidados[progNom]) {
            programasConsolidados[progNom] = { totalCetpros: 0, cetpros: [], estudiantes: 0 };
          }
          programasConsolidados[progNom].totalCetpros++;
          programasConsolidados[progNom].cetpros.push(c.nombre);
          programasConsolidados[progNom].estudiantes += Number(p.estudiantes || 0);
        });
      });

      return {
        totalProgramasUnicos: Object.keys(programasConsolidados).length,
        programas: programasConsolidados
      };
    }
  );

  // 21. directorio_geolocalizacion_listar
  definirHerramienta(
    servidor,
    'directorio_geolocalizacion_listar',
    'Lista las direcciones, distritos y referencias geograficas de todas las instituciones.',
    'directorio:leer',
    false,
    {
      tipo: z.enum(['CEBA', 'CETPRO', 'TODOS']).default('TODOS')
    },
    async (args) => {
      const res: any[] = [];
      if (args.tipo === 'CEBA' || args.tipo === 'TODOS') {
        const snap = await obtenerFirestore().collection('directorioCeba').get();
        snap.docs.forEach(d => {
          const c = d.data();
          res.push({
            tipo: 'CEBA',
            id: d.id,
            nombre: c.nombre,
            distrito: c.distrito || '',
            direccion: c.direccion || '',
            codigoLocal: c.codigoLocal || ''
          });
        });
      }
      if (args.tipo === 'CETPRO' || args.tipo === 'TODOS') {
        const snap = await obtenerFirestore().collection('directorioCetpro').get();
        snap.docs.forEach(d => {
          const c = d.data();
          res.push({
            tipo: 'CETPRO',
            id: d.id,
            nombre: c.nombre,
            distrito: c.distrito || '',
            direccion: c.direccion || '',
            codigoLocal: c.codigoLocal || ''
          });
        });
      }

      return {
        totalInstituciones: res.length,
        instituciones: res
      };
    }
  );

  // 22. directorio_contactos_exportar
  definirHerramienta(
    servidor,
    'directorio_contactos_exportar',
    'Exporta la agenda de contactos de directores (telefonos, correos, DNI) a Excel o CSV.',
    'directorio:exportar',
    false,
    {
      formato: z.enum(['xlsx', 'csv']).default('xlsx')
    },
    async (args) => {
      const [cebaSnap, cetproSnap] = await Promise.all([
        obtenerFirestore().collection('directorioCeba').get(),
        obtenerFirestore().collection('directorioCetpro').get()
      ]);

      const contactos: any[] = [];
      let i = 1;

      cebaSnap.docs.forEach(d => {
        const c = d.data();
        const dir = [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(' ');
        contactos.push({
          'N°': i++,
          Tipo: 'CEBA',
          Institucion: c.nombre,
          Director: dir,
          DNI: c.dni || '',
          Celular: c.celular || '',
          CorreoInstitucional: c.correoInstitucional || '',
          CorreoPersonal: c.correoPersonal || ''
        });
      });

      cetproSnap.docs.forEach(d => {
        const c = d.data();
        const dir = [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(' ');
        contactos.push({
          'N°': i++,
          Tipo: 'CETPRO',
          Institucion: c.nombre,
          Director: dir,
          DNI: c.dni || '',
          Celular: c.celular || '',
          CorreoInstitucional: c.correoInstitucional || '',
          CorreoPersonal: c.correoPersonal || ''
        });
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(contactos);
      XLSX.utils.book_append_sheet(wb, ws, 'Contactos Directores');

      const ext = args.formato === 'csv' ? 'csv' : 'xlsx';
      const nombre = `contactos_directores_${Date.now()}.${ext}`;

      const buffer = args.formato === 'csv'
        ? Buffer.from(XLSX.utils.sheet_to_csv(ws), 'utf-8')
        : XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const guardado = await guardarArchivoSalida(nombre, buffer);
      return {
        mensaje: `Contactos exportados en ${ext.toUpperCase()}.`,
        totalContactos: contactos.length,
        ruta: guardado.rutaRelativa
      };
    }
  );

  // 23. directorio_marcar_ficha_pendiente
  definirHerramienta(
    servidor,
    'directorio_marcar_ficha_pendiente',
    'Marca o desmarca la bandera de ficha pendiente para seguimiento de una institucion.',
    'directorio:escribir',
    false,
    {
      tipoInstitucion: z.enum(['CEBA', 'CETPRO']),
      idInstitucion: z.string().min(1),
      pendiente: z.boolean()
    },
    async (args) => {
      const col = args.tipoInstitucion === 'CEBA' ? 'directorioCeba' : 'directorioCetpro';
      const ref = obtenerFirestore().collection(col).doc(args.idInstitucion);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Institucion ${args.idInstitucion} no encontrada.`);

      await ref.update({
        fichaPendiente: args.pendiente,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Institucion ${args.idInstitucion} marcada con fichaPendiente = ${args.pendiente}.`
      };
    }
  );

  // 24. directorio_purgar_legacy
  definirHerramienta(
    servidor,
    'directorio_purgar_legacy',
    'Purga los campos legacy de versiones anteriores en los documentos de CEBA segun especificacion oficial.',
    'directorio:eliminar',
    true, // Requiere confirmacion
    {},
    async () => {
      const snap = await obtenerFirestore().collection('directorioCeba').get();
      const batch = obtenerFirestore().batch();
      let modificados = 0;

      snap.docs.forEach(d => {
        const data = d.data();
        let tieneLegacy = false;
        const patch: Record<string, any> = {};

        CAMPOS_LEGACY_CEBA.forEach(campo => {
          if (data[campo] !== undefined) {
            patch[campo] = FieldValue.delete();
            tieneLegacy = true;
          }
        });

        if (tieneLegacy) {
          batch.update(d.ref, patch);
          modificados++;
        }
      });

      if (modificados > 0) {
        await batch.commit();
      }

      return {
        mensaje: `Se purgaron campos legacy en ${modificados} instituciones CEBA.`,
        totalAfectados: modificados
      };
    }
  );
}
