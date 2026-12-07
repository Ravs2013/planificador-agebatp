import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Actor, actorContext } from '../auth/actor.js';

export async function iniciarTransporteStdio(servidor: McpServer, actor: Actor): Promise<void> {
  // Redirigir console.log accidental a console.error para no corromper stdout
  const originalLog = console.log;
  console.log = (...args: any[]) => {
    console.error(...args);
  };

  const transport = new StdioServerTransport();

  await actorContext.run(actor, async () => {
    await servidor.connect(transport);
    console.error(`[agebatp-mcp] Servidor conectado en modo stdio. Actor: ${actor.nombre} (${actor.rol})`);
  });
}
