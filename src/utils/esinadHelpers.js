/* ════════════════════════════════════════════════════════════════
   E-SINAD Shared Helpers — AGEBATP UGEL 03
   Funciones y constantes compartidas entre MonitoreoModule, db.js
   y la Herramienta E-SINAD (Node.js).
   ════════════════════════════════════════════════════════════════ */

// ── PERSONAL E-SINAD ──
export const PERSONAL_ESINAD = [
  { id: 1, fullNames: ["GUTIERREZ SILVA"],    shortName: "Gutierrez S.",  nombre: "Gutierrez Silva, Liz M.",        nombreCompleto: "Liz Miluska Gutierrez Silva",      rol: "oficinista",   tipo: "-" },
  { id: 2, fullNames: ["QUISPE SOLANO"],      shortName: "Quispe S.",     nombre: "Quispe Solano, Juan A.",         nombreCompleto: "Juan Alberto Quispe Solano",       rol: "especialista", tipo: "ETP" },
  { id: 3, fullNames: ["ALBINO IGREDA"],      shortName: "Albino I.",     nombre: "Albino Igreda, Nelida",          nombreCompleto: "Nelida Albino Igreda",             rol: "especialista", tipo: "EBA" },
  { id: 4, fullNames: ["VILLALOBOS GONZALES"],shortName: "Villalobos G.", nombre: "Villalobos Gonzales, Francisco", nombreCompleto: "Francisco Villalobos Gonzales",    rol: "especialista", tipo: "ETP" },
  { id: 5, fullNames: ["VASQUEZ ALIAGA"],     shortName: "Vasquez A.",    nombre: "Vasquez Aliaga, Lucy A.",        nombreCompleto: "Lucy Ana Vasquez Aliaga",          rol: "oficinista",   tipo: "-" },
  { id: 6, fullNames: ["CUELLAR CORNELIO"],   shortName: "Cuellar C.",    nombre: "Cuellar Cornelio, Beronica O.",  nombreCompleto: "Beronica Olinda Cuellar Cornelio", rol: "oficinista",   tipo: "-" },
];

export const SKIP_NAMES = ["NINAMANGO", "FBRC UGEL", "FBRC"];

// ── CATEGORÍAS ──
export const CAT_LABEL = { informes: "Informes", oficios: "Oficios", oficiosMultiples: "Of. Multiples", memorandums: "Memorandums" };
export const CAT_KEY   = { "Informes": "informes", "Oficios": "oficios", "Of. Multiples": "oficiosMultiples", "Memorandums": "memorandums" };

// ── matchPerson ──
export function matchPerson(excelName) {
  if (!excelName) return null;
  const up = String(excelName).toUpperCase().trim();
  if (SKIP_NAMES.some(s => up.includes(s))) return null;
  return PERSONAL_ESINAD.find(p => p.fullNames.some(fn => up.includes(fn))) || null;
}

// ── classifyDoc ──
export function classifyDoc(tipoDoc) {
  if (!tipoDoc || typeof tipoDoc !== "string") return null;
  const t = tipoDoc.trim().toUpperCase();
  if (t.startsWith("EXPEDIENTE")) return null;
  if (t.startsWith("INFORME")) return "informes";
  if (t.startsWith("OFICIO MULT") || t.startsWith("OFICIO MÚLT")) return "oficiosMultiples";
  if (t.startsWith("OFICIO")) return "oficios";
  if (t.startsWith("MEMORANDUM") || t.startsWith("MEMORÁNDUM")) return "memorandums";
  return null;
}

// ── Semana ISO 8601 (base jueves) — VERIFICADA: 2026-06-05 → "2026-W23" ──
export function isoWeekId(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

// ── Normalizar fecha (serial de Excel, "DD/MM/AAAA" o "AAAA-MM-DD") ──
export function parseFlexibleDate(val) {
  if (val == null || val === "") return null;
  if (val instanceof Date && !isNaN(val)) return val;
  if (typeof val === "number") {
    const d = new Date(Math.round((val - 25569) * 86400 * 1000));
    return isNaN(d) ? null : d;
  }
  const s = String(val).trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return new Date(Date.UTC(y, +m[2]-1, +m[1])); }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(Date.UTC(+m[1], +m[2]-1, +m[3]));
  const d = new Date(s);
  return isNaN(d) ? null : d;
}

// ── A "YYYY-MM-DD" ──
export function toYMD(val) {
  const d = parseFlexibleDate(val);
  return d ? d.toISOString().split("T")[0] : "";
}

