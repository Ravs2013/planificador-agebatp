import React, { useState, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════
   PALETA GUBERNAMENTAL UGEL 03 — SUPERVISIÓN 2026 ETP
   ═══════════════════════════════════════════════════════════ */
const C = {
    navy1: "#0C1929", navy2: "#122240", navy3: "#1B3A5C", navy4: "#1E4D7B", navy5: "#2563A0",
    greenBg: "#DCFCE7", greenText: "#15803D", greenBorder: "#86EFAC",
    redBg: "#FEE2E2", redText: "#B91C1C", redBorder: "#FCA5A5",
    slateBg: "#F1F5F9", slateText: "#475569", slateBorder: "#CBD5E1",
    amberBg: "#FEF3C7", amberText: "#B45309", amberBorder: "#FDE68A",
    blueBg: "#EFF6FF", blueText: "#1E40AF", blueBorder: "#BFDBFE",
    purpleBg: "#F5F3FF", purpleText: "#6D28D9", purpleBorder: "#DDD6FE",
    g900: "#0F172A", g800: "#1E293B", g700: "#334155", g600: "#475569",
    g500: "#64748B", g400: "#94A3B8", g300: "#CBD5E1", g200: "#E2E8F0",
    g100: "#F1F5F9", g50: "#F8FAFC", white: "#FFFFFF",
};

/**
 * Componente detallado para la Ficha de Recojo de Información
 * Segundo Semestre del Año Escolar 2026 — ETP (UGEL 03)
 */
export default function SupervisionCetproDetalle({ cetpro }) {
    const [filtroRespuesta, setFiltroRespuesta] = useState("TODOS");
    const [busquedaTexto, setBusquedaTexto] = useState("");

    const sup = cetpro?.supervision2026;
    const itemsDetalle = sup?.itemsDetalle || [];
    const resumen = sup?.resumen || {};
    const mat = sup?.matricula || {};
    const aulas = sup?.aulas || {};

    // Agrupación de ítems por sección oficial
    const itemsFiltrados = useMemo(() => {
        return itemsDetalle.filter((it) => {
            if (filtroRespuesta === "SI" && it.respuesta !== "Sí") return false;
            if (filtroRespuesta === "NO" && it.respuesta !== "No") return false;
            if (filtroRespuesta === "NC" && it.respuesta !== "No corresponde") return false;

            if (busquedaTexto.trim()) {
                const q = busquedaTexto.toLowerCase();
                const matchTexto = (it.pregunta || "").toLowerCase().includes(q) ||
                                   (it.seccion || "").toLowerCase().includes(q) ||
                                   String(it.num || "").toLowerCase().includes(q);
                if (!matchTexto) return false;
            }
            return true;
        });
    }, [itemsDetalle, filtroRespuesta, busquedaTexto]);

    const seccionesAgrupadas = useMemo(() => {
        const mapa = {};
        itemsFiltrados.forEach((it) => {
            const sec = it.seccion || "Otras disposiciones";
            if (!mapa[sec]) mapa[sec] = [];
            mapa[sec].push(it);
        });
        return Object.entries(mapa);
    }, [itemsFiltrados]);

    const pctCumplimiento = cetpro?.cumplimientoSupervision2026 ?? resumen?.porcentajeCumplimiento ?? 0;
    const colorCumplimiento = pctCumplimiento >= 85 ? C.greenText : (pctCumplimiento >= 70 ? C.navy5 : C.amberText);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, fontFamily: "'DM Sans', sans-serif" }}>

            {/* ── BANNER HERO INSTITUCIONAL ── */}
            <div style={{
                background: "linear-gradient(135deg, #0C1929 0%, #1B3A5C 100%)",
                borderRadius: 10,
                padding: "20px 22px",
                color: C.white,
                boxShadow: "0 4px 14px rgba(12, 25, 41, 0.15)",
                position: "relative",
                overflow: "hidden"
            }}>
                <div style={{ position: "relative", zIndex: 2 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                        <div>
                            <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#93C5FD", marginBottom: 3 }}>
                                Supervisión Especializada AGEBATP — UGEL 03
                            </div>
                            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, fontFamily: "'DM Serif Display', serif", color: C.white }}>
                                Ficha de Recojo de Información al Segundo Semestre 2026 — ETP
                            </h3>
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            {cetpro?.rei && (
                                <span style={{
                                    background: "rgba(255, 255, 255, 0.15)",
                                    border: "1px solid rgba(255, 255, 255, 0.3)",
                                    color: C.white,
                                    fontSize: "0.72rem",
                                    fontWeight: 700,
                                    padding: "3px 10px",
                                    borderRadius: 4,
                                    letterSpacing: "0.05em"
                                }}>
                                    {String(cetpro.rei).startsWith("REI") ? cetpro.rei : `REI ${cetpro.rei}`}
                                </span>
                            )}
                            <span style={{
                                background: "#059669",
                                color: C.white,
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                padding: "3px 10px",
                                borderRadius: 4,
                                letterSpacing: "0.05em"
                            }}>
                                2026-II
                            </span>
                        </div>
                    </div>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 12,
                        marginTop: 14,
                        paddingTop: 12,
                        borderTop: "1px solid rgba(255, 255, 255, 0.12)",
                        fontSize: "0.78rem"
                    }}>
                        <div>
                            <div style={{ color: "#94A3B8", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Fecha y Hora de Visita</div>
                            <div style={{ fontWeight: 600, color: C.white, marginTop: 2 }}>
                                {cetpro?.fechaVisitaSupervision || sup?.fecha || "06/10/2026"} • {cetpro?.horaVisitaSupervision || sup?.hora || "09:00"} hrs
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#94A3B8", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Especialista Monitor(a)</div>
                            <div style={{ fontWeight: 600, color: C.white, marginTop: 2 }}>
                                {cetpro?.monitorSupervision || sup?.monitor || "JUAN ALBERTO QUISPE SOLANO"}
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#94A3B8", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Director(a) y Condición</div>
                            <div style={{ fontWeight: 600, color: C.white, marginTop: 2 }}>
                                {cetpro?.nombres} {cetpro?.apellidoPaterno} ({cetpro?.condicionDirector || "DESIGNADO"})
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── SECCIÓN 1: MATRÍCULA Y ASISTENCIA OFICIAL ── */}
            <div style={{ background: C.white, borderRadius: 10, border: `1px solid ${C.g200}`, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 700, color: C.navy1, letterSpacing: "0.02em" }}>
                        1. MATRÍCULA OFICIAL AL SEGUNDO SEMESTRE (AÑO LECTIVO 2026)
                    </h4>
                    <span style={{ fontSize: "0.72rem", color: C.g500 }}>
                        Datos verificados in situ con nóminas de matrícula SIAGIE
                    </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
                    {/* Tarjeta 2026-I */}
                    <div style={{ background: C.g50, borderRadius: 8, padding: "14px 16px", border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: C.navy4, textTransform: "uppercase", marginBottom: 8 }}>
                            Periodo Lectivo 2026-I
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                            <span style={{ fontSize: "0.82rem", color: C.g600 }}>Matriculados:</span>
                            <span style={{ fontSize: "1.25rem", fontWeight: 700, color: C.g900, fontFamily: "'JetBrains Mono', monospace" }}>
                                {cetpro?.matriculados2026_I || mat?.m2026_1 || 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <span style={{ fontSize: "0.82rem", color: C.g600 }}>Planes de Estudio:</span>
                            <span style={{ fontSize: "0.95rem", fontWeight: 600, color: C.navy5, fontFamily: "'JetBrains Mono', monospace" }}>
                                {cetpro?.planesEstudio2026_I || mat?.planes2026_1 || 0}
                            </span>
                        </div>
                    </div>

                    {/* Tarjeta 2026-II */}
                    <div style={{ background: C.blueBg, borderRadius: 8, padding: "14px 16px", border: `1px solid ${C.blueBorder}` }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: C.blueText, textTransform: "uppercase", marginBottom: 8 }}>
                            Periodo Lectivo 2026-II (Último Monitoreo)
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                            <span style={{ fontSize: "0.82rem", color: C.g600 }}>Matriculados:</span>
                            <span style={{ fontSize: "1.25rem", fontWeight: 700, color: C.blueText, fontFamily: "'JetBrains Mono', monospace" }}>
                                {cetpro?.matriculados2026_II || mat?.m2026_2 || 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <span style={{ fontSize: "0.82rem", color: C.g600 }}>Planes de Estudio:</span>
                            <span style={{ fontSize: "0.95rem", fontWeight: 600, color: C.navy5, fontFamily: "'JetBrains Mono', monospace" }}>
                                {cetpro?.planesEstudio2026_II || mat?.planes2026_2 || 0}
                            </span>
                        </div>
                    </div>

                    {/* Tarjeta Consolidado Total */}
                    <div style={{ background: C.greenBg, borderRadius: 8, padding: "14px 16px", border: `1px solid ${C.greenBorder}` }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: C.greenText, textTransform: "uppercase", marginBottom: 8 }}>
                            Total Consolidado Anual
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                            <span style={{ fontSize: "0.82rem", color: C.g700 }}>Total Matrícula (Estudiantes):</span>
                            <span style={{ fontSize: "1.45rem", fontWeight: 800, color: C.greenText, fontFamily: "'JetBrains Mono', monospace" }}>
                                {cetpro?.alumnosCenso || cetpro?.matriculados2026Total || mat?.totalAnual || 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <span style={{ fontSize: "0.82rem", color: C.g700 }}>Aulas y Talleres Habilitados:</span>
                            <span style={{ fontSize: "0.88rem", fontWeight: 700, color: C.greenText, fontFamily: "'JetBrains Mono', monospace" }}>
                                {aulas?.talleres2026_2 ? `${aulas.talleres2026_2} talleres / ${aulas.aulas2026_2} aulas` : "100% operativos"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── SECCIÓN 2: CUMPLIMIENTO GLOBAL DE CONDICIONES ── */}
            <div style={{ background: C.white, borderRadius: 10, border: `1px solid ${C.g200}`, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 700, color: C.navy1, letterSpacing: "0.02em" }}>
                        2. CUMPLIMIENTO DE CONDICIONES OPERATIVAS Y DE GESTIÓN (38 ÍTEMS)
                    </h4>
                    <span style={{ fontSize: "0.78rem", fontWeight: 700, color: colorCumplimiento, fontFamily: "'JetBrains Mono', monospace" }}>
                        {Number(pctCumplimiento).toFixed(1)}% Conforme
                    </span>
                </div>

                {/* Barra de progreso */}
                <div style={{ width: "100%", height: 8, background: C.g100, borderRadius: 999, overflow: "hidden", marginBottom: 16 }}>
                    <div style={{ width: `${Math.min(100, Math.max(0, pctCumplimiento))}%`, height: "100%", background: "#059669", transition: "width 0.4s ease" }} />
                </div>

                {/* Filtros tipo píldora */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                            onClick={() => setFiltroRespuesta("TODOS")}
                            style={{
                                border: `1px solid ${filtroRespuesta === "TODOS" ? C.navy4 : C.g200}`,
                                background: filtroRespuesta === "TODOS" ? C.navy4 : C.white,
                                color: filtroRespuesta === "TODOS" ? C.white : C.g700,
                                fontSize: "0.72rem", fontWeight: 600, padding: "5px 12px", borderRadius: 20, cursor: "pointer"
                            }}>
                            Todos ({itemsDetalle.length})
                        </button>
                        <button
                            onClick={() => setFiltroRespuesta("SI")}
                            style={{
                                border: `1px solid ${filtroRespuesta === "SI" ? C.greenBorder : C.g200}`,
                                background: filtroRespuesta === "SI" ? C.greenBg : C.white,
                                color: filtroRespuesta === "SI" ? C.greenText : C.g700,
                                fontSize: "0.72rem", fontWeight: 600, padding: "5px 12px", borderRadius: 20, cursor: "pointer"
                            }}>
                            Conformes ({resumen?.conformes || 0})
                        </button>
                        <button
                            onClick={() => setFiltroRespuesta("NO")}
                            style={{
                                border: `1px solid ${filtroRespuesta === "NO" ? C.redBorder : C.g200}`,
                                background: filtroRespuesta === "NO" ? C.redBg : C.white,
                                color: filtroRespuesta === "NO" ? C.redText : C.g700,
                                fontSize: "0.72rem", fontWeight: 600, padding: "5px 12px", borderRadius: 20, cursor: "pointer"
                            }}>
                            No conformes ({resumen?.noConformes || 0})
                        </button>
                    </div>

                    <div style={{ minWidth: 200, flex: "0 1 260px" }}>
                        <input
                            type="text"
                            placeholder="Buscar en preguntas..."
                            value={busquedaTexto}
                            onChange={(e) => setBusquedaTexto(e.target.value)}
                            style={{
                                width: "100%", padding: "6px 12px", fontSize: "0.75rem", borderRadius: 6,
                                border: `1px solid ${C.g300}`, outline: "none", boxSizing: "border-box"
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* ── LISTA AGRUPADA DE ÍTEMS ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {seccionesAgrupadas.map(([seccionNombre, items]) => (
                    <div key={seccionNombre} style={{ background: C.white, borderRadius: 10, border: `1px solid ${C.g200}`, overflow: "hidden" }}>
                        <div style={{ background: C.g50, padding: "10px 16px", borderBottom: `1px solid ${C.g200}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: C.navy2, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                                {seccionNombre}
                            </span>
                            <span style={{ fontSize: "0.7rem", color: C.g500, fontWeight: 600 }}>
                                {items.length} {items.length === 1 ? "ítem" : "ítems"}
                            </span>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column" }}>
                            {items.map((it, idx) => {
                                const esSi = it.respuesta === "Sí";
                                const esNo = it.respuesta === "No";
                                const badgeBg = esSi ? C.greenBg : (esNo ? C.redBg : C.slateBg);
                                const badgeColor = esSi ? C.greenText : (esNo ? C.redText : C.slateText);
                                const badgeBorder = esSi ? C.greenBorder : (esNo ? C.redBorder : C.slateBorder);

                                return (
                                    <div key={it.id} style={{
                                        padding: "12px 16px",
                                        borderBottom: idx < items.length - 1 ? `1px solid ${C.g100}` : "none",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "flex-start",
                                        gap: 16
                                    }}>
                                        <div style={{ display: "flex", gap: 10, flex: 1 }}>
                                            <span style={{
                                                fontSize: "0.72rem",
                                                fontWeight: 700,
                                                color: C.navy4,
                                                fontFamily: "'JetBrains Mono', monospace",
                                                minWidth: 24,
                                                paddingTop: 1
                                            }}>
                                                #{it.num}
                                            </span>
                                            <span style={{ fontSize: "0.8rem", color: C.g800, lineHeight: 1.45 }}>
                                                {it.pregunta}
                                            </span>
                                        </div>
                                        <span style={{
                                            fontSize: "0.7rem",
                                            fontWeight: 700,
                                            padding: "3px 8px",
                                            borderRadius: 4,
                                            background: badgeBg,
                                            color: badgeColor,
                                            border: `1px solid ${badgeBorder}`,
                                            whiteSpace: "nowrap",
                                            fontFamily: "'JetBrains Mono', monospace"
                                        }}>
                                            {it.respuesta || "Sin marcar"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* ── CIERRE Y DECLARACIÓN JURADA ── */}
            <div style={{
                background: C.g50,
                border: `1px solid ${C.g200}`,
                borderRadius: 8,
                padding: "14px 18px",
                fontSize: "0.72rem",
                color: C.g600,
                lineHeight: 1.5
            }}>
                <div style={{ fontWeight: 700, color: C.g800, marginBottom: 4, textTransform: "uppercase" }}>
                    Declaración Jurada y Conformidad Institucional
                </div>
                Información validada in situ por la Dirección del CETPRO ({cetpro?.nombres} {cetpro?.apellidoPaterno}, DNI {cetpro?.dni}) y suscrita por el Especialista de Supervisión de Educación Técnico-Productiva de la UGEL 03 ({cetpro?.monitorSupervision || "JUAN ALBERTO QUISPE SOLANO"}).
            </div>

        </div>
    );
}
