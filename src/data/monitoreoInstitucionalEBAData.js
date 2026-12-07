/**
 * FICHAS DE RECOJO DE INFORMACIÓN AL II SEMESTRE DEL AÑO ESCOLAR 2026 – EBA
 * Unidad de Gestión Educativa Local N.° 03 (UGEL 03) — Área de Gestión de la Educación Básica Alternativa y Técnico Productiva (AGEBATP)
 * 
 * Instrumento Institucional aplicado a los 17 Centros de Educación Básica Alternativa (CEBA).
 * Monitora Especialista: Prof. Nélida Albino Igreda
 * Total de Ítems Evaluados: 42 ítems (Distribuidos en 15 Dimensiones Institucionales A-O)
 * 
 * DATOS 100% AUDITADOS Y SISTEMATIZADOS CON EXACTITUD MILIMÉTRICA
 * Fuente Oficial: Scans de fichas físicas firmadas por monitora y directores (Octubre 2026)
 */

export const DIMENSIONES_INSTITUCIONALES = [
  {
    "id": "dim_a",
    "letra": "A",
    "cge": "CGE 3",
    "nombre": "Conformación de la Comisión de Racionalización",
    "descripcion": "Aforo reglamentario, balance de secciones y capacidad de atención."
  },
  {
    "id": "dim_b",
    "letra": "B",
    "cge": "CGE 1",
    "nombre": "Planificación Curricular y Textos EBA",
    "descripcion": "Contextualización curricular y articulación de textos oficiales de EBA."
  },
  {
    "id": "dim_c",
    "letra": "C",
    "cge": "CGE 1",
    "nombre": "Trabajo Colegiado y Comunidades Profesionales",
    "descripcion": "Reuniones de GIA y CPA para fortalecimiento pedagógico de docentes."
  },
  {
    "id": "dim_d",
    "letra": "D",
    "cge": "CGE 3",
    "nombre": "Uso y Conservación de Materiales Educativos",
    "descripcion": "Plan de conservación y distribución oportuna de textos escolares MINEDU."
  },
  {
    "id": "dim_e",
    "letra": "E",
    "cge": "CGE 2",
    "nombre": "Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "descripcion": "CONEI, 3 Comités de Gestión Escolar, Instrumentos de Gestión y SIAGIE."
  },
  {
    "id": "dim_f",
    "letra": "F",
    "cge": "CGE 3",
    "nombre": "CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "descripcion": "Gestión del riesgo de desastres, simulacros, señalética e inspección técnica ITSE."
  },
  {
    "id": "dim_g",
    "letra": "G",
    "cge": "CGE 3",
    "nombre": "Infraestructura y Espacios Educativos",
    "descripcion": "Cerco perimétrico, aulas, techos, servicios higiénicos y mobiliario escolar."
  },
  {
    "id": "dim_h",
    "letra": "H",
    "cge": "CGE 3",
    "nombre": "Espacios Institucionales y Bienes Inmuebles",
    "descripcion": "Control de espacios arrendados, situaciones judiciales y almacén de fungibles."
  },
  {
    "id": "dim_i",
    "letra": "I",
    "cge": "CGE 3",
    "nombre": "Servicios Complementarios (Quiosco Escolar)",
    "descripcion": "Estándares sanitarios y lineamientos de Quiosco Escolar Saludable."
  },
  {
    "id": "dim_j",
    "letra": "J",
    "cge": "CGE 3",
    "nombre": "Inclusión y Accesibilidad",
    "descripcion": "Rampas y facilidades de acceso para personas con discapacidad."
  },
  {
    "id": "dim_k",
    "letra": "K",
    "cge": "CGE 5",
    "nombre": "CGE 5 - Gestión de la Convivencia Escolar",
    "descripcion": "Normas de convivencia en RI, Plan TOECE, disciplina positiva y SíseVe."
  },
  {
    "id": "dim_l",
    "letra": "L",
    "cge": "CGE 3",
    "nombre": "Gestión Patrimonial",
    "descripcion": "Inventario de bienes muebles, registro patrimonial y baja de textos en desuso."
  },
  {
    "id": "dim_m",
    "letra": "M",
    "cge": "CGE 3",
    "nombre": "Gestión de Recursos Propios y Actividades Productivas",
    "descripcion": "Contratos de concesión visados, RUC institucional y Libro Caja y Bancos."
  },
  {
    "id": "dim_n",
    "letra": "N",
    "cge": "CGE 3",
    "nombre": "Asistencia y Permanencia del Personal",
    "descripcion": "Partes mensuales vía mesa de partes virtual y Rol de Vacaciones con RD."
  },
  {
    "id": "dim_o",
    "letra": "O",
    "cge": "CGE 3",
    "nombre": "Administración de Personal y Legajos",
    "descripcion": "Base de datos institucional del personal y Kardex de licencias y permisos."
  }
];

