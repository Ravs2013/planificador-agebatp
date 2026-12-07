import { useState, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import * as XLSX from "xlsx";
import {
  DIMENSIONES_INSTITUCIONALES,
  ITEMS_MONITOREO_INSTITUCIONAL,
  FICHAS_INSTITUCIONALES_EBA_2026,
  METRICAS_CONSOLIDADAS_2026,
  RESUMEN_DIMENSIONES_2026,
  RANKING_ITEMS_CRITICOS_2026,
  getCumplimientoPorDimensionCEBA
} from "../data/monitoreoInstitucionalEBAData";

/* Paleta Institucional MINEDU - UGEL 03 (Estricto sin emojis) */
const C = {
  navy1: "#0C1929", navy2: "#122240", navy3: "#1B3A5C", navy4: "#1E4D7B", navy5: "#2563A0",
  gold1: "#A16207", gold2: "#CA8A04", gold3: "#FEF9C3",
  g900: "#0F172A", g800: "#1E293B", g700: "#334155", g600: "#475569",
  g500: "#64748B", g400: "#94A3B8", g300: "#CBD5E1", g200: "#E2E8F0",
  g100: "#F1F5F9", g50: "#F8FAFC",
  bg: "#F8FAFC",
  red: "#B91C1C", redLight: "#FEF2F2", redBorder: "#FECACA",
  amber: "#B45309", amberLight: "#FFFBEB", amberBorder: "#FDE68A",
  green: "#15803D", greenLight: "#F0FDF4", greenBorder: "#BBF7D0",
  blueLight: "#EFF6FF", blueBorder: "#BFDBFE",
  white: "#FFFFFF",
  purple: "#7C3AED", teal: "#0F766E"
};

/* Iconos SVG Estilizados */
const Svg = ({ children, size = 18, color = C.g500, style, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline-block", verticalAlign: "middle", flexShrink: 0, ...style }} {...props}>
    {children}
  </svg>
);

const I = {
  chart: (s = 18, c = C.g500) => <Svg size={s} color={c}><rect x="3" y="12" width="4" height="8" rx="1" /><rect x="10" y="7" width="4" height="13" rx="1" /><rect x="17" y="3" width="4" height="17" rx="1" /></Svg>,
  fileText: (s = 18, c = C.g500) => <Svg size={s} color={c}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></Svg>,
  table: (s = 18, c = C.g500) => <Svg size={s} color={c}><rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" /></Svg>,
  building: (s = 18, c = C.g500) => <Svg size={s} color={c}><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="9" y1="22" x2="9" y2="18" /><line x1="15" y1="22" x2="15" y2="18" /><line x1="9" y1="6" x2="9" y2="6.01" /><line x1="15" y1="6" x2="15" y2="6.01" /><line x1="9" y1="10" x2="9" y2="10.01" /><line x1="15" y1="10" x2="15" y2="10.01" /><line x1="9" y1="14" x2="9" y2="14.01" /><line x1="15" y1="14" x2="15" y2="14.01" /></Svg>,
  check: (s = 16, c = C.green) => <Svg size={s} color={c}><polyline points="20 6 9 17 4 12" /></Svg>,
  x: (s = 16, c = C.red) => <Svg size={s} color={c}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></Svg>,
  minus: (s = 16, c = C.g400) => <Svg size={s} color={c}><line x1="5" y1="12" x2="19" y2="12" /></Svg>,
  download: (s = 16, c = C.white) => <Svg size={s} color={c}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></Svg>,
  search: (s = 16, c = C.g500) => <Svg size={s} color={c}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></Svg>,
  users: (s = 18, c = C.navy5) => <Svg size={s} color={c}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>,
  shieldAlert: (s = 18, c = C.amber) => <Svg size={s} color={c}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></Svg>,
  printer: (s = 16, c = C.g700) => <Svg size={s} color={c}><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></Svg>,
  chevronRight: (s = 16, c = C.g500) => <Svg size={s} color={c}><polyline points="9 18 15 12 9 6" /></Svg>,
  chevronLeft: (s = 16, c = C.g500) => <Svg size={s} color={c}><polyline points="15 18 9 12 15 6" /></Svg>,
  arrowUpRight: (s = 14, c = C.navy5) => <Svg size={s} color={c}><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></Svg>
};

export default function MonitoreoInstitucionalEBA() {
  const [activeTab, setActiveTab] = useState("dashboard"); // "dashboard" | "ficha" | "matriz"
  const [selectedCebaId, setSelectedCebaId] = useState(FICHAS_INSTITUCIONALES_EBA_2026[0].id);
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroRei, setFiltroRei] = useState("todos");
  const [filtroCondicion, setFiltroCondicion] = useState("todos");
  const [filtroDimension, setFiltroDimension] = useState("todas");
  const printAreaRef = useRef(null);

  // CEBA seleccionado
  const selectedCeba = useMemo(() => {
    return FICHAS_INSTITUCIONALES_EBA_2026.find(c => c.id === selectedCebaId) || FICHAS_INSTITUCIONALES_EBA_2026[0];
  }, [selectedCebaId]);

  // Desglose por dimensiones del CEBA actual
  const dimensionesCEBA = useMemo(() => {
    return getCumplimientoPorDimensionCEBA(selectedCeba.id);
  }, [selectedCeba.id]);

  // Lista de CEBAs filtrados para selector y matriz
  const cebasFiltrados = useMemo(() => {
    return FICHAS_INSTITUCIONALES_EBA_2026.filter(c => {
      const matchSearch = searchTerm.trim() === "" ||
        c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.codigoLocal.includes(searchTerm) ||
        c.codigoModular.includes(searchTerm) ||
        c.director.nombres.toLowerCase().includes(searchTerm.toLowerCase());
      const matchRei = filtroRei === "todos" || c.rei === filtroRei;
      const matchCond = filtroCondicion === "todos" || c.director.condicion.toLowerCase() === filtroCondicion.toLowerCase();
      return matchSearch && matchRei && matchCond;
    });
  }, [searchTerm, filtroRei, filtroCondicion]);

  // Datos ordenados para gráfica de cumplimiento
  const chartCumplimientoData = useMemo(() => {
    return [...FICHAS_INSTITUCIONALES_EBA_2026]
      .sort((a, b) => b.estadisticas.porcentajeCumplimiento - a.estadisticas.porcentajeCumplimiento)
      .map(c => ({
        name: c.nombreCorto,
        porcentaje: c.estadisticas.porcentajeCumplimiento,
        si: c.estadisticas.si,
        no: c.estadisticas.no,
        nc: c.estadisticas.noCorresponde,
        id: c.id
      }));
  }, []);

  // Datos para gráfica de matrícula vs asistencia
  const chartAsistenciaData = useMemo(() => {
    return [...FICHAS_INSTITUCIONALES_EBA_2026]
      .sort((a, b) => b.alumnos.total.matriculados - a.alumnos.total.matriculados)
      .map(c => ({
        name: c.nombreCorto,
        matriculados: c.alumnos.total.matriculados,
        asistentes: c.alumnos.total.asistentes,
        ratio: c.alumnos.total.porcentajeAsistencia,
        id: c.id
      }));
  }, []);

  // Datos de torta de respuestas globales
  const pieRespuestasData = useMemo(() => {
    const k = METRICAS_CONSOLIDADAS_2026;
    return [
      { name: "Conformidad (Sí)", value: k.totalRespuestasSi, color: C.green },
      { name: "No Cumple (No)", value: k.totalRespuestasNo, color: C.red },
      { name: "No Corresponde", value: k.totalRespuestasNoCorresponde, color: C.g400 }
    ];
  }, []);

  // Navegación secuencial de CEBAs
  const currentIndex = FICHAS_INSTITUCIONALES_EBA_2026.findIndex(c => c.id === selectedCeba.id);
  const handlePrevCeba = () => {
    if (currentIndex > 0) {
      setSelectedCebaId(FICHAS_INSTITUCIONALES_EBA_2026[currentIndex - 1].id);
    }
  };
  const handleNextCeba = () => {
    if (currentIndex < FICHAS_INSTITUCIONALES_EBA_2026.length - 1) {
      setSelectedCebaId(FICHAS_INSTITUCIONALES_EBA_2026[currentIndex + 1].id);
    }
  };

  // Exportar matriz a Excel
  const exportarExcel = () => {
    const wb = XLSX.utils.book_new();

    // Hoja 1: Resumen General
    const resumenFilas = FICHAS_INSTITUCIONALES_EBA_2026.map((c, idx) => ({
      "N.°": idx + 1,
      "CÓDIGO MODULAR": c.codigoModular,
      "CÓDIGO LOCAL": c.codigoLocal,
      "CEBA": c.nombre,
      "REI": c.rei,
      "FECHA VISITA": c.fechaVisita,
      "DIRECTOR(A)": c.director.nombres,
      "CONDICIÓN": c.director.condicion,
      "DNI": c.director.dni,
      "CELULAR": c.director.celular,
      "CORREO": c.director.correo,
      "SECCIONES INI/INT": c.secciones.inicialIntermedio,
      "SECCIONES AVANZADO": c.secciones.avanzado,
      "TOTAL SECCIONES": c.secciones.total,
      "MATRÍCULA INI/INT": c.alumnos.inicialIntermedio.matriculados,
      "ASISTENCIA INI/INT": c.alumnos.inicialIntermedio.asistentes,
      "MATRÍCULA AVANZADO": c.alumnos.avanzado.matriculados,
      "ASISTENCIA AVANZADO": c.alumnos.avanzado.asistentes,
      "TOTAL MATRÍCULA": c.alumnos.total.matriculados,
      "TOTAL ASISTENCIA": c.alumnos.total.asistentes,
      "% ASISTENCIA": `${c.alumnos.total.porcentajeAsistencia}%`,
      "RESPUESTAS SÍ": c.estadisticas.si,
      "RESPUESTAS NO": c.estadisticas.no,
      "NO CORRESPONDE": c.estadisticas.noCorresponde,
      "% CUMPLIMIENTO": `${c.estadisticas.porcentajeCumplimiento}%`
    }));
    const wsResumen = XLSX.utils.json_to_sheet(resumenFilas);
    XLSX.utils.book_append_sheet(wb, wsResumen, "Resumen Institucional");

    // Hoja 2: Matriz Ítems (17 CEBAs x 40 ítems)
    const matrizFilas = FICHAS_INSTITUCIONALES_EBA_2026.map(c => {
      const fila = {
        "CÓDIGO MODULAR": c.codigoModular,
        "LOCAL": c.codigoLocal,
        "CEBA": c.nombreCorto,
        "REI": c.rei
      };
      ITEMS_MONITOREO_INSTITUCIONAL.forEach(it => {
        fila[`Ítem ${it.numero}`] = c.respuestas[it.id] || "—";
      });
      return fila;
    });
    const wsMatriz = XLSX.utils.json_to_sheet(matrizFilas);
    XLSX.utils.book_append_sheet(wb, wsMatriz, "Matriz de Ítems");

    // Hoja 3: Catálogo de Ítems
    const itemsFilas = ITEMS_MONITOREO_INSTITUCIONAL.map(it => ({
      "N.°": it.numero,
      "DIMENSIÓN": it.dimension,
      "PREGUNTA OFICIAL": it.texto,
      "EVIDENCIA REQUERIDA": it.evidencia
    }));
    const wsItems = XLSX.utils.json_to_sheet(itemsFilas);
    XLSX.utils.book_append_sheet(wb, wsItems, "Catálogo de Indicadores");

    XLSX.writeFile(wb, "MONITOREO_INSTITUCIONAL_EBA_UGEL03_2026.xlsx");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: C.g800 }}>
      {/* ENCABEZADO INSTITUCIONAL */}
      <div style={{
        background: `linear-gradient(135deg, ${C.navy1} 0%, ${C.navy3} 100%)`,
        borderRadius: 12,
        padding: "24px 28px",
        color: C.white,
        marginBottom: 24,
        boxShadow: "0 4px 14px rgba(12,25,41,0.12)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", padding: "4px 10px", borderRadius: 6, fontSize: "0.74rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>
              {I.building(14, C.gold2)}
              <span>UGEL 03 · AGEBATP · II SEMESTRE 2026</span>
            </div>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700, margin: "0 0 6px", fontFamily: "'DM Serif Display', serif", letterSpacing: "-0.01em" }}>
              Monitoreo Institucional — Educación Básica Alternativa
            </h1>
            <p style={{ margin: 0, fontSize: "0.85rem", color: C.g300, maxWidth: 780, lineHeight: 1.45 }}>
              Fichas oficiales de recojo de información institucional aplicadas a los 17 Centros de Educación Básica Alternativa (CEBA).
              Evaluación de gestión de recursos, aforo, condiciones operativas (CGE 3), convivencia escolar (CGE 5) y situación patrimonial/contable.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              onClick={exportarExcel}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: C.green,
                color: C.white,
                border: "none",
                borderRadius: 8,
                padding: "9px 16px",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 2px 6px rgba(21,128,61,0.25)",
                transition: "all 0.15s ease"
              }}
            >
              {I.download(16, C.white)}
              <span>Descargar Matriz Excel</span>
            </button>
            <button
              onClick={handlePrint}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(255,255,255,0.14)",
                color: C.white,
                border: "1px solid rgba(255,255,255,0.25)",
                borderRadius: 8,
                padding: "9px 14px",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
            >
              {I.printer(16, C.white)}
              <span>Imprimir</span>
            </button>
          </div>
        </div>

        {/* Resumen de Métricas Clave */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          marginTop: 22,
          paddingTop: 18,
          borderTop: "1px solid rgba(255,255,255,0.15)"
        }}>
          <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 8 }}>
            <div style={{ fontSize: "0.72rem", color: C.g300, textTransform: "uppercase", fontWeight: 700 }}>CEBAs Evaluados</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: C.white, marginTop: 2 }}>
              {METRICAS_CONSOLIDADAS_2026.totalCebas} <span style={{ fontSize: "0.78rem", fontWeight: 500, color: C.gold2 }}>(100% UGEL 03)</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 8 }}>
            <div style={{ fontSize: "0.72rem", color: C.g300, textTransform: "uppercase", fontWeight: 700 }}>Secciones en Funcionamiento</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: C.white, marginTop: 2 }}>
              {METRICAS_CONSOLIDADAS_2026.totalSecciones} <span style={{ fontSize: "0.75rem", fontWeight: 500, color: C.g300 }}>({METRICAS_CONSOLIDADAS_2026.totalSeccionesInicialIntermedio} Ini/Int · {METRICAS_CONSOLIDADAS_2026.totalSeccionesAvanzado} Av)</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 8 }}>
            <div style={{ fontSize: "0.72rem", color: C.g300, textTransform: "uppercase", fontWeight: 700 }}>Matrícula Registrada</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: C.white, marginTop: 2 }}>
              {METRICAS_CONSOLIDADAS_2026.totalMatriculados.toLocaleString()} <span style={{ fontSize: "0.75rem", fontWeight: 500, color: C.g300 }}>estudiantes</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 8 }}>
            <div style={{ fontSize: "0.72rem", color: C.g300, textTransform: "uppercase", fontWeight: 700 }}>Asistencia Efectiva</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#86EFAC", marginTop: 2 }}>
              {METRICAS_CONSOLIDADAS_2026.totalAsistentes.toLocaleString()} <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>({METRICAS_CONSOLIDADAS_2026.porcentajeAsistenciaGlobal}%)</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.08)", padding: "10px 14px", borderRadius: 8 }}>
            <div style={{ fontSize: "0.72rem", color: C.g300, textTransform: "uppercase", fontWeight: 700 }}>Cumplimiento Global</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: C.gold2, marginTop: 2 }}>
              {METRICAS_CONSOLIDADAS_2026.porcentajeCumplimientoGlobal}% <span style={{ fontSize: "0.75rem", fontWeight: 500, color: C.g300 }}>de estándares</span>
            </div>
          </div>
        </div>
      </div>

      {/* SUB-NAVEGACIÓN DE PESTAÑAS */}
      <div style={{
        display: "flex",
        gap: 8,
        borderBottom: `2px solid ${C.g200}`,
        marginBottom: 20,
        background: C.white,
        padding: "6px 12px 0",
        borderRadius: "8px 8px 0 0"
      }}>
        <button
          onClick={() => setActiveTab("dashboard")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            fontSize: "0.84rem",
            fontWeight: activeTab === "dashboard" ? 700 : 500,
            color: activeTab === "dashboard" ? C.navy4 : C.g500,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "dashboard" ? `3px solid ${C.navy4}` : "3px solid transparent",
            cursor: "pointer",
            transition: "all 0.15s ease"
          }}
        >
          {I.chart(16, activeTab === "dashboard" ? C.navy4 : C.g500)}
          <span>Dashboard y Gráficas Estadísticas</span>
        </button>

        <button
          onClick={() => setActiveTab("ficha")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            fontSize: "0.84rem",
            fontWeight: activeTab === "ficha" ? 700 : 500,
            color: activeTab === "ficha" ? C.navy4 : C.g500,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "ficha" ? `3px solid ${C.navy4}` : "3px solid transparent",
            cursor: "pointer",
            transition: "all 0.15s ease"
          }}
        >
          {I.fileText(16, activeTab === "ficha" ? C.navy4 : C.g500)}
          <span>Ficha Institucional Detallada</span>
        </button>

        <button
          onClick={() => setActiveTab("matriz")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            fontSize: "0.84rem",
            fontWeight: activeTab === "matriz" ? 700 : 500,
            color: activeTab === "matriz" ? C.navy4 : C.g500,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "matriz" ? `3px solid ${C.navy4}` : "3px solid transparent",
            cursor: "pointer",
            transition: "all 0.15s ease"
          }}
        >
          {I.table(16, activeTab === "matriz" ? C.navy4 : C.g500)}
          <span>Matriz General de Indicadores (17 CEBAs)</span>
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          VISTA 1: DASHBOARD Y GRÁFICAS ESTADÍSTICAS
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === "dashboard" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Fila de Gráficas 1 & 2 */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))", gap: 20 }}>
            {/* Gráfica 1: Cumplimiento por CEBA */}
            <div style={{ background: C.white, borderRadius: 10, padding: 20, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "0.96rem", fontWeight: 700, color: C.navy1 }}>
                    Porcentaje de Cumplimiento Institucional por CEBA
                  </h3>
                  <p style={{ margin: "3px 0 0", fontSize: "0.76rem", color: C.g500 }}>
                    Indicadores conformes sobre el total de ítems aplicables (excluye No Corresponde)
                  </p>
                </div>
                <span style={{ fontSize: "0.74rem", background: C.blueLight, color: C.navy4, padding: "3px 8px", borderRadius: 4, fontWeight: 700 }}>
                  Media: {METRICAS_CONSOLIDADAS_2026.porcentajeCumplimientoGlobal}%
                </span>
              </div>
              <div style={{ height: 340, width: "100%" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartCumplimientoData} layout="vertical" margin={{ top: 5, right: 30, left: 70, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.g200} />
                    <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: C.g600 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: C.g700 }} width={80} />
                    <Tooltip
                      formatter={(val, name, item) => [`${val}%`, "% Cumplimiento"]}
                      labelFormatter={(label) => `CEBA ${label}`}
                      contentStyle={{ borderRadius: 6, fontSize: 12, border: `1px solid ${C.g200}` }}
                    />
                    <Bar
                      dataKey="porcentaje"
                      fill={C.navy4}
                      radius={[0, 4, 4, 0]}
                      barSize={13}
                      onClick={(data) => {
                        setSelectedCebaId(data.id);
                        setActiveTab("ficha");
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      {chartCumplimientoData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.porcentaje >= 85 ? C.navy5 : entry.porcentaje >= 75 ? C.teal : C.amber}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ fontSize: "0.72rem", color: C.g400, marginTop: 8, textAlign: "right" }}>
                * Haga clic en una barra para abrir la ficha detallada de la institución
              </div>
            </div>

            {/* Gráfica 2: Matrícula vs Asistencia Efectiva */}
            <div style={{ background: C.white, borderRadius: 10, padding: 20, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "0.96rem", fontWeight: 700, color: C.navy1 }}>
                    Relación de Matrícula SIAGIE vs. Asistencia Efectiva
                  </h3>
                  <p style={{ margin: "3px 0 0", fontSize: "0.76rem", color: C.g500 }}>
                    Comparativo de estudiantes matriculados frente a los presentes el día del monitoreo
                  </p>
                </div>
                <span style={{ fontSize: "0.74rem", background: C.greenLight, color: C.green, padding: "3px 8px", borderRadius: 4, fontWeight: 700 }}>
                  Asistencia: {METRICAS_CONSOLIDADAS_2026.porcentajeAsistenciaGlobal}%
                </span>
              </div>
              <div style={{ height: 340, width: "100%" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartAsistenciaData} margin={{ top: 10, right: 20, left: 0, bottom: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.g200} />
                    <XAxis dataKey="name" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 9, fill: C.g700 }} height={55} />
                    <YAxis tick={{ fontSize: 11, fill: C.g600 }} />
                    <Tooltip
                      formatter={(val, name) => [val.toLocaleString(), name === "matriculados" ? "Matriculados" : "Asistentes"]}
                      contentStyle={{ borderRadius: 6, fontSize: 12, border: `1px solid ${C.g200}` }}
                    />
                    <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11, paddingBottom: 10 }} />
                    <Bar dataKey="matriculados" name="Matriculados" fill={C.navy3} radius={[4, 4, 0, 0]} barSize={11} />
                    <Bar dataKey="asistentes" name="Asistentes" fill={C.green} radius={[4, 4, 0, 0]} barSize={11} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Fila de Gráficas 3 & 4 */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))", gap: 20 }}>
            {/* Gráfica 3: Cumplimiento por Dimensión Institucional */}
            <div style={{ background: C.white, borderRadius: 10, padding: 20, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: "0.96rem", fontWeight: 700, color: C.navy1 }}>
                  Nivel de Cumplimiento por Dimensión Institucional (A - O)
                </h3>
                <p style={{ margin: "3px 0 0", fontSize: "0.76rem", color: C.g500 }}>
                  Promedio de adhesión a los lineamientos pedagógicos, de gestión y normativos
                </p>
              </div>
              <div style={{ height: 320, width: "100%" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={RESUMEN_DIMENSIONES_2026} margin={{ top: 10, right: 20, left: -10, bottom: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.g200} />
                    <XAxis dataKey="letra" tick={{ fontSize: 11, fontWeight: 700, fill: C.navy3 }} height={30} />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: C.g600 }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div style={{ background: C.white, padding: "8px 12px", border: `1px solid ${C.g200}`, borderRadius: 6, fontSize: 12 }}>
                              <div style={{ fontWeight: 700, color: C.navy1 }}>Dimensión {d.letra}: {d.nombre}</div>
                              <div style={{ color: C.g500, fontSize: 11, marginTop: 2 }}>{d.cge} · {d.totalItems} indicadores</div>
                              <div style={{ marginTop: 6, fontWeight: 700, color: d.porcentaje >= 75 ? C.green : C.amber }}>
                                Cumplimiento: {d.porcentaje}%
                              </div>
                              <div style={{ fontSize: 11, color: C.g600 }}>Sí: {d.si} · No: {d.no} · No corresponde: {d.noCorresponde}</div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="porcentajeCumplimiento" fill={C.navy4} radius={[4, 4, 0, 0]} barSize={16}>
                      {RESUMEN_DIMENSIONES_2026.map((entry, index) => (
                        <Cell
                          key={`dim-cell-${index}`}
                          fill={entry.porcentajeCumplimiento >= 85 ? C.green : entry.porcentajeCumplimiento >= 65 ? C.navy5 : C.amber}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10, fontSize: "0.73rem", color: C.g600 }}>
                {RESUMEN_DIMENSIONES_2026.slice(0, 8).map(d => (
                  <span key={d.id} style={{ background: C.g50, padding: "2px 6px", borderRadius: 4, border: `1px solid ${C.g200}` }}>
                    <strong>{d.letra}:</strong> {d.nombre.split(" ")[0]} ({d.porcentajeCumplimiento}%)
                  </span>
                ))}
              </div>
            </div>

            {/* Gráfica 4: Distribución Global de Respuestas */}
            <div style={{ background: C.white, borderRadius: 10, padding: 20, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div style={{ marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: "0.96rem", fontWeight: 700, color: C.navy1 }}>
                  Distribución Global de Respuestas en la Jurisdicción
                </h3>
                <p style={{ margin: "3px 0 0", fontSize: "0.76rem", color: C.g500 }}>
                  Consolidado de las 680 evaluaciones (17 CEBAs x 40 indicadores)
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", height: 260 }}>
                <div style={{ width: "55%", height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieRespuestasData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieRespuestasData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => [`${val} respuestas (${((val / 680) * 100).toFixed(1)}%)`, "Frecuencia"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ width: "42%", display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ background: C.greenLight, padding: "10px 14px", borderRadius: 6, border: `1px solid ${C.greenBorder}` }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: C.green }}>Conformidad (Sí)</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: C.navy1 }}>
                      {METRICAS_CONSOLIDADAS_2026.totalRespuestasSi} <span style={{ fontSize: "0.78rem", fontWeight: 500, color: C.g600 }}>({((METRICAS_CONSOLIDADAS_2026.totalRespuestasSi / 680) * 100).toFixed(1)}%)</span>
                    </div>
                  </div>
                  <div style={{ background: C.redLight, padding: "10px 14px", borderRadius: 6, border: `1px solid ${C.redBorder}` }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: C.red }}>No Cumple (No)</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: C.navy1 }}>
                      {METRICAS_CONSOLIDADAS_2026.totalRespuestasNo} <span style={{ fontSize: "0.78rem", fontWeight: 500, color: C.g600 }}>({((METRICAS_CONSOLIDADAS_2026.totalRespuestasNo / 680) * 100).toFixed(1)}%)</span>
                    </div>
                  </div>
                  <div style={{ background: C.g100, padding: "10px 14px", borderRadius: 6, border: `1px solid ${C.g300}` }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: C.g600 }}>No Corresponde</div>
                    <div style={{ fontSize: "1.25rem", fontWeight: 800, color: C.navy1 }}>
                      {METRICAS_CONSOLIDADAS_2026.totalRespuestasNoCorresponde} <span style={{ fontSize: "0.78rem", fontWeight: 500, color: C.g600 }}>({((METRICAS_CONSOLIDADAS_2026.totalRespuestasNoCorresponde / 680) * 100).toFixed(1)}%)</span>
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: "0.75rem", color: C.g500, borderTop: `1px solid ${C.g200}`, paddingTop: 10, textAlign: "center" }}>
                Total de observaciones registradas: <strong>680 reactivos</strong> en el II Semestre 2026
              </div>
            </div>
          </div>

          {/* Tabla de Alertas Críticas Institucionales */}
          <div style={{ background: C.white, borderRadius: 10, padding: 22, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              {I.shieldAlert(20, C.amber)}
              <div>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700, color: C.navy1 }}>
                  Alertas Críticas y Aspectos con Mayor Índice de Incumplimiento
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: C.g500 }}>
                  Indicadores que registran menor porcentaje de conformidad en la red de 17 CEBAs de la UGEL 03
                </p>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <thead>
                  <tr style={{ background: C.g50, borderBottom: `2px solid ${C.g200}`, textAlign: "left" }}>
                    <th style={{ padding: "10px 12px", width: 50 }}>Ítem</th>
                    <th style={{ padding: "10px 12px", width: 220 }}>Dimensión</th>
                    <th style={{ padding: "10px 12px" }}>Indicador Evaluado</th>
                    <th style={{ padding: "10px 12px", textAlign: "center", width: 70 }}>Sí</th>
                    <th style={{ padding: "10px 12px", textAlign: "center", width: 70 }}>No</th>
                    <th style={{ padding: "10px 12px", textAlign: "center", width: 80 }}>N/C</th>
                    <th style={{ padding: "10px 12px", textAlign: "right", width: 110 }}>% Conforme</th>
                  </tr>
                </thead>
                <tbody>
                  {RANKING_ITEMS_CRITICOS_2026.slice(0, 8).map((it, idx) => (
                    <tr key={it.id} style={{ borderBottom: `1px solid ${C.g100}`, background: idx % 2 === 0 ? C.white : C.g50 }}>
                      <td style={{ padding: "9px 12px", fontWeight: 700, color: C.navy4 }}>
                        {it.numero}
                      </td>
                      <td style={{ padding: "9px 12px", fontSize: "0.78rem", color: C.g700 }}>
                        {it.dimension}
                      </td>
                      <td style={{ padding: "9px 12px", color: C.navy1, fontWeight: 500 }}>
                        {it.texto}
                      </td>
                      <td style={{ padding: "9px 12px", textAlign: "center", fontWeight: 700, color: C.green }}>
                        {it.si}
                      </td>
                      <td style={{ padding: "9px 12px", textAlign: "center", fontWeight: 700, color: it.no > 0 ? C.red : C.g400 }}>
                        {it.no}
                      </td>
                      <td style={{ padding: "9px 12px", textAlign: "center", color: C.g500 }}>
                        {it.noCorresponde}
                      </td>
                      <td style={{ padding: "9px 12px", textAlign: "right" }}>
                        <span style={{
                          display: "inline-block",
                          padding: "3px 8px",
                          borderRadius: 4,
                          fontWeight: 700,
                          fontSize: "0.78rem",
                          background: it.porcentajeCumplimiento === 0 ? C.redLight : it.porcentajeCumplimiento <= 50 ? C.amberLight : C.blueLight,
                          color: it.porcentajeCumplimiento === 0 ? C.red : it.porcentajeCumplimiento <= 50 ? C.amber : C.navy4,
                          border: `1px solid ${it.porcentajeCumplimiento === 0 ? C.redBorder : it.porcentajeCumplimiento <= 50 ? C.amberBorder : C.blueBorder}`
                        }}>
                          {it.porcentajeCumplimiento}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          VISTA 2: FICHA INSTITUCIONAL DETALLADA
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === "ficha" && (
        <div>
          {/* Barra de Selección y Navegación entre CEBAs */}
          <div style={{
            background: C.white,
            borderRadius: 10,
            padding: "16px 20px",
            border: `1px solid ${C.g200}`,
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", flex: 1 }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 700, color: C.g700 }}>
                Seleccionar Institución Educativa:
              </label>
              <select
                value={selectedCebaId}
                onChange={(e) => setSelectedCebaId(e.target.value)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  border: `1px solid ${C.g300}`,
                  background: C.white,
                  color: C.navy1,
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  minWidth: 280,
                  outline: "none"
                }}
              >
                {FICHAS_INSTITUCIONALES_EBA_2026.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} (Local: {c.codigoLocal} · Mod: {c.codigoModular})
                  </option>
                ))}
              </select>

              <span style={{ fontSize: "0.76rem", color: C.g500 }}>
                Institución {currentIndex + 1} de {FICHAS_INSTITUCIONALES_EBA_2026.length}
              </span>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={handlePrevCeba}
                disabled={currentIndex === 0}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "7px 12px",
                  borderRadius: 6,
                  border: `1px solid ${C.g300}`,
                  background: currentIndex === 0 ? C.g100 : C.white,
                  color: currentIndex === 0 ? C.g400 : C.navy1,
                  cursor: currentIndex === 0 ? "not-allowed" : "pointer",
                  fontSize: "0.8rem",
                  fontWeight: 600
                }}
              >
                {I.chevronLeft(16, currentIndex === 0 ? C.g400 : C.navy1)}
                <span>Anterior</span>
              </button>

              <button
                onClick={handleNextCeba}
                disabled={currentIndex === FICHAS_INSTITUCIONALES_EBA_2026.length - 1}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "7px 12px",
                  borderRadius: 6,
                  border: `1px solid ${C.g300}`,
                  background: currentIndex === FICHAS_INSTITUCIONALES_EBA_2026.length - 1 ? C.g100 : C.white,
                  color: currentIndex === FICHAS_INSTITUCIONALES_EBA_2026.length - 1 ? C.g400 : C.navy1,
                  cursor: currentIndex === FICHAS_INSTITUCIONALES_EBA_2026.length - 1 ? "not-allowed" : "pointer",
                  fontSize: "0.8rem",
                  fontWeight: 600
                }}
              >
                <span>Siguiente</span>
                {I.chevronRight(16, currentIndex === FICHAS_INSTITUCIONALES_EBA_2026.length - 1 ? C.g400 : C.navy1)}
              </button>
            </div>
          </div>

          {/* Tarjeta de Resumen Rápido del CEBA Seleccionado */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
            marginBottom: 20
          }}>
            <div style={{ background: C.white, padding: "14px 18px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
              <div style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 700, textTransform: "uppercase" }}>Director(a) a Cargo</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: C.navy1, marginTop: 4 }}>
                {selectedCeba.director.nombres}
              </div>
              <div style={{ fontSize: "0.76rem", color: C.g600, marginTop: 2 }}>
                Condición: <strong>{selectedCeba.director.condicion}</strong> · DNI: {selectedCeba.director.dni}
              </div>
            </div>

            <div style={{ background: C.white, padding: "14px 18px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
              <div style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 700, textTransform: "uppercase" }}>Contacto Institucional</div>
              <div style={{ fontSize: "0.88rem", fontWeight: 600, color: C.navy3, marginTop: 4 }}>
                {selectedCeba.director.celular}
              </div>
              <div style={{ fontSize: "0.76rem", color: C.g600, marginTop: 2 }}>
                {selectedCeba.director.correo}
              </div>
            </div>

            <div style={{ background: C.white, padding: "14px 18px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
              <div style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 700, textTransform: "uppercase" }}>Asistencia Institucional</div>
              <div style={{ fontSize: "1.15rem", fontWeight: 800, color: C.green, marginTop: 2 }}>
                {selectedCeba.alumnos.total.porcentajeAsistencia}%
              </div>
              <div style={{ fontSize: "0.76rem", color: C.g600, marginTop: 1 }}>
                {selectedCeba.alumnos.total.asistentes} presentes de {selectedCeba.alumnos.total.matriculados} matriculados
              </div>
            </div>

            <div style={{ background: C.white, padding: "14px 18px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
              <div style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 700, textTransform: "uppercase" }}>Índice de Cumplimiento</div>
              <div style={{ fontSize: "1.15rem", fontWeight: 800, color: C.navy5, marginTop: 2 }}>
                {selectedCeba.estadisticas.porcentajeCumplimiento}%
              </div>
              <div style={{ fontSize: "0.76rem", color: C.g600, marginTop: 1 }}>
                Sí: {selectedCeba.estadisticas.si} · No: {selectedCeba.estadisticas.no} · N/C: {selectedCeba.estadisticas.noCorresponde}
              </div>
            </div>
          </div>

          {/* FICHA TÉCNICA OFICIAL (Hoja imprimible con estilo de instrumento ministerial) */}
          <div ref={printAreaRef} style={{
            background: C.white,
            borderRadius: 8,
            border: `1px solid ${C.g300}`,
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            padding: "36px 40px",
            marginBottom: 30
          }}>
            {/* Membrete Oficial */}
            <div style={{ textAlign: "center", borderBottom: `2px solid ${C.navy1}`, paddingBottom: 16, marginBottom: 20 }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 800, color: C.g600, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                MINISTERIO DE EDUCACIÓN · DIRECCIÓN REGIONAL DE EDUCACIÓN DE LIMA METROPOLITANA
              </div>
              <div style={{ fontSize: "0.85rem", fontWeight: 800, color: C.navy2, letterSpacing: "0.06em", marginTop: 2 }}>
                UNIDAD DE GESTIÓN EDUCATIVA LOCAL N.° 03 — AGEBATP
              </div>
              <h2 style={{
                fontSize: "1.25rem",
                fontWeight: 800,
                color: C.navy1,
                margin: "12px 0 0",
                fontFamily: "'DM Serif Display', serif",
                textTransform: "uppercase"
              }}>
                Ficha de Recojo de Información al Segundo Semestre del Año Escolar 2026 – EBA
              </h2>
            </div>

            {/* SECCIÓN 1: DATOS INFORMATIVOS DE LA INSTITUCIÓN */}
            <div style={{ marginBottom: 22 }}>
              <div style={{
                background: C.navy2,
                color: C.white,
                padding: "6px 12px",
                fontSize: "0.84rem",
                fontWeight: 700,
                borderRadius: "4px 4px 0 0"
              }}>
                1. DATOS INFORMATIVOS DE LA INSTITUCIÓN EDUCATIVA
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem", border: `1px solid ${C.g300}` }}>
                <tbody>
                  <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                    <td style={{ padding: "8px 12px", width: "20%", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Código Local:
                    </td>
                    <td style={{ padding: "8px 12px", width: "30%", fontWeight: 700, color: C.navy1 }}>
                      {selectedCeba.codigoLocal}
                    </td>
                    <td style={{ padding: "8px 12px", width: "20%", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Fecha de Visita:
                    </td>
                    <td style={{ padding: "8px 12px", width: "30%", fontWeight: 600 }}>
                      {selectedCeba.fechaVisita}
                    </td>
                  </tr>
                  <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Nombre del CEBA:
                    </td>
                    <td style={{ padding: "8px 12px", fontWeight: 700, color: C.navy1 }}>
                      {selectedCeba.nombre}
                    </td>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      UGEL / Red Educativa:
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      UGEL {selectedCeba.ugel} · REI {selectedCeba.rei}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Código Modular:
                    </td>
                    <td style={{ padding: "8px 12px", fontWeight: 600 }}>
                      {selectedCeba.codigoModular}
                    </td>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Hora de Visita:
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      {selectedCeba.horaVisita}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECCIÓN 2: DATOS DEL DIRECTOR(A) */}
            <div style={{ marginBottom: 22 }}>
              <div style={{
                background: C.navy2,
                color: C.white,
                padding: "6px 12px",
                fontSize: "0.84rem",
                fontWeight: 700,
                borderRadius: "4px 4px 0 0"
              }}>
                2. DATOS DEL DIRECTOR(A) DE LA IE
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem", border: `1px solid ${C.g300}` }}>
                <tbody>
                  <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                    <td style={{ padding: "8px 12px", width: "20%", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Condición del Cargo:
                    </td>
                    <td style={{ padding: "8px 12px", width: "30%" }}>
                      <span style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        borderRadius: 4,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        background: selectedCeba.director.condicion === "Designado" ? C.blueLight : C.amberLight,
                        color: selectedCeba.director.condicion === "Designado" ? C.navy4 : C.amber,
                        border: `1px solid ${selectedCeba.director.condicion === "Designado" ? C.blueBorder : C.amberBorder}`
                      }}>
                        {selectedCeba.director.condicion}
                      </span>
                    </td>
                    <td style={{ padding: "8px 12px", width: "20%", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      DNI N.°:
                    </td>
                    <td style={{ padding: "8px 12px", width: "30%", fontWeight: 600 }}>
                      {selectedCeba.director.dni}
                    </td>
                  </tr>
                  <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Apellidos y Nombres:
                    </td>
                    <td style={{ padding: "8px 12px", fontWeight: 700, color: C.navy1 }}>
                      {selectedCeba.director.nombres}
                    </td>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Teléfono Celular:
                    </td>
                    <td style={{ padding: "8px 12px" }}>
                      {selectedCeba.director.celular}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px 12px", background: C.g50, fontWeight: 700, color: C.g700 }}>
                      Correo Electrónico:
                    </td>
                    <td colSpan={3} style={{ padding: "8px 12px", color: C.navy4, fontWeight: 500 }}>
                      {selectedCeba.director.correo}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECCIÓN 3: SECCIONES Y MATRÍCULA/ASISTENCIA (Ítems 1 y 2) */}
            <div style={{ marginBottom: 26 }}>
              <div style={{
                background: C.navy3,
                color: C.white,
                padding: "6px 12px",
                fontSize: "0.84rem",
                fontWeight: 700,
                borderRadius: "4px 4px 0 0"
              }}>
                3. ASPECTOS DE LA INFORMACIÓN A RECOGER — SECCIONES Y ASISTENCIA
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 14, marginTop: 12 }}>
                {/* Tabla 1: Secciones */}
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: C.navy1, marginBottom: 6 }}>
                    1. Cantidad de secciones por nivel o modalidad:
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", border: `1px solid ${C.g300}` }}>
                    <thead>
                      <tr style={{ background: C.g100 }}>
                        <th style={{ padding: "6px 10px", textAlign: "left" }}>Nivel</th>
                        <th style={{ padding: "6px 10px", textAlign: "center", width: 70 }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                        <td style={{ padding: "6px 10px" }}>Básica Alternativa - Inicial e Intermedio</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 700 }}>
                          {selectedCeba.secciones.inicialIntermedio}
                        </td>
                      </tr>
                      <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                        <td style={{ padding: "6px 10px" }}>Básica Alternativa - Avanzado</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 700 }}>
                          {selectedCeba.secciones.avanzado}
                        </td>
                      </tr>
                      <tr style={{ background: C.g50 }}>
                        <td style={{ padding: "6px 10px", fontWeight: 700 }}>Total Secciones</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 800, color: C.navy1 }}>
                          {selectedCeba.secciones.total}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Tabla 2: Matrícula vs Asistencia */}
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: C.navy1, marginBottom: 6 }}>
                    2. Alumnos matriculados (SIAGIE) y asistentes el día de visita:
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", border: `1px solid ${C.g300}` }}>
                    <thead>
                      <tr style={{ background: C.g100 }}>
                        <th style={{ padding: "6px 10px", textAlign: "left" }}>Nivel</th>
                        <th style={{ padding: "6px 10px", textAlign: "center", width: 95 }}>Matriculados</th>
                        <th style={{ padding: "6px 10px", textAlign: "center", width: 90 }}>Asistentes</th>
                        <th style={{ padding: "6px 10px", textAlign: "center", width: 80 }}>% Asist.</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                        <td style={{ padding: "6px 10px" }}>Inicial e Intermedio</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 600 }}>
                          {selectedCeba.alumnos.inicialIntermedio.matriculados}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 700, color: C.green }}>
                          {selectedCeba.alumnos.inicialIntermedio.asistentes}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontSize: "0.76rem" }}>
                          {((selectedCeba.alumnos.inicialIntermedio.asistentes / (selectedCeba.alumnos.inicialIntermedio.matriculados || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                      <tr style={{ borderBottom: `1px solid ${C.g200}` }}>
                        <td style={{ padding: "6px 10px" }}>Avanzado</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 600 }}>
                          {selectedCeba.alumnos.avanzado.matriculados}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 700, color: C.green }}>
                          {selectedCeba.alumnos.avanzado.asistentes}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontSize: "0.76rem" }}>
                          {((selectedCeba.alumnos.avanzado.asistentes / (selectedCeba.alumnos.avanzado.matriculados || 1)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                      <tr style={{ background: C.g50 }}>
                        <td style={{ padding: "6px 10px", fontWeight: 700 }}>Total General</td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 800, color: C.navy1 }}>
                          {selectedCeba.alumnos.total.matriculados}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 800, color: C.green }}>
                          {selectedCeba.alumnos.total.asistentes}
                        </td>
                        <td style={{ padding: "6px 10px", textAlign: "center", fontWeight: 800, color: C.navy5 }}>
                          {selectedCeba.alumnos.total.porcentajeAsistencia}%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* SECCIÓN 4: DESGLOSE COMPLETO DE LOS 40 ÍTEMS EVALUADOS (Dimensiones A a O) */}
            <div style={{ marginBottom: 28 }}>
              <div style={{
                background: C.navy2,
                color: C.white,
                padding: "8px 14px",
                fontSize: "0.86rem",
                fontWeight: 700,
                borderRadius: "4px 4px 0 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <span>EVALUACIÓN DE INDICADORES INSTITUCIONALES (ÍTEMS 3 AL 42)</span>
                <span style={{ fontSize: "0.76rem", fontWeight: 500, color: C.g300 }}>
                  Conformidad: {selectedCeba.estadisticas.si} · No Cumple: {selectedCeba.estadisticas.no} · N/C: {selectedCeba.estadisticas.noCorresponde}
                </span>
              </div>

              {DIMENSIONES_INSTITUCIONALES.map(dim => {
                const dimItems = ITEMS_MONITOREO_INSTITUCIONAL.filter(it => it.dimensionId === dim.id);
                if (dimItems.length === 0) return null;

                return (
                  <div key={dim.id} style={{ marginTop: 16 }}>
                    <div style={{
                      background: C.g100,
                      padding: "6px 12px",
                      borderRadius: 4,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: C.navy3,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}>
                      <span>{dim.letra}. {dim.nombre}</span>
                      <span style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 600 }}>{dim.cge}</span>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", marginTop: 4, border: `1px solid ${C.g200}` }}>
                      <thead>
                        <tr style={{ background: C.g50, borderBottom: `1px solid ${C.g200}`, textAlign: "left" }}>
                          <th style={{ padding: "6px 10px", width: 45 }}>N.°</th>
                          <th style={{ padding: "6px 10px" }}>Indicador / Pregunta Oficial</th>
                          <th style={{ padding: "6px 10px", width: 140, textAlign: "center" }}>Respuesta</th>
                          <th style={{ padding: "6px 10px", width: 260 }}>Evidencia Requerida</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dimItems.map(it => {
                          const resp = selectedCeba.respuestas[it.id];
                          const isSi = resp === "Sí";
                          const isNo = resp === "No";
                          const isNc = resp === "No corresponde";

                          return (
                            <tr key={it.id} style={{ borderBottom: `1px solid ${C.g100}` }}>
                              <td style={{ padding: "8px 10px", fontWeight: 700, color: C.navy4 }}>
                                {it.numero}
                              </td>
                              <td style={{ padding: "8px 10px", color: C.g900, lineHeight: 1.35 }}>
                                {it.texto}
                              </td>
                              <td style={{ padding: "8px 10px", textAlign: "center" }}>
                                <span style={{
                                  display: "inline-block",
                                  padding: "3px 10px",
                                  borderRadius: 4,
                                  fontWeight: 700,
                                  fontSize: "0.76rem",
                                  background: isSi ? C.greenLight : isNo ? C.redLight : C.g100,
                                  color: isSi ? C.green : isNo ? C.red : C.g600,
                                  border: `1px solid ${isSi ? C.greenBorder : isNo ? C.redBorder : C.g300}`
                                }}>
                                  {resp || "Sin registro"}
                                </span>
                              </td>
                              <td style={{ padding: "8px 10px", fontSize: "0.74rem", color: C.g600 }}>
                                {it.evidencia}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>

            {/* SECCIÓN 5: DECLARACIÓN JURADA Y BLOQUE DE FIRMAS */}
            <div style={{
              background: C.g50,
              border: `1px solid ${C.g300}`,
              borderRadius: 6,
              padding: "18px 24px",
              marginTop: 24
            }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 800, color: C.navy2, marginBottom: 8, textTransform: "uppercase" }}>
                Declaración Jurada y Conformidad
              </div>
              <p style={{ margin: 0, fontSize: "0.78rem", color: C.g700, lineHeight: 1.5, textAlign: "justify" }}>
                Yo, <strong>{selectedCeba.director.nombres}</strong>, identificado(a) con DNI N.° <strong>{selectedCeba.director.dni}</strong>,
                en calidad de <strong>Director(a) {selectedCeba.director.condicion}</strong> del CEBA <strong>{selectedCeba.nombre}</strong>,
                declaro bajo juramento que toda la información que se encuentra registrada en la presente ficha técnica al II Semestre 2026
                ha sido verificada, sustentada documentalmente y validada por mi persona in situ durante la visita de monitoreo institucional.
              </p>

              {/* Bloque Simétrico de Firmas */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 50, marginTop: 44, paddingTop: 10 }}>
                {/* Firma 1: Director */}
                <div style={{ textAlign: "center", borderTop: `1px solid ${C.g400}`, paddingTop: 10 }}>
                  <div style={{ fontSize: "0.84rem", fontWeight: 700, color: C.navy1 }}>
                    {selectedCeba.director.nombres}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: C.g600 }}>
                    Director(a) {selectedCeba.director.condicion} · DNI: {selectedCeba.director.dni}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: C.g400, marginTop: 2 }}>
                    Firma y Sello de la Dirección
                  </div>
                </div>

                {/* Firma 2: Monitor Especialista */}
                <div style={{ textAlign: "center", borderTop: `1px solid ${C.g400}`, paddingTop: 10 }}>
                  <div style={{ fontSize: "0.84rem", fontWeight: 700, color: C.navy1 }}>
                    {selectedCeba.monitor.nombres}
                  </div>
                  <div style={{ fontSize: "0.74rem", color: C.g600 }}>
                    {selectedCeba.monitor.cargo}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: C.g400, marginTop: 2 }}>
                    Firma y Sello de Especialista Monitor
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          VISTA 3: MATRIZ GENERAL CONSOLIDADA (17 CEBAs x 40 ÍTEMS)
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === "matriz" && (
        <div style={{ background: C.white, borderRadius: 10, padding: 22, border: `1px solid ${C.g200}`, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          {/* Barra de Filtros y Búsqueda */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flex: 1 }}>
              <div style={{ position: "relative", minWidth: 260 }}>
                <span style={{ position: "absolute", left: 10, top: 10 }}>
                  {I.search(16, C.g400)}
                </span>
                <input
                  type="text"
                  placeholder="Buscar por CEBA, local, modular o director..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px 8px 34px",
                    borderRadius: 6,
                    border: `1px solid ${C.g300}`,
                    fontSize: "0.82rem",
                    outline: "none",
                    boxSizing: "border-box"
                  }}
                />
              </div>

              <select
                value={filtroRei}
                onChange={(e) => setFiltroRei(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.g300}`, fontSize: "0.82rem", background: C.white }}
              >
                <option value="todos">Todas las Redes (REI)</option>
                <option value="11">REI 11</option>
                <option value="12">REI 12</option>
                <option value="17">REI 17</option>
                <option value="18">REI 18</option>
              </select>

              <select
                value={filtroCondicion}
                onChange={(e) => setFiltroCondicion(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.g300}`, fontSize: "0.82rem", background: C.white }}
              >
                <option value="todos">Todas las Condiciones</option>
                <option value="designado">Designado</option>
                <option value="encargado">Encargado</option>
              </select>

              <select
                value={filtroDimension}
                onChange={(e) => setFiltroDimension(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.g300}`, fontSize: "0.82rem", background: C.white, maxWidth: 220 }}
              >
                <option value="todas">Todas las Dimensiones (A-O)</option>
                {DIMENSIONES_INSTITUCIONALES.map(d => (
                  <option key={d.id} value={d.id}>
                    Dimensión {d.letra}: {d.nombre.slice(0, 26)}...
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: "0.78rem", color: C.g500 }}>
                Mostrando <strong>{cebasFiltrados.length}</strong> de {FICHAS_INSTITUCIONALES_EBA_2026.length} CEBAs
              </span>
              <button
                onClick={exportarExcel}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 12px",
                  borderRadius: 6,
                  border: "none",
                  background: C.green,
                  color: C.white,
                  cursor: "pointer",
                  fontSize: "0.78rem",
                  fontWeight: 700
                }}
              >
                {I.download(14, C.white)}
                <span>Exportar Matriz</span>
              </button>
            </div>
          </div>

          {/* Tabla Matriz con Scroll Horizontal */}
          <div style={{ overflowX: "auto", border: `1px solid ${C.g200}`, borderRadius: 6 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
              <thead>
                <tr style={{ background: C.navy2, color: C.white }}>
                  <th style={{ padding: "10px 12px", textAlign: "left", position: "sticky", left: 0, background: C.navy2, zIndex: 10, minWidth: 200 }}>
                    Institución Educativa (CEBA)
                  </th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 60 }}>Local</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 70 }}>Modular</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 50 }}>REI</th>
                  <th style={{ padding: "10px 10px", textAlign: "center", width: 85 }}>% Cumpl.</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 55 }}>Secc.</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 65 }}>Matríc.</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 65 }}>Asist.</th>
                  <th style={{ padding: "10px 8px", textAlign: "center", width: 65 }}>% Asist.</th>

                  {/* Columnas dinámicas de ítems */}
                  {ITEMS_MONITOREO_INSTITUCIONAL
                    .filter(it => filtroDimension === "todas" || it.dimensionId === filtroDimension)
                    .map(it => (
                      <th
                        key={it.id}
                        title={`Ítem ${it.numero}: ${it.texto}`}
                        style={{ padding: "10px 6px", textAlign: "center", width: 44, minWidth: 44, borderLeft: `1px solid rgba(255,255,255,0.15)` }}
                      >
                        {it.numero}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {cebasFiltrados.map((c, idx) => {
                  const itemsMostrados = ITEMS_MONITOREO_INSTITUCIONAL.filter(it => filtroDimension === "todas" || it.dimensionId === filtroDimension);

                  return (
                    <tr
                      key={c.id}
                      style={{
                        borderBottom: `1px solid ${C.g200}`,
                        background: idx % 2 === 0 ? C.white : C.g50,
                        transition: "background 0.15s ease"
                      }}
                    >
                      {/* Columna fija: Nombre CEBA */}
                      <td style={{
                        padding: "8px 12px",
                        fontWeight: 700,
                        color: C.navy1,
                        position: "sticky",
                        left: 0,
                        background: idx % 2 === 0 ? C.white : C.g50,
                        zIndex: 5,
                        boxShadow: "2px 0 4px rgba(0,0,0,0.04)"
                      }}>
                        <button
                          onClick={() => {
                            setSelectedCebaId(c.id);
                            setActiveTab("ficha");
                          }}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: C.navy4,
                            fontWeight: 700,
                            cursor: "pointer",
                            padding: 0,
                            textAlign: "left",
                            fontSize: "0.8rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4
                          }}
                        >
                          <span>{c.nombreCorto}</span>
                          {I.arrowUpRight(12, C.navy5)}
                        </button>
                        <div style={{ fontSize: "0.7rem", color: C.g500, fontWeight: 400 }}>
                          Dir: {c.director.nombres.split(" ")[0]} ({c.director.condicion})
                        </div>
                      </td>

                      <td style={{ padding: "8px 6px", textAlign: "center", color: C.g600 }}>{c.codigoLocal}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center", color: C.g600 }}>{c.codigoModular}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center", fontWeight: 600 }}>{c.rei}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center" }}>
                        <span style={{
                          display: "inline-block",
                          padding: "2px 6px",
                          borderRadius: 4,
                          fontWeight: 700,
                          fontSize: "0.74rem",
                          background: c.estadisticas.porcentajeCumplimiento >= 85 ? C.greenLight : c.estadisticas.porcentajeCumplimiento >= 75 ? C.blueLight : C.amberLight,
                          color: c.estadisticas.porcentajeCumplimiento >= 85 ? C.green : c.estadisticas.porcentajeCumplimiento >= 75 ? C.navy4 : C.amber,
                          border: `1px solid ${c.estadisticas.porcentajeCumplimiento >= 85 ? C.greenBorder : c.estadisticas.porcentajeCumplimiento >= 75 ? C.blueBorder : C.amberBorder}`
                        }}>
                          {c.estadisticas.porcentajeCumplimiento}%
                        </span>
                      </td>
                      <td style={{ padding: "8px 6px", textAlign: "center", fontWeight: 600 }}>{c.secciones.total}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center" }}>{c.alumnos.total.matriculados}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center", fontWeight: 700, color: C.green }}>{c.alumnos.total.asistentes}</td>
                      <td style={{ padding: "8px 6px", textAlign: "center", fontSize: "0.74rem", color: C.navy4, fontWeight: 600 }}>
                        {c.alumnos.total.porcentajeAsistencia}%
                      </td>

                      {/* Celdas de respuestas de ítems */}
                      {itemsMostrados.map(it => {
                        const r = c.respuestas[it.id];
                        const isSi = r === "Sí";
                        const isNo = r === "No";
                        const isNc = r === "No corresponde";

                        return (
                          <td
                            key={it.id}
                            title={`${c.nombreCorto} · Ítem ${it.numero}: ${r}`}
                            style={{
                              padding: "6px 2px",
                              textAlign: "center",
                              borderLeft: `1px solid ${C.g100}`,
                              background: isSi ? "#F0FDF4" : isNo ? "#FEF2F2" : "transparent"
                            }}
                          >
                            <span style={{
                              display: "inline-block",
                              width: 22,
                              height: 22,
                              lineHeight: "22px",
                              borderRadius: 4,
                              fontWeight: 800,
                              fontSize: "0.7rem",
                              color: isSi ? C.green : isNo ? C.red : C.g400,
                              background: isSi ? "#DCFCE7" : isNo ? "#FEE2E2" : C.g100
                            }}>
                              {isSi ? "S" : isNo ? "N" : "—"}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, fontSize: "0.74rem", color: C.g500, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", gap: 16 }}>
              <span><strong style={{ color: C.green }}>S:</strong> Cumple (Sí)</span>
              <span><strong style={{ color: C.red }}>N:</strong> No cumple (No)</span>
              <span><strong style={{ color: C.g500 }}>—:</strong> No corresponde al CEBA</span>
            </div>
            <div>
              * Haga clic en el nombre de cualquier institución para abrir su Ficha Técnica Imprimible
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
