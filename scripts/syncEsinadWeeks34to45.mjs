/* ════════════════════════════════════════════════════════════════
   Script de Carga y Sincronización E-SINAD — Semanas 2 a 45 (2026)
   - Procesa rptExpProcesados (1).xlsx .. (12).xlsx (W34 a W45)
   - Omite rptExpProcesados (13).xlsx (W46) para prueba manual del usuario
   - Reprocesa W24 a W33 desde BandejaProcesadaListar (81).xlsx con hash por etapa
   - Sincroniza W02 a W23 entre monitoreoSemanal y esinadSemanas
   - Recalcula monitoreoAcumulado/resumen (W02 a W45)
   ════════════════════════════════════════════════════════════════ */

import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import XLSX from "xlsx";
import {
  PERSONAL_ESINAD,
  computePersonas,
  claveDoc,
  parseEsinadExcelRows,
} from "../src/utils/esinadHelpers.js";

const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}
const db = admin.firestore();

const DIR_W34_46 = "C:\\Users\\perum\\Desktop\\Nueva carpeta (2)";
const BANDEJA_81 = "C:\\Users\\perum\\Downloads\\BandejaProcesadaListar (81).xlsx";

function buildMonitoreoEntries(personas, prevEntries = []) {
  const prevMap = new Map(prevEntries.map(e => [e.personId, e]));
  return PERSONAL_ESINAD.map(p => {
    const pe = personas.find(x => x.personId === p.id) || {};
    const prev = prevMap.get(p.id) || {};
    const inf = pe.informes || 0;
    const ofi = pe.oficios || 0;
    const ofm = pe.oficiosMultiples || 0;
    const mem = pe.memorandums || 0;
    return {
      personId: p.id,
      nombre: p.nombreCompleto,
      shortName: p.shortName,
      rol: p.rol,
      tipo: p.tipo,
      procesados: pe.procesadosSinad || 0,
      pendientes: prev.pendientes || 0,
      informes: inf,
      oficios: ofi,
      oficiosMultiples: ofm,
      memorandums: mem,
      totalReal: pe.totalReal ?? (inf + ofi + ofm + mem),
    };
  });
}

function mergeDocLinks(newDocs, existingDocs = []) {
  const existingMap = new Map();
  existingDocs.forEach(d => existingMap.set(claveDoc(d), d));
  return newDocs.map(d => {
    const { semana, ...rest } = d;
    const prev = existingMap.get(claveDoc(d));
    if (!prev) return rest;
    return {
      ...rest,
      linkDrive: prev.linkDrive ?? rest.linkDrive ?? null,
      linkOnedrive: prev.linkOnedrive ?? rest.linkOnedrive ?? null,
      carpetaUrl: prev.carpetaUrl ?? rest.carpetaUrl ?? null,
    };
  });
}

