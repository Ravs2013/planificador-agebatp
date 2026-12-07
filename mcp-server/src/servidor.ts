import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { obtenerConfig } from './config.js';
import { registrarHerramientasSistema } from './herramientas/sistema.js';
import { registrarHerramientasActividades } from './herramientas/actividades.js';
import { registrarHerramientasPersonal } from './herramientas/personal.js';
import { registrarHerramientasDirectorio } from './herramientas/directorio.js';
import { registrarHerramientasMonitoreoDocente } from './herramientas/monitoreoDocente.js';
import { registrarHerramientasMonitoreoDirector } from './herramientas/monitoreoDirector.js';
import { registrarHerramientasProduccionEsinad } from './herramientas/produccionEsinad.js';
import { registrarHerramientasExpedientes } from './herramientas/expedientes.js';
import { registrarHerramientasInformes } from './herramientas/informes.js';
import { registrarHerramientasReclamaciones } from './herramientas/reclamaciones.js';
import { registrarHerramientasConcursos } from './herramientas/concursos.js';
import { registrarRecursos } from './recursos/recursos.js';
import { registrarPrompts } from './prompts/prompts.js';

export function crearServidorMCP(): McpServer {
  const config = obtenerConfig();
  const servidor = new McpServer({
    name: 'agebatp-mcp',
    version: '0.1.0'
  });

  const perfil = config.perfil;
  const modulosFiltro = config.modulos.length > 0 ? new Set(config.modulos) : null;

  const registrarSiAplica = (
    moduloNombre: string,
    perfilesPermitidos: string[],
    registroFn: (s: McpServer) => void
  ) => {
    if (modulosFiltro) {
      if (modulosFiltro.has(moduloNombre)) {
        registroFn(servidor);
      }
      return;
    }
    if (perfil === 'completo' || perfil === 'admin' || perfilesPermitidos.includes(perfil)) {
      registroFn(servidor);
    }
  };

  // Módulo A: Sistema y Gobierno (siempre registrado)
  registrarHerramientasSistema(servidor);

  // Módulo B: Actividades y Calendario
  registrarSiAplica('actividades', ['planificador'], (s) => registrarHerramientasActividades(s));

  // Módulo C: Personal y Usuarios
  registrarSiAplica('personal', ['planificador'], (s) => registrarHerramientasPersonal(s));

  // Módulo E: Directorio CEBA y CETPRO
  registrarSiAplica('directorio', ['directorio', 'informes'], (s) => registrarHerramientasDirectorio(s));

  // Módulo F: Monitoreo Docente
  registrarSiAplica('monitoreo_docente', ['monitoreo', 'informes'], (s) => registrarHerramientasMonitoreoDocente(s));

  // Módulo G: Monitoreo Directivo
  registrarSiAplica('monitoreo_director', ['monitoreo'], (s) => registrarHerramientasMonitoreoDirector(s));

  // Módulo H: Producción Semanal y E-SINAD
  registrarSiAplica('produccion_esinad', ['monitoreo', 'planificador'], (s) => registrarHerramientasProduccionEsinad(s));

  // Módulo I: Expedientes E-SINAD
  registrarSiAplica('expedientes', ['planificador', 'monitoreo'], (s) => registrarHerramientasExpedientes(s));

  // Módulo J: Informes, Oficios y PDFs
  registrarSiAplica('informes', ['informes'], (s) => registrarHerramientasInformes(s));

  // Módulo M: Reclamaciones
  registrarSiAplica('reclamaciones', ['admin'], (s) => registrarHerramientasReclamaciones(s));

  // Módulo N: Concursos (Juegos Florales, Eureka, Crea y Emprende, COPAE)
  registrarSiAplica('concursos', ['concursos'], (s) => registrarHerramientasConcursos(s));

  // Recursos y Prompts
  registrarRecursos(servidor);
  registrarPrompts(servidor);

  return servidor;
}