// ── Semana de una fila: por fechaDerivacion (fallback: fechaIngreso; fallback: hoy) ──
export function semanaDeFila(row) {
  const d = parseFlexibleDate(row.fechaDerivacion) || parseFlexibleDate(row.fechaIngreso) || new Date();
  return isoWeekId(d);
}

// ── Hash de movimiento (para contar "procesados" sin duplicar) ──
export function movimientoHash(row) {
  return [row.expediente, row.etapa || row.nro || "", row.tipoDocumento, row.fechaDerivacion, row.fechaIngreso, row.destino, row.remiteOficina]
    .map(x => String(x || "").trim().toUpperCase()).join("|");
}

// ── Clave de documento para fusión ──
export function claveDoc(d) {
  return (d.tipoDocumento || "").trim().toUpperCase() || ("EXP-" + (d.expediente || ""));
}

// ── Recalcular `personas` (idempotente, conserva métricas) ──
export function computePersonas(documentos, movimientos) {
  const stats = {};
  PERSONAL_ESINAD.forEach(p => {
    stats[p.id] = { procesadosSinad: 0, informes: 0, oficios: 0, oficiosMultiples: 0, memorandums: 0, totalReal: 0 };
  });
  // procesadosSinad = nº de movimientos (filas) por persona
  (movimientos || []).forEach(m => {
    const s = stats[m.personId];
    if (s) s.procesadosSinad++;
  });
  // informes/oficios/.../totalReal = documentos únicos clasificados por persona
  (documentos || []).forEach(d => {
    const s = stats[d.personId];
    if (!s) return;
    const k = CAT_KEY[d.categoria];
    if (k) { s[k]++; s.totalReal++; }
  });
  return PERSONAL_ESINAD.map(p => ({
    personId: p.id,
    nombreExcel: "",
    shortName: p.shortName,
    rol: p.rol,
    tipo: p.tipo,
    ...stats[p.id]
  }));
}