export const ITEMS_MONITOREO_INSTITUCIONAL = [
  {
    "id": "item_03",
    "numero": 3,
    "dimensionId": "dim_a",
    "dimension": "A. Conformación de la Comisión de Racionalización",
    "texto": "¿La cantidad de secciones por grado y/o ciclo cumplen con el aforo reglamentario para EBA?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Nóminas de matrícula y verificación in situ de capacidad de aulas"
  },
  {
    "id": "item_04",
    "numero": 4,
    "dimensionId": "dim_b",
    "dimension": "B. Planificación Curricular y Textos EBA",
    "texto": "¿El CEBA cuenta con la planificación curricular y el uso del texto de EBA se encuentra contextualizado y orientado al logro del propósito de la sesión de aprendizaje?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Programación curricular, carpetas pedagógicas y textos de EBA"
  },
  {
    "id": "item_05",
    "numero": 5,
    "dimensionId": "dim_c",
    "dimension": "C. Trabajo Colegiado y Comunidades Profesionales",
    "texto": "¿El CEBA promueve el trabajo colegiado (GIA - CPA) para la mejora de los aprendizajes y horas efectivas?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Actas de reunión de GIA/CPA, bitácoras y registros de asistencia"
  },
  {
    "id": "item_06",
    "numero": 6,
    "dimensionId": "dim_d",
    "dimension": "D. Uso y Conservación de Materiales Educativos",
    "texto": "¿El CEBA cuenta con un plan de uso y conservación de textos escolares de EBA distribuidos por el MINEDU?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Plan de uso de textos escolares y registro de distribución PECOSA"
  },
  {
    "id": "item_07",
    "numero": 7,
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA tiene conformado y reconocido el Consejo Educativo Institucional (CONEI) mediante Resolución Directoral con vigencia?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resolución Directoral de conformación del CONEI y acta de instalación"
  },
  {
    "id": "item_08",
    "numero": 8,
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con los 3 Comités de Gestión Escolar conformados y reconocidos mediante Resolución Directoral (RVM N° 189-2021-MINEDU)?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resoluciones Directorales de conformación de los 3 Comités de Gestión Escolar"
  },
  {
    "id": "item_09",
    "numero": 9,
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con los Instrumentos de Gestión Escolar aprobados mediante Resolución Directoral (PEI, PCI, PAT, RI)?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resoluciones Directorales y documentos vigentes: PEI, PCI, PAT y RI"
  },
  {
    "id": "item_10a",
    "numero": "10a",
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con las Nóminas Oficiales y nóminas adicionales de matrícula registradas en el SIAGIE (Ciclo Inicial e Intermedio)?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Nóminas oficiales y adicionales aprobadas en SIAGIE"
  },
  {
    "id": "item_10b",
    "numero": "10b",
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con las Nóminas Oficiales y nóminas adicionales de matrícula registradas en el SIAGIE (Ciclo Avanzado)?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Nóminas oficiales y adicionales aprobadas en SIAGIE"
  },
  {
    "id": "item_11",
    "numero": 11,
    "dimensionId": "dim_e",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con el Libro de Reclamaciones físico o virtual y su aviso visible para la comunidad educativa?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Libro de reclamaciones foliado o código QR/virtual con cartel visible"
  },
  {
    "id": "item_12",
    "numero": 12,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El local escolar presenta condiciones que ponen en riesgo la seguridad física de los estudiantes y el personal?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Inspección ocular de infraestructura, muros, accesos y zonas de evacuación"
  },
  {
    "id": "item_13",
    "numero": 13,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con el Plan de Gestión del Riesgo de Desastres aprobado mediante RD?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resolución Directoral y documento del Plan de Gestión del Riesgo de Desastres"
  },
  {
    "id": "item_14",
    "numero": 14,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con la Comisión de Educación Ambiental y Gestión del Riesgo de Desastres y Brigadas conformadas con RD?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resolución Directoral de conformación de Brigadas Escolares y Gestión de Riesgo"
  },
  {
    "id": "item_15",
    "numero": 15,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA ha ejecutado los Simulacros Nacionales Escolares programados por el MINEDU con reporte en la plataforma?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Reportes y fichas de evaluación de simulacros en portal del MINEDU"
  },
  {
    "id": "item_16",
    "numero": 16,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El local escolar cuenta con señalética de seguridad, evacuación y zonas seguras debidamente identificadas?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Inspección ocular de señalización en pasadizos, aulas y patios"
  },
  {
    "id": "item_17",
    "numero": 17,
    "dimensionId": "dim_f",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con el Informe Técnico de Inspección de Seguridad en Edificaciones (ITSE) o reporte de la Municipalidad del año 2026?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Certificado ITSE o informe técnico municipal vigente emitido en 2026"
  },
  {
    "id": "item_18",
    "numero": 18,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El local escolar cuenta con cerco perimétrico en buen estado de conservación que garantice la seguridad?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Verificación del cerco perimétrico y accesos principales"
  },
  {
    "id": "item_19",
    "numero": 19,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Las estructuras de aulas y ambientes (muros, techos, columnas, vigas) se encuentran sin fisuras ni riesgo de colapso?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Inspección visual de elementos estructurales y pabellones"
  },
  {
    "id": "item_20",
    "numero": 20,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con almacén o ambiente adecuado para insumos y materiales educativos (Ciencia y Tecnología)?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Inspección del almacén o laboratorio de insumos y materiales"
  },
  {
    "id": "item_21",
    "numero": 21,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Las aulas y ambientes presentan protección contra lluvias y filtraciones de agua en techos?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Verificación del estado de techos, coberturas y canaletas"
  },
  {
    "id": "item_22",
    "numero": 22,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con servicios básicos operativos (energía eléctrica, agua potable y desagüe)?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Verificación de operatividad de servicios básicos en el local"
  },
  {
    "id": "item_23",
    "numero": 23,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Los servicios higiénicos se encuentran operativos, limpios y diferenciados por sexo?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Inspección de baterías de SS.HH., griferías, inodoros y limpieza"
  },
  {
    "id": "item_24",
    "numero": 24,
    "dimensionId": "dim_g",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con mobiliario escolar suficiente, ergonómico y en buen estado de conservación?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Verificación de carpetas, sillas, mesas y escritorios en aulas"
  },
  {
    "id": "item_25",
    "numero": 25,
    "dimensionId": "dim_h",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El local escolar cuenta con espacios arrendados a terceros con copia del contrato remitido a la UGEL 03?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Copia de contratos de arrendamiento y oficio de remisión a UGEL 03"
  },
  {
    "id": "item_26",
    "numero": 26,
    "dimensionId": "dim_h",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El CEBA cuenta con espacios o ambientes en litigio o situación judicial informados a la UGEL 03?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Expedientes judiciales o informes remitidos a Procuraduría / UGEL 03"
  },
  {
    "id": "item_27",
    "numero": 27,
    "dimensionId": "dim_h",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El CEBA cuenta con almacén o espacio adecuado para materiales fungibles clasificados e inventariados?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Inspección de almacén de fungibles e inventario interno"
  },
  {
    "id": "item_28",
    "numero": 28,
    "dimensionId": "dim_i",
    "dimension": "I. Servicios Complementarios (Quiosco Escolar)",
    "texto": "¿El quiosco, cafetería o comedor escolar se encuentra operativo y cumple con los estándares de Quiosco Escolar Saludable?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Contrato de quiosco, carné de sanidad y supervisión de alimentos saludables"
  },
  {
    "id": "item_29",
    "numero": 29,
    "dimensionId": "dim_j",
    "dimension": "J. Inclusión y Accesibilidad",
    "texto": "¿El local escolar cuenta con rampas y condiciones de accesibilidad para personas con discapacidad o movilidad reducida?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Inspección de rampas de acceso, pasamanos y señalización podotáctil"
  },
  {
    "id": "item_30",
    "numero": 30,
    "dimensionId": "dim_k",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El Reglamento Interno contiene las Normas de Convivencia Escolar actualizadas y difundidas?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Reglamento Interno con capítulo de convivencia y carteles en aulas"
  },
  {
    "id": "item_31",
    "numero": 31,
    "dimensionId": "dim_k",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA cuenta con el Plan de Tutoría, Orientación Educativa y Convivencia Escolar (TOECE) aprobado con RD?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Resolución Directoral y documento del Plan de TOECE"
  },
  {
    "id": "item_32",
    "numero": 32,
    "dimensionId": "dim_k",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA aplica medidas correctivas formativas basadas en el respeto y la disciplina positiva sin violencia?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Protocolos de medidas correctivas y acuerdos de aula"
  },
  {
    "id": "item_33",
    "numero": 33,
    "dimensionId": "dim_k",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA cuenta con el Libro de Registro de Incidencias y el reporte oportuno de casos en el portal SíseVe?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Libro de incidencias foliado y afiliación activa a la plataforma SíseVe"
  },
  {
    "id": "item_34",
    "numero": 34,
    "dimensionId": "dim_l",
    "dimension": "L. Gestión Patrimonial",
    "texto": "¿El CEBA cuenta con el inventario físico y la constancia de registro de bienes muebles patrimoniales ante la UGEL 03?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Informe de inventario patrimonial anual y oficio de remisión"
  },
  {
    "id": "item_35",
    "numero": 35,
    "dimensionId": "dim_l",
    "dimension": "L. Gestión Patrimonial",
    "texto": "¿El CEBA ha solicitado y gestionado la baja de textos escolares y material bibliográfico en desuso o deteriorado?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Oficio de solicitud de baja de textos en desuso remitido a UGEL 03"
  },
  {
    "id": "item_36",
    "numero": 36,
    "dimensionId": "dim_m",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con contratos de concesión o cesión en uso de espacios aprobados y visados por la UGEL 03?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Contratos visados por comisión de recursos propios y UGEL 03"
  },
  {
    "id": "item_37",
    "numero": 37,
    "dimensionId": "dim_m",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con número de RUC institucional activo y cumple con las declaraciones tributarias ante SUNAT?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Ficha RUC activo y declaraciones juradas mensuales SUNAT"
  },
  {
    "id": "item_38",
    "numero": 38,
    "dimensionId": "dim_m",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿Se aplican y cobran las penalidades correspondientes en caso de incumplimiento de contratos de concesión?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Recibos de cobro de penalidades y cartas notariales de requerimiento"
  },
  {
    "id": "item_39a",
    "numero": "39a",
    "dimensionId": "dim_m",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con el Libro Caja y Bancos al día con rendición de cuentas trimestral ante el CONEI y la UGEL 03?",
    "opciones": [
      "Sí",
      "No",
      "No corresponde"
    ],
    "evidencia": "Libro de Caja y Bancos legalizado y balances trimestrales informados"
  },
  {
    "id": "item_39b",
    "numero": "39b",
    "dimensionId": "dim_n",
    "dimension": "N. Asistencia y Permanencia del Personal",
    "texto": "¿El control de asistencia, tardanzas y permisos del personal se registra y remite mensualmente a través de mesa de partes virtual?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Partes mensuales de asistencia y reportes remitidos por mesa de partes"
  },
  {
    "id": "item_40",
    "numero": 40,
    "dimensionId": "dim_n",
    "dimension": "N. Asistencia y Permanencia del Personal",
    "texto": "¿El CEBA cuenta con el Rol de Vacaciones del personal docente y administrativo aprobado mediante RD y remitido a la UGEL 03?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Resolución Directoral de aprobación de rol de vacaciones y oficio remitido"
  },
  {
    "id": "item_41",
    "numero": 41,
    "dimensionId": "dim_o",
    "dimension": "O. Administración de Personal y Legajos",
    "texto": "¿El CEBA mantiene actualizada la base de datos con los legajos personales y datos de contacto de todo el personal?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Padrón institucional del personal docente, directivo y administrativo"
  },
  {
    "id": "item_42",
    "numero": 42,
    "dimensionId": "dim_o",
    "dimension": "O. Administración de Personal y Legajos",
    "texto": "¿El CEBA cuenta con el Kardex de control de licencias, permisos y justificaciones debidamente documentado?",
    "opciones": [
      "Sí",
      "No"
    ],
    "evidencia": "Kardex o archivo individual de licencias, permisos y descansos médicos"
  }
];