async function run() {
  console.log("🚀 Iniciando sincronización integral E-SINAD / Monitoreo Personal (Semanas 2 a 45)...");

  // 1. Reprocesar W24..W33 desde BandejaProcesadaListar (81).xlsx
  if (fs.existsSync(BANDEJA_81)) {
    console.log(`\n📂 Leyendo ${path.basename(BANDEJA_81)} para semanas 2026-W24 a 2026-W33...`);
    const wb81 = XLSX.readFile(BANDEJA_81);
    const rows81 = XLSX.utils.sheet_to_json(wb81.Sheets[wb81.SheetNames[0]], { header: 1, defval: "" });
    const parsed81 = parseEsinadExcelRows(rows81);
    if (parsed81.error) throw new Error(parsed81.error);

    for (let w = 24; w <= 33; w++) {
      const weekId = `2026-W${String(w).padStart(2, "0")}`;
      const g = parsed81.porSemana[weekId];
      if (!g) {
        console.warn(`⚠️ ${weekId} no encontrada en BandejaProcesadaListar (81).xlsx`);
        continue;
      }

      const esinadRef = db.collection("esinadSemanas").doc(weekId);
      const monRef = db.collection("monitoreoSemanal").doc(weekId);
      const [esinadSnap, monSnap] = await Promise.all([esinadRef.get(), monRef.get()]);

      const prevEsinad = esinadSnap.exists ? esinadSnap.data() : {};
      const prevMon = monSnap.exists ? monSnap.data() : {};

      const documentos = mergeDocLinks(g.docs, prevEsinad.documentos || []);
      const movMap = new Map();
      g.mov.forEach(m => movMap.set(m.hash, { personId: m.personId, hash: m.hash }));
      const movimientos = [...movMap.values()];
      const personas = computePersonas(documentos, movimientos);

      await esinadRef.set({
        id: weekId,
        semana: weekId,
        documentos,
        movimientos,
        personas,
        totalFilas: movimientos.length,
        fechaCarga: new Date().toISOString(),
        nombreArchivo: path.basename(BANDEJA_81),
        origen: "sync-script",
        createdAt: prevEsinad.createdAt || admin.firestore.FieldValue.serverTimestamp(),
      });

      const entries = buildMonitoreoEntries(personas, prevMon.entries || []);
      await monRef.set({
        semana: weekId,
        entries,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      const totProc = entries.reduce((s, e) => s + e.procesados, 0);
      const totReal = entries.reduce((s, e) => s + e.totalReal, 0);
      console.log(`   ✅ ${weekId}: E-SINAD=${totProc}, Prod.Real=${totReal}, Docs=${documentos.length}`);
    }
  } else {
    console.warn(`⚠️ No se encontró ${BANDEJA_81}, omitiendo reproceso W24..W33.`);
  }

  // 2. Sincronizar W02..W23 de monitoreoSemanal hacia esinadSemanas.personas
  console.log("\n🔄 Sincronizando semanas históricas 2026-W02 a 2026-W23...");
  for (let w = 2; w <= 23; w++) {
    const weekId = `2026-W${String(w).padStart(2, "0")}`;
    const monSnap = await db.collection("monitoreoSemanal").doc(weekId).get();
    const esinadRef = db.collection("esinadSemanas").doc(weekId);
    const esinadSnap = await esinadRef.get();
    if (!monSnap.exists) {
      console.warn(`   ⚠️ ${weekId} no existe en monitoreoSemanal`);
      continue;
    }
    const entries = monSnap.data().entries || [];
    const personas = PERSONAL_ESINAD.map(p => {
      const e = entries.find(x => x.personId === p.id) || {};
      const inf = e.informes || 0;
      const ofi = e.oficios || 0;
      const ofm = e.oficiosMultiples || 0;
      const mem = e.memorandums || 0;
      return {
        personId: p.id,
        nombreExcel: "",
        shortName: p.shortName,
        rol: p.rol,
        tipo: p.tipo,
        procesadosSinad: e.procesados || 0,
        informes: inf,
        oficios: ofi,
        oficiosMultiples: ofm,
        memorandums: mem,
        totalReal: e.totalReal ?? (inf + ofi + ofm + mem),
      };
    });
    const totalFilas = personas.reduce((s, p) => s + (p.procesadosSinad || 0), 0);
    if (esinadSnap.exists) {
      await esinadRef.update({ personas, totalFilas });
    } else {
      await esinadRef.set({
        id: weekId,
        semana: weekId,
        documentos: [],
        movimientos: [],
        personas,
        totalFilas,
        fechaCarga: new Date().toISOString(),
        nombreArchivo: "Sincronización histórica",
        origen: "sync-script",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    console.log(`   ✅ ${weekId}: sincronizado E-SINAD=${totalFilas}`);
  }

  // 3. Cargar rptExpProcesados (1).xlsx .. (12).xlsx (W34 a W45), OMITIENDO (13) / W46
  console.log("\n📥 Cargando archivos rptExpProcesados (1) a (12) (W34 a W45)...");
  for (let idx = 1; idx <= 12; idx++) {
    const fileName = `rptExpProcesados (${idx}).xlsx`;
    const fullPath = path.join(DIR_W34_46, fileName);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Falta el archivo esperado: ${fullPath}`);
    }

    const wb = XLSX.readFile(fullPath);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
    const parsed = parseEsinadExcelRows(rows);
    if (parsed.error) throw new Error(`Error en ${fileName}: ${parsed.error}`);

    const weeksFound = Object.keys(parsed.porSemana);
    const expectedWeek = `2026-W${String(33 + idx).padStart(2, "0")}`;
    if (weeksFound.includes("2026-W46")) {
      throw new Error(`${fileName} contiene filas de 2026-W46, abortando para no tocar W46.`);
    }
    if (weeksFound.length !== 1 || weeksFound[0] !== expectedWeek) {
      throw new Error(`${fileName} produjo semanas [${weeksFound.join(", ")}] pero se esperaba [${expectedWeek}].`);
    }

    const g = parsed.porSemana[expectedWeek];
    const esinadRef = db.collection("esinadSemanas").doc(expectedWeek);
    const monRef = db.collection("monitoreoSemanal").doc(expectedWeek);
    const [esinadSnap, monSnap] = await Promise.all([esinadRef.get(), monRef.get()]);
    const prevEsinad = esinadSnap.exists ? esinadSnap.data() : {};
    const prevMon = monSnap.exists ? monSnap.data() : {};

    const documentos = mergeDocLinks(g.docs, prevEsinad.documentos || []);
    const movMap = new Map();
    g.mov.forEach(m => movMap.set(m.hash, { personId: m.personId, hash: m.hash }));
    const movimientos = [...movMap.values()];
    const personas = computePersonas(documentos, movimientos);

    await esinadRef.set({
      id: expectedWeek,
      semana: expectedWeek,
      documentos,
      movimientos,
      personas,
      totalFilas: movimientos.length,
      fechaCarga: new Date().toISOString(),
      nombreArchivo: fileName,
      origen: "sync-script",
      createdAt: prevEsinad.createdAt || admin.firestore.FieldValue.serverTimestamp(),
    });

    const entries = buildMonitoreoEntries(personas, prevMon.entries || []);
    await monRef.set({
      semana: expectedWeek,
      entries,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const totProc = entries.reduce((s, e) => s + e.procesados, 0);
    const totReal = entries.reduce((s, e) => s + e.totalReal, 0);
    console.log(`   ✅ ${fileName.padEnd(25)} -> ${expectedWeek}: E-SINAD=${totProc}, Prod.Real=${totReal}, Docs=${documentos.length}`);
  }

  // 4. Asegurar que 2026-W46 NO exista (queda libre para prueba del usuario)
  const w46Esinad = await db.collection("esinadSemanas").doc("2026-W46").get();
  const w46Mon = await db.collection("monitoreoSemanal").doc("2026-W46").get();
  if (w46Esinad.exists || w46Mon.exists) {
    console.log("\n🧹 Eliminando cualquier registro previo de 2026-W46 para dejarla libre al usuario...");
    if (w46Esinad.exists) await w46Esinad.ref.delete();
    if (w46Mon.exists) await w46Mon.ref.delete();
  }

  // 5. Recalcular monitoreoAcumulado/resumen desde todas las semanas en monitoreoSemanal
  console.log("\n🧮 Recalculando monitoreoAcumulado/resumen (W02 a W45)...");
  const [allMonSnap, prevResSnap] = await Promise.all([
    db.collection("monitoreoSemanal").get(),
    db.collection("monitoreoAcumulado").doc("resumen").get(),
  ]);
  const prevValues = prevResSnap.exists ? (prevResSnap.data().values || {}) : {};
  const acc = {};
  PERSONAL_ESINAD.forEach(p => {
    acc[p.id] = { procesados: 0, pendientes: 0, informes: 0, oficios: 0, oficiosMultiples: 0, memorandums: 0, totalReal: 0 };
  });

  const sortedMon = allMonSnap.docs
    .map(d => ({ semana: d.data().semana || d.id, entries: d.data().entries || [] }))
    .sort((a, b) => String(a.semana).localeCompare(String(b.semana)));

  sortedMon.forEach(w => {
    w.entries.forEach(e => {
      if (!acc[e.personId]) {
        acc[e.personId] = { procesados: 0, pendientes: 0, informes: 0, oficios: 0, oficiosMultiples: 0, memorandums: 0, totalReal: 0 };
      }
      acc[e.personId].procesados += (e.procesados || 0);
      acc[e.personId].informes += (e.informes || 0);
      acc[e.personId].oficios += (e.oficios || 0);
      acc[e.personId].oficiosMultiples += (e.oficiosMultiples || 0);
      acc[e.personId].memorandums += (e.memorandums || 0);
      acc[e.personId].totalReal += (e.totalReal || 0);
    });
  });

  if (sortedMon.length > 0) {
    const latest = sortedMon[sortedMon.length - 1];
    latest.entries.forEach(e => {
      if (acc[e.personId]) acc[e.personId].pendientes = e.pendientes || 0;
    });
  }
  Object.keys(acc).forEach(id => {
    if (prevValues[id]?.pendientesManual !== undefined) {
      acc[id].pendientes = prevValues[id].pendientesManual;
      acc[id].pendientesManual = prevValues[id].pendientesManual;
    }
  });

  await db.collection("monitoreoAcumulado").doc("resumen").set({
    id: "resumen",
    values: acc,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // 6. Verificación cruzada final
  const [finalEsinadSnap, finalMonSnap] = await Promise.all([
    db.collection("esinadSemanas").get(),
    db.collection("monitoreoSemanal").get(),
  ]);
  const totAccProc = Object.values(acc).reduce((s, v) => s + v.procesados, 0);
  const totAccReal = Object.values(acc).reduce((s, v) => s + v.totalReal, 0);

  console.log("\n═══════════════════════════════════════════════════");
  console.log(`📊 RESUMEN FINAL:`);
  console.log(`   - Semanas en esinadSemanas:    ${finalEsinadSnap.size}`);
  console.log(`   - Semanas en monitoreoSemanal:  ${finalMonSnap.size}`);
  console.log(`   - Acumulado E-SINAD:            ${totAccProc}`);
  console.log(`   - Acumulado Prod. Real:         ${totAccReal}`);
  console.log(`   - 2026-W46 libre para prueba:   ${!finalEsinadSnap.docs.some(d => d.id === "2026-W46") && !finalMonSnap.docs.some(d => d.id === "2026-W46") ? "SÍ" : "NO"}`);
  console.log("═══════════════════════════════════════════════════");
}

run()
  .then(() => process.exit(0))
  .catch(err => {
    console.error("❌ Error fatal:", err);
    process.exit(1);
  });

