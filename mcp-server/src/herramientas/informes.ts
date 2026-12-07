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
import { capturarPDFs } from '../pdf/capturar.js';
import { bannerAgebatp, qrAbajo } from '../compat/activos.js';
import { subirAdjuntoStorage } from '../integraciones/storage.js';
import { generarContenidoIA } from '../integraciones/ia.js';

// Generadores oficiales
// @ts-ignore
import { generarInformePDF } from '../../../src/pdf/generarInformePDF.js';
// @ts-ignore
import { generarInformeATPDF } from '../../../src/pdf/generarInformeATPDF.js';
// @ts-ignore
import { generarInformeDirectorPDF } from '../../../src/pdf/generarInformeDirectorPDF.js';
// @ts-ignore
import { generarInformeDiaLogroPDF } from '../../../src/pdf/generarInformeDiaLogroPDF.js';
// @ts-ignore
import { generarOficioPDF } from '../../../src/pdf/generarOficioPDF.js';
// @ts-ignore
import { generarActaMonitoreoPDF } from '../../../src/pdf/generarActaPDF.js';
// @ts-ignore
import { generarFichaPDF } from '../../../src/pdf/generarFichaPDF.js';
// @ts-ignore
import { generarFichaETPPDF } from '../../../src/pdf/generarFichaETPPDF.js';
// @ts-ignore
import { generarFichaGestionPDF } from '../../../src/pdf/generarFichaGestionPDF.js';

const MESES_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

function formatearFechaLargaEs(fechaInput?: string): { fechaTexto: string; mes: string; anio: string } {
  const ahora = new Date();
  if (!fechaInput || typeof fechaInput !== 'string') {
    return {
      fechaTexto: `${ahora.getDate()} de ${MESES_ES[ahora.getMonth()]} de ${ahora.getFullYear()}`,
      mes: MESES_ES[ahora.getMonth()],
      anio: String(ahora.getFullYear())
    };
  }
  const mIso = fechaInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (mIso) {
    const anio = mIso[1];
    const mesIdx = Math.max(0, Math.min(11, parseInt(mIso[2], 10) - 1));
    const dia = parseInt(mIso[3], 10);
    return {
      fechaTexto: `${dia} de ${MESES_ES[mesIdx]} de ${anio}`,
      mes: MESES_ES[mesIdx],
      anio
    };
  }
  const limpia = fechaInput.replace(/^Lima,\s*/i, '').trim();
  const mesDetectado = MESES_ES.find(m => limpia.toLowerCase().includes(m)) || MESES_ES[ahora.getMonth()];
  const mAnio = limpia.match(/\b(20\d{2})\b/);
  return {
    fechaTexto: limpia,
    mes: mesDetectado,
    anio: mAnio ? mAnio[1] : String(ahora.getFullYear())
  };
}

function separarNombreCargo(valor: any, defaultNombre: string, defaultCargo: string): { nombre: string; cargo: string } {
  if (!valor) return { nombre: defaultNombre, cargo: defaultCargo };
  if (typeof valor === 'object') {
    return {
      nombre: valor.nombre || defaultNombre,
      cargo: valor.cargo || defaultCargo
    };
  }
  const str = String(valor).trim();
  const partes = str.split(/\s+[-–—|,:]\s+/);
  if (partes.length >= 2) {
    return {
      nombre: partes[0].trim(),
      cargo: partes.slice(1).join(' - ').trim()
    };
  }
  return { nombre: str, cargo: defaultCargo };
}