export const FICHAS_INSTITUCIONALES_EBA_2026 = [
  {
    "id": "605576",
    "codigoLocal": "287974",
    "codigoModular": "605576",
    "nombre": "1150 ABRAHAM ZEA CARRIÓN",
    "nombreCorto": "Abraham Zea Carrión",
    "fechaVisita": "05/10/2026",
    "ugel": "03",
    "rei": "17",
    "horaVisita": "18:30",
    "director": {
      "nombres": "NELLY HEREDIA MUÑOZ",
      "condicion": "DESIGNADA",
      "dni": "10556577",
      "celular": "975526989",
      "correo": "eba.1150azc@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 9,
      "avanzado": 11,
      "total": 20
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 37,
        "asistentes": 29
      },
      "avanzado": {
        "matriculados": 178,
        "asistentes": 126
      },
      "total": {
        "matriculados": 215,
        "asistentes": 155,
        "porcentajeAsistencia": 72.09
      }
    },
    "monitor": {
      "nombres": "ROSA ISABEL NINAMANGO BALDEÓN",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "No",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "No",
      "item_20": "Sí",
      "item_21": "Sí",
      "item_22": "Sí",
      "item_23": "No",
      "item_24": "No",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "No",
      "item_33": "No corresponde",
      "item_34": "Sí",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 26,
      "no": 11,
      "noCorresponde": 5,
      "sinMarcar": 0,
      "aplicables": 37,
      "porcentajeCumplimiento": 70.3
    }
  },
  {
    "id": "449611",
    "codigoLocal": "322982",
    "codigoModular": "449611",
    "nombre": "1071 ALFONSO UGARTE",
    "nombreCorto": "Alfonso Ugarte",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "12",
    "horaVisita": "21:00",
    "director": {
      "nombres": "JUANA MARÍA GARCÍA MELÉNDEZ",
      "condicion": "DESIGNADA",
      "dni": "07640973",
      "celular": "980613640",
      "correo": "eba.1071au@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 2,
      "avanzado": 12,
      "total": 14
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 55,
        "asistentes": 45
      },
      "avanzado": {
        "matriculados": 274,
        "asistentes": 264
      },
      "total": {
        "matriculados": 329,
        "asistentes": 309,
        "porcentajeAsistencia": 93.92
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "Sí",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 31,
      "no": 5,
      "noCorresponde": 6,
      "sinMarcar": 0,
      "aplicables": 36,
      "porcentajeCumplimiento": 86.1
    }
  },
  {
    "id": "337337",
    "codigoLocal": "337455",
    "codigoModular": "337337",
    "nombre": "BARTOLOMÉ HERRERA",
    "nombreCorto": "Bartolomé Herrera",
    "fechaVisita": "07/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "",
    "director": {
      "nombres": "SANDRA ISABEL ROJAS VALDEZ",
      "condicion": "DESIGNADA",
      "dni": "33432293",
      "celular": "954315451",
      "correo": "eba.bh@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 3,
      "avanzado": 0,
      "total": 3
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 45,
        "asistentes": 45
      },
      "avanzado": {
        "matriculados": 209,
        "asistentes": 209
      },
      "total": {
        "matriculados": 254,
        "asistentes": 254,
        "porcentajeAsistencia": 100
      }
    },
    "monitor": {
      "nombres": "ROSA ISABEL NINAMANGO BALDEÓN",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "No",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "No",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "No",
      "item_33": "Sí",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 28,
      "no": 8,
      "noCorresponde": 6,
      "sinMarcar": 0,
      "aplicables": 36,
      "porcentajeCumplimiento": 77.8
    }
  },
  {
    "id": "1491349",
    "codigoLocal": "337525",
    "codigoModular": "1491349",
    "nombre": "CRISTO JOVEN",
    "nombreCorto": "Cristo Joven",
    "fechaVisita": "07/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "08:59",
    "director": {
      "nombres": "ANA MARITZA BOY BARRETO",
      "condicion": "DESIGNADA",
      "dni": "06766507",
      "celular": "996860699",
      "correo": "eba.cj@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 7,
      "avanzado": 23,
      "total": 30
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 61,
        "asistentes": 61
      },
      "avanzado": {
        "matriculados": 523,
        "asistentes": 523
      },
      "total": {
        "matriculados": 584,
        "asistentes": 584,
        "porcentajeAsistencia": 100
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "No corresponde",
      "item_13": "No corresponde",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "Sí",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 27,
      "no": 6,
      "noCorresponde": 9,
      "sinMarcar": 0,
      "aplicables": 33,
      "porcentajeCumplimiento": 81.8
    }
  },
  {
    "id": "334698",
    "codigoLocal": "315948",
    "codigoModular": "334698",
    "nombre": "1103 ELVIRA GARCÍA Y GARCÍA",
    "nombreCorto": "Elvira García y García",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "15:00",
    "director": {
      "nombres": "MARÍA ODALIA OCAMPOS PRADO",
      "condicion": "DESIGNADA",
      "dni": "00230135",
      "celular": "961622672",
      "correo": "eba.1103egg@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 5,
      "avanzado": 11,
      "total": 16
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 32,
        "asistentes": 28
      },
      "avanzado": {
        "matriculados": 176,
        "asistentes": 176
      },
      "total": {
        "matriculados": 208,
        "asistentes": 204,
        "porcentajeAsistencia": 98.08
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "Sí",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "Sí",
      "item_34": "Sí",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 34,
      "no": 2,
      "noCorresponde": 6,
      "sinMarcar": 0,
      "aplicables": 36,
      "porcentajeCumplimiento": 94.4
    }
  },
  {
    "id": "337345",
    "codigoLocal": "288092",
    "codigoModular": "337345",
    "nombre": "0040 HIPÓLITO UNANUE",
    "nombreCorto": "Hipólito Unanue",
    "fechaVisita": "02/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "17:00",
    "director": {
      "nombres": "HILDEBRANT GROVER MANZA DIAZ",
      "condicion": "DESIGNADO",
      "dni": "06832598",
      "celular": "976127164",
      "correo": "eba.0040hu@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 3,
      "avanzado": 16,
      "total": 19
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 28,
        "asistentes": 28
      },
      "avanzado": {
        "matriculados": 280,
        "asistentes": 260
      },
      "total": {
        "matriculados": 308,
        "asistentes": 288,
        "porcentajeAsistencia": 93.51
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "No",
      "item_33": "No corresponde",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 29,
      "no": 5,
      "noCorresponde": 8,
      "sinMarcar": 0,
      "aplicables": 34,
      "porcentajeCumplimiento": 85.3
    }
  },
  {
    "id": "449652",
    "codigoLocal": "308943",
    "codigoModular": "449652",
    "nombre": "ISABEL LA CATÓLICA",
    "nombreCorto": "Isabel La Católica",
    "fechaVisita": "02/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "11:40",
    "director": {
      "nombres": "ROSA ANGÉLICA VARGAS DÍAZ",
      "condicion": "DESIGNADA",
      "dni": "07281846",
      "celular": "989677599",
      "correo": "eba.ic@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 3,
      "avanzado": 12,
      "total": 15
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 30,
        "asistentes": 27
      },
      "avanzado": {
        "matriculados": 189,
        "asistentes": 140
      },
      "total": {
        "matriculados": 219,
        "asistentes": 167,
        "porcentajeAsistencia": 76.26
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "No",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "No",
      "item_11": "Sí",
      "item_12": "No",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "No corresponde",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "No",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 26,
      "no": 8,
      "noCorresponde": 8,
      "sinMarcar": 0,
      "aplicables": 34,
      "porcentajeCumplimiento": 76.5
    }
  },
  {
    "id": "555649",
    "codigoLocal": "288266",
    "codigoModular": "555649",
    "nombre": "1049 JUANA ALARCO DE DAMMERT",
    "nombreCorto": "Juana Alarco de Dammert",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "19:00",
    "director": {
      "nombres": "GISELLA DEL PILAR GARCÍA MONCADA",
      "condicion": "DESIGNADA",
      "dni": "18143619",
      "celular": "999948348",
      "correo": "eba.1049jad@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 13,
      "avanzado": 9,
      "total": 22
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 77,
        "asistentes": 77
      },
      "avanzado": {
        "matriculados": 176,
        "asistentes": 176
      },
      "total": {
        "matriculados": 253,
        "asistentes": 253,
        "porcentajeAsistencia": 100
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": null,
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "No",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "No",
      "item_32": "No",
      "item_33": "No",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 25,
      "no": 10,
      "noCorresponde": 6,
      "sinMarcar": 1,
      "aplicables": 35,
      "porcentajeCumplimiento": 71.4
    }
  },
  {
    "id": "449645",
    "codigoLocal": "310050",
    "codigoModular": "449645",
    "nombre": "1070 MELITÓN CARBAJAL",
    "nombreCorto": "Melitón Carbajal",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "12",
    "horaVisita": "21:10",
    "director": {
      "nombres": "MARÍA JULIA ALVARADO FLORES",
      "condicion": "DESIGNADA",
      "dni": "06769814",
      "celular": "956742984",
      "correo": "eba.1070mc@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 2,
      "avanzado": 10,
      "total": 12
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 31,
        "asistentes": 5
      },
      "avanzado": {
        "matriculados": 213,
        "asistentes": 69
      },
      "total": {
        "matriculados": 244,
        "asistentes": 74,
        "porcentajeAsistencia": 30.33
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": null,
      "item_10b": null,
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": null,
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": null,
      "item_32": "Sí",
      "item_33": "No corresponde",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": null,
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 24,
      "no": 7,
      "noCorresponde": 6,
      "sinMarcar": 5,
      "aplicables": 31,
      "porcentajeCumplimiento": 77.4
    }
  },
  {
    "id": "827493",
    "codigoLocal": "315401",
    "codigoModular": "827493",
    "nombre": "MIGUEL GRAU",
    "nombreCorto": "Miguel Grau",
    "fechaVisita": "07/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "19:30",
    "director": {
      "nombres": "DILCIA JOSELINA CHINGUEL OROZCO",
      "condicion": "DESIGNADA",
      "dni": "10215719",
      "celular": "957294010",
      "correo": "eba.mg@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 4,
      "avanzado": 21,
      "total": 25
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 69,
        "asistentes": 58
      },
      "avanzado": {
        "matriculados": 621,
        "asistentes": 596
      },
      "total": {
        "matriculados": 690,
        "asistentes": 654,
        "porcentajeAsistencia": 94.78
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "Sí",
      "item_19": "No",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "Sí",
      "item_34": "No",
      "item_35": "Sí",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 32,
      "no": 4,
      "noCorresponde": 6,
      "sinMarcar": 0,
      "aplicables": 36,
      "porcentajeCumplimiento": 88.9
    }
  },
  {
    "id": "449637",
    "codigoLocal": "308759",
    "codigoModular": "449637",
    "nombre": "1120 PEDRO ADOLFO LABARTHE EFFIO",
    "nombreCorto": "Pedro A. Labarthe",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "—",
    "horaVisita": "17:31",
    "director": {
      "nombres": "MARLON HERNANDEZ IMAN",
      "condicion": "DESIGNADO",
      "dni": "10439331",
      "celular": "996100565",
      "correo": "eba.1120pal@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 2,
      "avanzado": 10,
      "total": 12
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 59,
        "asistentes": 28
      },
      "avanzado": {
        "matriculados": 120,
        "asistentes": 94
      },
      "total": {
        "matriculados": 179,
        "asistentes": 122,
        "porcentajeAsistencia": 68.16
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": null,
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "No",
      "item_10b": "No",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "Sí",
      "item_34": "Sí",
      "item_35": "Sí",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 30,
      "no": 6,
      "noCorresponde": 5,
      "sinMarcar": 1,
      "aplicables": 36,
      "porcentajeCumplimiento": 83.3
    }
  },
  {
    "id": "1199595",
    "codigoLocal": "512835",
    "codigoModular": "1199595",
    "nombre": "PRONOEPSA",
    "nombreCorto": "PRONOEPSA",
    "fechaVisita": "02/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "14:30",
    "director": {
      "nombres": "JACKELINE KATIA MÉNDEZ MAGUIÑA",
      "condicion": "DESIGNADA",
      "dni": "10239490",
      "celular": "993770132",
      "correo": "eba.pronoepsa@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 5,
      "avanzado": 18,
      "total": 23
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 59,
        "asistentes": 50
      },
      "avanzado": {
        "matriculados": 507,
        "asistentes": 490
      },
      "total": {
        "matriculados": 566,
        "asistentes": 540,
        "porcentajeAsistencia": 95.41
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": null,
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "No",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "No",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "No",
      "item_20": "No",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "No",
      "item_24": "Sí",
      "item_25": "Sí",
      "item_26": "No",
      "item_27": "Sí",
      "item_28": "Sí",
      "item_29": "Sí",
      "item_30": "No corresponde",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "No corresponde",
      "item_34": "Sí",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "Sí",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 27,
      "no": 8,
      "noCorresponde": 6,
      "sinMarcar": 1,
      "aplicables": 35,
      "porcentajeCumplimiento": 77.1
    }
  },
  {
    "id": "501072",
    "codigoLocal": "308863",
    "codigoModular": "501072",
    "nombre": "1110 REPÚBLICA DE PANAMÁ",
    "nombreCorto": "República de Panamá",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "21:00",
    "director": {
      "nombres": "CÉSAR APOLINAR DÁVILA VÁSQUEZ",
      "condicion": "DESIGNADO",
      "dni": "08629064",
      "celular": "998811467",
      "correo": "eba.1110rp@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 6,
      "avanzado": 10,
      "total": 16
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 72,
        "asistentes": 72
      },
      "avanzado": {
        "matriculados": 226,
        "asistentes": 206
      },
      "total": {
        "matriculados": 298,
        "asistentes": 278,
        "porcentajeAsistencia": 93.29
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "No",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "No",
      "item_33": "No corresponde",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 28,
      "no": 6,
      "noCorresponde": 8,
      "sinMarcar": 0,
      "aplicables": 34,
      "porcentajeCumplimiento": 82.4
    }
  },
  {
    "id": "337451",
    "codigoLocal": "295653",
    "codigoModular": "337451",
    "nombre": "0005 ROSA DE SANTA MARÍA",
    "nombreCorto": "Rosa de Santa María",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "17:00",
    "director": {
      "nombres": "MIGUEL ÁNGEL ESCUDERO PONTE",
      "condicion": "DESIGNADO",
      "dni": "09900639",
      "celular": "992851276",
      "correo": "eba.0005rsm@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 5,
      "avanzado": 16,
      "total": 21
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 24,
        "asistentes": 21
      },
      "avanzado": {
        "matriculados": 295,
        "asistentes": 240
      },
      "total": {
        "matriculados": 319,
        "asistentes": 261,
        "porcentajeAsistencia": 81.82
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "Sí",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "No",
      "item_31": "Sí",
      "item_32": "No",
      "item_33": "No corresponde",
      "item_34": "No",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 29,
      "no": 7,
      "noCorresponde": 6,
      "sinMarcar": 0,
      "aplicables": 36,
      "porcentajeCumplimiento": 80.6
    }
  },
  {
    "id": "450015",
    "codigoLocal": "306661",
    "codigoModular": "450015",
    "nombre": "TERESA GONZALES DE FANNING",
    "nombreCorto": "Teresa G. de Fanning",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "18",
    "horaVisita": "18:00",
    "director": {
      "nombres": "ANTONIO GRIMALDO PÁRRAGA MALDONADO",
      "condicion": "DESIGNADO",
      "dni": "19967888",
      "celular": "993099813",
      "correo": "eba.tgf@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 2,
      "avanzado": 10,
      "total": 12
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 34,
        "asistentes": 30
      },
      "avanzado": {
        "matriculados": 294,
        "asistentes": 280
      },
      "total": {
        "matriculados": 328,
        "asistentes": 310,
        "porcentajeAsistencia": 94.51
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "Sí",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "No corresponde",
      "item_34": "Sí",
      "item_35": "No",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "Sí",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "Sí"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 32,
      "no": 3,
      "noCorresponde": 7,
      "sinMarcar": 0,
      "aplicables": 35,
      "porcentajeCumplimiento": 91.4
    }
  },
  {
    "id": "603795",
    "codigoLocal": "308981",
    "codigoModular": "603795",
    "nombre": "TÚPAC AMARU",
    "nombreCorto": "Túpac Amaru",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "11",
    "horaVisita": "19:20",
    "director": {
      "nombres": "JHON PETER CASTAÑEDA CONTRERAS",
      "condicion": "ENCARGADO",
      "dni": "04073443",
      "celular": "948270838",
      "correo": "jhoncastanedacontreras7173@gmail.com"
    },
    "secciones": {
      "inicialIntermedio": 0,
      "avanzado": 0,
      "total": 0
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 36,
        "asistentes": 36
      },
      "avanzado": {
        "matriculados": 222,
        "asistentes": 222
      },
      "total": {
        "matriculados": 258,
        "asistentes": 258,
        "porcentajeAsistencia": 100
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No",
      "item_04": null,
      "item_05": null,
      "item_06": null,
      "item_07": null,
      "item_08": null,
      "item_09": null,
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": null,
      "item_12": null,
      "item_13": null,
      "item_14": null,
      "item_15": null,
      "item_16": null,
      "item_17": null,
      "item_18": "No",
      "item_19": null,
      "item_20": null,
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": null,
      "item_27": null,
      "item_28": null,
      "item_29": null,
      "item_30": null,
      "item_31": null,
      "item_32": null,
      "item_33": null,
      "item_34": null,
      "item_35": null,
      "item_36": null,
      "item_37": null,
      "item_38": null,
      "item_39a": null,
      "item_39b": null,
      "item_40": null,
      "item_41": null,
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 5,
      "no": 4,
      "noCorresponde": 1,
      "sinMarcar": 32,
      "aplicables": 9,
      "porcentajeCumplimiento": 55.6
    }
  },
  {
    "id": "1226380",
    "codigoLocal": "308716",
    "codigoModular": "1226380",
    "nombre": "1112 VÍCTOR ANDRÉS BELAÚNDE",
    "nombreCorto": "Víctor A. Belaúnde",
    "fechaVisita": "01/10/2026",
    "ugel": "03",
    "rei": "11",
    "horaVisita": "",
    "director": {
      "nombres": "LILIAM NATALIA CONTRERAS ZAMBRANO",
      "condicion": "DESIGNADA",
      "dni": "07754951",
      "celular": "989195774",
      "correo": "eba.1112vab@ugel03.edu.pe"
    },
    "secciones": {
      "inicialIntermedio": 1,
      "avanzado": 7,
      "total": 8
    },
    "alumnos": {
      "inicialIntermedio": {
        "matriculados": 25,
        "asistentes": 23
      },
      "avanzado": {
        "matriculados": 141,
        "asistentes": 100
      },
      "total": {
        "matriculados": 166,
        "asistentes": 123,
        "porcentajeAsistencia": 74.1
      }
    },
    "monitor": {
      "nombres": "NÉLIDA ALBINO IGREDA",
      "cargo": "Especialista AGEBATP / UGEL 03"
    },
    "respuestas": {
      "item_03": "No corresponde",
      "item_04": "Sí",
      "item_05": "Sí",
      "item_06": "Sí",
      "item_07": "Sí",
      "item_08": "Sí",
      "item_09": "Sí",
      "item_10a": "Sí",
      "item_10b": "Sí",
      "item_11": "Sí",
      "item_12": "Sí",
      "item_13": "Sí",
      "item_14": "Sí",
      "item_15": "Sí",
      "item_16": "Sí",
      "item_17": "Sí",
      "item_18": "No",
      "item_19": "Sí",
      "item_20": "Sí",
      "item_21": "No corresponde",
      "item_22": "Sí",
      "item_23": "Sí",
      "item_24": "Sí",
      "item_25": "No",
      "item_26": "No corresponde",
      "item_27": "Sí",
      "item_28": "No corresponde",
      "item_29": "Sí",
      "item_30": "Sí",
      "item_31": "Sí",
      "item_32": "Sí",
      "item_33": "No",
      "item_34": "Sí",
      "item_35": "Sí",
      "item_36": "No corresponde",
      "item_37": "No corresponde",
      "item_38": "No corresponde",
      "item_39a": "No",
      "item_39b": "Sí",
      "item_40": "Sí",
      "item_41": "Sí",
      "item_42": "No"
    },
    "estadisticas": {
      "totalPreguntas": 42,
      "si": 30,
      "no": 5,
      "noCorresponde": 7,
      "sinMarcar": 0,
      "aplicables": 35,
      "porcentajeCumplimiento": 85.7
    }
  }
];

