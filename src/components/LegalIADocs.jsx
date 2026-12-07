import Icon from './Icon';

const DOC = {
    headerCard: {
        border: '1px solid #D6DCE8',
        borderTop: '4px solid #0C1929',
        borderRadius: 8,
        background: '#F8FAFC',
        padding: '22px 24px',
        marginBottom: 24,
    },
    mottoWrap: {
        textAlign: 'center',
        borderBottom: '1px solid #E2E8F0',
        paddingBottom: 12,
        marginBottom: 16,
    },
    mottoLine: {
        fontSize: 11,
        color: '#64748B',
        fontStyle: 'italic',
        lineHeight: 1.5,
        margin: 0,
    },
    titleRow: {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
    },
    docTitle: {
        fontFamily: "'DM Serif Display', Georgia, serif",
        fontSize: 21,
        fontWeight: 400,
        color: '#0C1929',
        margin: '0 0 6px 0',
        lineHeight: 1.25,
    },
    docSubtitle: {
        fontSize: 13,
        fontWeight: 600,
        color: '#1E4D7B',
        margin: '0 0 8px 0',
    },
    annexBadge: {
        display: 'inline-block',
        fontSize: 11,
        fontWeight: 600,
        color: '#475569',
        background: '#FFFFFF',
        border: '1px solid #CBD5E1',
        borderRadius: 4,
        padding: '4px 10px',
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: 0.2,
    },
    actions: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        flexShrink: 0,
    },
    actionBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 13px',
        borderRadius: 6,
        border: '1px solid #CBD5E1',
        background: '#FFFFFF',
        color: '#1E4D7B',
        fontSize: 12,
        fontWeight: 600,
        cursor: 'pointer',
        textDecoration: 'none',
        transition: 'all 0.15s',
    },
    actionBtnPrimary: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 13px',
        borderRadius: 6,
        border: '1px solid #1E4D7B',
        background: '#1E4D7B',
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 600,
        cursor: 'pointer',
        textDecoration: 'none',
        transition: 'all 0.15s',
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 700,
        color: '#0C1929',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        borderBottom: '2px solid #E2E8F0',
        paddingBottom: 8,
        marginTop: 28,
        marginBottom: 14,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    romanNum: {
        color: '#CA8A04',
        fontWeight: 700,
    },
    tableTitle: {
        fontSize: 12.5,
        fontWeight: 700,
        color: '#122240',
        marginTop: 14,
        marginBottom: 8,
    },
    tableWrap: {
        overflowX: 'auto',
        marginBottom: 14,
        border: '1px solid #CBD5E1',
        borderRadius: 6,
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: 13,
        lineHeight: 1.55,
    },
    th: {
        background: '#122240',
        color: '#FFFFFF',
        fontWeight: 600,
        textAlign: 'left',
        padding: '10px 12px',
        fontSize: 12,
        letterSpacing: 0.2,
        borderBottom: '2px solid #CA8A04',
    },
    td: {
        padding: '9px 12px',
        borderBottom: '1px solid #E2E8F0',
        verticalAlign: 'top',
        color: '#334155',
    },
    tdKey: {
        padding: '9px 12px',
        borderBottom: '1px solid #E2E8F0',
        verticalAlign: 'top',
        color: '#0F172A',
        fontWeight: 600,
        width: '28%',
        background: '#F8FAFC',
    },
    trAlt: {
        background: '#F8FAFC',
    },
    p: {
        marginTop: 0,
        marginBottom: 14,
        textAlign: 'justify',
        color: '#334155',
        fontSize: 13.5,
        lineHeight: 1.7,
    },
    sourceNote: {
        fontSize: 12,
        color: '#475569',
        marginTop: -6,
        marginBottom: 18,
        lineHeight: 1.55,
    },
    callout: {
        background: '#F8FAFC',
        border: '1px solid #D6DCE8',
        borderLeft: '4px solid #1E4D7B',
        borderRadius: 6,
        padding: '14px 16px',
        marginBottom: 16,
        fontSize: 13.5,
        lineHeight: 1.65,
        color: '#1E293B',
    },
    calloutAlert: {
        background: '#FEF2F2',
        border: '1px solid #FECACA',
        borderLeft: '4px solid #B91C1C',
        borderRadius: 6,
        padding: '13px 16px',
        marginTop: 14,
        marginBottom: 16,
        fontSize: 13,
        lineHeight: 1.6,
        color: '#7F1D1D',
    },
    list: {
        paddingLeft: 20,
        marginTop: 0,
        marginBottom: 16,
    },
    listItem: {
        marginBottom: 9,
        color: '#334155',
        fontSize: 13.5,
        lineHeight: 1.65,
    },
    codeTag: {
        display: 'inline-block',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11.5,
        fontWeight: 700,
        color: '#1E4D7B',
        background: '#EFF6FF',
        border: '1px solid #BFDBFE',
        borderRadius: 4,
        padding: '1px 6px',
        marginRight: 6,
    },
    constanciaBox: {
        display: 'block',
        marginTop: 8,
        padding: '10px 14px',
        background: '#F8FAFC',
        border: '1px solid #CBD5E1',
        borderRadius: 6,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        color: '#0F172A',
        lineHeight: 1.6,
    },
    signatureWrap: {
        marginTop: 32,
        paddingTop: 20,
        borderTop: '1px solid #E2E8F0',
        textAlign: 'center',
    },
    dateLine: {
        textAlign: 'right',
        fontSize: 13,
        color: '#334155',
        marginBottom: 24,
    },
    sigNote: {
        fontSize: 11.5,
        color: '#64748B',
        fontStyle: 'italic',
        marginBottom: 24,
    },
    sigLine: {
        width: 240,
        borderBottom: '1px solid #334155',
        margin: '0 auto 10px auto',
    },
    sigName: {
        fontSize: 13.5,
        fontWeight: 700,
        color: '#0C1929',
        margin: '0 0 4px 0',
        letterSpacing: 0.3,
    },
    sigRole: {
        fontSize: 12.5,
        color: '#475569',
        margin: '2px 0',
    },
    matrixGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: 14,
        marginBottom: 18,
    },
    matrixCol: (borderColor, headerBg, headerColor) => ({
        box: {
            border: '1px solid #CBD5E1',
            borderTop: `3px solid ${borderColor}`,
            borderRadius: 6,
            background: '#FFFFFF',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
        },
        header: {
            background: headerBg,
            color: headerColor,
            padding: '10px 14px',
            fontSize: 12.5,
            fontWeight: 700,
            borderBottom: '1px solid #E2E8F0',
            lineHeight: 1.35,
        },
        body: {
            padding: '12px 14px',
            flex: 1,
        },
    }),
    matrixList: {
        margin: 0,
        paddingLeft: 18,
        fontSize: 12.8,
        lineHeight: 1.6,
        color: '#334155',
    },
};

