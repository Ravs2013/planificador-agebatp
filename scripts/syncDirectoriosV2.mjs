import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as XLSX from "xlsx";
import admin from "firebase-admin";
import { parseDirectorioCebaV2, parseDirectorioCetproV2 } from "../src/utils/directorioExcel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.resolve(__dirname, "../serviceAccountKey.json");
const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf-8"));

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
}
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

function slugify(text) {
    return (text || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").substring(0, 60) || `auto-${Date.now()}`;
}

function getCebaId(item) {
    return (
        (item.codigoModularAvanzado && String(item.codigoModularAvanzado).trim()) ||
        (item.codigoModularInicialIntermedio && String(item.codigoModularInicialIntermedio).trim()) ||
        (item.codModular && String(item.codModular).trim()) ||
        (item.codigoLocal && `local-${String(item.codigoLocal).trim()}`) ||
        slugify(item.nombre)
    );
}

function getCetproId(item) {
    return (
        (item.codigoModular && String(item.codigoModular).trim()) ||
        (item.codModular && String(item.codModular).trim()) ||
        (item.codigoLocal && `local-${String(item.codigoLocal).trim()}`) ||
        slugify(item.nombre)
    );
}

const CAMPOS_LEGACY_CEBA = [
    "alumnosInicial", "alumnosIntermedio", "alumnosAvanzado",
    "docentesInicial", "docentesIntermedio", "docentesAvanzado",
    "aulasInicial", "aulasIntermedio", "aulasAvanzado",
];

async function main() {
    const pCeba = "C:\\Users\\perum\\Desktop\\tercer entregable\\DIRECTORIO_CEBA_UGEL03 (4) (2).xlsx";
    const pCetpro = "C:\\Users\\perum\\Desktop\\tercer entregable\\DIRECTORIO_CETPRO_UGEL03 (4) (2).xlsx";

    const bufCeba = fs.readFileSync(pCeba);
    const wbCeba = XLSX.read(bufCeba, { type: "buffer" });
    const resCeba = parseDirectorioCebaV2(wbCeba, {
        nombreArchivo: "DIRECTORIO_CEBA_UGEL03 (4) (2).xlsx",
        userName: "Actualización Integrada Monitoreo 2026",
    });

    console.log("=== VERIFICACIÓN CEBA v2 ===");
    console.log("Instituciones CEBA:", resCeba.instituciones.length);
    console.log("Total Personal CEBA:", resCeba.instituciones.reduce((acc, i) => acc + i.personal.length, 0));
    console.log("CEBAs con Monitoreo Gestión 2026:", resCeba.instituciones.filter(i => i.monitoreoGestion2026).length);
    console.log("Incidencias CEBA:", resCeba.incidencias);

    const bufCetpro = fs.readFileSync(pCetpro);
    const wbCetpro = XLSX.read(bufCetpro, { type: "buffer" });
    const resCetpro = parseDirectorioCetproV2(wbCetpro, {
        nombreArchivo: "DIRECTORIO_CETPRO_UGEL03 (4) (2).xlsx",
        userName: "Actualización Integrada Monitoreo 2026",
    });

    console.log("\n=== VERIFICACIÓN CETPRO v2 ===");
    console.log("Instituciones CETPRO:", resCetpro.instituciones.length);
    console.log("Total Personal CETPRO:", resCetpro.instituciones.reduce((acc, i) => acc + i.personal.length, 0));
    console.log("CETPROs con Monitoreo Gestión 2026:", resCetpro.instituciones.filter(i => i.monitoreoGestion2026).length);
    console.log("Incidencias CETPRO:", resCetpro.incidencias);

    // Sync to Firestore
    const batchCeba = db.batch();
    for (const item of resCeba.instituciones) {
        const id = getCebaId(item);
        const ref = db.collection("directorioCeba").doc(id);
        const payload = {
            ...item,
            id,
            actualizadoPor: "Actualización Integrada Monitoreo 2026",
            actualizadoEn: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };
        for (const k of CAMPOS_LEGACY_CEBA) {
            payload[k] = FieldValue.delete();
        }
        batchCeba.set(ref, payload, { merge: true });
    }
    await batchCeba.commit();
    console.log(`\nSincronizados ${resCeba.instituciones.length} CEBAs en Firestore (colección directorioCeba).`);

    const batchCetpro = db.batch();
    for (const item of resCetpro.instituciones) {
        const id = getCetproId(item);
        const ref = db.collection("directorioCetpro").doc(id);
        const payload = {
            ...item,
            id,
            actualizadoPor: "Actualización Integrada Monitoreo 2026",
            actualizadoEn: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
        };
        batchCetpro.set(ref, payload, { merge: true });
    }
    await batchCetpro.commit();
    console.log(`Sincronizados ${resCetpro.instituciones.length} CETPROs en Firestore (colección directorioCetpro).`);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});

