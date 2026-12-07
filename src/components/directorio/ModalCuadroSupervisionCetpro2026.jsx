import React, { useState, useMemo } from "react";
import * as XLSX from "xlsx";

const C = {
    navy1: "#0C1929", navy2: "#122240", navy3: "#1B3A5C", navy4: "#1E4D7B", navy5: "#2563A0",
    greenText: "#15803D", greenBg: "#DCFCE7", greenBorder: "#86EFAC",
    redText: "#B91C1C", redBg: "#FEE2E2", redBorder: "#FCA5A5",
    amberText: "#B45309", amberBg: "#FEF3C7", amberBorder: "#FDE68A",
    blueText: "#1E40AF", blueBg: "#EFF6FF", blueBorder: "#BFDBFE",
    slateText: "#475569", slateBg: "#F1F5F9", slateBorder: "#CBD5E1",
    g900: "#0F172A", g800: "#1E293B", g700: "#334155", g600: "#475569",
    g500: "#64748B", g400: "#94A3B8", g300: "#CBD5E1", g200: "#E2E8F0",
    g100: "#F1F5F9", g50: "#F8FAFC", white: "#FFFFFF"
};

export default function ModalCuadroSupervisionCetpro2026({ cetpros = [], isOpen, onClose, onSelectCetpro }) {
    const [ordenarPor, setOrdenarPor] = useState("cumplimiento"); // "cumplimiento", "matricula_ii", "matricula_total", "nombre", "rei"
    const [filtroRei, setFiltroRei] = useState("todos");
    const [busqueda, setBusqueda] = useState("");

    const cetprosSupervisados = useMemo(() => {
        return cetpros.filter(c => c.supervision2026 || c.cumplimientoSupervision2026 != null);
    }, [cetpros]);

    const reisDisponibles = useMemo(() => {
        const s = new Set(cetprosSupervisados.map(c => c.rei).filter(Boolean));
        return [...s].sort((a, b) => Number(a) - Number(b));
    }, [cetprosSupervisados]);

    const cetprosFiltrados = useMemo(() => {
        return [...cetprosSupervisados]
            .filter(c => {
                if (filtroRei !== "todos" && c.rei !== filtroRei) return false;
                if (busqueda.trim()) {
                    const q = busqueda.toLowerCase();
                    const match = (c.nombre || "").toLowerCase().includes(q) ||
                                  (c.directorNombreCompleto || "").toLowerCase().includes(q) ||
                                  (c.nombres || "").toLowerCase().includes(q) ||
                                  (c.apellidoPaterno || "").toLowerCase().includes(q) ||
                                  (c.monitorSupervision || "").toLowerCase().includes(q) ||
                                  (c.codigoModular || c.id || "").includes(q);
                    if (!match) return false;
                }
                return true;
            })
            .sort((a, b) => {
                if (ordenarPor === "cumplimiento") {
                    return (b.cumplimientoSupervision2026 || 0) - (a.cumplimientoSupervision2026 || 0);
                }
                if (ordenarPor === "matricula_ii") {
                    return (b.matriculados2026_II || 0) - (a.matriculados2026_II || 0);
                }
                if (ordenarPor === "matricula_total") {
                    return (b.matriculados2026Total || 0) - (a.matriculados2026Total || 0);
                }
                if (ordenarPor === "rei") {
                    return (Number(a.rei) || 99) - (Number(b.rei) || 99);
                }
                return (a.nombre || "").localeCompare(b.nombre || "");
            });
    }, [cetprosSupervisados, filtroRei, busqueda, ordenarPor]);

    // Resumen Global
    const globalStats = useMemo(() => {
        const total = cetprosSupervisados.length;
        const totalMatI = cetprosSupervisados.reduce((s, c) => s + (c.matriculados2026_I || 0), 0);
        const totalMatII = cetprosSupervisados.reduce((s, c) => s + (c.matriculados2026_II || 0), 0);
        const totalMatAnual = cetprosSupervisados.reduce((s, c) => s + (c.matriculados2026Total || 0), 0);
        const totalAulas = cetprosSupervisados.reduce((s, c) => s + (c.aulasSupervision || 0), 0);
        const sumCumpl = cetprosSupervisados.reduce((s, c) => s + (c.cumplimientoSupervision2026 || 0), 0);
        const promCumpl = total > 0 ? Number((sumCumpl / total).toFixed(1)) : 0;

        return { total, totalMatI, totalMatII, totalMatAnual, totalAulas, promCumpl };
    }, [cetprosSupervisados]);

    const exportarExcel = () => {
        const rows = cetprosFiltrados.map((c, i) => ({
            "N.°": i + 1,
            "CÓDIGO MODULAR": c.codigoModular || c.id,
            "INSTITUCIÓN EDUCATIVA (CETPRO)": c.nombre,
            "REI": c.rei ? `REI ${c.rei}` : "—",
            "DIRECTOR(A)": [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(" "),
            "DNI DIRECTOR": c.dni || "",
            "CONDICIÓN": c.condicionDirector || "DESIGNADO",
            "FECHA VISITA": c.fechaVisitaSupervision || "",
            "HORA VISITA": c.horaVisitaSupervision || "",
            "ESPECIALISTA MONITOR": c.monitorSupervision || "",
            "MATRÍCULA 2026-I": c.matriculados2026_I ?? 0,
            "MATRÍCULA 2026-II": c.matriculados2026_II ?? 0,
            "TOTAL MATRÍCULA ANUAL 2026": c.matriculados2026Total ?? 0,
            "AULAS / TALLERES FÍSICOS": c.aulasSupervision ?? 0,
            "CONFORMES (SÍ)": c.conformesSupervision2026 ?? 0,
            "NO CONFORMES (NO)": c.noConformesSupervision2026 ?? 0,
            "NO CORRESPONDE (N.C.)": c.noCorrespondeSupervision2026 ?? 0,
            "TOTAL ÍTEMS APLICABLES": (c.conformesSupervision2026 ?? 0) + (c.noConformesSupervision2026 ?? 0),
            "% CUMPLIMIENTO": `${c.cumplimientoSupervision2026 ?? 0}%`
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, "Supervision_2026_ETP");
        XLSX.writeFile(wb, `Consolidado_Supervision_2026_CETPRO_UGEL03_${new Date().toISOString().split("T")[0]}.xlsx`);
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: "fixed", inset: 0,
            background: "rgba(12, 25, 41, 0.75)",
            backdropFilter: "blur(4px)",
            zIndex: 150,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 16,
            animation: "fadeIn 0.2s ease"
        }} onClick={onClose}>
            <div style={{
                background: C.white,
                borderRadius: 12,
                width: "100%", maxWidth: 1240, maxHeight: "92vh",
                display: "flex", flexDirection: "column",
                boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
                overflow: "hidden"
            }} onClick={e => e.stopPropagation()}>

                {/* ── HEADER ── */}
                <div style={{
                    padding: "20px 24px",
                    background: "linear-gradient(135deg, #0C1929 0%, #1B3A5C 100%)",
                    color: C.white,
                    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                    flexWrap: "wrap", gap: 14
                }}>
                    <div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                            <span style={{
                                background: "rgba(255,255,255,0.15)",
                                border: "1px solid rgba(255,255,255,0.3)",
                                fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: 4, letterSpacing: "0.05em"
                            }}>
                                ETP • SEGUNDO SEMESTRE 2026
                            </span>
                            <span style={{ fontSize: "0.75rem", color: "#93C5FD" }}>
                                16 CETPROs Supervisados en Lima Metropolitana
                            </span>
                        </div>
                        <h2 style={{ margin: 0, fontSize: "1.35rem", fontFamily: "'DM Serif Display', serif", color: C.white }}>
                            Cuadro General de Supervisión y Matrícula CETPRO 2026
                        </h2>
                    </div>

                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <button onClick={exportarExcel} style={{
                            background: C.greenText, color: C.white,
                            border: "none", borderRadius: 6,
                            padding: "8px 16px", fontSize: "0.82rem", fontWeight: 700,
                            cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                            boxShadow: "0 2px 6px rgba(0,0,0,0.2)"
                        }}>
                            📥 Exportar Excel
                        </button>
                        <button onClick={onClose} style={{
                            background: "rgba(255,255,255,0.15)", border: "none", color: C.white,
                            width: 32, height: 32, borderRadius: 6, cursor: "pointer",
                            fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center"
                        }}>
                            ✕
                        </button>
                    </div>
                </div>

                {/* ── KPIS RESUMEN GLOBAL ── */}
                <div style={{
                    padding: "16px 24px",
                    background: C.g50,
                    borderBottom: `1px solid ${C.g200}`,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                    gap: 12
                }}>
                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>CETPROs Auditados</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: C.navy3, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.total}</div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>100% de la meta programada</div>
                    </div>

                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.navy4, textTransform: "uppercase" }}>Matrícula 2026-I</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: C.navy4, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.totalMatI.toLocaleString("es-PE")}</div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>Estudiantes primer semestre</div>
                    </div>

                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.blueBorder}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.blueText, textTransform: "uppercase" }}>Matrícula 2026-II</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: C.blueText, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.totalMatII.toLocaleString("es-PE")}</div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>Periodo auditado in situ</div>
                    </div>

                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.greenBorder}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.greenText, textTransform: "uppercase" }}>Total Anual 2026</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: C.greenText, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.totalMatAnual.toLocaleString("es-PE")}</div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>Suma anual de estudiantes</div>
                    </div>

                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.amberBorder}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.amberText, textTransform: "uppercase" }}>Talleres / Aulas Físicas</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: C.amberText, fontFamily: "'JetBrains Mono', monospace" }}>{globalStats.totalAulas}</div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>Espacios técnicos verificados</div>
                    </div>

                    <div style={{ background: C.white, padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.g200}` }}>
                        <div style={{ fontSize: "0.68rem", fontWeight: 700, color: C.g500, textTransform: "uppercase" }}>Promedio Cumplimiento</div>
                        <div style={{ fontSize: "1.35rem", fontWeight: 700, color: globalStats.promCumpl >= 85 ? C.greenText : C.navy4, fontFamily: "'JetBrains Mono', monospace" }}>
                            {globalStats.promCumpl}%
                        </div>
                        <div style={{ fontSize: "0.7rem", color: C.g500 }}>De 38 condiciones evaluadas</div>
                    </div>
                </div>

                {/* ── BARRA DE FILTROS ── */}
                <div style={{
                    padding: "12px 24px",
                    display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap",
                    borderBottom: `1px solid ${C.g200}`, background: C.white
                }}>
                    <input
                        placeholder="Buscar por CETPRO, director, monitor o código modular..."
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                        style={{
                            padding: "8px 14px", borderRadius: 6, border: `1px solid ${C.g300}`,
                            fontSize: "0.82rem", flex: "1 1 280px", maxWidth: 420, outline: "none",
                            fontFamily: "'DM Sans', sans-serif"
                        }}
                    />

                    <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: "0.8rem", color: C.g600 }}>
                        <span style={{ fontWeight: 600 }}>REI:</span>
                        <select
                            value={filtroRei}
                            onChange={e => setFiltroRei(e.target.value)}
                            style={{
                                padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.g300}`,
                                fontSize: "0.8rem", outline: "none", background: C.white
                            }}
                        >
                            <option value="todos">Todas las Redes</option>
                            {reisDisponibles.map(r => (
                                <option key={r} value={r}>REI {r}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: "0.8rem", color: C.g600 }}>
                        <span style={{ fontWeight: 600 }}>Ordenar por:</span>
                        <select
                            value={ordenarPor}
                            onChange={e => setOrdenarPor(e.target.value)}
                            style={{
                                padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.g300}`,
                                fontSize: "0.8rem", outline: "none", background: C.white
                            }}
                        >
                            <option value="cumplimiento">% Cumplimiento (Mayor a menor)</option>
                            <option value="matricula_total">Matrícula Total Anual</option>
                            <option value="matricula_ii">Matrícula 2026-II</option>
                            <option value="nombre">Nombre CETPRO (A-Z)</option>
                            <option value="rei">Red Educativa (REI)</option>
                        </select>
                    </div>

                    <div style={{ marginLeft: "auto", fontSize: "0.78rem", color: C.g500 }}>
                        Mostrando <b>{cetprosFiltrados.length}</b> de <b>{cetprosSupervisados.length}</b> CETPROs
                    </div>
                </div>

                {/* ── TABLA DE DATOS ── */}
                <div style={{ flex: 1, overflowY: "auto", padding: "0 24px 20px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem", textAlign: "left", marginTop: 12 }}>
                        <thead>
                            <tr style={{
                                background: C.slateBg, color: C.g700,
                                fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.04em",
                                borderBottom: `2px solid ${C.g300}`, position: "sticky", top: 0, zIndex: 5
                            }}>
                                <th style={{ padding: "10px 8px", width: 36, textAlign: "center" }}>N.°</th>
                                <th style={{ padding: "10px 12px" }}>CETPRO / Modular</th>
                                <th style={{ padding: "10px 8px", textAlign: "center", width: 70 }}>REI</th>
                                <th style={{ padding: "10px 12px" }}>Director(a) / DNI</th>
                                <th style={{ padding: "10px 10px" }}>Monitor / Fecha</th>
                                <th style={{ padding: "10px 8px", textAlign: "right" }}>2026-I</th>
                                <th style={{ padding: "10px 8px", textAlign: "right" }}>2026-II</th>
                                <th style={{ padding: "10px 8px", textAlign: "right", background: "#F0FDF4" }}>Total Anual</th>
                                <th style={{ padding: "10px 8px", textAlign: "center" }}>Talleres</th>
                                <th style={{ padding: "10px 8px", textAlign: "center" }}>Sí / No / NC</th>
                                <th style={{ padding: "10px 12px", textAlign: "center" }}>% Cumpl.</th>
                                <th style={{ padding: "10px 8px", textAlign: "center", width: 90 }}>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cetprosFiltrados.map((c, idx) => {
                                const dirNom = [c.nombres, c.apellidoPaterno, c.apellidoMaterno].filter(Boolean).join(" ");
                                const pct = c.cumplimientoSupervision2026 ?? 0;
                                const pctColor = pct >= 85 ? C.greenText : (pct >= 75 ? C.navy5 : C.amberText);
                                const pctBg = pct >= 85 ? C.greenBg : (pct >= 75 ? "#EFF6FF" : C.amberBg);
                                const pctBorder = pct >= 85 ? C.greenBorder : (pct >= 75 ? "#BFDBFE" : C.amberBorder);

                                return (
                                    <tr key={c.id || idx} style={{
                                        borderBottom: `1px solid ${C.g200}`,
                                        background: idx % 2 === 0 ? C.white : C.g50,
                                        transition: "background 0.15s"
                                    }}>
                                        <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: 700, color: C.g500 }}>
                                            {idx + 1}
                                        </td>
                                        <td style={{ padding: "10px 12px" }}>
                                            <div style={{ fontWeight: 700, color: C.navy1 }}>
                                                {c.nombre}
                                            </div>
                                            <div style={{ fontSize: "0.7rem", color: C.g500, fontFamily: "'JetBrains Mono', monospace" }}>
                                                Cód. {c.codigoModular || c.id} • {c.distrito || "Lima"}
                                            </div>
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center" }}>
                                            {c.rei ? (
                                                <span style={{
                                                    background: "#EEF2FF", color: "#4338CA", border: "1px solid #C7D2FE",
                                                    fontSize: "0.68rem", fontWeight: 700, padding: "2px 7px", borderRadius: 4
                                                }}>
                                                    REI {c.rei}
                                                </span>
                                            ) : (
                                                <span style={{ color: C.g400 }}>—</span>
                                            )}
                                        </td>
                                        <td style={{ padding: "10px 12px" }}>
                                            <div style={{ fontWeight: 600, color: C.g800 }}>
                                                {dirNom || "Director por registrar"}
                                            </div>
                                            {c.dni && (
                                                <div style={{ fontSize: "0.7rem", color: C.g500, fontFamily: "'JetBrains Mono', monospace" }}>
                                                    DNI: {c.dni}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: "10px 10px" }}>
                                            <div style={{ fontSize: "0.74rem", fontWeight: 600, color: C.navy4 }}>
                                                {c.monitorSupervision ? c.monitorSupervision.split(" ")[0] + " " + (c.monitorSupervision.split(" ")[2] || "") : "Especialista"}
                                            </div>
                                            <div style={{ fontSize: "0.68rem", color: C.g500 }}>
                                                {c.fechaVisitaSupervision} • {c.horaVisitaSupervision} hrs
                                            </div>
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: C.g700 }}>
                                            {c.matriculados2026_I ?? 0}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.blueText }}>
                                            {c.matriculados2026_II ?? 0}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: C.greenText, background: "#F0FDF4" }}>
                                            {(c.matriculados2026Total ?? 0).toLocaleString("es-PE")}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: C.amberText }}>
                                            {c.aulasSupervision ?? "—"}
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center", fontSize: "0.72rem", fontFamily: "'JetBrains Mono', monospace" }}>
                                            <span style={{ color: C.greenText, fontWeight: 700 }}>{c.conformesSupervision2026 ?? 0}</span>
                                            {" / "}
                                            <span style={{ color: C.redText, fontWeight: 700 }}>{c.noConformesSupervision2026 ?? 0}</span>
                                            {" / "}
                                            <span style={{ color: C.g400 }}>{c.noCorrespondeSupervision2026 ?? 0}</span>
                                        </td>
                                        <td style={{ padding: "10px 12px", textAlign: "center" }}>
                                            <span style={{
                                                background: pctBg, color: pctColor, border: `1px solid ${pctBorder}`,
                                                fontWeight: 800, fontSize: "0.76rem", padding: "3px 8px", borderRadius: 6,
                                                fontFamily: "'JetBrains Mono', monospace"
                                            }}>
                                                {pct}%
                                            </span>
                                        </td>
                                        <td style={{ padding: "10px 8px", textAlign: "center" }}>
                                            <button
                                                onClick={() => {
                                                    onClose();
                                                    if (onSelectCetpro) onSelectCetpro(c);
                                                }}
                                                style={{
                                                    background: C.navy4, color: C.white,
                                                    border: "none", borderRadius: 4,
                                                    padding: "5px 10px", fontSize: "0.72rem", fontWeight: 600,
                                                    cursor: "pointer"
                                                }}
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

                {/* ── FOOTER ── */}
                <div style={{
                    padding: "12px 24px",
                    background: C.g100, borderTop: `1px solid ${C.g200}`,
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    fontSize: "0.75rem", color: C.g600
                }}>
                    <div>
                        Dirección Regional de Educación de Lima Metropolitana (DRELM) • UGEL 03 • Área de Gestión de la Educación Básica Alternativa y Técnico-Productiva (AGEBATP)
                    </div>
                    <button onClick={onClose} style={{
                        padding: "6px 16px", borderRadius: 6,
                        border: `1px solid ${C.g300}`, background: C.white,
                        color: C.g700, fontWeight: 600, cursor: "pointer"
                    }}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