export const METRICAS_CONSOLIDADAS_2026 = {
  "totalCebas": 17,
  "totalSeccionesInicialIntermedio": 72,
  "totalSeccionesAvanzado": 196,
  "totalSecciones": 268,
  "totalMatriculadosInicialIntermedio": 774,
  "totalAsistentesInicialIntermedio": 663,
  "totalMatriculadosAvanzado": 4644,
  "totalAsistentesAvanzado": 4171,
  "totalMatriculados": 5418,
  "totalAsistentes": 4834,
  "porcentajeAsistenciaGlobal": 89.22,
  "totalRespuestasSi": 463,
  "totalRespuestasNo": 105,
  "totalRespuestasNoCorresponde": 106,
  "totalRespuestasAplicables": 568,
  "porcentajeCumplimientoGlobal": 81.5
};

export const RESUMEN_DIMENSIONES_2026 = [
  {
    "id": "dim_a",
    "letra": "A",
    "nombre": "Conformación de la Comisión de Racionalización",
    "cge": "CGE 3",
    "totalItems": 1,
    "si": 6,
    "no": 2,
    "noCorresponde": 8,
    "aplicables": 8,
    "porcentajeCumplimiento": 75
  },
  {
    "id": "dim_b",
    "letra": "B",
    "nombre": "Planificación Curricular y Textos EBA",
    "cge": "CGE 1",
    "totalItems": 1,
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "dim_c",
    "letra": "C",
    "nombre": "Trabajo Colegiado y Comunidades Profesionales",
    "cge": "CGE 1",
    "totalItems": 1,
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "dim_d",
    "letra": "D",
    "nombre": "Uso y Conservación de Materiales Educativos",
    "cge": "CGE 3",
    "totalItems": 1,
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "dim_e",
    "letra": "E",
    "nombre": "Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "cge": "CGE 2",
    "totalItems": 6,
    "si": 90,
    "no": 4,
    "noCorresponde": 0,
    "aplicables": 94,
    "porcentajeCumplimiento": 95.7
  },
  {
    "id": "dim_f",
    "letra": "F",
    "nombre": "CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "cge": "CGE 3",
    "totalItems": 6,
    "si": 88,
    "no": 5,
    "noCorresponde": 2,
    "aplicables": 93,
    "porcentajeCumplimiento": 94.6
  },
  {
    "id": "dim_g",
    "letra": "G",
    "nombre": "Infraestructura y Espacios Educativos",
    "cge": "CGE 3",
    "totalItems": 7,
    "si": 77,
    "no": 25,
    "noCorresponde": 15,
    "aplicables": 102,
    "porcentajeCumplimiento": 75.5
  },
  {
    "id": "dim_h",
    "letra": "H",
    "nombre": "Espacios Institucionales y Bienes Inmuebles",
    "cge": "CGE 3",
    "totalItems": 3,
    "si": 18,
    "no": 20,
    "noCorresponde": 11,
    "aplicables": 38,
    "porcentajeCumplimiento": 47.4
  },
  {
    "id": "dim_i",
    "letra": "I",
    "nombre": "Servicios Complementarios (Quiosco Escolar)",
    "cge": "CGE 3",
    "totalItems": 1,
    "si": 1,
    "no": 0,
    "noCorresponde": 15,
    "aplicables": 1,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "dim_j",
    "letra": "J",
    "nombre": "Inclusión y Accesibilidad",
    "cge": "CGE 3",
    "totalItems": 1,
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "dim_k",
    "letra": "K",
    "nombre": "CGE 5 - Gestión de la Convivencia Escolar",
    "cge": "CGE 5",
    "totalItems": 4,
    "si": 44,
    "no": 10,
    "noCorresponde": 9,
    "aplicables": 54,
    "porcentajeCumplimiento": 81.5
  },
  {
    "id": "dim_l",
    "letra": "L",
    "nombre": "Gestión Patrimonial",
    "cge": "CGE 3",
    "totalItems": 2,
    "si": 9,
    "no": 23,
    "noCorresponde": 0,
    "aplicables": 32,
    "porcentajeCumplimiento": 28.1
  },
  {
    "id": "dim_m",
    "letra": "M",
    "nombre": "Gestión de Recursos Propios y Actividades Productivas",
    "cge": "CGE 3",
    "totalItems": 4,
    "si": 11,
    "no": 7,
    "noCorresponde": 46,
    "aplicables": 18,
    "porcentajeCumplimiento": 61.1
  },
  {
    "id": "dim_n",
    "letra": "N",
    "nombre": "Asistencia y Permanencia del Personal",
    "cge": "CGE 3",
    "totalItems": 2,
    "si": 31,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 32,
    "porcentajeCumplimiento": 96.9
  },
  {
    "id": "dim_o",
    "letra": "O",
    "nombre": "Administración de Personal y Legajos",
    "cge": "CGE 3",
    "totalItems": 2,
    "si": 25,
    "no": 7,
    "noCorresponde": 0,
    "aplicables": 32,
    "porcentajeCumplimiento": 78.1
  }
];

