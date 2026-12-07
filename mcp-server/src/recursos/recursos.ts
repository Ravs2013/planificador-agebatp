import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { obtenerConfig } from '../config.js';
// @ts-ignore
import { priorityConfig, statusConfig, typeConfig, ESPECIALISTAS_MONITOREO, JEFATURA_AGEBATP } from '../../../src/data/constants.js';
// @ts-ignore
import { PERSONAL_ESINAD, CAT_LABEL } from '../../../src/utils/esinadHelpers.js';
// @ts-ignore
import { ANTECEDENTES_2026, ANALISIS_BOILERPLATE_2026 } from '../../../src/data/antecedentes2026.js';
// @ts-ignore
import { FICHA_GESTION_ITEMS } from '../../../src/data/fichaGestionItems.js';

export function registrarRecursos(servidor: McpServer) {
  // agebatp://catalogos
  servidor.registerResource(
    'catalogos_sistema',
    'agebatp://catalogos',
    {
      title: 'Catálogos Generales AGEBATP 2026',
      description: 'Catálogos del sistema en formato JSON'
    },
    async (uri) => {
      const payload = {
        typeConfig,
        priorityConfig,
        statusConfig,
        especialistasMonitoreo: ESPECIALISTAS_MONITOREO,
        jefatura: JEFATURA_AGEBATP,
        personalEsinad: PERSONAL_ESINAD,
        categoriasEsinad: CAT_LABEL
      };
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(payload, null, 2)
          }
        ]
      };
    }
  );

  // agebatp://base-legal-2026
  servidor.registerResource(
    'base_legal_2026',
    'agebatp://base-legal-2026',
    {
      title: 'Marco Normativo y Base Legal AGEBATP 2026',
      description: 'Antecedentes normativos y considerandos para informes oficiales'
    },
    async (uri) => {
      const payload = {
        antecedentes: ANTECEDENTES_2026,
        analisisBoilerplate: ANALISIS_BOILERPLATE_2026
      };
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(payload, null, 2)
          }
        ]
      };
    }
  );

  // agebatp://ficha-gestion
  servidor.registerResource(
    'ficha_gestion_items',
    'agebatp://ficha-gestion',
    {
      title: 'Ítems de Ficha de Gestión Directiva CETPRO',
      description: 'Los 8 aspectos y 72 ítems de supervisión directiva'
    },
    async (uri) => {
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(FICHA_GESTION_ITEMS, null, 2)
          }
        ]
      };
    }
  );
}
