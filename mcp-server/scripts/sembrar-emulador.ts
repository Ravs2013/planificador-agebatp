import { obtenerFirestore, FieldValue } from '../src/firebase/admin.js';
import { hoyEnLimaStr } from '../src/nucleo/fechas.js';

async function sembrarEmulador() {
  const db = obtenerFirestore();
  const hoy = hoyEnLimaStr();
  console.log(`[Sembrado] Iniciando sembrado de datos en Firestore (Fecha base: ${hoy})...`);

  // 1. Usuarios
  const usuarios = [
    {
      uid: 'admin-1',
      email: 'perumaster201@gmail.com',
      nombre: 'Ricardo Alejandro Viera Suarez',
      rol: 'admin',
      cargo: 'Especialista en Sistemas AGEBATP',
      dni: '07223272',
      activo: true,
      debeCambiarPassword: false
    },
    {
      uid: 'jefatura-1',
      email: 'rninamango@ugel03.gob.pe',
      nombre: 'Rosa Isabel Ninamango Baldeon',
      rol: 'jefatura',
      cargo: 'Jefa de AGEBATP',
      dni: '21263087',
      activo: true,
      debeCambiarPassword: false
    },
    {
      uid: 'personal-1',
      email: 'nalbinoi@ugel03.gob.pe',
      nombre: 'Nélida Albino Igreda',
      rol: 'personal',
      cargo: 'Especialista de Educación Básica Alternativa',
      dni: '06749888',
      programa: 'EBA',
      activo: true,
      debeCambiarPassword: false
    },
    {
      uid: 'personal-2',
      email: 'jaquispes@ugel03.gob.pe',
      nombre: 'Juan Alberto Quispe Solano',
      rol: 'personal',
      cargo: 'Especialista de Educación Técnico-Productiva',
      dni: '09349513',
      programa: 'ETP',
      activo: true,
      debeCambiarPassword: false
    }
  ];

  for (const u of usuarios) {
    await db.collection('usuarios').doc(u.uid).set({
      ...u,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  }
  console.log(`[Sembrado] ${usuarios.length} usuarios creados.`);

  // 2. Actividades
  const actividades = [
    {
      id: 'ACT-SEM-001',
      title: 'Monitoreo Pedagógico Integral a CEBA República de Venezuela',
      date: hoy,
      time: '09:00',
      type: 'monitoreo',
      tipo: 'monitoreo',
      priority: 'alta',
      prioridad: 'alta',
      assigned: ['personal-1'],
      asignados: ['personal-1'],
      progress: 50,
      progreso: 50,
      status: 'en_proceso',
      estado: 'en_proceso',
      checklist: [
        { id: 'ACC-1', texto: 'Revisión de carpeta pedagógica', completada: true },
        { id: 'ACC-2', texto: 'Observación de clase R1-R5', completada: true },
        { id: 'ACC-3', texto: 'Firma de acta de compromisos', completada: false }
      ]
    },
    {
      id: 'ACT-SEM-002',
      title: 'Asistencia Técnica en Gestión Curricular ETP - CETPRO San Luis',
      date: hoy,
      time: '14:30',
      type: 'asistencia_tecnica',
      tipo: 'asistencia_tecnica',
      priority: 'media',
      prioridad: 'media',
      assigned: ['personal-2'],
      asignados: ['personal-2'],
      progress: 0,
      progreso: 0,
      status: 'pendiente',
      estado: 'pendiente',
      checklist: []
    }
  ];

  for (const act of actividades) {
    await db.collection('actividades').doc(act.id).set({
      ...act,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
  }
  console.log(`[Sembrado] ${actividades.length} actividades creadas.`);

  // 3. Directorio CEBA
  const ceba = {
    id: '0345678',
    nombre: 'CEBA REPÚBLICA DE VENEZUELA',
    codigoModularAvanzado: '0345678',
    codigoLocal: '123456',
    tipoGestion: 'ESTATAL',
    distrito: 'PUEBLO LIBRE',
    direccion: 'Av. Brasil 1234',
    nombres: 'María Elena',
    apellidoPaterno: 'Rosas',
    apellidoMaterno: 'Chávez',
    dni: '10203040',
    correoInstitucional: 'ceba_venezuela@ugel03.gob.pe',
    celular: '999888777',
    alumnosCenso: 420,
    totalDocentes: 24,
    sedes: [],
    areas: [],
    personal: []
  };
  await db.collection('directorioCeba').doc(ceba.id).set({
    ...ceba,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });

  // 4. Directorio CETPRO
  const cetpro = {
    id: '0567890',
    nombre: 'CETPRO SAN LUIS',
    codigoModular: '0567890',
    codigoLocal: '234567',
    tipoGestion: 'ESTATAL',
    distrito: 'LA VICTORIA',
    direccion: 'Jr. Huamanga 450',
    nombres: 'Carlos Alberto',
    apellidoPaterno: 'Mendoza',
    apellidoMaterno: 'Vega',
    dni: '20304050',
    correoInstitucional: 'cetpro_sanluis@ugel03.gob.pe',
    celular: '988777666',
    alumnosCenso: 380,
    totalDocentes: 18,
    programas: [],
    talleres: [],
    personal: []
  };
  await db.collection('directorioCetpro').doc(cetpro.id).set({
    ...cetpro,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  console.log(`[Sembrado] Directorio base (CEBA y CETPRO) creado.`);

  console.log(`[Sembrado] Sembrado en emulador completado con exito.`);
}

sembrarEmulador().catch(err => {
  console.error('[Sembrado] Error al sembrar emulador:', err);
  process.exit(1);
});
