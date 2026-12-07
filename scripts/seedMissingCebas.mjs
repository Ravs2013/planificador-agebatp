import admin from "firebase-admin";
import fs from "fs";
import XLSX from "xlsx";
import { parseDirectorioCebaV2 } from "../src/utils/directorioExcel.js";

const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

async function run() {
  const buf = fs.readFileSync("C:\\Users\\perum\\Desktop\\Nueva carpeta (11)\\DIRECTORIO_CEBA_UGEL03 (4).xlsx");
  const wb = XLSX.read(buf, { type: "buffer" });
  const res = parseDirectorioCebaV2(wb, { nombreArchivo: "DIRECTORIO_CEBA_UGEL03 (4).xlsx" });

  const missingNames = ["SAN FRANCISCO DE SALES", "NUESTRA SEÑORA DE MONTSERRAT"];
  
  for (const name of missingNames) {
    const inst = res.instituciones.find(i => i.nombre.toUpperCase().includes(name));
    if (!inst) {
      console.error("No se encontró:", name);
      continue;
    }

    const id = inst.codigoModularAvanzado || inst.codigoModularInicialIntermedio || inst.codigoLocal;
    console.log(`Guardando ${inst.nombre} con ID [${id}]...`);
    
    // Normalizar DNI a 8 dígitos si tiene 7
    let dni = inst.dni ? String(inst.dni).trim().padStart(8, '0') : '';
    
    const docData = {
      ...inst,
      id,
      dni,
      turnos: inst.turnos || "Noche",
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      actualizadoEn: admin.firestore.FieldValue.serverTimestamp(),
      actualizadoPor: "Administrador AGEBATP"
    };

    await db.collection("directorioCeba").doc(id).set(docData, { merge: true });
    console.log(`✅ ${inst.nombre} guardado exitosamente.`);
  }

  const snap = await db.collection("directorioCeba").get();
  console.log(`\nTotal actual de CEBAs en Firestore: ${snap.docs.length}`);
}

run().catch(console.error);
