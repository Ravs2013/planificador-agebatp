import React, { useState, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════
   PALETA GUBERNAMENTAL UGEL 03 — SUPERVISIÓN 2026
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
 * Segundo Semestre del Año Escolar 2026 — EBA (UGEL 03)
 */
export default function SupervisionCebaDetalle({ ceba }) {
    const [filtroRespuesta, setFiltroRespuesta] = useState("TODOS");
    const [busquedaTexto, setBusquedaTexto] = useState("");

    const sup = ceba?.supervision2026;
    const itemsDetalle = sup?.itemsDetalle || [];
    const resumen = sup?.resumen || {};

    // Agrupación de ítems por sección oficial
    const itemsFiltrados = useMemo(() => {
        return itemsDetalle.filter((it) => {
            // Filtro por tipo de respuesta
            if (filtroRespuesta === "SI" && it.respuesta !== "Sí") return false;
            if (filtroRespuesta === "NO" && it.respuesta !== "No") return false;
            if (filtroRespuesta === "NC" && it.respuesta !== "No corresponde") return false;
            if (filtroRespuesta === "SIN" && it.respuesta !== "Sin marcar" && it.respuesta !== null) return false;

            // Filtro por búsqueda de texto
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

    // Agrupar los ítems filtrados por sección
    const seccionesAgrupadas = useMemo(() => {
        const mapa = {};
        itemsFiltrados.forEach((it) => {
            const sec = it.seccion || "Otras disposiciones";
            if (!mapa[sec]) mapa[sec] = [];
            mapa[sec].push(it);
        });
        return Object.entries(mapa);
    }, [itemsFiltrados]);

    const pctAsistencia = ceba?.porcentajeAsistencia2026 ?? sup?.resumen?.porcentajeAsistencia ?? null;
    const colorAsistencia = pctAsistencia >= 90 ? C.greenText : (pctAsistencia >= 75 ? C.navy5 : C.amberText);

    const pctCumplimiento = ceba?.cumplimientoSupervision2026 ?? resumen?.porcentajeCumplimiento ?? 0;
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
                                Ficha de Recojo de Información al Segundo Semestre 2026 — EBA
                            </h3>
                        </div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {ceba?.rei && (
                                <span style={{
                                    fontSize: "0.75rem", fontWeight: 800, padding: "4px 10px", borderRadius: 6,
                                    background: "rgba(255, 255, 255, 0.18)", color: "#FFFFFF",
                                    border: "1px solid rgba(255, 255, 255, 0.3)",
                                    fontFamily: "'JetBrains Mono', monospace"
                                }}>
                                    REI {ceba.rei}
                                </span>
                            )}
                            <span style={{
                                fontSize: "0.75rem", fontWeight: 700, padding: "4px 10px", borderRadius: 6,
                                background: "#059669", color: "#FFFFFF",
                                fontFamily: "'JetBrains Mono', monospace"
                            }}>
                                2026-II
                            </span>
                        </div>
                    </div>

                    {/* Metadata de Visita */}
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 12,
                        marginTop: 14,
                        paddingTop: 12,
                        borderTop: "1px solid rgba(255, 255, 255, 0.15)",
                        fontSize: "0.78rem"
                    }}>
                        <div>
                            <span style={{ color: "#94A3B8", display: "block", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Fecha y Hora de Visita</span>
                            <span style={{ fontWeight: 600, color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace" }}>
                                {ceba?.fechaVisitaSupervision ? `${ceba.fechaVisitaSupervision.split("-").reverse().join("/")}` : "—"}
                                {ceba?.horaVisitaSupervision ? ` · ${ceba.horaVisitaSupervision} hrs` : ""}
                            </span>
                        </div>
                        <div>
                            <span style={{ color: "#94A3B8", display: "block", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Especialista Monitor(a)</span>
                            <span style={{ fontWeight: 600, color: "#F8FAFC" }}>
                                {ceba?.monitorSupervision || sup?.monitor || "Especialista UGEL 03"}
                            </span>
                        </div>
                        <div>
                            <span style={{ color: "#94A3B8", display: "block", fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 600 }}>Director(a) y Condición</span>
                            <span style={{ fontWeight: 600, color: "#F8FAFC" }}>
                                {ceba?.nombres ? `${ceba.nombres} ${ceba.apellidoPaterno || ""}`.trim() : "Director registrado"}
                                {ceba?.condicionDirector ? ` (${ceba.condicionDirector})` : ""}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── SECCIÓN 1: MATRÍCULA Y ASISTENCIA AL DÍA DE LA VISITA ── */}
            <div>
                <div style={{
                    fontSize: "0.74rem", fontWeight: 700, color: C.navy1, textTransform: "uppercase",
                    letterSpacing: "0.06em", paddingBottom: 6, marginBottom: 12,
                    borderBottom: `2px solid ${C.g100}`, display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                    <span>1. Matrícula y Asistencia al Día de la Visita (Semestre 2026-II)</span>
                    <span style={{ fontSize: "0.7rem", color: C.g500, fontWeight: 500, textTransform: "none" }}>
                        Datos verificados in situ con partes de asistencia
                    </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12, marginBottom: 14 }}>
                    
                    {/* Inicial e Intermedio */}
                    <div style={{
                        background: C.white, border: `1px solid ${C.g200}`, borderRadius: 8, padding: 14,
                        boxShadow: "0 1px 3px rgba(15,23,42,0.04)"
                    }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.navy4, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                            Inicial e Intermedio
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: C.g600 }}>Matriculados:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.g900, fontSize: "0.95rem" }}>
                                {ceba?.matriculadosInicialIntermedio2026 ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: C.g600 }}>Asistentes:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.greenText, fontSize: "0.95rem" }}>
                                {ceba?.asistentesInicialIntermedio2026 ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `1px dashed ${C.g200}`, paddingTop: 6, marginTop: 4 }}>
                            <span style={{ fontSize: "0.7rem", color: C.g500 }}>Secciones:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: C.g700, fontSize: "0.82rem" }}>
                                {ceba?.seccionesInicialIntermedio2026 ?? 0}
                            </span>
                        </div>
                    </div>

                    {/* Ciclo Avanzado */}
                    <div style={{
                        background: C.white, border: `1px solid ${C.g200}`, borderRadius: 8, padding: 14,
                        boxShadow: "0 1px 3px rgba(15,23,42,0.04)"
                    }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.navy4, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                            Ciclo Avanzado
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: C.g600 }}>Matriculados:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.g900, fontSize: "0.95rem" }}>
                                {ceba?.matriculadosAvanzado2026 ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: C.g600 }}>Asistentes:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.greenText, fontSize: "0.95rem" }}>
                                {ceba?.asistentesAvanzado2026 ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `1px dashed ${C.g200}`, paddingTop: 6, marginTop: 4 }}>
                            <span style={{ fontSize: "0.7rem", color: C.g500 }}>Secciones:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: C.g700, fontSize: "0.82rem" }}>
                                {ceba?.seccionesAvanzado2026 ?? 0}
                            </span>
                        </div>
                    </div>

                    {/* Total y Asistencia */}
                    <div style={{
                        background: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
                        border: "1px solid #86EFAC",
                        borderRadius: 8,
                        padding: 14,
                        boxShadow: "0 1px 4px rgba(21,128,61,0.08)"
                    }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 800, color: "#166534", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
                            Total Consolidado
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: "#166534" }}>Total Matrícula:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, color: "#14532D", fontSize: "1rem" }}>
                                {ceba?.matriculados2026Total ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                            <span style={{ fontSize: "0.74rem", color: "#166534" }}>Total Asistentes:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, color: "#15803D", fontSize: "1rem" }}>
                                {ceba?.asistentes2026Total ?? 0}
                            </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #BBF7D0", paddingTop: 6, marginTop: 6 }}>
                            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#14532D" }}>Asistencia Efectiva:</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, color: colorAsistencia, fontSize: "1.1rem" }}>
                                {pctAsistencia != null ? `${pctAsistencia}%` : "—"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Barra de progreso de asistencia */}
                {pctAsistencia != null && (
                    <div style={{ background: C.g100, borderRadius: 20, height: 10, width: "100%", overflow: "hidden", position: "relative" }}>
                        <div style={{
                            width: `${Math.min(100, pctAsistencia)}%`,
                            height: "100%",
                            background: pctAsistencia >= 90 ? "linear-gradient(90deg, #22C55E, #15803D)" : (pctAsistencia >= 75 ? "linear-gradient(90deg, #3B82F6, #1D4ED8)" : "linear-gradient(90deg, #F59E0B, #B45309)"),
                            borderRadius: 20,
                            transition: "width 0.6s ease"
                        }} />
                    </div>
                )}
            </div>

            {/* ── SECCIÓN 2: CUMPLIMIENTO DE CONDICIONES OPERATIVAS (42 ÍTEMS) ── */}
            <div>
                <div style={{
                    fontSize: "0.74rem", fontWeight: 700, color: C.navy1, textTransform: "uppercase",
                    letterSpacing: "0.06em", paddingBottom: 6, marginBottom: 12,
                    borderBottom: `2px solid ${C.g100}`, display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                    <span>2. Evaluación de Condiciones Operativas y Gestión Escolar</span>
                    <span style={{ fontSize: "0.7rem", color: C.g500, fontWeight: 500, textTransform: "none" }}>
                        42 Aspectos oficiales verificados
                    </span>
                </div>

                {/* KPIs de Cumplimiento */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginBottom: 16 }}>
                    
                    {/* % Cumplimiento */}
                    <div style={{
                        background: "linear-gradient(135deg, #1E3A8A 0%, #172554 100%)",
                        borderRadius: 8, padding: "12px 10px", textAlign: "center", color: C.white,
                        boxShadow: "0 2px 8px rgba(30, 58, 138, 0.2)"
                    }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.45rem", fontWeight: 800, color: "#60A5FA" }}>
                            {pctCumplimiento}%
                        </div>
                        <div style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#DBEAFE" }}>
                            Cumplimiento
                        </div>
                    </div>

                    {/* Conformes (Sí) */}
                    <div style={{
                        background: C.greenBg, border: `1px solid ${C.greenBorder}`, borderRadius: 8,
                        padding: "12px 10px", textAlign: "center"
                    }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.45rem", fontWeight: 800, color: C.greenText }}>
                            {resumen.conformes ?? 0}
                        </div>
                        <div style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: C.greenText }}>
                            ✓ Conformes (Sí)
                        </div>
                    </div>

                    {/* No Conformes (No) */}
                    <div style={{
                        background: C.redBg, border: `1px solid ${C.redBorder}`, borderRadius: 8,
                        padding: "12px 10px", textAlign: "center"
                    }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.45rem", fontWeight: 800, color: C.redText }}>
                            {resumen.noConformes ?? 0}
                        </div>
                        <div style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: C.redText }}>
                            ✗ Por Mejorar (No)
                        </div>
                    </div>

                    {/* No Corresponde */}
                    <div style={{
                        background: C.slateBg, border: `1px solid ${C.slateBorder}`, borderRadius: 8,
                        padding: "12px 10px", textAlign: "center"
                    }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.45rem", fontWeight: 800, color: C.slateText }}>
                            {resumen.noCorresponde ?? 0}
                        </div>
                        <div style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: C.slateText }}>
                            No Corresponde
                        </div>
                    </div>

                    {/* Sin Marcar (si hay) */}
                    {(resumen.sinMarcar || 0) > 0 && (
                        <div style={{
                            background: C.amberBg, border: `1px solid ${C.amberBorder}`, borderRadius: 8,
                            padding: "12px 10px", textAlign: "center"
                        }}>
                            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "1.45rem", fontWeight: 800, color: C.amberText }}>
                                {resumen.sinMarcar}
                            </div>
                            <div style={{ fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: C.amberText }}>
                                Sin Marcar
                            </div>
                        </div>
                    )}
                </div>

                {/* Filtros de la Matriz */}
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ flex: "1 1 240px", minWidth: 200 }}>
                        <input
                            type="text"
                            placeholder="Buscar en preguntas o secciones oficiales..."
                            value={busquedaTexto}
                            onChange={(e) => setBusquedaTexto(e.target.value)}
                            style={{
                                width: "100%", padding: "7px 12px", borderRadius: 6,
                                border: `1px solid ${C.g300}`, fontSize: "0.78rem",
                                fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box"
                            }}
                        />
                    </div>

                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {[
                            { id: "TODOS", label: `Todos (${itemsDetalle.length})` },
                            { id: "SI", label: `Sí (${resumen.conformes ?? 0})` },
                            { id: "NO", label: `No (${resumen.noConformes ?? 0})` },
                            { id: "NC", label: `N/C (${resumen.noCorresponde ?? 0})` },
                        ].map((btn) => {
                            const activo = filtroRespuesta === btn.id;
                            return (
                                <button
                                    key={btn.id}
                                    type="button"
                                    onClick={() => setFiltroRespuesta(btn.id)}
                                    style={{
                                        padding: "6px 12px", borderRadius: 6, fontSize: "0.72rem", fontWeight: activo ? 700 : 500,
                                        border: activo ? `1px solid ${C.navy4}` : `1px solid ${C.g200}`,
                                        background: activo ? C.navy4 : C.g50,
                                        color: activo ? C.white : C.g600,
                                        cursor: "pointer", transition: "all 0.15s ease"
                                    }}
                                >
                                    {btn.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Listado agrupado por Secciones */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {seccionesAgrupadas.map(([seccionNombre, items]) => (
                        <div key={seccionNombre} style={{
                            background: C.white,
                            border: `1px solid ${C.g200}`,
                            borderRadius: 8,
                            overflow: "hidden",
                            boxShadow: "0 1px 3px rgba(15,23,42,0.03)"
                        }}>
                            {/* Cabecera de Sección */}
                            <div style={{
                                background: C.g50,
                                padding: "8px 14px",
                                borderBottom: `1px solid ${C.g200}`,
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center"
                            }}>
                                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: C.navy3 }}>
                                    {seccionNombre}
                                </span>
                                <span style={{
                                    fontSize: "0.68rem", fontWeight: 700, color: C.g500,
                                    fontFamily: "'JetBrains Mono', monospace"
                                }}>
                                    {items.length} {items.length === 1 ? "ítem" : "ítems"}
                                </span>
                            </div>

                            {/* Tabla de Preguntas */}
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                {items.map((it, idx) => {
                                    const resp = it.respuesta;
                                    let badgeStyle = { bg: C.slateBg, color: C.slateText, border: C.slateBorder, label: "No corresponde", icon: "—" };
                                    if (resp === "Sí") {
                                        badgeStyle = { bg: C.greenBg, color: C.greenText, border: C.greenBorder, label: "SÍ (Conforme)", icon: "✓" };
                                    } else if (resp === "No") {
                                        badgeStyle = { bg: C.redBg, color: C.redText, border: C.redBorder, label: "NO (Por Mejorar)", icon: "✗" };
                                    } else if (resp === "Sin marcar" || resp === null) {
                                        badgeStyle = { bg: C.amberBg, color: C.amberText, border: C.amberBorder, label: "Sin marcar", icon: "!" };
                                    }

                                    return (
                                        <div key={it.id || idx} style={{
                                            padding: "10px 14px",
                                            borderBottom: idx < items.length - 1 ? `1px solid ${C.g100}` : "none",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 12,
                                            justifyContent: "space-between"
                                        }}>
                                            <div style={{ display: "flex", alignItems: "flex-start", gap: 10, flex: 1 }}>
                                                <span style={{
                                                    fontSize: "0.72rem", fontWeight: 800, padding: "2px 6px", borderRadius: 4,
                                                    background: C.g100, color: C.navy4, border: `1px solid ${C.g300}`,
                                                    fontFamily: "'JetBrains Mono', monospace", flexShrink: 0
                                                }}>
                                                    {String(it.num).padStart(2, "0")}
                                                </span>
                                                <span style={{ fontSize: "0.78rem", color: C.g800, lineHeight: 1.45 }}>
                                                    {it.pregunta}
                                                </span>
                                            </div>

                                            <div style={{ flexShrink: 0 }}>
                                                <span style={{
                                                    fontSize: "0.68rem", fontWeight: 700, padding: "4px 9px", borderRadius: 5,
                                                    background: badgeStyle.bg, color: badgeStyle.color, border: `1px solid ${badgeStyle.border}`,
                                                    display: "inline-flex", alignItems: "center", gap: 4,
                                                    fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.02em", whiteSpace: "nowrap"
                                                }}>
                                                    <span>{badgeStyle.icon}</span>
                                                    <span>{badgeStyle.label}</span>
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}

                    {seccionesAgrupadas.length === 0 && (
                        <div style={{ textAlign: "center", padding: 24, color: C.g500, fontSize: "0.82rem", background: C.g50, borderRadius: 8 }}>
                            No hay aspectos que coincidan con el filtro seleccionado.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