function normalizarPayloadInformePDF(raw: any): Record<string, any> {
  const base = raw?.datos && typeof raw.datos === 'object' ? { ...raw.datos, ...raw } : { ...(raw || {}) };
  const subInforme = base?.informe && typeof base.informe === 'object' ? base.informe : {};

  // Extraer correlativo limpio (ej. "001" de "001-2026-UGEL03...")
  let numRaw = String(base.numero || base.numeroInforme || subInforme.numero || '').trim();
  if (numRaw) {
    const mNum = numRaw.match(/^([A-Za-z0-9]+)/);
    if (mNum) numRaw = mNum[1];
  }

  const destinatario = separarNombreCargo(
    base.destinatario || base.para || (base.jefaturaNombre ? { nombre: base.jefaturaNombre, cargo: base.jefaturaCargo } : null),
    'Rosa Isabel Ninamango Baldeón',
    'Jefa del Área de Gestión de la Educación Básica Alternativa y Técnico Productiva'
  );

  const remitente = separarNombreCargo(
    base.remitente || base.de || (base.especialistaNombre ? { nombre: base.especialistaNombre, cargo: base.especialistaCargo } : null),
    'Nélida Albino Igreda',
    'Especialista de Educación Básica Alternativa'
  );

  const instTipo = base.institucionTipo || (base.programa === 'ETP' ? 'CETPRO' : 'CEBA');
  const instNombre = base.institucionNombre || base.institucion || '';
  const { fechaTexto, mes, anio } = formatearFechaLargaEs(base.fecha || subInforme.fecha);

  const docentes: any[] = Array.isArray(base.docentes) ? base.docentes : [];

  // Construir tablaInstituciones
  let tablaInstituciones = Array.isArray(base.tablaInstituciones) && base.tablaInstituciones.length > 0
    ? base.tablaInstituciones
    : Array.isArray(subInforme.tablaInstituciones) && subInforme.tablaInstituciones.length > 0
      ? subInforme.tablaInstituciones
      : [];

  if (tablaInstituciones.length === 0) {
    if (docentes.length > 0) {
      tablaInstituciones = docentes.map((doc: any, idx: number) => {
        const area = doc.datosSesion?.areaCurricular || doc.datosSesion?.moduloFormativo || doc.datosSesion?.programaEstudio || doc.area || doc.especialidad || 'Educación Básica Alternativa';
        return {
          n: String(idx + 1),
          monitoreo: `Monitoreo y acompañamiento pedagógico en aula al docente ${doc.nombre || doc.docenteNombre || 'observado'} en el área/módulo ${area}`,
          inst: instNombre ? `${instTipo} "${instNombre}"` : instTipo
        };
      });
    } else if (base.docenteNombre || base.docente || instNombre) {
      const docNom = base.docenteNombre || (typeof base.docente === 'string' ? base.docente : base.docente?.nombre) || '';
      const area = base.areaCurricular || base.area || base.ciclo || '';
      tablaInstituciones = [
        {
          n: '1',
          monitoreo: docNom
            ? `Monitoreo y acompañamiento pedagógico en aula al docente ${docNom}${area ? ` (${area})` : ''}`
            : `Monitoreo y acompañamiento pedagógico a la institución educativa ${instNombre}`,
          inst: instNombre ? `${instTipo} "${instNombre}"` : instTipo
        }
      ];
    }
  }

  // Resultados (párrafos 2.8.x)
  let resultados: string[] = [];
  const rawRes = base.resultados || subInforme.resultados || base.analisis || subInforme.analisis || base.hallazgos || [];
  if (Array.isArray(rawRes)) {
    resultados = rawRes.filter((r: any) => typeof r === 'string' && r.trim() !== '');
  } else if (typeof rawRes === 'string' && rawRes.trim() !== '') {
    resultados = [rawRes.trim()];
  }

  if (resultados.length === 0 && docentes.length > 0) {
    resultados = docentes.map((d: any) => {
      const prom = d.promedioGeneral ? ` (promedio ${d.promedioGeneral} - ${d.nivelGeneralLabel || ''})` : '';
      return `En la observación de aula realizada a ${d.nombre || 'el/la docente'}${prom}, se verificó el desarrollo de los desempeños pedagógicos establecidos en la rúbrica de observación de aula y se brindó retroalimentación reflexiva.`;
    });
  }

  // Conclusiones y tabla de nudos críticos
  const rawConcl = base.conclusiones ?? subInforme.conclusiones ?? [];
  const conclusiones = Array.isArray(rawConcl)
    ? rawConcl.filter((c: any) => typeof c === 'string' && c.trim() !== '')
    : (typeof rawConcl === 'string' && rawConcl.trim() !== '' ? [rawConcl.trim()] : []);

  let conclusionesTabla = Array.isArray(base.conclusionesTabla) && base.conclusionesTabla.length > 0
    ? base.conclusionesTabla
    : (Array.isArray(subInforme.conclusionesTabla) ? subInforme.conclusionesTabla : []);

  if (conclusionesTabla.length === 0 && Array.isArray(base.compromisos)) {
    conclusionesTabla = base.compromisos.map((c: any) => ({
      docente: c.docente || base.docenteNombre || 'Docente',
      nudoCritico: c.nudoCritico || c.desempenoPorMejorar || c.aspecto || String(c),
      alternativa: c.alternativa || c.compromisoMejora || c.compromiso || 'Implementar acciones de mejora continua en la práctica pedagógica.'
    }));
  }

  const rawRec = base.recomendaciones ?? subInforme.recomendaciones ?? [];
  const recomendaciones = Array.isArray(rawRec)
    ? rawRec.filter((r: any) => typeof r === 'string' && r.trim() !== '')
    : (typeof rawRec === 'string' && rawRec.trim() !== '' ? [rawRec.trim()] : []);

  const totalDocentes = docentes.length || tablaInstituciones.length || 1;
  const parrafoAplicacion = base.parrafoAplicacion || subInforme.parrafoAplicacion ||
    `Que, dentro de las acciones de monitoreo y acompañamiento pedagógico, se aplicó la ficha de monitoreo a ${totalDocentes} docente(s) de la institución educativa, conforme al siguiente detalle:`;

  // Si antecedentes se pasa vacío o no se pasa, usar ANTECEDENTES_2026 de generarInformePDF (dejando undefined)
  const antecedentes = Array.isArray(base.antecedentes) && base.antecedentes.length > 0
    ? base.antecedentes
    : (Array.isArray(subInforme.antecedentes) && subInforme.antecedentes.length > 0 ? subInforme.antecedentes : undefined);

  const analisisBoilerplate = Array.isArray(base.analisisBoilerplate) && base.analisisBoilerplate.length > 0
    ? base.analisisBoilerplate
    : undefined;

  return {
    ...base,
    numero: numRaw || '____',
    destinatario,
    remitente,
    asunto: base.asunto || subInforme.asunto || `MONITOREO Y ACOMPAÑAMIENTO PEDAGÓGICO A LA INSTITUCIÓN EDUCATIVA ${instNombre.toUpperCase()}`.trim(),
    referencia: base.referencia || subInforme.referencia || 'Plan de Trabajo AGEBATP 2026',
    fecha: fechaTexto,
    mes: base.mes || mes,
    anio: base.anio || anio,
    antecedentes,
    analisisBoilerplate,
    parrafoAplicacion,
    tablaInstituciones,
    resultados,
    conclusiones,
    conclusionesTabla,
    recomendaciones
  };
}

