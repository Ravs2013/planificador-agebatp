import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z, ZodRawShape } from 'zod';
import { actorActual, Actor } from '../auth/actor.js';
import { verificarPermiso, Capacidad, ContextoPermiso, ErrorPermiso } from '../auth/permisos.js';
import { obtenerConfig } from '../config.js';
import { registrarAuditoria, OperacionAuditoria } from './auditoria.js';
import { crearRespuestaError, ErrorNegocio } from './errores.js';
import { validarTokenConfirmacion } from './confirmacion.js';

export type MarcaHerramienta = 'L' | 'W' | 'D' | 'I' | 'X';

export interface ContextoHerramienta {
  actor: Actor;
  extra?: any;
}

export interface DefinicionHerramienta<TShape extends ZodRawShape = ZodRawShape> {
  nombre: string;
  titulo: string;
  descripcion: string;
  marcas: MarcaHerramienta[];
  capacidad: Capacidad;
  coleccion?: string;
  operacion?: OperacionAuditoria;
  entrada?: TShape;
  contexto?: (args: any, actor: Actor) => Promise<ContextoPermiso> | ContextoPermiso;
  ejecutar: (args: any, ctx: ContextoHerramienta) => Promise<any>;
}

function calcularAnotaciones(marcas: MarcaHerramienta[]) {
  const readOnly = marcas.includes('L');
  const destructive = marcas.includes('D');
  const idempotent = marcas.includes('I');
  const openWorld = marcas.includes('X');

  return {
    readOnlyHint: readOnly,
    destructiveHint: destructive,
    idempotentHint: idempotent,
    openWorldHint: openWorld
  };
}

export function definirHerramienta<TShape extends ZodRawShape>(
  servidor: McpServer,
  defONombre: DefinicionHerramienta<TShape> | string,
  descripcion?: string,
  capacidad?: any,
  requiereConfirmacion?: boolean,
  entrada?: TShape,
  ejecutar?: (args: any, ctx: ContextoHerramienta) => Promise<any>
) {
  let def: DefinicionHerramienta<TShape>;
  if (typeof defONombre === 'string') {
    const marcas: MarcaHerramienta[] = requiereConfirmacion
      ? ['D']
      : (String(capacidad).includes('leer') ? ['L'] : ['W']);

    let entradaConConfirmacion = entrada || ({} as TShape);
    if (requiereConfirmacion) {
      entradaConConfirmacion = {
        ...entradaConConfirmacion,
        confirmar: z.boolean().default(false),
        motivo: z.string().optional(),
        tokenConfirmacion: z.string().optional()
      } as unknown as TShape;
    }

    def = {
      nombre: defONombre,
      titulo: defONombre.replace(/_/g, ' '),
      descripcion: descripcion || '',
      marcas,
      capacidad: capacidad as Capacidad,
      entrada: entradaConConfirmacion,
      ejecutar: ejecutar!
    };
  } else {
    def = defONombre;
  }

  const config = obtenerConfig();
  const marcasLista = Array.isArray(def.marcas) ? def.marcas : ['L'];
  const anotaciones = calcularAnotaciones(marcasLista);

  // Esquema de entrada base
  const inputSchema = def.entrada || {};

  servidor.registerTool(
    def.nombre,
    {
      title: def.titulo,
      description: def.descripcion,
      inputSchema,
      annotations: anotaciones
    },
    async (args: any, extra: any) => {
      const inicio = Date.now();
      let actor: Actor;

      try {
        actor = actorActual();
      } catch (err: any) {
        return crearRespuestaError(
          'ERROR_INTERNO',
          'No se pudo determinar el actor de la llamada.',
          'Verifique la autenticación o configuración de MCP_ACTOR_EMAIL.',
          err.message
        );
      }

      const esEscritura = def.marcas.includes('W') || def.marcas.includes('D');

      try {
        // 1. Verificación de permisos según matriz canónica
        const ctxPermiso = def.contexto ? await def.contexto(args, actor) : undefined;
        verificarPermiso(actor, def.capacidad, ctxPermiso);

        // 2. Control de modo solo lectura
        if (esEscritura && config.soloLectura) {
          throw new ErrorNegocio(
            'SOLO_LECTURA',
            'El servidor MCP está operando en modo SOLO LECTURA (MCP_MODO_SOLO_LECTURA=true).',
            'Para autorizar escrituras, desactive MCP_MODO_SOLO_LECTURA en el entorno del servidor tras validar en el emulador.'
          );
        }

        // 3. Control de operaciones destructivas [D]
        if (def.marcas.includes('D') && args) {
          if (args.confirmar) {
            if (!args.motivo || String(args.motivo).trim().length < 5) {
              throw new ErrorNegocio(
                'REQUIERE_CONFIRMACION',
                'Para operaciones destructivas se exige un "motivo" explicativo de al menos 5 caracteres.',
                'Indique el motivo en el parámetro motivo.'
              );
            }
            // Validar token si viene provisto
            if (args.tokenConfirmacion) {
              const { confirmar, motivo, tokenConfirmacion, ...restoParams } = args;
              validarTokenConfirmacion(tokenConfirmacion, def.nombre, restoParams);
            }
          }
        }

        // 4. Ejecución
        const resultado = await def.ejecutar(args, { actor, extra });
        const duracionMs = Date.now() - inicio;

        // 5. Auditoría
        await registrarAuditoria({
          herramienta: def.nombre,
          actor: {
            uid: actor.uid,
            nombre: actor.nombre,
            rol: actor.rol,
            email: actor.email
          },
          coleccion: def.coleccion,
          idDoc: args?.id || args?.idDoc || resultado?.id,
          operacion: def.operacion || (def.marcas.includes('D') ? 'eliminar' : esEscritura ? 'actualizar' : 'consultar'),
          camposModificados: Object.keys(args || {}),
          antes: resultado?._antes,
          despues: resultado?._despues || resultado,
          duracionMs,
          ok: true
        });

        // Formatear salida estructurada
        const textoResumen = typeof resultado === 'string'
          ? resultado
          : resultado?.resumen || resultado?.mensaje || JSON.stringify(resultado, null, 2);

        return {
          content: [{ type: 'text', text: String(textoResumen) }],
          structuredContent: resultado
        };
      } catch (error: any) {
        const duracionMs = Date.now() - inicio;

        // Registrar fallo en auditoría
        await registrarAuditoria({
          herramienta: def.nombre,
          actor: {
            uid: actor.uid,
            nombre: actor.nombre,
            rol: actor.rol,
            email: actor.email
          },
          coleccion: def.coleccion,
          operacion: def.operacion || 'consultar',
          duracionMs,
          ok: false,
          error: error.message
        });

        if (error instanceof ErrorPermiso) {
          return crearRespuestaError(
            'PERMISO_DENEGADO',
            error.message,
            `Roles con acceso: ${error.rolesPermitidos.join(', ')}.`
          );
        }

        if (error instanceof ErrorNegocio) {
          return crearRespuestaError(
            error.codigo,
            error.message,
            error.sugerencia,
            error.detalles
          );
        }

        return crearRespuestaError(
          'ERROR_INTERNO',
          error.message || 'Error no controlado durante la ejecución de la herramienta.',
          'Consulte los registros de stderr o notifique al administrador.',
          error.stack
        );
      }
    }
  );
}
