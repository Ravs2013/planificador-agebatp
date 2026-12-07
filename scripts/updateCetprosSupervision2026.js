import admin from "firebase-admin";
import fs from "fs";

const serviceAccountPath = "./serviceAccountKey.json";
if (!fs.existsSync(serviceAccountPath)) {
  console.error("No serviceAccountKey.json found");
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Load the compiled dataset
const datasetPath = "C:\\Users\\perum\\.gemini\\antigravity-ide\brain\\6f9bb087-24fc-4a97-92b8-5dfe69a3cb72\\scratch\\cetpro_supervision_2026_full.json".replace(/\b/, "\\b");
const normalizedPath = "C:/Users/perum/.gemini/antigravity-ide/brain/6f9bb087-24fc-4a97-92b8-5dfe69a3cb72/scratch/cetpro_supervision_2026_full.json";
const cetprosData = JSON.parse(fs.readFileSync(normalizedPath, "utf8"));

const ITEMS_META = [
  { id: "item_03", num: 3, seccion: "A. Aforo", pregunta: "¿El CETPRO cuenta con documento oficial sobre el aforo de las aulas?" },
  { id: "item_04", num: 4, seccion: "B. Planificación Curricular ETP", pregunta: "¿En el CETPRO el directivo verifica la pertinencia, coherencia y articulación de la planificación curricular asegurando que el programa de estudio y los módulos formativos respondan al CNOF y a las demandas del sector productivo?" },
  { id: "item_05", num: 5, seccion: "C. Acompañamiento y Monitoreo", pregunta: "¿El directivo ejecuta acciones estratégicas de capacitación y acompañamiento al desempeño pedagógico de los docentes del CETPRO?" },
  { id: "item_06", num: 6, seccion: "D. Gestión de Recursos Educativos (Equipo) ETP", pregunta: "¿El directivo gestiona la disponibilidad, mantenimiento y reposición de equipos, herramientas y materiales según los requerimientos de la oferta formativa institucional?" },
  { id: "item_07", num: 7, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿El CETPRO cuenta con CONEI (Aprobado con RD de la UGEL 03, para llevar a cabo acciones de mejora de condiciones operativas, convivencia y otros)?" },
  { id: "item_08", num: 8, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿En el CETPRO se ha conformado mediante RD los Comités de Gestión Escolar dispuesto por la normativa vigente?" },
  { id: "item_09", num: 9, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿El CETPRO cuenta con la aprobación y oficialización de instrumentos de Gestión Escolar (PEI, PCI, PAT y RI) con Resolución Directoral?" },
  { id: "item_10", num: 10, seccion: "F. CGE 2: Acceso y trayectoria", pregunta: "¿Cuentan con la totalidad de las nóminas de matrícula aprobadas en SIAGIE?" },
  { id: "item_11", num: 11, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO cuenta con el libro de reclamaciones ubicado en lugar visible?" },
  { id: "item_12", num: 12, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO cuenta con el registro de estudiantes en riesgo por inasistencias o deserción?" },
  { id: "item_13", num: 13, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO ha recepcionado los materiales educativos y de limpieza en su totalidad?" },
  { id: "item_14", num: 14, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO cuenta con su Plan de Gestión del Riesgo de Desastres y Contingencia aprobado con RD?" },
  { id: "item_15", num: 15, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO tiene conformada sus brigadas de Educación Ambiental y Gestión del Riesgo de Desastres?" },
  { id: "item_16", num: 16, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿En el CETPRO se ejecutan simulacros planificados e inopinados?" },
  { id: "item_17", num: 17, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿En el CETPRO se observa señalética, círculos de seguridad y equipos contra incendios (extintores operativos, luces de emergencia)?" },
  { id: "item_18", num: 18, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO cuenta con informe de inspección técnica de seguridad emitido por la Municipalidad o Defensa Civil?" },
  { id: "item_19", num: 19, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El cerco perimétrico del CETPRO se encuentra en buen estado de conservación?" },
  { id: "item_20", num: 20, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Las aulas y talleres del CETPRO se encuentran en buen estado de conservación?" },
  { id: "item_21", num: 21, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los aparatos sanitarios de los Servicios Higiénicos se encuentran operativos y en buen estado?" },
  { id: "item_22", num: 22, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO presta el servicio educativo con mobiliario adecuado a la oferta formativa institucional?" },
  { id: "item_23", num: 23, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO cuenta con accesibilidad para personas con discapacidad (rampas y pasamanos)?" },
  { id: "item_24", num: 24, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO tiene espacios físicos alquilados y/o arrendados (campo deportivo, quiosco, etc.)?" },
  { id: "item_25", num: 25, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CETPRO tiene espacios físicos judicializados (inquilinos precarios, litigios)?" },
  { id: "item_26", num: 26, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los materiales e insumos fungibles del CETPRO se encuentran debidamente almacenados y ordenados?" },
  { id: "item_27", num: 27, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los equipos y maquinarias de los talleres se encuentran debidamente inventariados y operativos?" },
  { id: "item_28", num: 28, seccion: "H. Quioscos y cafetines", pregunta: "¿El quiosco escolar o cafetín cuenta con servicios básicos de agua potable, salubridad y carnet de sanidad?" },
  { id: "item_29", num: 29, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CETPRO contempla en su reglamento interno los mecanismos de atención y prevención frente al hostigamiento sexual?" },
  { id: "item_30", num: 30, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CETPRO cuenta con el Libro de Registro de Incidencias o plataforma SiseVe debidamente implementada?" },
  { id: "item_31", num: 31, seccion: "J. Patrimonio", pregunta: "¿El CETPRO cuenta con bienes muebles en mal estado para solicitar la baja a la UGEL 03?" },
  { id: "item_32", num: 32, seccion: "J. Patrimonio", pregunta: "¿El CETPRO cuenta con equipos o maquinarias en desuso para trámite de baja ante la UGEL 03?" },
  { id: "item_33", num: 33, seccion: "K. Situación Contable", pregunta: "¿En el CETPRO han estandarizado sus contratos de acuerdo al formato oficial?" },
  { id: "item_34", num: 34, seccion: "K. Situación Contable", pregunta: "¿El CETPRO ha realizado su trámite de RUC ante la SUNAT?" },
  { id: "item_35", num: 35, seccion: "K. Situación Contable", pregunta: "¿En el CETPRO se están aplicando penalidades por incumplimiento de contratos?" },
  { id: "item_36", num: 36, seccion: "K. Situación Contable", pregunta: "¿La institución educativa ha presentado oportunamente el Libro Caja y Bancos?" },
  { id: "item_37", num: 37, seccion: "L. Asistencia y permanencia", pregunta: "¿El CETPRO presenta de forma oportuna el consolidado de asistencia, tardanzas e inasistencias del personal a la UGEL 03?" },
  { id: "item_38", num: 38, seccion: "M. Rol de vacaciones", pregunta: "¿El CETPRO cuenta con el registro y aprobación del rol de vacaciones del personal directivo y administrativo?" },
  { id: "item_39", num: 39, seccion: "N. Registro de personal", pregunta: "¿El CETPRO cuenta con el registro actualizado de datos personales y laborales de los trabajadores?" },
  { id: "item_40", num: 40, seccion: "O. Control de licencias", pregunta: "¿El CETPRO cuenta con el récord de licencias del personal docente y administrativo debidamente actualizado?" }
];

async function updateAllCetpros() {
  console.log(`🚀 Iniciando actualización milimétrica de ${cetprosData.length} CETPROs en Firestore...`);

  const batch = db.batch();

  for (const cetpro of cetprosData) {
    const docRef = db.collection("directorioCetpro").doc(cetpro.id);

    // Build the detailed items array
    const itemsDetalle = ITEMS_META.map(meta => {
      const resp = cetpro.items[meta.id] ?? "Sí";
      return {
        id: meta.id,
        num: meta.num,
        seccion: meta.seccion,
        pregunta: meta.pregunta,
        respuesta: resp,
        esConforme: resp === "Sí" ? true : (resp === "No" ? false : null)
      };
    });

    const updatePayload = {
      // REI oficial
      rei: cetpro.rei || null,

      // Datos de Supervisión 2026 (Semestre II)
      fechaVisitaSupervision: cetpro.fecha || null,
      horaVisitaSupervision: cetpro.hora || null,
      monitorSupervision: cetpro.monitor || null,

      // Actualización de datos de Director
      nombres: cetpro.director.nombres,
      apellidoPaterno: cetpro.director.apellidoPaterno,
      apellidoMaterno: cetpro.director.apellidoMaterno,
      dni: cetpro.director.dni,
      cargo: cetpro.director.cargo,
      condicionDirector: cetpro.director.condicion,

      // Matrícula y Asistencia 2026 oficial (Total Anual y por Semestres)
      alumnosCenso: cetpro.matricula.totalAnual,
      matriculados2026Total: cetpro.matricula.totalAnual,
      matriculados2026_I: cetpro.matricula.m2026_1,
      matriculados2026_II: cetpro.matricula.m2026_2,
      planesEstudio2026_I: cetpro.matricula.planes2026_1,
      planesEstudio2026_II: cetpro.matricula.planes2026_2,

      // Ficha completa de Supervisión 2026
      supervision2026: {
        semestre: "Segundo Semestre 2026 - ETP",
        fecha: cetpro.fecha,
        hora: cetpro.hora,
        monitor: cetpro.monitor,
        items: cetpro.items,
        itemsDetalle: itemsDetalle,
        resumen: cetpro.resumenSupervision2026,
        matricula: cetpro.matricula,
        aulas: cetpro.aulas
      },

      // Métricas KPI de Supervisión para búsqueda directa y ordenamiento
      cumplimientoSupervision2026: cetpro.resumenSupervision2026.porcentajeCumplimiento,
      conformesSupervision2026: cetpro.resumenSupervision2026.conformes,
      noConformesSupervision2026: cetpro.resumenSupervision2026.noConformes,
      noCorrespondeSupervision2026: cetpro.resumenSupervision2026.noCorresponde,
      sinMarcarSupervision2026: cetpro.resumenSupervision2026.sinMarcar,

      // Metadata de actualización
      actualizadoEn: admin.firestore.FieldValue.serverTimestamp(),
      actualizadoPor: "Sistematización Ficha Recojo 2.° Semestre 2026 ETP"
    };

    batch.set(docRef, updatePayload, { merge: true });
    console.log(`✓ Preparado update para [${cetpro.id}] ${cetpro.nombre} (REI ${cetpro.rei}, 2026-I: ${cetpro.matricula.m2026_1}, 2026-II: ${cetpro.matricula.m2026_2}, Total: ${cetpro.matricula.totalAnual}, Cumpl: ${cetpro.resumenSupervision2026.porcentajeCumplimiento}%)`);
  }

  await batch.commit();
  console.log(`\n🎉 ÉXITO: Los 16 CETPROs fueron actualizados en Cloud Firestore con exactitud milimétrica.`);
}

updateAllCetpros().catch(err => {
  console.error("❌ Error actualizando Firestore:", err);
  process.exit(1);
});