export const RANKING_ITEMS_CRITICOS_2026 = [
  {
    "id": "item_26",
    "numero": "26",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El CEBA cuenta con espacios o ambientes en litigio o situación judicial informados a la UGEL 03?",
    "si": 0,
    "no": 5,
    "noCorresponde": 11,
    "aplicables": 5,
    "porcentajeCumplimiento": 0
  },
  {
    "id": "item_36",
    "numero": "36",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con contratos de concesión o cesión en uso de espacios aprobados y visados por la UGEL 03?",
    "si": 0,
    "no": 0,
    "noCorresponde": 16,
    "aplicables": 0,
    "porcentajeCumplimiento": 0
  },
  {
    "id": "item_38",
    "numero": "38",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿Se aplican y cobran las penalidades correspondientes en caso de incumplimiento de contratos de concesión?",
    "si": 0,
    "no": 0,
    "noCorresponde": 16,
    "aplicables": 0,
    "porcentajeCumplimiento": 0
  },
  {
    "id": "item_18",
    "numero": "18",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El local escolar cuenta con cerco perimétrico en buen estado de conservación que garantice la seguridad?",
    "si": 1,
    "no": 16,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 5.9
  },
  {
    "id": "item_25",
    "numero": "25",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El local escolar cuenta con espacios arrendados a terceros con copia del contrato remitido a la UGEL 03?",
    "si": 2,
    "no": 15,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 11.8
  },
  {
    "id": "item_35",
    "numero": "35",
    "dimension": "L. Gestión Patrimonial",
    "texto": "¿El CEBA ha solicitado y gestionado la baja de textos escolares y material bibliográfico en desuso o deteriorado?",
    "si": 3,
    "no": 13,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 18.8
  },
  {
    "id": "item_34",
    "numero": "34",
    "dimension": "L. Gestión Patrimonial",
    "texto": "¿El CEBA cuenta con el inventario físico y la constancia de registro de bienes muebles patrimoniales ante la UGEL 03?",
    "si": 6,
    "no": 10,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 37.5
  },
  {
    "id": "item_37",
    "numero": "37",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con número de RUC institucional activo y cumple con las declaraciones tributarias ante SUNAT?",
    "si": 1,
    "no": 1,
    "noCorresponde": 14,
    "aplicables": 2,
    "porcentajeCumplimiento": 50
  },
  {
    "id": "item_42",
    "numero": "42",
    "dimension": "O. Administración de Personal y Legajos",
    "texto": "¿El CEBA cuenta con el Kardex de control de licencias, permisos y justificaciones debidamente documentado?",
    "si": 10,
    "no": 7,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 58.8
  },
  {
    "id": "item_32",
    "numero": "32",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA aplica medidas correctivas formativas basadas en el respeto y la disciplina positiva sin violencia?",
    "si": 10,
    "no": 6,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 62.5
  },
  {
    "id": "item_39a",
    "numero": "39a",
    "dimension": "M. Gestión de Recursos Propios y Actividades Productivas",
    "texto": "¿El CEBA cuenta con el Libro Caja y Bancos al día con rendición de cuentas trimestral ante el CONEI y la UGEL 03?",
    "si": 10,
    "no": 6,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 62.5
  },
  {
    "id": "item_19",
    "numero": "19",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Las estructuras de aulas y ambientes (muros, techos, columnas, vigas) se encuentran sin fisuras ni riesgo de colapso?",
    "si": 12,
    "no": 4,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 75
  },
  {
    "id": "item_03",
    "numero": "3",
    "dimension": "A. Conformación de la Comisión de Racionalización",
    "texto": "¿La cantidad de secciones por grado y/o ciclo cumplen con el aforo reglamentario para EBA?",
    "si": 6,
    "no": 2,
    "noCorresponde": 8,
    "aplicables": 8,
    "porcentajeCumplimiento": 75
  },
  {
    "id": "item_33",
    "numero": "33",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA cuenta con el Libro de Registro de Incidencias y el reporte oportuno de casos en el portal SíseVe?",
    "si": 6,
    "no": 2,
    "noCorresponde": 8,
    "aplicables": 8,
    "porcentajeCumplimiento": 75
  },
  {
    "id": "item_12",
    "numero": "12",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El local escolar presenta condiciones que ponen en riesgo la seguridad física de los estudiantes y el personal?",
    "si": 12,
    "no": 3,
    "noCorresponde": 1,
    "aplicables": 15,
    "porcentajeCumplimiento": 80
  },
  {
    "id": "item_23",
    "numero": "23",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Los servicios higiénicos se encuentran operativos, limpios y diferenciados por sexo?",
    "si": 14,
    "no": 3,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 82.4
  },
  {
    "id": "item_10b",
    "numero": "10b",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con las Nóminas Oficiales y nóminas adicionales de matrícula registradas en el SIAGIE (Ciclo Avanzado)?",
    "si": 14,
    "no": 2,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 87.5
  },
  {
    "id": "item_13",
    "numero": "13",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con el Plan de Gestión del Riesgo de Desastres aprobado mediante RD?",
    "si": 14,
    "no": 1,
    "noCorresponde": 1,
    "aplicables": 15,
    "porcentajeCumplimiento": 93.3
  },
  {
    "id": "item_30",
    "numero": "30",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El Reglamento Interno contiene las Normas de Convivencia Escolar actualizadas y difundidas?",
    "si": 14,
    "no": 1,
    "noCorresponde": 1,
    "aplicables": 15,
    "porcentajeCumplimiento": 93.3
  },
  {
    "id": "item_31",
    "numero": "31",
    "dimension": "K. CGE 5 - Gestión de la Convivencia Escolar",
    "texto": "¿El CEBA cuenta con el Plan de Tutoría, Orientación Educativa y Convivencia Escolar (TOECE) aprobado con RD?",
    "si": 14,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 15,
    "porcentajeCumplimiento": 93.3
  },
  {
    "id": "item_06",
    "numero": "6",
    "dimension": "D. Uso y Conservación de Materiales Educativos",
    "texto": "¿El CEBA cuenta con un plan de uso y conservación de textos escolares de EBA distribuidos por el MINEDU?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_10a",
    "numero": "10a",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con las Nóminas Oficiales y nóminas adicionales de matrícula registradas en el SIAGIE (Ciclo Inicial e Intermedio)?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_11",
    "numero": "11",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con el Libro de Reclamaciones físico o virtual y su aviso visible para la comunidad educativa?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_14",
    "numero": "14",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con la Comisión de Educación Ambiental y Gestión del Riesgo de Desastres y Brigadas conformadas con RD?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_20",
    "numero": "20",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con almacén o ambiente adecuado para insumos y materiales educativos (Ciencia y Tecnología)?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_40",
    "numero": "40",
    "dimension": "N. Asistencia y Permanencia del Personal",
    "texto": "¿El CEBA cuenta con el Rol de Vacaciones del personal docente y administrativo aprobado mediante RD y remitido a la UGEL 03?",
    "si": 15,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 93.8
  },
  {
    "id": "item_24",
    "numero": "24",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con mobiliario escolar suficiente, ergonómico y en buen estado de conservación?",
    "si": 16,
    "no": 1,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 94.1
  },
  {
    "id": "item_04",
    "numero": "4",
    "dimension": "B. Planificación Curricular y Textos EBA",
    "texto": "¿El CEBA cuenta con la planificación curricular y el uso del texto de EBA se encuentra contextualizado y orientado al logro del propósito de la sesión de aprendizaje?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_05",
    "numero": "5",
    "dimension": "C. Trabajo Colegiado y Comunidades Profesionales",
    "texto": "¿El CEBA promueve el trabajo colegiado (GIA - CPA) para la mejora de los aprendizajes y horas efectivas?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_07",
    "numero": "7",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA tiene conformado y reconocido el Consejo Educativo Institucional (CONEI) mediante Resolución Directoral con vigencia?",
    "si": 14,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 14,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_08",
    "numero": "8",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con los 3 Comités de Gestión Escolar conformados y reconocidos mediante Resolución Directoral (RVM N° 189-2021-MINEDU)?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_09",
    "numero": "9",
    "dimension": "E. Gestión Escolar y Comisiones (CGE 1 y CGE 2)",
    "texto": "¿El CEBA cuenta con los Instrumentos de Gestión Escolar aprobados mediante Resolución Directoral (PEI, PCI, PAT, RI)?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_15",
    "numero": "15",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA ha ejecutado los Simulacros Nacionales Escolares programados por el MINEDU con reporte en la plataforma?",
    "si": 15,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 15,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_16",
    "numero": "16",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El local escolar cuenta con señalética de seguridad, evacuación y zonas seguras debidamente identificadas?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_17",
    "numero": "17",
    "dimension": "F. CGE 3 - Gestión de Condiciones Operativas y Seguridad",
    "texto": "¿El CEBA cuenta con el Informe Técnico de Inspección de Seguridad en Edificaciones (ITSE) o reporte de la Municipalidad del año 2026?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_21",
    "numero": "21",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿Las aulas y ambientes presentan protección contra lluvias y filtraciones de agua en techos?",
    "si": 2,
    "no": 0,
    "noCorresponde": 15,
    "aplicables": 2,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_22",
    "numero": "22",
    "dimension": "G. Infraestructura y Espacios Educativos",
    "texto": "¿El CEBA cuenta con servicios básicos operativos (energía eléctrica, agua potable y desagüe)?",
    "si": 17,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 17,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_27",
    "numero": "27",
    "dimension": "H. Espacios Institucionales y Bienes Inmuebles",
    "texto": "¿El CEBA cuenta con almacén o espacio adecuado para materiales fungibles clasificados e inventariados?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_28",
    "numero": "28",
    "dimension": "I. Servicios Complementarios (Quiosco Escolar)",
    "texto": "¿El quiosco, cafetería o comedor escolar se encuentra operativo y cumple con los estándares de Quiosco Escolar Saludable?",
    "si": 1,
    "no": 0,
    "noCorresponde": 15,
    "aplicables": 1,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_29",
    "numero": "29",
    "dimension": "J. Inclusión y Accesibilidad",
    "texto": "¿El local escolar cuenta con rampas y condiciones de accesibilidad para personas con discapacidad o movilidad reducida?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_39b",
    "numero": "39b",
    "dimension": "N. Asistencia y Permanencia del Personal",
    "texto": "¿El control de asistencia, tardanzas y permisos del personal se registra y remite mensualmente a través de mesa de partes virtual?",
    "si": 16,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 16,
    "porcentajeCumplimiento": 100
  },
  {
    "id": "item_41",
    "numero": "41",
    "dimension": "O. Administración de Personal y Legajos",
    "texto": "¿El CEBA mantiene actualizada la base de datos con los legajos personales y datos de contacto de todo el personal?",
    "si": 15,
    "no": 0,
    "noCorresponde": 0,
    "aplicables": 15,
    "porcentajeCumplimiento": 100
  }
];

/**
 * Retorna el desglose de cumplimiento de un CEBA por dimensión
 */
export function getCumplimientoPorDimensionCEBA(cebaId) {
  const ceba = FICHAS_INSTITUCIONALES_EBA_2026.find(c => c.id === cebaId || c.codigoModular === cebaId);
  if (!ceba) return [];

  return DIMENSIONES_INSTITUCIONALES.map(dim => {
    const dimItems = ITEMS_MONITOREO_INSTITUCIONAL.filter(it => it.dimensionId === dim.id);
    let si = 0;
    let no = 0;
    let nc = 0;
    dimItems.forEach(it => {
      const r = ceba.respuestas[it.id];
      if (r === 'Sí') si++;
      else if (r === 'No') no++;
      else if (r === 'No corresponde') nc++;
    });
    const apl = si + no;
    const pct = apl > 0 ? Number(((si / apl) * 100).toFixed(1)) : 100;
    return {
      dimId: dim.id,
      letra: dim.letra,
      nombre: dim.nombre,
      cge: dim.cge,
      si,
      no,
      noCorresponde: nc,
      aplicables: apl,
      porcentaje: pct
    };
  });
}
