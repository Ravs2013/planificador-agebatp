import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

export function registrarPrompts(servidor: McpServer) {
  // 1. planificar_mes
  servidor.registerPrompt(
    'planificar_mes',
    {
      title: 'Planificación Mensual de Actividades AGEBATP',
      description: 'Guía paso a paso para consultar el calendario, balancear carga del equipo y proponer actividades en vista previa.',
      argsSchema: {
        mes: z.string().describe('Número de mes (1 a 12)'),
        anio: z.string().describe('Año (ej. 2026)')
      }
    },
    async (args) => {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Por favor ayúdame a planificar el mes ${args.mes}/${args.anio} para el equipo de AGEBATP.
Sigue estos pasos:
1. Ejecuta 'calendario_mes' para ver las actividades ya existentes.
2. Ejecuta 'personal_carga_trabajo' para conocer el avance del equipo.
3. Propón las nuevas actividades necesarias usando 'actividad_crear_lote' en modo vista previa.
4. Muestra la propuesta y solicita confirmación antes de aplicar cualquier cambio.`
            }
          }
        ]
      };
    }
  );

  // 2. revision_semanal
  servidor.registerPrompt(
    'revision_semanal',
    {
      title: 'Revisión Semanal de Avance y SLA',
      description: 'Examina actividades atrasadas, producción E-SINAD e informes pendientes de la semana.',
      argsSchema: {
        semana: z.string().optional().describe('Semana ISO (ej. 2026-W44)')
      }
    },
    async (args) => {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Realiza la revisión semanal ${args.semana ? 'de la semana ' + args.semana : 'actual'}:
1. Consulta 'sistema_alertas' y 'actividad_alertas_sla'.
2. Consulta 'esinad_resumen_produccion'.
3. Presenta un resumen ejecutivo de actividades atrasadas, producción del equipo y acciones prioritarias para jefatura.`
            }
          }
        ]
      };
    }
  );

  // 3. redactar_informe_monitoreo
  servidor.registerPrompt(
    'redactar_informe_monitoreo',
    {
      title: 'Redacción de Informe y Oficio de Monitoreo Pedagógico',
      description: 'Recupera el contexto institucional, redacta el análisis de hallazgos y prepara los PDF oficiales.',
      argsSchema: {
        informeId: z.string().describe('ID del informe (ej. INF-1718000000000)')
      }
    },
    async (args) => {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Ayúdame a redactar el informe de monitoreo pedagógico '${args.informeId}':
1. Ejecuta 'informe_contexto_redaccion' con informeId: '${args.informeId}'.
2. Redacta el análisis docente cumpliendo las directivas del marco legal 2026.
3. Guarda el informe con 'informe_redaccion_guardar'.
4. Redacta el oficio correspondiente y guárdalo con 'oficio_redaccion_guardar'.
5. Genera los PDF oficiales con 'documento_pdf_generar'.`
            }
          }
        ]
      };
    }
  );
}
