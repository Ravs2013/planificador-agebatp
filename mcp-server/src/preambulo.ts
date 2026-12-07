import fs from 'node:fs';
import path from 'node:path';

// Carga automática de archivo .env si existe (Node 20.6+)
const rutasEnv = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(process.cwd(), 'mcp-server/.env')
];
for (const p of rutasEnv) {
  if (fs.existsSync(p)) {
    try {
      if (typeof (process as any).loadEnvFile === 'function') {
        (process as any).loadEnvFile(p);
      }
      break;
    } catch {
      // Ignorar si hay error de sintaxis en .env
    }
  }
}

// Fijar TZ a America/Lima antes de que se evalúe cualquier import o helper de fechas
process.env.TZ ??= 'America/Lima';

// Validar que el desfase con UTC sea exactamente -300 minutos (UTC-5)
const offsetMinutos = new Date().getTimezoneOffset();
if (offsetMinutos !== 300) {
  console.error(
    `[ADVERTENCIA CRÍTICA] Zona horaria no es America/Lima (desfase actual: ${offsetMinutos} min, esperado: 300 min).`
  );
}

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
