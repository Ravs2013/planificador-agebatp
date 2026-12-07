import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { obtenerConfig } from '../config.js';
import { obtenerAuth, obtenerFirestore } from '../firebase/admin.js';
import { resolverActorPorEmail, actorContext, Actor } from '../auth/actor.js';
import { crearServidorMCP } from '../servidor.js';

export function crearAppExpressMCP(): express.Express {
  const config = obtenerConfig();
  const app = express();

  // Middleware de CORS para agentes web (Claude Web, navegadores, LibreChat, Dify, etc.)
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'mcp-session-id']
  }));

  app.use(express.json({ limit: '15mb' }));

  // Middleware de protección contra DNS Rebinding validando el header Host
  app.use((req: Request, res: Response, next: NextFunction) => {
    const esCloudFunction = Boolean(
      process.env.FUNCTION_NAME ||
      process.env.K_SERVICE ||
      process.env.FIREBASE_CONFIG
    );

    const hostHeader = (req.headers.host || '').split(':')[0]?.toLowerCase() || '';

    // Si se ejecuta en Cloud Functions / Firebase Hosting, permitir dominios oficiales automáticamente
    if (esCloudFunction) {
      if (
        hostHeader.endsWith('.web.app') ||
        hostHeader.endsWith('.firebaseapp.com') ||
        hostHeader.endsWith('.cloudfunctions.net') ||
        hostHeader.endsWith('.run.app')
      ) {
        return next();
      }
    }

    const permitido = config.httpAllowedHosts.some((h) => {
      const hLower = h.toLowerCase().trim();
      if (hLower === '*' || hLower === 'all') return true;
      if (hLower.startsWith('*.')) {
        return hostHeader.endsWith(hLower.slice(1));
      }
      return hLower === hostHeader;
    });

    if (!permitido) {
      res.status(403).json({
        error: `Host no autorizado '${hostHeader}' (DNS Rebinding Protection). Verifique MCP_HTTP_ALLOWED_HOSTS en su archivo .env.`
      });
      return;
    }
    next();
  });

  // Endpoint de salud y diagnóstico
  const manejarSalud = (_req: Request, res: Response) => {
    res.json({
      estado: 'ok',
      servidor: 'agebatp-mcp',
      transporte: 'Streamable HTTP (MCP Standard 2024-11-05+)',
      plataforma: process.env.FUNCTION_NAME || process.env.K_SERVICE
        ? 'Firebase Cloud Functions (2nd Gen)'
        : 'Node.js Express',
      endpointMcp: '/mcp',
      tiempo: new Date().toISOString(),
      soloLectura: config.soloLectura,
      perfil: config.perfil,
      instrucciones: 'Para conectar un agente MCP como Claude Web, configure el endpoint en /mcp con la cabecera "Authorization: Bearer <API_KEY>" o el parámetro "?apiKey=<API_KEY>".'
    });
  };

  app.get('/salud', manejarSalud);
  app.get('/mcp/salud', manejarSalud);

  // Endpoint de descarga directa de PDFs y documentos oficiales generados por MCP
  const manejarDescarga = async (req: Request, res: Response) => {
    try {
      const nombreRaw = String(req.params.nombre || '').trim();
      const nombreLimpio = nombreRaw.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
      if (!nombreLimpio) {
        res.status(400).json({ error: 'Nombre de archivo inválido.' });
        return;
      }

      const rutaLocal = path.join(config.directorioSalida, nombreLimpio);
      let buffer: Buffer | null = null;
      let mimeType = 'application/pdf';

      if (fs.existsSync(rutaLocal)) {
        buffer = fs.readFileSync(rutaLocal);
      } else {
        const snap = await obtenerFirestore().collection('mcpArchivosGenerados').doc(nombreLimpio).get();
        if (snap.exists) {
          const data = snap.data() || {};
          if (data.base64) {
            const rawBuf = Buffer.from(data.base64, 'base64');
            buffer = data.comprimido === 'gzip' ? zlib.gunzipSync(rawBuf) : rawBuf;
            if (data.mimeType) mimeType = data.mimeType;
          }
        }
      }

      if (!buffer) {
        res.status(404).json({ error: `El archivo '${nombreLimpio}' no fue encontrado o ha expirado.` });
        return;
      }

      const ext = path.extname(nombreLimpio).toLowerCase();
      if (ext === '.docx') {
        mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      } else if (ext === '.xlsx') {
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      }

      const disposition = req.query.download === '1' ? 'attachment' : 'inline';
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `${disposition}; filename="${nombreLimpio}"`);
      res.setHeader('Content-Length', String(buffer.length));
      res.send(buffer);
    } catch (err: any) {
      res.status(500).json({ error: `Error al descargar archivo: ${err.message}` });
    }
  };

  app.get('/mcp/descargas/:nombre', manejarDescarga);
  app.get('/descargas/:nombre', manejarDescarga);

  // Autenticación HTTP
  const autenticar = async (req: Request): Promise<Actor | null> => {
    let token = '';
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.headers['x-api-key']) {
      token = String(req.headers['x-api-key']).trim();
    } else if (typeof req.query.token === 'string') {
      token = req.query.token.trim();
    } else if (typeof req.query.apiKey === 'string') {
      token = req.query.apiKey.trim();
    }

    // Si no se proporcionó token, usar el actor por defecto (modo conector abierto para Claude Web)
    if (!token) {
      return await resolverActorPorEmail(config.actorEmail);
    }

    // 1. Clave simple configurada en variable de entorno MCP_API_KEY o fallback por defecto
    const claveValida = (process.env.MCP_API_KEY || 'agebatp-secret-2026').trim();
    if (token === claveValida) {
      return await resolverActorPorEmail(config.actorEmail);
    }

    // 2. Clave de API registrada en config.apiKeysJson (por hash SHA-256 o texto plano)
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    if (config.apiKeysJson) {
      if (config.apiKeysJson[tokenHash]) {
        return await resolverActorPorEmail(config.apiKeysJson[tokenHash]!);
      }
      if (config.apiKeysJson[token]) {
        return await resolverActorPorEmail(config.apiKeysJson[token]!);
      }
    }

    // 3. ID Token de Firebase
    if (config.aceptarIdTokenFirebase) {
      try {
        const auth = obtenerAuth();
        const decoded = await auth.verifyIdToken(token);
        if (decoded.email) {
          return await resolverActorPorEmail(decoded.email);
        }
      } catch (e: any) {
        console.warn('[HTTP Auth] Token de Firebase inválido:', e.message);
      }
    }

    return null;
  };

  // Endpoint MCP Streamable HTTP (soporta GET para streams y POST para mensajes)
  // Soporta tanto '/mcp' como '/' (en caso de que el rewrite de Firebase Hosting elimine el prefijo)
  const manejarMcp = async (req: Request, res: Response) => {
    // Si es un GET sin credenciales (por ejemplo, alguien abriendo el enlace en el navegador), mostrar salud
    if (
      req.method === 'GET' &&
      !req.headers.authorization &&
      !req.query.token &&
      !req.query.apiKey &&
      !req.headers['x-api-key']
    ) {
      return manejarSalud(req, res);
    }

    const actor = await autenticar(req);
    if (!actor) {
      res.status(401).json({
        error: 'Credenciales inválidas o no proporcionadas. Envíe cabecera "Authorization: Bearer <API_KEY>" o parámetro "?token=<API_KEY>".'
      });
      return;
    }

    const servidor = crearServidorMCP();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined // stateless mode
    });

    await actorContext.run(actor, async () => {
      await servidor.connect(transport);
      await transport.handleRequest(req, res, req.body);
    });
  };

  app.post('/mcp', manejarMcp);
  app.get('/mcp', manejarMcp);
  app.post('/', manejarMcp);
  app.get('/', manejarMcp);

  return app;
}

export function iniciarTransporteHTTP(): void {
  const config = obtenerConfig();
  const app = crearAppExpressMCP();

  app.listen(config.httpPort, config.httpHost, () => {
    console.error(
      `[agebatp-mcp] Servidor HTTP escuchando en http://${config.httpHost}:${config.httpPort}/mcp`
    );
  });
}
