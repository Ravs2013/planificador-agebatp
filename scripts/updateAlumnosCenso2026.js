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

// Load the compiled supervision data
const datasetPath = "C:\\Users\\perum\\.gemini\\antigravity-ide\\brain\\6f9bb087-24fc-4a97-92b8-5dfe69a3cb72\\scratch\\cebas_supervision_2026_full.json";
const cebasData = JSON.parse(fs.readFileSync(datasetPath, "utf8"));

async function updateAlumnosCenso() {
  console.log(`🚀 Actualizando alumnosCenso con el Total Matrícula 2026 para los ${cebasData.length} CEBAs...`);
  
  const batch = db.batch();

  for (const ceba of cebasData) {
    const docRef = db.collection("directorioCeba").doc(ceba.id);
    const totalMatricula = ceba.matriculaAsistencia2026.matriculadosTotal;
    
    batch.update(docRef, {
      alumnosCenso: totalMatricula,
      matriculados2026Total: totalMatricula,
      asistentes2026Total: ceba.matriculaAsistencia2026.asistentesTotal,
      porcentajeAsistencia2026: ceba.matriculaAsistencia2026.porcentajeAsistencia,
      actualizadoEn: admin.firestore.FieldValue.serverTimestamp(),
      actualizadoPor: "Actualización Estudiantes = Matrícula 2026"
    });

    console.log(`✓ [${ceba.id}] ${ceba.nombre}: alumnosCenso actualizado a ${totalMatricula} estudiantes`);
  }

  await batch.commit();
  console.log("✅ Actualización en Firestore completada exitosamente.");
}

updateAlumnosCenso().then(() => {
  process.exit(0);
}).catch(err => {
  console.error("Error al actualizar:", err);
  process.exit(1);
});