function DocumentHeader({ title, annex, docxHref, docxFilename, onPrint }) {
    return (
        <div style={DOC.headerCard}>
            <div style={DOC.mottoWrap}>
                <p style={DOC.mottoLine}>&ldquo;Decenio de la Igualdad de oportunidades para mujeres y hombres&rdquo;</p>
                <p style={DOC.mottoLine}>&ldquo;Año de la Esperanza y el Fortalecimiento de la Democracia&rdquo;</p>
            </div>
            <div style={DOC.titleRow}>
                <div style={{ flex: 1, minWidth: 260 }}>
                    <h2 style={DOC.docTitle}>{title}</h2>
                    <p style={DOC.docSubtitle}>Área de Gestión de la Educación Básica Alternativa y Técnico-Productiva &ndash; UGEL N.° 03</p>
                    <span style={DOC.annexBadge}>{annex}</span>
                </div>
                <div style={DOC.actions} className="no-print">
                    <button type="button" onClick={onPrint} style={DOC.actionBtn}>
                        <Icon name="printer" size={14} /> Imprimir
                    </button>
                    <a href={docxHref} download={docxFilename} style={DOC.actionBtnPrimary}>
                        <Icon name="download" size={14} /> Descargar Word
                    </a>
                </div>
            </div>
        </div>
    );
}

function OfficialSignature() {
    return (
        <div style={DOC.signatureWrap}>
            <div style={DOC.dateLine}>Lima, 3 de diciembre de 2026.</div>
            <div style={DOC.sigNote}>(Documento firmado digitalmente)</div>
            <div style={DOC.sigLine} />
            <p style={DOC.sigName}>ROSA ISABEL NINAMANGO BALDEÓN</p>
            <p style={DOC.sigRole}>Jefa del Área de Gestión de la Educación</p>
            <p style={DOC.sigRole}>Básica Alternativa y Técnico-Productiva</p>
            <p style={DOC.sigRole}>Unidad de Gestión Educativa Local N.° 03</p>
        </div>
    );
}

