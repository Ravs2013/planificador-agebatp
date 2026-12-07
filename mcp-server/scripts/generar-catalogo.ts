import { crearServidorMCP } from '../src/servidor.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function generarCatalogo() {
  const servidor = crearServidorMCP();
  const rawTools = (servidor as any)._registeredTools || {};
  const entries: [string, any][] = rawTools instanceof Map
    ? Array.from(rawTools.entries())
    : Object.entries(rawTools);

  let md = `# Catalogo Oficial de Herramientas — Servidor MCP agebatp-mcp

Servidor Model Context Protocol (MCP) para el **Sistema de Planificacion en Tiempo Real AGEBATP 2026 (UGEL 03)**.

Total de herramientas activas registradas: **${entries.length}**

---

## Tabla de Contenidos
`;

  const categorias: Record<string, any[]> = {
    'A. Sistema y Gobierno': [],
    'B. Actividades y Calendario': [],
    'C. Personal y Especialistas': [],
    'E. Directorio Institucional': [],
    'F. Monitoreo Docente': [],
    'G. Monitoreo Directivo': [],
    'H. Produccion Semanal y E-SINAD': [],
    'I. Expedientes E-SINAD': [],
    'J. Informes, Oficios y PDFs': [],
    'M. Reclamaciones': [],
    'N. Concursos': []
  };

  entries.forEach(([name, tool]) => {
    let cat = 'A. Sistema y Gobierno';
    if (name.startsWith('actividad_') || name.startsWith('calendario_') || name.startsWith('agenda_')) cat = 'B. Actividades y Calendario';
    else if (name.startsWith('personal_') || name.startsWith('usuario_')) cat = 'C. Personal y Especialistas';
    else if (name.startsWith('directorio_')) cat = 'E. Directorio Institucional';
    else if (name.startsWith('monitoreo_docente_')) cat = 'F. Monitoreo Docente';
    else if (name.startsWith('monitoreo_director_')) cat = 'G. Monitoreo Directivo';
    else if (name.startsWith('produccion_')) cat = 'H. Produccion Semanal y E-SINAD';
    else if (name.startsWith('expediente_')) cat = 'I. Expedientes E-SINAD';
    else if (name.startsWith('informe_') || name.startsWith('oficio_') || name.startsWith('acta_') || name.startsWith('ficha_') || name.startsWith('pdf_') || name.startsWith('docx_')) cat = 'J. Informes, Oficios y PDFs';
    else if (name.startsWith('reclamacion_')) cat = 'M. Reclamaciones';
    else if (name.startsWith('concurso_')) cat = 'N. Concursos';

    categorias[cat].push({ name, description: tool.description, schema: tool.inputSchema });
  });

  Object.entries(categorias).forEach(([catNom, lista]) => {
    md += `- [${catNom} (${lista.length})](#${catNom.toLowerCase().replace(/[^a-z0-9]+/g, '-')})\n`;
  });

  md += '\n---\n\n';

  Object.entries(categorias).forEach(([catNom, lista]) => {
    md += `## ${catNom}\n\n`;
    lista.forEach(t => {
      md += `### \`${t.name}\`\n\n`;
      md += `**Descripcion:** ${t.description || 'Sin descripcion'}\n\n`;
      if (t.schema && t.schema.properties && Object.keys(t.schema.properties).length > 0) {
        md += `**Parametros:**\n\n`;
        md += `| Parametro | Tipo | Descripcion | Requerido |\n`;
        md += `| :--- | :--- | :--- | :--- |\n`;
        const reqSet = new Set(t.schema.required || []);
        Object.entries(t.schema.properties).forEach(([param, pDef]: [string, any]) => {
          md += `| \`${param}\` | \`${pDef.type || 'any'}\` | ${pDef.description || '-'} | ${reqSet.has(param) ? '**Si**' : 'No'} |\n`;
        });
        md += '\n';
      } else {
        md += `*Esta herramienta no requiere parametros obligatorios.*\n\n`;
      }
    });
  });

  const rutaSalida = path.resolve(__dirname, '../TOOLS.md');
  await fs.writeFile(rutaSalida, md, 'utf-8');
  console.log(`Catalogo generado exitosamente en ${rutaSalida} con ${entries.length} herramientas.`);
}

generarCatalogo().catch(err => {
  console.error('Error al generar catalogo:', err);
  process.exit(1);
});