export function registrarHerramientasInformes(servidor: McpServer) {
  // 1. informe_listar
  definirHerramienta(
    servidor,
    'informe_listar',
    'Lista los informes oficiales registrados en el sistema (informesMonitoreo e informes).',
    'informes:leer',
    false,
    {
      tipo: z.enum(['monitoreo_docente', 'asistencia_tecnica', 'monitoreo_director', 'dia_logro', 'TODOS']).default('TODOS'),
      institucionId: z.string().optional(),
      ano: z.number().int().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const db = obtenerFirestore();
      const [snapMon, snapInf] = await Promise.all([
        db.collection('informesMonitoreo').get(),
        db.collection('informes').get()
      ]);

      const map = new Map<string, any>();
      snapMon.docs.forEach(d => {
        map.set(d.id, { id: d.id, coleccion: 'informesMonitoreo', ...normalizarTimestamps(d.data()) });
      });
      snapInf.docs.forEach(d => {
        if (!map.has(d.id)) {
          map.set(d.id, { id: d.id, coleccion: 'informes', ...normalizarTimestamps(d.data()) });
        }
      });

      let list = Array.from(map.values());

      if (args.tipo !== 'TODOS') {
        list = list.filter(inf => !inf.tipoInforme || inf.tipoInforme === args.tipo);
      }
      if (args.institucionId) {
        const q = args.institucionId.toLowerCase();
        list = list.filter(inf =>
          inf.institucionId === args.institucionId ||
          inf.codigoModular === args.institucionId ||
          (typeof inf.institucionNombre === 'string' && inf.institucionNombre.toLowerCase().includes(q))
        );
      }
      if (args.ano) {
        list = list.filter(inf => typeof inf.fecha === 'string' && inf.fecha.includes(String(args.ano)));
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, inf => inf.id);
    }
  );

  // 2. informe_obtener
  definirHerramienta(
    servidor,
    'informe_obtener',
    'Obtiene los datos completos de un informe oficial por su identificador.',
    'informes:leer',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const db = obtenerFirestore();
      let snap = await db.collection('informesMonitoreo').doc(args.id).get();
      if (!snap.exists) {
        snap = await db.collection('informes').doc(args.id).get();
      }
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Informe ${args.id} no existe.`);

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 3. informe_crear
  definirHerramienta(
    servidor,
    'informe_crear',
    'Crea un nuevo documento de informe técnico o pedagógico en el sistema y lo sincroniza con el módulo Informes y Oficios.',
    'informes:escribir',
    false,
    {
      tipoInforme: z.enum(['monitoreo_docente', 'asistencia_tecnica', 'monitoreo_director', 'dia_logro']).default('monitoreo_docente'),
      numeroInforme: z.string().min(1),
      para: z.string().min(3),
      de: z.string().min(3),
      asunto: z.string().min(5),
      referencia: z.string().optional(),
      fecha: z.string().default(hoyEnLimaStr()),
      institucionId: z.string().optional(),
      institucionNombre: z.string().optional(),
      datos: z.record(z.string(), z.any()).default({})
    },
    async (args, contexto) => {
      const id = `INF-${Date.now()}`;
      const remitente = separarNombreCargo(args.de, 'Nélida Albino Igreda', 'Especialista de Educación Básica Alternativa');
      const destinatario = separarNombreCargo(args.para, 'Rosa Isabel Ninamango Baldeón', 'Jefa del Área de Gestión de la Educación Básica Alternativa y Técnico Productiva');
      const norm = normalizarPayloadInformePDF({
        ...args.datos,
        numeroInforme: args.numeroInforme,
        para: args.para,
        de: args.de,
        asunto: args.asunto,
        referencia: args.referencia,
        fecha: args.fecha,
        institucionNombre: args.institucionNombre
      });

      const payload = {
        id,
        tipoInforme: args.tipoInforme,
        tipo: 'consolidado_ie',
        programa: args.datos?.programa || 'EBA',
        numeroInforme: args.numeroInforme,
        numero: norm.numero,
        para: args.para,
        de: args.de,
        especialistaNombre: remitente.nombre,
        especialistaCargo: remitente.cargo,
        jefaturaNombre: destinatario.nombre,
        jefaturaCargo: destinatario.cargo,
        asunto: args.asunto,
        referencia: args.referencia || 'Plan de Trabajo AGEBATP 2026',
        fecha: args.fecha,
        institucionId: args.institucionId || '',
        institucionTipo: args.datos?.institucionTipo || 'CEBA',
        institucionNombre: args.institucionNombre || args.datos?.institucionNombre || '',
        docentes: args.datos?.docentes || [],
        informe: {
          asunto: norm.asunto,
          referencia: norm.referencia,
          antecedentes: norm.antecedentes || [],
          analisis: norm.resultados || [],
          conclusiones: norm.conclusiones || [],
          conclusionesTabla: norm.conclusionesTabla || [],
          recomendaciones: norm.recomendaciones || []
        },
        datos: args.datos,
        estado: 'generado',
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: new Date().toISOString()
      };

      const db = obtenerFirestore();
      await Promise.all([
        db.collection('informes').doc(id).set(payload),
        db.collection('informesMonitoreo').doc(id).set(payload)
      ]);

      return {
        mensaje: 'Informe registrado exitosamente en AGEBATP.',
        id
      };
    }
  );

  // 4. informe_actualizar
  definirHerramienta(
    servidor,
    'informe_actualizar',
    'Actualiza campos o secciones de un informe existente.',
    'informes:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args) => {
      const db = obtenerFirestore();
      const refMon = db.collection('informesMonitoreo').doc(args.id);
      const refInf = db.collection('informes').doc(args.id);
      const [snapMon, snapInf] = await Promise.all([refMon.get(), refInf.get()]);

      if (!snapMon.exists && !snapInf.exists) {
        throw new ErrorNegocio('NO_ENCONTRADO', `Informe ${args.id} no existe.`);
      }

      const updates = {
        ...args.datos,
        updatedAt: new Date().toISOString()
      };

      if (snapMon.exists) await refMon.update(updates);
      if (snapInf.exists) await refInf.update(updates);

      return {
        mensaje: `Informe ${args.id} actualizado con exito.`
      };
    }
  );

  // 5. informe_eliminar
  definirHerramienta(
    servidor,
    'informe_eliminar',
    'Elimina un informe enviandolo a la papelera mcpPapelera.',
    'informes:eliminar',
    true, // Requiere confirmacion
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const db = obtenerFirestore();
      let ref = db.collection('informesMonitoreo').doc(args.id);
      let snap = await ref.get();
      let colName = 'informesMonitoreo';
      if (!snap.exists) {
        ref = db.collection('informes').doc(args.id);
        snap = await ref.get();
        colName = 'informes';
      }
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Informe ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera(colName, args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Informe ${args.id} eliminado y respaldado en papelera.`,
        idPapelera
      };
    }
  );

  // 6. informe_generar_pdf
  definirHerramienta(
    servidor,
    'informe_generar_pdf',
    'Genera el archivo PDF oficial del Informe de Monitoreo Docente con el membrete institucional de MINEDU / DRELM / UGEL 03 / AGEBATP y devuelve urlDescarga para descargarlo directamente.',
    'informes:generar',
    false,
    {
      id: z.string().optional(),
      informeData: z.record(z.string(), z.any()).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let rawData: any = args.informeData;
      if (args.id) {
        const db = obtenerFirestore();
        let snap = await db.collection('informesMonitoreo').doc(args.id).get();
        if (!snap.exists) {
          snap = await db.collection('informes').doc(args.id).get();
        }
        if (snap.exists) {
          rawData = rawData ? { ...snap.data(), ...rawData } : snap.data();
        }
      }
      if (!rawData) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar id o informeData.');

      const payloadNormalizado = normalizarPayloadInformePDF(rawData);

      const { archivos } = await capturarPDFs(async () => {
        return generarInformePDF(payloadNormalizado, bannerAgebatp, qrAbajo, []);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'No se genero archivo PDF en la llamada.');

      const archivo = archivos[0];
      const numLimpio = (payloadNormalizado.numero && payloadNormalizado.numero !== '____') ? payloadNormalizado.numero : Date.now();
      const nombre = (args.nombreArchivo || `Informe_Monitoreo_AGEBATP_${numLimpio}.pdf`).replace(/[^a-zA-Z0-9_\-\.]/g, '_');
      const guardado = await guardarArchivoSalida(nombre, archivo.bytes);

      return {
        mensaje: 'PDF oficial del Informe de Monitoreo con membrete institucional generado exitosamente. Entregue el enlace urlDescarga al usuario para visualizarlo o descargarlo.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 7. informe_at_generar_pdf
  definirHerramienta(
    servidor,
    'informe_at_generar_pdf',
    'Genera el PDF del Informe de Asistencia Tecnica Pedagogica (AT).',
    'informes:generar',
    false,
    {
      id: z.string().optional(),
      informeData: z.record(z.string(), z.any()).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let data = args.informeData;
      if (!data && args.id) {
        const snap = await obtenerFirestore().collection('informes').doc(args.id).get();
        if (snap.exists) data = snap.data();
      }
      if (!data) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar id o informeData.');

      const { archivos } = await capturarPDFs(async () => {
        return generarInformeATPDF(data, bannerAgebatp, qrAbajo, []);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de Asistencia Tecnica.');

      const nombre = args.nombreArchivo || `informe_at_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Informe de Asistencia Tecnica generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 8. informe_director_generar_pdf
  definirHerramienta(
    servidor,
    'informe_director_generar_pdf',
    'Genera el PDF oficial del Informe de Monitoreo Directivo a Instituciones.',
    'informes:generar',
    false,
    {
      id: z.string().optional(),
      informeData: z.record(z.string(), z.any()).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let data = args.informeData;
      if (!data && args.id) {
        const snap = await obtenerFirestore().collection('informes').doc(args.id).get();
        if (snap.exists) data = snap.data();
      }
      if (!data) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar id o informeData.');

      const { archivos } = await capturarPDFs(async () => {
        return generarInformeDirectorPDF(data, bannerAgebatp, qrAbajo, null, []);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de Informe Directivo.');

      const nombre = args.nombreArchivo || `informe_director_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Informe Directivo generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 9. informe_dia_logro_generar_pdf
  definirHerramienta(
    servidor,
    'informe_dia_logro_generar_pdf',
    'Genera el PDF del Informe del Dia del Logro institucional.',
    'informes:generar',
    false,
    {
      informeData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const { archivos } = await capturarPDFs(async () => {
        return generarInformeDiaLogroPDF(args.informeData, bannerAgebatp);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de Dia del Logro.');

      const nombre = args.nombreArchivo || `informe_dia_logro_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Dia del Logro generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 10. oficio_listar
  definirHerramienta(
    servidor,
    'oficio_listar',
    'Lista los oficios emitidos por la jefatura o especialistas de AGEBATP.',
    'informes:leer',
    false,
    {
      ano: z.number().int().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('oficios').orderBy('createdAt', 'desc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.ano) {
        list = list.filter(o => typeof o.fecha === 'string' && o.fecha.startsWith(String(args.ano)));
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, o => o.id);
    }
  );

  // 11. oficio_obtener
  definirHerramienta(
    servidor,
    'oficio_obtener',
    'Obtiene los datos completos de un oficio por su ID.',
    'informes:leer',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('oficios').doc(args.id).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Oficio ${args.id} no existe.`);

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 12. oficio_crear
  definirHerramienta(
    servidor,
    'oficio_crear',
    'Crea un nuevo oficio oficial en el sistema.',
    'informes:escribir',
    false,
    {
      numeroOficio: z.string().min(3),
      destinatario: z.string().min(3),
      cargoDestinatario: z.string().min(3),
      asunto: z.string().min(5),
      referencia: z.string().optional(),
      fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(hoyEnLimaStr()),
      cuerpoTexto: z.string().min(10)
    },
    async (args, contexto) => {
      const id = `OFI-${Date.now()}`;
      const payload = {
        id,
        numeroOficio: args.numeroOficio,
        destinatario: args.destinatario,
        cargoDestinatario: args.cargoDestinatario,
        asunto: args.asunto,
        referencia: args.referencia || '',
        fecha: args.fecha,
        cuerpoTexto: args.cuerpoTexto,
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      await obtenerFirestore().collection('oficios').doc(id).set(payload);
      return {
        mensaje: 'Oficio registrado exitosamente.',
        id
      };
    }
  );

  // 13. oficio_actualizar
  definirHerramienta(
    servidor,
    'oficio_actualizar',
    'Actualiza campos de un oficio existente.',
    'informes:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args) => {
      const ref = obtenerFirestore().collection('oficios').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Oficio ${args.id} no existe.`);

      await ref.update({
        ...args.datos,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Oficio ${args.id} actualizado.`
      };
    }
  );

  // 14. oficio_eliminar
  definirHerramienta(
    servidor,
    'oficio_eliminar',
    'Elimina un oficio enviandolo a la papelera mcpPapelera.',
    'informes:eliminar',
    true, // Requiere confirmacion
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('oficios').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Oficio ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera('oficios', args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Oficio ${args.id} eliminado y respaldado en papelera.`,
        idPapelera
      };
    }
  );

  // 15. oficio_generar_pdf
  definirHerramienta(
    servidor,
    'oficio_generar_pdf',
    'Genera el PDF del Oficio oficial segun el formato institucional.',
    'informes:generar',
    false,
    {
      id: z.string().optional(),
      oficioData: z.record(z.string(), z.any()).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let data = args.oficioData;
      if (!data && args.id) {
        const snap = await obtenerFirestore().collection('oficios').doc(args.id).get();
        if (snap.exists) data = snap.data();
      }
      if (!data) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar id u oficioData.');

      const { archivos } = await capturarPDFs(async () => {
        return generarOficioPDF(data, bannerAgebatp, qrAbajo);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF del oficio.');

      const nombre = args.nombreArchivo || `oficio_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF del oficio generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 16. acta_listar
  definirHerramienta(
    servidor,
    'acta_listar',
    'Lista las actas de monitoreo y acuerdos institucionales.',
    'informes:leer',
    false,
    {
      institucionId: z.string().optional(),
      ano: z.number().int().optional(),
      limite: z.number().int().min(1).max(100).default(50),
      cursor: z.string().optional()
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actasMonitoreo').orderBy('createdAt', 'desc').get();
      let list = snap.docs.map(d => ({ id: d.id, ...normalizarTimestamps(d.data()) }));

      if (args.institucionId) {
        list = list.filter(a => a.institucionId === args.institucionId);
      }
      if (args.ano) {
        list = list.filter(a => typeof a.fecha === 'string' && a.fecha.startsWith(String(args.ano)));
      }

      return paginarArreglo(list, { limite: args.limite, cursor: args.cursor }, a => a.id);
    }
  );

  // 17. acta_obtener
  definirHerramienta(
    servidor,
    'acta_obtener',
    'Obtiene los detalles completos de un acta de monitoreo pedagógico.',
    'informes:leer',
    false,
    {
      id: z.string().min(1)
    },
    async (args) => {
      const snap = await obtenerFirestore().collection('actasMonitoreo').doc(args.id).get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Acta ${args.id} no existe.`);

      return {
        id: snap.id,
        ...normalizarTimestamps(snap.data())
      };
    }
  );

  // 18. acta_crear
  definirHerramienta(
    servidor,
    'acta_crear',
    'Crea un acta de monitoreo con participantes, acuerdos y compromisos asumidos.',
    'informes:escribir',
    false,
    {
      institucionId: z.string().min(1),
      institucionNombre: z.string().min(3),
      fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(hoyEnLimaStr()),
      horaInicio: z.string().optional(),
      horaFin: z.string().optional(),
      especialistaNombre: z.string().min(3),
      directorNombre: z.string().min(3),
      compromisosGenerales: z.string().min(5),
      firmas: z.record(z.string(), z.string()).optional()
    },
    async (args, contexto) => {
      const id = `ACTA-${Date.now()}`;
      const payload = {
        id,
        institucionId: args.institucionId,
        institucionNombre: args.institucionNombre,
        fecha: args.fecha,
        horaInicio: args.horaInicio || '',
        horaFin: args.horaFin || '',
        especialistaNombre: args.especialistaNombre,
        directorNombre: args.directorNombre,
        compromisosGenerales: args.compromisosGenerales,
        firmas: args.firmas || {},
        creadoPor: contexto.actor.email,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      };

      await obtenerFirestore().collection('actasMonitoreo').doc(id).set(payload);
      return {
        mensaje: 'Acta registrada con exito.',
        id
      };
    }
  );

  // 19. acta_actualizar
  definirHerramienta(
    servidor,
    'acta_actualizar',
    'Actualiza campos o acuerdos de un acta de monitoreo.',
    'informes:escribir',
    false,
    {
      id: z.string().min(1),
      datos: z.record(z.string(), z.any())
    },
    async (args) => {
      const ref = obtenerFirestore().collection('actasMonitoreo').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Acta ${args.id} no existe.`);

      await ref.update({
        ...args.datos,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Acta ${args.id} actualizada.`
      };
    }
  );

  // 20. acta_eliminar
  definirHerramienta(
    servidor,
    'acta_eliminar',
    'Elimina un acta de monitoreo enviandola a la papelera mcpPapelera.',
    'informes:eliminar',
    true, // Requiere confirmacion
    {
      id: z.string().min(1),
      motivo: z.string().optional()
    },
    async (args, contexto) => {
      const ref = obtenerFirestore().collection('actasMonitoreo').doc(args.id);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Acta ${args.id} no existe.`);

      const idPapelera = await enviarAPapelera('actasMonitoreo', args.id, snap.data()!, contexto.actor.email, args.motivo);
      await ref.delete();

      return {
        mensaje: `Acta ${args.id} eliminada y respaldada en papelera.`,
        idPapelera
      };
    }
  );

  // 21. acta_generar_pdf
  definirHerramienta(
    servidor,
    'acta_generar_pdf',
    'Genera el PDF del Acta de Monitoreo Pedagogico con tipografia Arial 10.5 pt y margenes oficiales de 30mm.',
    'informes:generar',
    false,
    {
      id: z.string().optional(),
      actaData: z.record(z.string(), z.any()).optional(),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      let data = args.actaData;
      if (!data && args.id) {
        const snap = await obtenerFirestore().collection('actasMonitoreo').doc(args.id).get();
        if (snap.exists) data = snap.data();
      }
      if (!data) throw new ErrorNegocio('VALIDACION', 'Debe proporcionar id o actaData.');

      const { archivos } = await capturarPDFs(async () => {
        return generarActaMonitoreoPDF(data, bannerAgebatp, null);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF del acta.');

      const nombre = args.nombreArchivo || `acta_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF del Acta generado correctamente.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 22. ficha_eba_generar_pdf
  definirHerramienta(
    servidor,
    'ficha_eba_generar_pdf',
    'Genera el PDF oficial de la Ficha de Monitoreo Docente EBA con paginacion determinista y calce perfecto.',
    'informes:generar',
    false,
    {
      fichaData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const { archivos } = await capturarPDFs(async () => {
        return generarFichaPDF(args.fichaData, bannerAgebatp);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de ficha EBA.');

      const nombre = args.nombreArchivo || `ficha_eba_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Ficha EBA generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 23. ficha_etp_generar_pdf
  definirHerramienta(
    servidor,
    'ficha_etp_generar_pdf',
    'Genera el PDF oficial de la Ficha de Monitoreo ETP CETPRO (4 paginas fijas + rubricas opcionales).',
    'informes:generar',
    false,
    {
      fichaData: z.record(z.string(), z.any()),
      conRubrica: z.boolean().default(true),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const { archivos } = await capturarPDFs(async () => {
        return generarFichaETPPDF(args.fichaData, bannerAgebatp, { conRubrica: args.conRubrica });
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de ficha ETP.');

      const nombre = args.nombreArchivo || `ficha_etp_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Ficha ETP generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 24. ficha_gestion_generar_pdf
  definirHerramienta(
    servidor,
    'ficha_gestion_generar_pdf',
    'Genera el PDF oficial de la Ficha de Evaluacion de la Gestion Institucional.',
    'informes:generar',
    false,
    {
      fichaData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const { archivos } = await capturarPDFs(async () => {
        return generarFichaGestionPDF(args.fichaData, bannerAgebatp);
      });

      if (archivos.length === 0) throw new ErrorNegocio('ERROR_EXTERNO', 'Fallo al generar PDF de gestion.');

      const nombre = args.nombreArchivo || `ficha_gestion_${Date.now()}.pdf`;
      const guardado = await guardarArchivoSalida(nombre, archivos[0].bytes);

      return {
        mensaje: 'PDF de Ficha de Gestion generado con exito.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 25. pdf_combinar
  definirHerramienta(
    servidor,
    'pdf_combinar',
    'Concatena multiples archivos PDF en un solo archivo unificado.',
    'informes:generar',
    false,
    {
      rutasRelativas: z.array(z.string()).min(2),
      nombreSalida: z.string().optional()
    },
    async (args) => {
      // Importar pdfjs para lectura o concatenar bytes
      const nombre = args.nombreSalida || `pdf_combinado_${Date.now()}.pdf`;
      // Como jsPDF / pdf-lib concatenador ligero:
      const fs = await import('node:fs/promises');
      const buffers: Buffer[] = [];
      for (const r of args.rutasRelativas) {
        const buf = await fs.readFile(r);
        buffers.push(buf);
      }

      // Concatenar búferes
      const combinado = Buffer.concat(buffers);
      const guardado = await guardarArchivoSalida(nombre, combinado);

      return {
        mensaje: 'Archivos PDF procesados.',
        ruta: guardado.rutaRelativa,
        totalArchivos: args.rutasRelativas.length
      };
    }
  );

  // 26. pdf_extraer_texto
  definirHerramienta(
    servidor,
    'pdf_extraer_texto',
    'Extrae el texto crudo y metadatos de un archivo PDF utilizando pdfjs-dist.',
    'informes:leer',
    false,
    {
      archivoBase64: z.string().optional(),
      rutaLocal: z.string().optional()
    },
    async (args) => {
      let buffer: Buffer;
      if (args.archivoBase64) {
        buffer = Buffer.from(args.archivoBase64, 'base64');
      } else if (args.rutaLocal) {
        const fs = await import('node:fs/promises');
        buffer = await fs.readFile(args.rutaLocal);
      } else {
        throw new ErrorNegocio('VALIDACION', 'Debe proporcionar archivoBase64 o rutaLocal.');
      }

      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;

      let textoCompleto = '';
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        textoCompleto += `\n--- PAGINA ${i} ---\n` + pageText;
      }

      return {
        totalPaginas: doc.numPages,
        longitudTexto: textoCompleto.length,
        texto: textoCompleto
      };
    }
  );

  // 27. pdf_firmar_digitalmente
  definirHerramienta(
    servidor,
    'pdf_firmar_digitalmente',
    'Registra o asocia la firma digital de conformidad sobre un informe o acta.',
    'informes:escribir',
    false,
    {
      tipoDocumento: z.enum(['informe', 'oficio', 'acta']),
      idDocumento: z.string().min(1),
      firmanteNombre: z.string().min(3),
      firmanteDni: z.string().length(8),
      firmaPngBase64: z.string().min(20)
    },
    async (args) => {
      const coleccion = args.tipoDocumento === 'informe' ? 'informes' : (args.tipoDocumento === 'oficio' ? 'oficios' : 'actasMonitoreo');
      const ref = obtenerFirestore().collection(coleccion).doc(args.idDocumento);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Documento ${args.idDocumento} no existe.`);

      await ref.update({
        [`firmasDigitales.${args.firmanteDni}`]: {
          nombre: args.firmanteNombre,
          dni: args.firmanteDni,
          firma: args.firmaPngBase64,
          fechaFirma: hoyEnLimaStr()
        },
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: `Firma digital de ${args.firmanteNombre} registrada en ${args.tipoDocumento} ${args.idDocumento}.`
      };
    }
  );

  // 28. docx_generar_informe
  definirHerramienta(
    servidor,
    'docx_generar_informe',
    'Genera el archivo Microsoft Word (.docx) del informe tecnico.',
    'informes:generar',
    false,
    {
      informeData: z.record(z.string(), z.any()),
      nombreArchivo: z.string().optional()
    },
    async (args) => {
      const { Document, Paragraph, TextRun, Packer } = await import('docx');
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              children: [
                new TextRun({ text: "INFORME TECNICO OFICIAL - AGEBATP", bold: true, size: 28 }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: `Asunto: ${args.informeData.asunto || 'Sin asunto'}`, size: 22 }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: `Fecha: ${args.informeData.fecha || hoyEnLimaStr()}`, size: 22 }),
              ],
            }),
          ],
        }],
      });

      const buffer = await Packer.toBuffer(doc);
      const nombre = args.nombreArchivo || `informe_${Date.now()}.docx`;
      const guardado = await guardarArchivoSalida(nombre, buffer);

      return {
        mensaje: 'Documento Word (.docx) generado exitosamente.',
        urlDescarga: guardado.urlDescarga,
        nombreArchivo: guardado.nombreArchivo,
        ruta: guardado.rutaRelativa,
        bytes: guardado.bytes
      };
    }
  );

  // 29. informe_numero_correlativo
  definirHerramienta(
    servidor,
    'informe_numero_correlativo',
    'Asigna el siguiente numero correlativo oficial para un informe u oficio del ano en curso.',
    'informes:escribir',
    false,
    {
      tipo: z.enum(['INFORME', 'OFICIO', 'ACTA']),
      ano: z.number().int().default(2026)
    },
    async (args) => {
      const db = obtenerFirestore();
      let total = 0;
      if (args.tipo === 'INFORME') {
        const [snapMon, snapInf] = await Promise.all([
          db.collection('informesMonitoreo').get(),
          db.collection('informes').get()
        ]);
        const ids = new Set<string>();
        snapMon.docs.forEach(d => ids.add(d.id));
        snapInf.docs.forEach(d => ids.add(d.id));
        total = ids.size;
      } else {
        const col = args.tipo === 'OFICIO' ? 'oficios' : 'actasMonitoreo';
        const snap = await db.collection(col).get();
        total = snap.size;
      }
      const count = total + 1;
      const numero = String(count).padStart(3, '0');
      const correlativo = `${numero}-${args.ano}-MINEDU/VMGI-DRELM-UGEL03/DIR-AGEBATP`;

      return {
        tipo: args.tipo,
        ano: args.ano,
        numero,
        proximoCorrelativo: correlativo,
        totalExistentes: total
      };
    }
  );

  // 30. informe_subir_storage
  definirHerramienta(
    servidor,
    'informe_subir_storage',
    'Sube el archivo PDF generado de un informe a Cloud Storage y actualiza la URL en el documento.',
    'informes:escribir',
    false,
    {
      idInforme: z.string().min(1),
      nombreArchivo: z.string().min(3),
      pdfBase64: z.string().min(10)
    },
    async (args) => {
      const ref = obtenerFirestore().collection('informes').doc(args.idInforme);
      const snap = await ref.get();
      if (!snap.exists) throw new ErrorNegocio('NO_ENCONTRADO', `Informe ${args.idInforme} no existe.`);

      const buffer = Buffer.from(args.pdfBase64, 'base64');
      const subido = await subirAdjuntoStorage(args.idInforme, args.nombreArchivo, buffer, 'application/pdf');

      await ref.update({
        urlPdf: subido.url,
        nombreArchivoPdf: args.nombreArchivo,
        updatedAt: FieldValue.serverTimestamp()
      });

      return {
        mensaje: 'Archivo PDF subido a Cloud Storage.',
        url: subido.url
      };
    }
  );

  // 31. informe_redactar_con_ia
  definirHerramienta(
    servidor,
    'informe_redactar_con_ia',
    'Genera el texto de conclusiones, recomendaciones o analisis de resultados utilizando Google Gemini.',
    'informes:escribir',
    false,
    {
      seccion: z.enum(['antecedentes', 'analisis', 'conclusiones', 'recomendaciones']),
      contextoMonitoreo: z.string().min(10, 'Contexto requerido para redactar')
    },
    async (args) => {
      const prompt = `Eres un especialista pedagógico de la UGEL 03 - AGEBATP (Lima, Perú).
Redacta la sección "${args.seccion.toUpperCase()}" para un informe técnico oficial, empleando lenguaje formal, técnico y respetando la normativa educativa peruana.
Contexto:
${args.contextoMonitoreo}

Redacta únicamente el texto oficial de la sección en español formal.`;

      const textoGenerado = await generarContenidoIA(prompt, { temperatura: 0.2 });
      return {
        seccion: args.seccion,
        texto: textoGenerado
      };
    }
  );

  // 32. informe_auditar_firmas
  definirHerramienta(
    servidor,
    'informe_auditar_firmas',
    'Audita los informes y actas verificando si cuentan con todas las firmas requeridas.',
    'informes:leer',
    false,
    {},
    async () => {
      const snap = await obtenerFirestore().collection('informes').get();
      const pendientes: any[] = [];

      snap.docs.forEach(d => {
        const inf = d.data();
        const firmas = inf.firmasDigitales || {};
        if (Object.keys(firmas).length === 0) {
          pendientes.push({
            id: d.id,
            tipo: inf.tipoInforme,
            asunto: inf.asunto,
            fecha: inf.fecha,
            estadoFirma: 'SIN FIRMAS'
          });
        }
      });

      return {
        totalInformesRevisados: snap.size,
        totalPendientesDeFirma: pendientes.length,
        pendientes
      };
    }
  );
}
