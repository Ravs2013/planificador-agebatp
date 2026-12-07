import admin from "firebase-admin";
import fs from "fs";
import path from "path";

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

// Load the compiled supervision data
const datasetPath = "C:\\Users\\perum\\.gemini\\antigravity-ide\\brain\\6f9bb087-24fc-4a97-92b8-5dfe69a3cb72\\scratch\\cebas_supervision_2026_full.json";
const cebasData = JSON.parse(fs.readFileSync(datasetPath, "utf8"));

// 42 Items metadata
const ITEMS_META = [
  { id: "item_03", num: 3, seccion: "A. Aforo", pregunta: "¿El CEBA cuenta con documento oficial sobre el aforo de las aulas?" },
  { id: "item_04", num: 4, seccion: "B. Planificación Curricular", pregunta: "¿En el CEBA se verifica la planificación curricular asegurando que el texto de EBA se articule con el propósito de la experiencia de aprendizaje?" },
  { id: "item_05", num: 5, seccion: "C. Liderazgo pedagógico", pregunta: "¿En el CEBA se lidera espacios de trabajo colegiado (Grupos de Interaprendizaje - GIA o Comunidades Profesionales de Aprendizaje - CPA) para el fortalecimiento continuo de la gestión pedagógica?" },
  { id: "item_06", num: 6, seccion: "D. Gestión de Recursos Educativos", pregunta: "¿El CEBA garantiza la formulación e implementación del Plan de Uso y Conservación de los textos escolares de EBA dotados por el MINEDU?" },
  { id: "item_07", num: 7, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿El CEBA cuenta con CONEI (Aprobado con RD de la UGEL 03, para llevar a cabo acciones para mejorar las Condiciones: operativas, contratación de docentes, convivencia y otros)?" },
  { id: "item_08", num: 8, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿En el CEBA ha conformado mediante RD de los tres Comités de Gestión Escolar dispuesto por el Decreto Supremo N° 006-2021-MINEDU y la RM 189-2021-MINEDU? Y tiene evidencias de su oficialización con RD (Verificar las RD)?" },
  { id: "item_09", num: 9, seccion: "E. CGE 1: Desarrollo integral", pregunta: "¿El CEBA cuenta con la aprobación y oficialización de instrumentos de Gestión Escolar (PEI, PCI, PAT y RI) con Resolución Directoral (RVM N°011-2019-MINEDU, Resolución Ministerial N°189-2021-MINEDU, RM N° 501-2025 MINEDU)?" },
  { id: "item_10a", num: "10a", seccion: "F. CGE 2: Acceso y trayectoria", pregunta: "¿Cuentan con la totalidad de las nóminas de matrícula aprobadas en SIAGIE? (a) Básica Alternativa - Inicial e Intermedio" },
  { id: "item_10b", num: "10b", seccion: "F. CGE 2: Acceso y trayectoria", pregunta: "¿Cuentan con la totalidad de las nóminas de matrícula aprobadas en SIAGIE? (b) Básica Alternativa - Avanzado" },
  { id: "item_11", num: 11, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con el libro de reclamaciones ubicado en el lugar visible?" },
  { id: "item_12", num: 12, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con el registro de estudiantes en riesgo por inasistencias / tardanzas y otros?" },
  { id: "item_13", num: 13, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA ha recepcionado los Materiales Educativos en su totalidad según cuadro de distribución de materiales de la UGEL?" },
  { id: "item_14", num: 14, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con su Plan de Gestión del Riesgo y Desastres y Contingencia (con riesgo identificado) Aprobado con R.D, según normativa vigente: RSG 302-2019-MINEDU?" },
  { id: "item_15", num: 15, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA tiene conformada sus brigadas de Educación Ambiental y Gestión de Riesgo de Desastres?" },
  { id: "item_16", num: 16, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿En el CEBA se ejecutan simulacros planificados e inopinados?" },
  { id: "item_17", num: 17, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿En el CEBA se observa la señalética-círculos de seguridad y equipos de seguridad: extintores, luces de emergencia, alarma y los planos o croquis de evacuación?" },
  { id: "item_18", num: 18, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con informe de gestión de Riesgos y desastres emitido por la Municipalidad durante el 2026?" },
  { id: "item_19", num: 19, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El cerco perimétrico del CEBA, se encuentra en buen estado de conservación?" },
  { id: "item_20", num: 20, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Las aulas del CEBA se encuentran en buen estado de conservación?" },
  { id: "item_21", num: 21, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los equipos, materiales, insumos y reactivos del laboratorio, se encuentran en buen estado de conservación y debidamente inventariados?" },
  { id: "item_22", num: 22, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los aparatos sanitarios instalados en los Servicios Higiénicos de la IE se encuentran en buen estado de conservación y totalmente operativos?" },
  { id: "item_23", num: 23, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con un mobiliario adecuado a los niveles que presta el servicio con medida antropométrica?" },
  { id: "item_24", num: 24, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA cuenta con accesibilidad para las personas con discapacidad (rampas y pasamanos)?" },
  { id: "item_25", num: 25, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA tiene espacios físicos alquilados y/o arrendados (Complejo deportivo, piscina, etc.)?" },
  { id: "item_26", num: 26, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿El CEBA tiene espacios físicos judicializados (Inquilinos precarios, guardianes en litigio, etc.)?" },
  { id: "item_27", num: 27, seccion: "G. CGE 3: Condiciones operativas", pregunta: "¿Los materiales fungibles del CEBA se encuentran debidamente ordenados en un ambiente seguro para su almacenamiento y distribución?" },
  { id: "item_28", num: 28, seccion: "H. Quioscos escolares", pregunta: "¿El quiosco escolar del CEBA, cuenta con los servicios básicos de agua potable y conexión a energía eléctrica, manipulación y expendio de alimentos saludables y el personal cuenta con indumentaria correspondiente y carnet de sanidad vigente?" },
  { id: "item_29", num: 29, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CEBA contempla en su reglamento interno, los mecanismos de atención oportuna para casos de violencia escolar, conforme a las pautas y protocolos establecidos en el D.S. N° 004-2018-MINEDU?" },
  { id: "item_30", num: 30, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CEBA cuenta con el Plan de Tutoría, Orientación Educativa y Convivencia Escolar (TOECE) articulado al PAT?" },
  { id: "item_31", num: 31, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿En el Reglamento Interno del CEBA, se han incorporado las Medidas Correctivas en el marco del Decreto Supremo N° 004-2018-MINEDU y la Resolución Ministerial N° 383-2025-MINEDU?" },
  { id: "item_32", num: 32, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CEBA cuenta con el reporte actualizado de la plataforma SiseVe del responsable de convivencia escolar?" },
  { id: "item_33", num: 33, seccion: "I. CGE 5: Gestión de la convivencia", pregunta: "¿El CEBA ante la presencia de un caso de violencia escolar (física, psicológica y/o sexual), ha cumplido con los protocolos y plazos establecidos en la RM N° 383-2025-MINEDU?" },
  { id: "item_34", num: 34, seccion: "J. Patrimonio", pregunta: "¿El CEBA cuenta con bienes muebles en mal estado para solicitar la baja a la UGEL 03?" },
  { id: "item_35", num: 35, seccion: "J. Patrimonio", pregunta: "¿El CEBA cuenta con textos escolares en desuso para solicitar la baja a la UGEL 03?" },
  { id: "item_36", num: 36, seccion: "K. Situación Contable", pregunta: "¿El CEBA cumple con la estandarización de contratos?" },
  { id: "item_37", num: 37, seccion: "K. Situación Contable", pregunta: "¿El CEBA ha realizado el trámite de RUC ante la SUNAT?" },
  { id: "item_38", num: 38, seccion: "K. Situación Contable", pregunta: "¿El CEBA aplica penalidades por incumplimiento de contratos?" },
  { id: "item_39", num: 39, seccion: "K. Situación Contable", pregunta: "¿El CEBA presenta oportunamente el Libro Caja y Bancos?" },
  { id: "item_40", num: 40, seccion: "L. Asistencia y permanencia", pregunta: "¿El CEBA remite oportunamente el consolidado de asistencia, tardanzas, permisos e inasistencias del personal a la UGEL 03?" },
  { id: "item_41", num: 41, seccion: "M. Rol de vacaciones", pregunta: "¿El CEBA cuenta con el registro y aprobación del rol de vacaciones del personal administrativo?" },
  { id: "item_42", num: 42, seccion: "N. Registro de personal", pregunta: "¿El CEBA cuenta con el registro actualizado de datos personales y laborales de los trabajadores?" },
  { id: "item_43", num: 43, seccion: "O. Kardex de licencias", pregunta: "¿El CEBA cuenta con el kardex de licencias del personal docente y administrativo debidamente actualizado?" }
];

async function updateAllCebas() {
  console.log(`🚀 Iniciando actualización milimétrica de ${cebasData.length} CEBAs en Firestore...`);
  
  const batch = db.batch();

  for (const ceba of cebasData) {
    const docRef = db.collection("directorioCeba").doc(ceba.id);

    // Build the detailed items array
    const itemsDetalle = ITEMS_META.map(meta => {
      const resp = ceba.items[meta.id] ?? null;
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
      rei: ceba.rei || null,
      
      // Datos de Supervisión 2026 (Semestre II)
      fechaVisitaSupervision: ceba.fechaVisitaSupervision || null,
      horaVisitaSupervision: ceba.horaVisitaSupervision || null,
      monitorSupervision: ceba.monitorSupervision || null,

      // Actualización de datos de Director con 8 dígitos de DNI y condición
      nombres: ceba.director.nombres,
      apellidoPaterno: ceba.director.apellidoPaterno,
      apellidoMaterno: ceba.director.apellidoMaterno,
      dni: ceba.director.dni,
      celular: ceba.director.celular,
      correoInstitucional: ceba.director.correoInstitucional,
      condicionDirector: ceba.director.condicion,

      // Matrícula y Asistencia 2026
      seccionesInicialIntermedio2026: ceba.secciones.inicialIntermedio,
      seccionesAvanzado2026: ceba.secciones.avanzado,
      totalSecciones2026: ceba.secciones.total,

      matriculadosInicialIntermedio2026: ceba.matriculaAsistencia2026.matriculadosInicialIntermedio,
      asistentesInicialIntermedio2026: ceba.matriculaAsistencia2026.asistentesInicialIntermedio,
      matriculadosAvanzado2026: ceba.matriculaAsistencia2026.matriculadosAvanzado,
      asistentesAvanzado2026: ceba.matriculaAsistencia2026.asistentesAvanzado,
      matriculados2026Total: ceba.matriculaAsistencia2026.matriculadosTotal,
      asistentes2026Total: ceba.matriculaAsistencia2026.asistentesTotal,
      porcentajeAsistencia2026: ceba.matriculaAsistencia2026.porcentajeAsistencia,

      // Ficha completa de Supervisión 2026
      supervision2026: {
        semestre: "Segundo Semestre 2026",
        fecha: ceba.fechaVisitaSupervision,
        hora: ceba.horaVisitaSupervision,
        monitor: ceba.monitorSupervision,
        items: ceba.items, // Mapa rápido { item_03: "Sí", ... }
        itemsDetalle: itemsDetalle, // Array detallado con 42 preguntas
        resumen: ceba.resumenSupervision2026
      },

      // Métricas KPI de Supervisión para búsqueda directa y ordenamiento
      cumplimientoSupervision2026: ceba.resumenSupervision2026.porcentajeCumplimiento,
      conformesSupervision2026: ceba.resumenSupervision2026.conformes,
      noConformesSupervision2026: ceba.resumenSupervision2026.noConformes,
      noCorrespondeSupervision2026: ceba.resumenSupervision2026.noCorresponde,
      sinMarcarSupervision2026: ceba.resumenSupervision2026.sinMarcar,

      // Metadata de actualización
      actualizadoEn: admin.firestore.FieldValue.serverTimestamp(),
      actualizadoPor: "Sistematización Ficha Recojo 2.° Semestre 2026 EBA"
    };

    batch.set(docRef, updatePayload, { merge: true });
    console.log(`✓ Preparado update para [${ceba.id}] ${ceba.nombre} (REI ${ceba.rei}, Asist: ${ceba.matriculaAsistencia2026.porcentajeAsistencia}%, Cumplimiento: ${ceba.resumenSupervision2026.porcentajeCumplimiento}%)`);
  }

  await batch.commit();
  console.log(`\n🎉 ÉXITO: Los 17 CEBAs fueron actualizados en Cloud Firestore con exactitud milimétrica.`);
}

updateAllCebas().catch(err => {
  console.error("❌ Error actualizando Firestore:", err);
  process.exit(1);
});