export function PlanAccionIADoc({ onPrint }) {
    const datosGenerales = [
        ['Unidad orgánica', 'Área de Gestión de la Educación Básica Alternativa y Técnico-Productiva (AGEBATP) de la UGEL N.° 03'],
        ['Ámbito', '40 instituciones educativas de la jurisdicción: 19 CEBA y 21 CETPRO'],
        ['Periodo', 'Enero de 2026 – diciembre de 2027 (enero – noviembre de 2026: línea de base)'],
        ['Responsable', 'Jefatura del AGEBATP'],
        ['Validación', 'Comité de Gobierno y Transformación Digital (CGTD) de la UGEL N.° 03'],
        ['Articulación', 'Oficial de Inteligencia Artificial del Pliego 010 y, de corresponder, Coordinador de IA de la unidad ejecutora; Oficial de Datos Personales; área de tecnologías de la información'],
        ['Nivel de riesgo de los usos actuales', 'Riesgo aceptable (numeral 22.2 del artículo 22 del Reglamento de la Ley N.° 31814), con revisión humana obligatoria y sin decisiones automatizadas'],
    ];

    const baseNormativa = [
        ['1', 'Ley N.° 31814', 'Promoción del uso de la IA en favor del desarrollo económico y social del país, con respeto de los derechos humanos.'],
        ['2', 'Decreto Supremo N.° 115-2025-PCM (Reglamento de la Ley N.° 31814)', 'Principios (art. 7), gobernanza en las entidades (num. 9.3), clasificación de riesgo (arts. 22 a 24) y obligaciones de las entidades públicas (art. 28).'],
        ['3', 'Resolución Ministerial N.° 152-2026-PCM', 'Estrategia Nacional de Inteligencia Artificial 2026-2030.'],
        ['4', 'Directiva N.° 002-2026-PCM/SGTD (R. SGTD N.° 004-2026-PCM/SGTD)', 'Perfil y responsabilidades del Oficial de IA; Plan de Acción de IA; registro institucional de sistemas basados en IA.'],
        ['5', 'Ley N.° 29733 y Decreto Supremo N.° 016-2024-JUS', 'Protección de datos personales.'],
        ['6', 'TUO de la Ley N.° 27806 (Decreto Supremo N.° 021-2019-JUS)', 'Transparencia y excepciones al acceso a la información (arts. 15, 16 y 17).'],
        ['7', 'TUO de la Ley N.° 27444 (Decreto Supremo N.° 006-2026-JUS)', 'Actos de administración interna y eficacia anticipada (arts. 7 y 17).'],
        ['8', 'Resolución Directoral N.° 02034-2026-UGEL03', 'Plan de Trabajo Anual del AGEBATP 2026.'],
    ];

    const objetivosEspecificos = [
        { code: 'OE1', text: 'Documentar la línea de base 2026 y el inventario de herramientas, procesos y datos del Área que emplean IA.' },
        { code: 'OE2', text: 'Formalizar las reglas de uso y los mecanismos de revisión humana, registro e incidencias.' },
        { code: 'OE3', text: 'Proteger los datos personales y la información no pública que trata el Área.' },
        { code: 'OE4', text: 'Fortalecer las capacidades del equipo del Área y de los directivos y docentes de CEBA y CETPRO en el uso ético de la IA.' },
        { code: 'OE5', text: 'Articular el Plan con el CGTD, el Oficial de IA y los responsables de datos personales y seguridad digital de la entidad.' },
    ];

    const inventarioPreliminar = [
        [
            'Planificador AGEBATP 2026 (Firebase/Firestore; API de Gemini)',
            'Redacción asistida de borradores de documentos y apoyo a reportes',
            'Actividades; directorio de IIEE (incluye datos de contacto de directivos); fichas de monitoreo (incluyen datos de docentes)',
            'Aceptable; trata datos personales',
            'Jefatura y administrador de la plataforma',
        ],
        [
            'Conector MCP UGEL 03 – AGEBATP',
            'Consulta de información y elaboración de reportes por asistentes de IA',
            'La registrada en el Planificador',
            'Aceptable; requiere control de accesos y registro de auditoría',
            'Jefatura y administrador de la plataforma',
        ],
        [
            'Asistentes de IA generativa de uso general',
            'Borradores de comunicados, resúmenes de normas publicadas y esquemas',
            'Solo información pública o anonimizada',
            'Aceptable',
            'Cada servidor usuario',
        ],
        [
            'Muros institucionales RIE (Gestión AGEBATP, Directores EBA y Directores ETP)',
            'Borradores de comunicados con revisión',
            'Información institucional de difusión',
            'Aceptable',
            'Especialistas de EBA y ETP',
        ],
        [
            'Matrices de seguimiento documental',
            'Ordenamiento de información, sin decisiones automatizadas',
            'Información de trámites del Área (no pública)',
            'Aceptable; información no pública',
            'Personal administrativo',
        ],
    ];

    const ejesEstrategicos = [
        [
            '1. Línea de base',
            'Sistematizar las acciones digitales ejecutadas en 2026 (Planificador, fichas de monitoreo, muros RIE y matrices documentales) y elaborar el reporte de línea de base.',
            'Jefatura; especialistas de EBA y ETP',
            'Reporte de línea de base 2026',
            'Ene. – nov. 2026 (ejecutado); reporte: ene. 2027',
        ],
        [
            '2. Gobernanza y articulación',
            'Elevar el Plan y las Reglas a la Dirección y al CGTD; designar un enlace del Área para temas de IA; proponer la inclusión de las iniciativas del Área en el Plan de Gobierno Digital.',
            'Jefatura',
            'Informe técnico elevado; comunicación del CGTD',
            'Dic. 2026 – feb. 2027',
        ],
        [
            '3. Inventario, datos y seguridad',
            'Completar el inventario; identificar con el Oficial de Datos Personales los bancos de datos personales del Planificador; revisar roles de acceso y el registro de auditoría; solicitar la evaluación técnica al área de TI; configurar la redacción asistida para no enviar DNI, firmas ni datos sensibles.',
            'Jefatura; administrador de la plataforma; TI; Oficial de Datos Personales',
            'Matriz de inventario; informe de evaluación técnica',
            'Dic. 2026 – mar. 2027',
        ],
        [
            '4. Reglas de uso y supervisión humana',
            'Aplicar las Reglas de uso; registrar la constancia de uso en los documentos apoyados con IA; aplicar la lista de verificación; registrar incidencias.',
            'Todo el equipo del Área',
            'Constancias y registro de incidencias',
            'Desde su aprobación (permanente)',
        ],
        [
            '5. Capacidades',
            'Taller interno sobre uso ético y seguro de la IA; asistencias técnicas a directivos y docentes de CEBA y CETPRO con componente de uso ético de la IA; coordinar con Recursos Humanos su inclusión en el Plan de Desarrollo de las Personas.',
            'Jefatura; especialistas de EBA y ETP',
            'Registros de asistencia; informes de AT',
            'Ene. – ago. 2027',
        ],
        [
            '6. Seguimiento y evaluación',
            'Reportar trimestralmente los indicadores a la Dirección y al CGTD; elaborar el balance anual y actualizar el Plan.',
            'Jefatura',
            'Reportes trimestrales; balance 2027',
            'Mar., jun., set. y dic. 2027',
        ],
    ];

    const indicadores = [
        [
            'Porcentaje de herramientas y procesos con IA del Área inventariados',
            '0 % (sin inventario formal al 30/11/2026)',
            '100 % al 31/03/2027',
            'Matriz de inventario remitida a la Dirección y al CGTD',
        ],
        [
            'Porcentaje de documentos apoyados con IA que cuentan con constancia de revisión humana',
            'Sin registro estandarizado',
            '100 % desde la aprobación de las Reglas',
            'Constancias en los expedientes; verificación trimestral por muestreo',
        ],
        [
            'Número de incidentes de exposición de datos personales vinculados al uso de IA',
            'Sin registro',
            '0',
            'Registro de incidencias',
        ],
        [
            'Porcentaje de servidores del Área capacitados en uso ético y seguro de la IA',
            'Por medir (enero 2027)',
            '100 % al 31/08/2027',
            'Registros de asistencia',
        ],
        [
            'Asistencias técnicas a directivos y docentes con componente de uso ético de la IA',
            '2026: 9 en EBA y ciclo de tecnologías emergentes en ETP',
            'Al menos 1 por trimestre en cada modalidad en 2027',
            'Oficios múltiples de convocatoria e informes de AT',
        ],
        [
            'Tiempo promedio de consolidación de reportes de monitoreo',
            'Por medir (enero 2027)',
            'Reducción respecto de la línea de base',
            'Registro de tiempos en el Planificador',
        ],
    ];

    const riesgos = [
        [
            'Exposición de datos personales o de información no pública',
            'Prohibición de ingreso en herramientas no evaluadas; minimización y anonimización de datos; coordinación con el Oficial de Datos Personales.',
        ],
        [
            'Información inexacta generada por la IA',
            'Cotejo con la fuente oficial; revisión humana obligatoria; prohibición de visar o firmar sin lectura completa.',
        ],
        [
            'Sesgos o trato no equitativo',
            'La IA no clasifica, califica ni evalúa a personas; revisión de los productos con enfoque inclusivo.',
        ],
        [
            'Uso indebido de cuentas o credenciales',
            'Cuentas institucionales, roles de acceso diferenciados y revisión periódica del registro de auditoría.',
        ],
        [
            'Dependencia de proveedores y continuidad del servicio',
            'Respaldo periódico de la información y procedimiento alternativo sin IA para los procesos críticos.',
        ],
        [
            'Afectación de derechos de autor',
            'Citar las fuentes y no presentar como propios textos de terceros (Decreto Legislativo N.° 822).',
        ],
    ];

    return (
        <article>
            <DocumentHeader
                title="PLAN DE ACCIÓN DE INTELIGENCIA ARTIFICIAL DEL AGEBATP (2026 – 2027)"
                annex="Anexo 1 del Informe N.° ________-2026-MINEDU/VMGI-DRELM-UGEL03/DIR-AGEBATP"
                docxHref="/documentos/Plan-de-Accion-IA-AGEBATP-2026-2027.docx"
                docxFilename="Plan-de-Accion-IA-AGEBATP-2026-2027.docx"
                onPrint={onPrint}
            />

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>I.</span> DATOS GENERALES</h3>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={{ ...DOC.th, width: '28%' }}>Aspecto</th>
                            <th style={DOC.th}>Detalle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {datosGenerales.map(([aspecto, detalle], idx) => (
                            <tr key={idx}>
                                <td style={DOC.tdKey}>{aspecto}</td>
                                <td style={DOC.td}>{detalle}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>II.</span> BASE NORMATIVA</h3>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={{ ...DOC.th, width: 52, textAlign: 'center' }}>N.°</th>
                            <th style={{ ...DOC.th, width: '38%' }}>Norma</th>
                            <th style={DOC.th}>Aspecto que sustenta</th>
                        </tr>
                    </thead>
                    <tbody>
                        {baseNormativa.map(([num, norma, aspecto], idx) => (
                            <tr key={num} style={idx % 2 === 1 ? DOC.trAlt : undefined}>
                                <td style={{ ...DOC.td, textAlign: 'center', fontWeight: 600 }}>{num}</td>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#0F172A' }}>{norma}</td>
                                <td style={DOC.td}>{aspecto}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>III.</span> OBJETIVOS</h3>
            <div style={DOC.callout}>
                <strong>3.1. Objetivo general:</strong> asegurar el uso seguro, responsable y ético de la inteligencia artificial en la gestión pedagógica y técnico-administrativa del AGEBATP, con supervisión humana, protección de datos personales y trazabilidad, en articulación con la gobernanza digital de la UGEL N.° 03.
            </div>
            <p style={{ ...DOC.p, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>3.2. Objetivos específicos:</p>
            <ul style={{ ...DOC.list, listStyle: 'none', paddingLeft: 0 }}>
                {objetivosEspecificos.map(item => (
                    <li key={item.code} style={{ ...DOC.listItem, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={DOC.codeTag}>{item.code}</span>
                        <span>{item.text}</span>
                    </li>
                ))}
            </ul>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>IV.</span> SITUACIÓN ACTUAL Y LÍNEA DE BASE (ENERO – NOVIEMBRE 2026)</h3>
            <p style={DOC.p}>
                Al 30 de noviembre de 2026, el Área registra 812 acciones de monitoreo, 42 convocatorias a asistencias técnicas, talleres y capacitaciones (9 de ellas en EBA con la IA como eje temático) y 7,853 registros de atención en E-SINAD, según su informe de gestión al 30 de noviembre de 2026. Para esa gestión emplea las herramientas que se detallan en el inventario preliminar, que no contaba con registro formal:
            </p>
            <div style={DOC.tableTitle}>Cuadro N.° 01: Inventario preliminar de herramientas y procesos con IA del AGEBATP</div>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={DOC.th}>Herramienta o proceso</th>
                            <th style={DOC.th}>Uso de IA</th>
                            <th style={DOC.th}>Información que trata</th>
                            <th style={DOC.th}>Nivel de riesgo</th>
                            <th style={DOC.th}>Responsable</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventarioPreliminar.map((row, idx) => (
                            <tr key={idx} style={idx % 2 === 1 ? DOC.trAlt : undefined}>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#0F172A' }}>{row[0]}</td>
                                <td style={DOC.td}>{row[1]}</td>
                                <td style={DOC.td}>{row[2]}</td>
                                <td style={DOC.td}>{row[3]}</td>
                                <td style={DOC.td}>{row[4]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p style={DOC.sourceNote}>
                <strong>Fuente:</strong> elaboración del AGEBATP. El inventario se completará con los campos mínimos que sugiere la Directiva N.° 002-2026-PCM/SGTD: finalidad, responsable, proveedor, nivel de riesgo, fuente de datos, fecha de implementación y estado operativo.
            </p>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>V.</span> EJES, ACCIONES Y CRONOGRAMA</h3>
            <div style={DOC.tableTitle}>Cuadro N.° 02: Ejes estratégicos del Plan de Acción 2026 – 2027</div>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={{ ...DOC.th, width: '16%' }}>Eje</th>
                            <th style={{ ...DOC.th, width: '36%' }}>Acciones</th>
                            <th style={{ ...DOC.th, width: '16%' }}>Responsable</th>
                            <th style={{ ...DOC.th, width: '16%' }}>Entregable</th>
                            <th style={{ ...DOC.th, width: '16%' }}>Periodo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ejesEstrategicos.map((row, idx) => (
                            <tr key={idx} style={idx % 2 === 1 ? DOC.trAlt : undefined}>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#0F172A' }}>{row[0]}</td>
                                <td style={DOC.td}>{row[1]}</td>
                                <td style={DOC.td}>{row[2]}</td>
                                <td style={DOC.td}>{row[3]}</td>
                                <td style={DOC.td}>{row[4]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>VI.</span> INDICADORES DE SEGUIMIENTO</h3>
            <div style={DOC.tableTitle}>Cuadro N.° 03: Indicadores, línea de base y metas</div>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={{ ...DOC.th, width: '32%' }}>Indicador</th>
                            <th style={{ ...DOC.th, width: '22%' }}>Línea de base</th>
                            <th style={{ ...DOC.th, width: '20%' }}>Meta</th>
                            <th style={{ ...DOC.th, width: '26%' }}>Fuente de verificación</th>
                        </tr>
                    </thead>
                    <tbody>
                        {indicadores.map((row, idx) => (
                            <tr key={idx} style={idx % 2 === 1 ? DOC.trAlt : undefined}>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#0F172A' }}>{row[0]}</td>
                                <td style={DOC.td}>{row[1]}</td>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#1E4D7B' }}>{row[2]}</td>
                                <td style={DOC.td}>{row[3]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>VII.</span> GESTIÓN DE RIESGOS</h3>
            <div style={DOC.tableTitle}>Cuadro N.° 04: Riesgos identificados y medidas de control</div>
            <div style={DOC.tableWrap}>
                <table style={DOC.table}>
                    <thead>
                        <tr>
                            <th style={{ ...DOC.th, width: '34%' }}>Riesgo</th>
                            <th style={DOC.th}>Medida de control</th>
                        </tr>
                    </thead>
                    <tbody>
                        {riesgos.map((row, idx) => (
                            <tr key={idx} style={idx % 2 === 1 ? DOC.trAlt : undefined}>
                                <td style={{ ...DOC.td, fontWeight: 600, color: '#0F172A' }}>{row[0]}</td>
                                <td style={DOC.td}>{row[1]}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>VIII.</span> TRANSICIÓN HACIA EL OFICIAL DE INTELIGENCIA ARTIFICIAL</h3>
            <ul style={DOC.list}>
                <li style={DOC.listItem}>Conservar el historial de procesos, fuentes, constancias de revisión e incidencias.</li>
                <li style={DOC.listItem}>Poner la matriz de inventario a disposición del Oficial de IA del pliego y, de corresponder, del Coordinador de IA de la unidad ejecutora, una vez designados.</li>
                <li style={DOC.listItem}>Adecuar el Plan y las Reglas a la política institucional y al Plan de Acción de IA que se aprueben para la entidad.</li>
            </ul>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>IX.</span> VIGENCIA Y ACTUALIZACIÓN</h3>
            <p style={DOC.p}>
                El Plan rige desde su aprobación hasta el 31 de diciembre de 2027. La Dirección de la UGEL N.° 03 puede disponer su eficacia anticipada al 1 de enero de 2026, limitada al reconocimiento de la línea de base, conforme a los artículos 7 y 17 del TUO de la Ley N.° 27444. El Plan se actualiza cuando se apruebe la política institucional de IA de la entidad o cuando cambie la normativa aplicable.
            </p>

            <OfficialSignature />
        </article>
    );
}

export function ReglasUsoIADoc({ onPrint }) {
    const colPermitido = DOC.matrixCol('#15803D', '#F0FDF4', '#166534');
    const colCuidado = DOC.matrixCol('#B45309', '#FFFBEB', '#92400E');
    const colNoPermitido = DOC.matrixCol('#B91C1C', '#FEF2F2', '#991B1B');

    return (
        <article>
            <DocumentHeader
                title="REGLAS DE USO DE LA INTELIGENCIA ARTIFICIAL GENERATIVA DEL AGEBATP"
                annex="Anexo 2 del Informe N.° ________-2026-MINEDU/VMGI-DRELM-UGEL03/DIR-AGEBATP"
                docxHref="/documentos/Reglas-de-uso-IA-generativa-AGEBATP.docx"
                docxFilename="Reglas-de-uso-IA-generativa-AGEBATP.docx"
                onPrint={onPrint}
            />

            <div style={DOC.callout}>
                <p style={{ ...DOC.p, marginBottom: 10 }}>
                    <strong>Alcance:</strong> Jefatura, especialistas de EBA y ETP y personal administrativo del AGEBATP, en el uso de herramientas de inteligencia artificial generativa para la gestión del Área y la comunicación con los 19 CEBA y 21 CETPRO de la jurisdicción.
                </p>
                <p style={{ ...DOC.p, marginBottom: 0 }}>
                    <strong>Marco:</strong> principios del artículo 7 del Reglamento de la Ley N.° 31814 (Decreto Supremo N.° 115-2025-PCM), Ley N.° 29733 y su Reglamento (Decreto Supremo N.° 016-2024-JUS) y TUO de la Ley N.° 27806. Estas reglas aportan a la política institucional de IA de la entidad y no la reemplazan.
                </p>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>I.</span> USOS PERMITIDOS, CON CUIDADO Y NO PERMITIDOS</h3>
            <div style={DOC.matrixGrid}>
                <div style={colPermitido.box}>
                    <div style={colPermitido.header}>Permitido, con revisión</div>
                    <div style={colPermitido.body}>
                        <ul style={DOC.matrixList}>
                            <li style={{ marginBottom: 7 }}>Borradores de comunicados para los muros RIE.</li>
                            <li style={{ marginBottom: 7 }}>Resúmenes de normas y documentos publicados.</li>
                            <li style={{ marginBottom: 7 }}>Esquemas, fichas de trabajo y materiales formativos.</li>
                            <li>Mejora de redacción de textos propios sin datos personales.</li>
                        </ul>
                    </div>
                </div>

                <div style={colCuidado.box}>
                    <div style={colCuidado.header}>Con cuidado: herramienta evaluada y datos anonimizados</div>
                    <div style={colCuidado.body}>
                        <ul style={DOC.matrixList}>
                            <li style={{ marginBottom: 7 }}>Consolidación de hallazgos de monitoreo solo con datos agregados o anonimizados.</li>
                            <li style={{ marginBottom: 7 }}>Redacción asistida en el Planificador AGEBATP.</li>
                            <li>Ordenamiento de información de trámites del Área, sin datos personales.</li>
                        </ul>
                    </div>
                </div>

                <div style={colNoPermitido.box}>
                    <div style={colNoPermitido.header}>No permitido</div>
                    <div style={colNoPermitido.body}>
                        <ul style={DOC.matrixList}>
                            <li style={{ marginBottom: 7 }}>Ingresar datos personales o sensibles.</li>
                            <li style={{ marginBottom: 7 }}>Evaluar o calificar a estudiantes o docentes, incluidos los niveles de las rúbricas.</li>
                            <li style={{ marginBottom: 7 }}>Emitir conformidades, opiniones o disposiciones administrativas con IA.</li>
                            <li style={{ marginBottom: 7 }}>Cargar expedientes en trámite o información secreta, reservada o confidencial.</li>
                            <li>Ingresar contraseñas o accesos.</li>
                        </ul>
                    </div>
                </div>
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>II.</span> INFORMACIÓN QUE NO SE INGRESA EN HERRAMIENTAS DE IA</h3>
            <ul style={DOC.list}>
                <li style={DOC.listItem}>
                    <strong>Datos personales (Ley N.° 29733):</strong> nombres asociados a DNI, direcciones, teléfonos, correos personales, firmas o fotografías de estudiantes, docentes, directivos o proveedores.
                </li>
                <li style={DOC.listItem}>
                    <strong>Datos sensibles:</strong> salud, discapacidad, ingresos, datos biométricos, situación de vulnerabilidad, afiliación sindical u otros de igual naturaleza.
                </li>
                <li style={DOC.listItem}>
                    <strong>Información secreta, reservada o confidencial</strong> (artículos 15, 16 y 17 del TUO de la Ley N.° 27806) y expedientes en trámite.
                </li>
                <li style={DOC.listItem}>
                    <strong>Credenciales y seguridad:</strong> contraseñas, accesos, configuraciones técnicas o vulnerabilidades del Planificador AGEBATP, del E-SINAD o de otros sistemas.
                </li>
            </ul>
            <div style={DOC.calloutAlert}>
                <strong>Regla práctica:</strong> si una información no se publicaría en el portal institucional de la UGEL N.° 03, no se ingresa en herramientas públicas de IA.
            </div>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>III.</span> REVISIÓN Y RESPONSABILIDAD</h3>
            <ul style={DOC.list}>
                <li style={DOC.listItem}>
                    <strong>Control humano obligatorio:</strong> la IA apoya el primer borrador; toda salida se lee íntegramente y se corrige antes de usarse o difundirse.
                </li>
                <li style={DOC.listItem}>
                    <strong>Lista de verificación:</strong> quien revisa comprueba hechos, cifras, fechas y normas citadas contra la fuente oficial, la ausencia de datos personales y el tono institucional.
                </li>
                <li style={DOC.listItem}>
                    <strong>Prohibido firmar sin leer:</strong> ningún informe, oficio, acta o reporte apoyado con IA se visa o firma sin lectura y comprobación completas.
                </li>
                <li style={DOC.listItem}>
                    <strong>Responsabilidad funcional:</strong> cada servidor responde por los documentos que elabora o visa; la Jefatura responde por la conducción del Área ante la Dirección y el CGTD.
                </li>
                <li style={DOC.listItem}>
                    <strong>Derechos de autor:</strong> se citan las fuentes y no se presentan como propios textos de terceros (Decreto Legislativo N.° 822).
                </li>
            </ul>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>IV.</span> REGISTRO DEL USO E INCIDENCIAS</h3>
            <ul style={DOC.list}>
                <li style={DOC.listItem}>
                    <strong>Constancia de uso:</strong> todo documento o consolidado apoyado con IA registra en el expediente del proceso:
                    <span style={DOC.constanciaBox}>
                        herramienta | fecha | proceso (monitoreo EBA/ETP, muro RIE, trámite documentario u otro) | quién revisó | qué se corrigió
                    </span>
                </li>
                <li style={DOC.listItem}>
                    <strong>Trazabilidad:</strong> las constancias se conservan para el control interno y para su entrega al Oficial de IA y, de corresponder, al Coordinador de IA.
                </li>
                <li style={DOC.listItem}>
                    <strong>Incidencias:</strong> todo error relevante, sesgo o posible exposición de datos se comunica de inmediato a la Jefatura, que lo registra y lo reporta a la Dirección, al CGTD y, si involucra datos personales, al Oficial de Datos Personales de la entidad.
                </li>
            </ul>

            <h3 style={DOC.sectionTitle}><span style={DOC.romanNum}>V.</span> VIGENCIA</h3>
            <p style={DOC.p}>
                Las presentes reglas rigen desde su aprobación, con la eficacia que disponga la Dirección de la UGEL N.° 03, y se adecuan a la política institucional de IA que apruebe la entidad.
            </p>

            <OfficialSignature />
        </article>
    );
}
