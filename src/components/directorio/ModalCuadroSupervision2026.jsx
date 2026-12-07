import React, { useState, useMemo } from "react";
import * as XLSX from "xlsx";

const C = {
    navy1: "#0C1929", navy2: "#122240", navy3: "#1B3A5C", navy4: "#1E4D7B", navy5: "#2563A0",
    greenText: "#15803D", greenBg: "#DCFCE7", greenBorder: "#86EFAC",
    redText: "#B91C1C", redBg: "#FEE2E2", redBorder: "#FCA5A5",
    amberText: "#B45309", amberBg: "#FEF3C7", amberBorder: "#FDE68A",
    slateText: "#475569", slateBg: "#F1F5F9", slateBorder: "#CBD5E1",
    g900: "#0F172A", g800: "#1E293B", g700: "#334155", g600: "#475569",
    g500: "#64748B", g400: "#94A3B8", g300: "#CBD5E1", g200: "#E2E8F0",
    g100: "#F1F5F9", g50: "#F8FAFC", white: "#FFFFFF"
};

export default function ModalCuadroSupervision2026({ cebas = [], isOpen, onClose, onSelectCeba }) {
    const [ordenarPor, setOrdenarPor] = useState("cumplimiento"); // "cumplimiento", "asistencia", "nombre", "rei"
    const [filtroRei, setFiltroRei] = useState("todos");
    const [busqueda, setBusqueda] = useState("");

    const cebasSupervisados = useMemo(() => {
        return cebas.filter(c => c.supervision2026 || c.cumplimientoSupervision2026 != null);
    }, [cebas]);

    const reisDisponibles = useMemo(() => {
        const s = new Set(cebasSupervisados.map(c => c.rei).filter(Boolean));
        return [...s].sort((a, b) => Number(a) - Number(b));
    }, [cebasSupervisados]);

    const cebasFiltrados = useMemo(() => {
        return [...cebasSupervisados]
            .filter(c => {
                if (filtroRei !== "todos" && c.rei !== filtroRei) return false;
                if (busqueda.trim()) {
                    const q = busqueda.toLowerCase();
                    const match = (c.nombre || "").toLowerCase().includes(q) ||
                                  (c.directorNombreCompleto || "").toLowerCase().includes(q) ||
                                  (c.nombres || "").toLowerCase().includes(q) ||
                                  (c.apellidoPaterno || "").toLowerCase().includes(q) ||
                                  (c.id || "").includes(q);
                    if (!match) return false;
                }
                return true;
            })
            .sort((a, b) => {
                if (ordenarPor === "cumplimiento") {
                    return (b.cumplimientoSupervision2026 || 0) - (a.cumplimientoSupervision2026 || 0);
                }
                if (ordenarPor === "asistencia") {
                    return (b.porcentajeAsistencia2026 || 0) - (a.porcentajeAsistencia2026 || 0);
                }
                if (ordenarPor === "rei") {
                    return (Number(a.rei) || 99) - (Number(b.rei) || 99);
                }
                return (a.nombre || "").localeCompare(b.nombre || "");
            });
    }, [cebasSupervisados, filtroRei, busqueda, ordenarPor]);

    // Resumen Global
    const globalStats = useMemo(() => {
        const total = cebasSupervisados.length;
        const totalMat = cebasSupervisados.reduce((s, c) => s + (c.matriculados2026Total || 0), 0);
        const totalAsis = cebasSupervisados.reduce((s, c) => s + (c.asistentes2026Total || 0), 0);
        const pctAsis = totalMat > 0 ? Number(((totalAsis / totalMat) * 100).toFixed(1)) : 0;
        const sumCumpl = cebasSupervisados.reduce((s, c) => s + (c.cumplimientoSupervision2026 || 0), 0);
        const promCumpl = total > 0 ? Number((sumCumpl / total).toFixed(1)) : 0;

        return { total, totalMat, totalAsis, pctAsis, promCumpl };
    }, [cebasSupervisados]);

    const exportarExcel = () => {
        const rows = cebasFiltrados.map((c, i) => ({
            "N.°": i + 1,
            "CÓDIGO MODULAR": c.id,
            "INSTITUCIÓN EDUCATIVA (CEBA)": c.nombre,
            "REI": c.rei || "—",
            "DIRECTOR(A)": [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(" "),
            "DNI DIRECTOR": c.dni || "",
            "CONDICIÓN": c.condicionDirector || "",
            "FECHA VISITA": c.fechaVisitaSupervision || "",
            "HORA VISITA": c.horaVisitaSupervision || "",
            "ESPECIALISTA MONITOR": c.monitorSupervision || "",
            "MATRÍCULA INICIAL/INTERM.": c.matriculadosInicialIntermedio2026 ?? 0,
            "ASISTENCIA INICIAL/INTERM.": c.asistentesInicialIntermedio2026 ?? 0,
            "MATRÍCULA AVANZADO": c.matriculadosAvanzado2026 ?? 0,
            "ASISTENCIA AVANZADO": c.asistentesAvanzado2026 ?? 0,
            "TOTAL MATRÍCULA 2026": c.matriculados2026Total ?? 0,
            "TOTAL ASISTENTES 2026": c.asistentes2026Total ?? 0,
            "% ASISTENCIA": `${c.porcentajeAsistencia2026 ?? 0}%`,
            "CONFORMES (SÍ)": c.conformesSupervision2026 ?? 0,
            "NO CONFORMES (NO)": c.noConformesSupervision2026 ?? 0,
            "NO CORRESPONDE": c.noCorrespondeSupervision2026 ?? 0,
            "% CUMPLIMIENTO": `${c.cumplimientoSupervision2026 ?? 0}%`
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, "Supervision_2026_EBA");
        XLSX.writeFile(wb, `Consolidado_Supervision_2026_CEBA_UGEL03_${new Date().toISOString().split("T")[0]}.xlsx`);
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(12,25,41,0.7)", zIndex: 110,
            display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
            backdropFilter: "blur(4px)", animation: "fadeIn 0.2s ease"
        }}>
            <div style={{
                background: C.white, borderRadius: 12, width: "100%", maxWidth: 1100,
                maxHeight: "92vh", display: "flex", flexDirection: "column",
                boxShadow: "0 20px 40px rgba(12,25,41,0.25)", overflow: "hidden"
            }}>
                {/* Header */}
                <div style={{
                    padding: "18px 24px", background: "linear-gradient(135deg, #0C1929 0%, #1B3A5C 100%)",
                    color: C.white, display: "flex", justifyContent: "space-between", alignItems: "center"
                }}>
                    <div>
                        <div style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#93C5FD", marginBottom: 2 }}>
                            AGEBATP — UGEL 03
                        </div>
                        <h3 style={{ margin: 0, fontSize: "1.25rem", fontFamily: "'DM Serif Display', serif" }}>
                            Consolidado General de Supervisión 2026 (Semestre II) — 17 CEBAs
                        </h3>
                    </div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <button
                            onClick={exportarExcel}
                            style={{
                                padding: "7px 14px", borderRadius: 6, border: "1px solid #10B981",
                                background: "#059669", color: C.white, fontSize: "0.75rem", fontWeight: 700,
                                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                                fontFamily: "'DM Sans', sans-serif"
                            }}
                        >
                            <span>Descargar Excel (.xlsx)</span>
                        </button>
                        <button
                            onClick={onClose}
                            style={{ background: "none", border: "none", color: "#CBD5E1", fontSize: "1.6rem", cursor: "pointer", padding: "0 6px", lineHeight: 1 }}
                        >
                            &times;
                        </button>
                    </div>
                </div>

                {/* Banner de KPIs Consolidados */}
                <div style={{
                    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12, padding: "14px 24px", background: C.g50, borderBottom: `1px solid ${C.g200}`
                }}>
                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>CEBAs Supervisados</div>
                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: C.navy1, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.total} / 17</div>
                    </div>
                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>Matrícula 2026 Total</div>
                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: C.navy4, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.totalMat.toLocaleString("es-PE")}</div>
                    </div>
                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>Asistencia Efectiva</div>
                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: C.greenText, fontFamily: "'JetBrains Mono', monospace" }}>
                            {globalStats.totalAsis.toLocaleString("es-PE")} ({globalStats.pctAsis}%)
                        </div>
                    </div>
                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.65rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>Promedio Cumplimiento</div>
                        <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#2563EB", fontFamily: "'JetBrains Mono', monospace" }}>
                            {globalStats.promCumpl}%
                        </div>
                    </div>
                </div>

                {/* Filtros y Controles */}
                <div style={{ padding: "12px 24px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", borderBottom: `1px solid ${C.g200}` }}>
                    <input
                        type="text"
                        placeholder="Buscar por CEBA o Director..."
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                        style={{
                            padding: "6px 12px", borderRadius: 6, border: `1px solid ${C.g300}`,
                            fontSize: "0.78rem", minWidth: 220, fontFamily: "'DM Sans', sans-serif"
                        }}
                    />
                    <select
                        value={filtroRei}
                        onChange={e => setFiltroRei(e.target.value)}
                        style={{ padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.g300}`, fontSize: "0.78rem", fontFamily: "'DM Sans', sans-serif" }}
                    >
                        <option value="todos">Todas las REI</option>
                        {reisDisponibles.map(r => <option key={r} value={r}>REI {r}</option>)}
                    </select>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
                        <span style={{ fontSize: "0.72rem", color: C.g500, fontWeight: 600 }}>Ordenar por:</span>
                        {[
                            { id: "cumplimiento", label: "% Cumplimiento" },
                            { id: "asistencia", label: "% Asistencia" },
                            { id: "rei", label: "REI" },
                            { id: "nombre", label: "Nombre" }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => setOrdenarPor(opt.id)}
                                style={{
                                    padding: "4px 10px", borderRadius: 5, fontSize: "0.7rem", fontWeight: ordenarPor === opt.id ? 700 : 500,
                                    border: ordenarPor === opt.id ? `1px solid ${C.navy4}` : `1px solid ${C.g200}`,
                                    background: ordenarPor === opt.id ? C.navy4 : C.g50,
                                    color: ordenarPor === opt.id ? C.white : C.g600,
                                    cursor: "pointer"
                                }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tabla de Resultados */}
                <div style={{ flex: 1, overflowY: "auto", padding: "0 24px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem", fontFamily: "'DM Sans', sans-serif" }}>
                        <thead>
                            <tr style={{ background: C.g50, borderBottom: `2px solid ${C.g200}`, color: C.g600, textAlign: "left", position: "sticky", top: 0 }}>
                                <th style={{ padding: "10px 8px", width: 36 }}>#</th>
                                <th style={{ padding: "10px 8px" }}>CEBA</th>
                                <th style={{ padding: "10px 8px", width: 60 }}>REI</th>
                                <th style={{ padding: "10px 8px" }}>Director(a)</th>
                                <th style={{ padding: "10px 8px", textAlign: "right" }}>Matrícula</th>
                                <th style={{ padding: "10px 8px", textAlign: "right" }}>Asistencia</th>
                                <th style={{ padding: "10px 8px", textAlign: "center", width: 90 }}>% Asist.</th>
                                <th style={{ padding: "10px 8px", textAlign: "center", width: 140 }}>Cumplimiento (42)</th>
                                <th style={{ padding: "10px 8px", textAlign: "center", width: 90 }}>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cebasFiltrados.map((c, idx) => {
                                const dirNom = [c.nombres, c.apellidoPaterno].filter(Boolean).join(" ") || "Director registrado";
                                const pctAsis = c.porcentajeAsistencia2026 ?? 0;
                                const pctCumpl = c.cumplimientoSupervision2026 ?? 0;

                                return (
                                    <tr key={c.id || idx} style={{ borderBottom: `1px solid ${C.g100}`, transition: "background 0.15s" }}>
                                        <td style={{ padding: "10px 8px", fontWeight: 700, color: C.g400, fontFamily: "'JetBrains Mono', monospace" }}>
                                            {idx + 1}
                                        </td>
                                        <td style={{ padding: "10px 8px", fontWeight: 700, color: C.navy1 }}>
                                            <div>{c.nombre}</div>
                                            <div style={{ fontSize: "0.68rem", color: C.g400, fontWeight: 500, fontFamily: "'JetBrains Mono', monospace" }}>
                                                Cód: {c.id}
                                            </div>
                                        </td>
                                        <td style={{ padding: "10px 8px" }}>
                                            {c.rei ? (
                                                <span style={{ fontSize: "0.68rem", fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: "#EEF2FF", color: "#4338CA", border: "1px solid #C7D2FE", fontFamily: "'JetBrains Mono', monospace" }}>
                                                    REI {c.rei}
                                                </span>
                                            ) : "—"}
                                        </td>
                                        <td style={{ padding: "10px 8px" }}>
                                            <div style={{ fontWeight: 600, color: C.g800 }}>{dirNom}</div>
                                            <div style={{ fontSize: "0.68rem", color: C.g500 }}>{c.condicionDirector || "—"}</div>
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.navy3 }}>
                                            {c.matriculados2026Total?.toLocaleString("es-PE") ?? "—"}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.greenText }}>
                                            {c.asistentes2026Total?.toLocaleString("es-PE") ?? "—"}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center" }}>
                                            <span style={{
                                                fontSize: "0.72rem", fontWeight: 800, padding: "2px 8px", borderRadius: 10,
                                                background: pctAsis >= 90 ? C.greenBg : (pctAsis >= 75 ? "#EFF6FF" : C.amberBg),
                                                color: pctAsis >= 90 ? C.greenText : (pctAsis >= 75 ? C.navy5 : C.amberText),
                                                fontFamily: "'JetBrains Mono', monospace"
                                            }}>
                                                {pctAsis}%
                                            </span>
                                        </td>
                                        <td style={{ padding: "10px 8px" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", fontWeight: 700, marginBottom: 3 }}>
                                                <span style={{ color: C.navy3 }}>{pctCumpl}%</span>
                                                <span style={{ color: C.g400 }}>{c.conformesSupervision2026 ?? 0} Sí / {c.noConformesSupervision2026 ?? 0} No</span>
                                            </div>
                                            <div style={{ background: C.g200, height: 6, borderRadius: 3, overflow: "hidden" }}>
                                                <div style={{
                                                    width: `${Math.min(100, pctCumpl)}%`, height: "100%",
                                                    background: pctCumpl >= 85 ? C.greenText : (pctCumpl >= 70 ? C.navy4 : C.amberText)
                                                }} />
                                            </div>
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center" }}>
                                            <button
                                                onClick={() => { onClose(); onSelectCeba(c); }}
                                                style={{
                                                    padding: "5px 10px", borderRadius: 5, border: `1px solid ${C.navy4}`,
                                                    background: C.white, color: C.navy4, fontSize: "0.7rem", fontWeight: 700,
                                                    cursor: "pointer", transition: "all 0.15s ease"
                                                }}
                                                onMouseEnter={e => { e.currentTarget.style.background = C.navy4; e.currentTarget.style.color = C.white; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = C.white; e.currentTarget.style.color = C.navy4; }}
                                            >
                                                Ver Ficha
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Footer */}
                <div style={{ padding: "14px 24px", background: C.g50, borderTop: `1px solid ${C.g200}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.74rem", color: C.g500 }}>
                        Mostrando {cebasFiltrados.length} de {cebasSupervisados.length} CEBAs evaluados in situ.
                    </span>
                    <button
                        onClick={onClose}
                        style={{
                            padding: "6px 18px", borderRadius: 6, border: `1px solid ${C.g300}`,
                            background: C.white, color: C.g700, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer"
                        }}
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
