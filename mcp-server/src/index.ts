import './preambulo.js';
import { obtenerConfig } from './config.js';
import { inicializarFirebase } from './firebase/admin.js';
import { resolverActorPorEmail } from './auth/actor.js';
import { crearServidorMCP } from './servidor.js';
import { iniciarTransporteStdio } from './transporte/stdio.js';
import { iniciarTransporteHTTP } from './transporte/http.js';

async function main() {
  const config = obtenerConfig();
  const { esEmulador } = inicializarFirebase();

  console.error(`[agebatp-mcp] Inicializando servidor en modo ${esEmulador ? 'EMULADOR' : 'PRODUCCIÓN'}...`);

  if (config.transporte === 'http') {
    iniciarTransporteHTTP();
  } else {
    // Transporte stdio (por defecto)
    const actor = await resolverActorPorEmail(config.actorEmail);
    const servidor = crearServidorMCP();
    await iniciarTransporteStdio(servidor, actor);
  }
}

main().catch((err) => {
  console.error('[agebatp-mcp] Error fatal en el arranque:', err);
  process.exit(1);
});