// ── Parser universal para Excels de E-SINAD (rptExpProcesados y BandejaProcesadaListar) ──
export function parseEsinadExcelRows(rows, fallbackWeek = null) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { error: 'No se encontro la fila de encabezados (debe contener "Especialista" y "Expediente").' };
  }

  // Detectar semana del encabezado "DEL dd/mm/yyyy AL dd/mm/yyyy" si existe en las primeras 18 filas
  let reportWeek = fallbackWeek || null;
  for (let i = 0; i < Math.min(rows.length, 18); i++) {
    const row = rows[i] || [];
    for (let c = 0; c < row.length; c++) {
      const txt = String(row[c] || "").trim();
      const m = txt.match(/DEL\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s+AL\s+(\d{1,2}\/\d{1,2}\/\d{2,4})/i);
      if (m) {
        const d = parseFlexibleDate(m[1]) || parseFlexibleDate(m[2]);
        if (d) {
          reportWeek = isoWeekId(d);
          break;
        }
      }
    }
    if (reportWeek && reportWeek !== fallbackWeek) break;
  }

  // Buscar fila de encabezados dentro de las primeras 35 filas
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 35); i++) {
    const row = rows[i];
    if (row && row.some(c => String(c).toUpperCase().includes("ESPECIALISTA")) && row.some(c => String(c).toUpperCase().includes("EXPEDIENTE"))) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    return { error: 'No se encontro la fila de encabezados (debe contener "Especialista" y "Expediente").' };
  }

  const hr = rows[headerIdx] || [];
  const isRptFormat =
    (String(hr[2] || "").toUpperCase().includes("ESPECIALISTA") && String(hr[12] || "").toUpperCase().includes("EXPEDIENTE")) ||
    String(hr[1] || "").toUpperCase().replace(/\s+/g, "").includes("N°");

  const extractedRows = [];

  if (isRptFormat) {
    // Formato nuevo Crystal Reports (rptExpProcesados.xlsx)
    let curr = null;
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length === 0) continue;

      const col1 = String(r[1] || "").trim();
      const col2 = String(r[2] || "").trim();
      const col3 = String(r[3] || "").trim();
      const col12 = String(r[12] || "").trim();

      // Ignorar sub-cabecera o encabezados repetidos de página
      if (col3.toUpperCase() === "ESPECIALISTA" || col12.toUpperCase() === "CABECERA") continue;
      if (col2.toUpperCase().includes("ESPECIALISTA") && col12.toUpperCase().includes("EXPEDIENTE")) continue;

      if (col1 && /^\d+$/.test(col1)) {
        const cab = String(r[12] || "").trim();
        const num = String(r[13] || "").trim();
        const expediente = cab && num ? `${cab}-${num}` : (cab || num);
        const docActual = String(r[24] || "").trim();

        curr = {
          nro: col1,
          especialistas: col2 ? [col2] : [],
          etapa: String(r[10] || "").trim(),
          expediente,
          remiteOficina: String(r[14] || "").trim(),
          fechaIngreso: toYMD(r[15]),
          fechaDerivacion: toYMD(r[16]),
          asuntoExpediente: String(r[18] || "").trim(),
          tipoDocumento: docActual === "-" ? "" : docActual,
          asuntoRespuesta: String(r[25] || "").trim(),
          destino: String(r[29] || "").trim(),
        };
        extractedRows.push(curr);
      } else if (curr && col2 && col2.toUpperCase() !== "ESPECIALISTA") {
        // Fila hija de derivación interna dentro del mismo ítem: agrega especialista
        curr.especialistas.push(col2);
      }
    }
    extractedRows.forEach(item => {
      item.especialista = item.especialistas.length > 0 ? item.especialistas[item.especialistas.length - 1] : "";
    });
  } else {
    // Formato histórico (BandejaProcesadaListar.xlsx)
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length <= 2) continue;
      const especialista = String(r[1] || "").trim();
      if (!especialista) continue;
      if (especialista.toUpperCase().includes("ESPECIALISTA") && String(r[2] || "").toUpperCase().includes("EXPEDIENTE")) continue;

      extractedRows.push({
        nro: "",
        especialista,
        expediente: String(r[2] || "").trim(),
        fechaIngreso: toYMD(r[5]),
        asuntoExpediente: String(r[6] || "").trim(),
        remiteOficina: String(r[9] || "").trim(),
        asuntoRespuesta: String(r[13] || "").trim(),
        tipoDocumento: String(r[14] || "").trim(),
        etapa: String(r[16] || "").trim(),
        fechaDerivacion: toYMD(r[20]),
        destino: String(r[21] || "").trim(),
      });
    }
  }

  const globalSeenDocs = new Set();
  const allMovimientos = [];
  const allDocumentos = [];

  extractedRows.forEach(rowObj => {
    const person = matchPerson(rowObj.especialista);
    if (!person) return;

    const semana = (rowObj.fechaDerivacion || rowObj.fechaIngreso) ? semanaDeFila(rowObj) : (reportWeek || isoWeekId(new Date()));

    allMovimientos.push({
      personId: person.id,
      hash: movimientoHash(rowObj),
      semana,
    });

    const tipoDoc = rowObj.tipoDocumento;
    const docKey = tipoDoc ? tipoDoc.trim().toUpperCase() : "";
    if (tipoDoc && !globalSeenDocs.has(docKey)) {
      const cat = classifyDoc(tipoDoc);
      if (cat) {
        globalSeenDocs.add(docKey);
        allDocumentos.push({
          tipoDocumento: tipoDoc,
          categoria: CAT_LABEL[cat] || cat,
          especialista: person.nombre,
          personId: person.id,
          shortName: person.shortName,
          rol: person.rol,
          tipo: person.tipo,
          expediente: rowObj.expediente,
          asuntoExpediente: rowObj.asuntoExpediente,
          asuntoRespuesta: rowObj.asuntoRespuesta,
          remiteOficina: rowObj.remiteOficina,
          fechaIngreso: rowObj.fechaIngreso,
          fechaDerivacion: rowObj.fechaDerivacion,
          destino: rowObj.destino,
          linkDrive: null,
          linkOnedrive: null,
          carpetaUrl: null,
          semana,
        });
      }
    }
  });

  const porSemana = {};
  allMovimientos.forEach(m => {
    if (!porSemana[m.semana]) porSemana[m.semana] = { mov: [], docs: [] };
    porSemana[m.semana].mov.push(m);
  });
  allDocumentos.forEach(d => {
    if (!porSemana[d.semana]) porSemana[d.semana] = { mov: [], docs: [] };
    porSemana[d.semana].docs.push(d);
  });

  return {
    porSemana,
    dataRowsCount: extractedRows.length,
    allDocumentos,
    allMovimientos,
    isRptFormat,
    reportWeek,
  };
}
