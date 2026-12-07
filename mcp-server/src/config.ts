import { z } from 'zod';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const configSchema = z.object({
  // Firebase
  projectId: z.string().default('planificador-agebatp'),
  googleApplicationCredentials: z.string().optional(),
  serviceAccountJson: z.string().optional(),
  serviceAccountBase64: z.string().optional(),
  storageBucket: z.string().default('planificador-agebatp.firebasestorage.app'),
  firebaseWebApiKey: z.string().optional(),
  functionsRegion: z.string().default('us-central1'),

  // Emulador
  firestoreEmulatorHost: z.string().optional(),
  authEmulatorHost: z.string().optional(),
  storageEmulatorHost: z.string().optional(),

  // Actor y comportamiento
  actorEmail: z.string().email().default('perumaster201@gmail.com'),
  soloLectura: z.boolean().default(false),
  perfil: z.enum([
    'planificador',
    'monitoreo',
    'informes',
    'directorio',
    'concursos',
    'admin',
    'completo'
  ]).default('completo'),
  modulos: z.array(z.string()).default([]),
  limiteLista: z.number().int().min(1).max(200).default(50),
  enmascararDatos: z.boolean().default(false),
  tz: z.string().default('America/Lima'),

  // Archivos
  directoriosPermitidos: z.array(z.string()).default([]),
  directorioSalida: z.string().default(''),
  maxMbArchivo: z.number().default(10),

  // Transporte
  transporte: z.enum(['stdio', 'http']).default('stdio'),
  httpHost: z.string().default('127.0.0.1'),
  httpPort: z.number().int().default(8787),
  httpAllowedHosts: z.array(z.string()).default(['localhost', '127.0.0.1']),
  apiKeysJson: z.record(z.string(), z.string()).default({}),
  aceptarIdTokenFirebase: z.boolean().default(true),

  // n8n
  n8nBaseUrl: z.string().optional(),
  n8nWebhookToken: z.string().optional(),
  n8nNotificarPorDefecto: z.boolean().default(false),

  // IA
  iaProveedor: z.enum(['vertex', 'gemini_api', 'ninguno']).default('gemini_api'),
  geminiApiKey: z.string().optional(),
  vertexLocation: z.string().default('us-central1'),
  iaModeloTexto: z.string().default('gemini-2.5-flash'),
  iaModeloVision: z.string().default('gemini-2.5-pro'),

  // Subidas
  subidasModo: z.enum(['callable', 'directo', 'desactivado']).default('callable'),
  gdriveSaJson: z.string().optional(),
  gdriveSharedDriveId: z.string().optional(),
  msClientId: z.string().optional(),
  msClientSecret: z.string().optional(),
  msTenant: z.string().optional(),
  sharepointDriveId: z.string().optional(),

  // Credenciales y Reclamos
  claveInicial: z.enum(['enlace', 'dni', 'aleatoria']).default('enlace'),
  reclamoPlazoDiasHabiles: z.number().int().default(30)
});

export type Config = z.infer<typeof configSchema>;

function parseBooleanEnv(val: string | undefined, def: boolean): boolean {
  if (val === undefined || val === '') return def;
  const lower = val.trim().toLowerCase();
  return lower === 'true' || lower === '1' || lower === 'si' || lower === 'yes';
}

export function cargarConfiguracion(): Config {
  const env = process.env;

  const rawApiKeys = env.MCP_API_KEYS_JSON ? JSON.parse(env.MCP_API_KEYS_JSON) : {};
  const modulosRaw = env.MCP_MODULOS
    ? env.MCP_MODULOS.split(',').map((m) => m.trim().toLowerCase()).filter(Boolean)
    : [];

  const rawDirs = env.MCP_DIR_ARCHIVOS_PERMITIDOS
    ? env.MCP_DIR_ARCHIVOS_PERMITIDOS.split(';').map((d) => path.resolve(d.trim())).filter(Boolean)
    : [path.resolve('..')]; // por defecto la raíz del proyecto

  const esCloudFunction = Boolean(
    env.FUNCTION_NAME || env.K_SERVICE || env.FIREBASE_CONFIG
  );

  const dirSalida = env.MCP_DIR_SALIDA
    ? path.resolve(env.MCP_DIR_SALIDA)
    : esCloudFunction
      ? path.join(os.tmpdir(), 'salidas')
      : path.resolve('salidas');

  if (!fs.existsSync(dirSalida)) {
    try {
      fs.mkdirSync(dirSalida, { recursive: true });
    } catch {
      // Ignorar si no se puede crear inmediatamente
    }
  }

  const rawConfig = {
    projectId: env.FIREBASE_PROJECT_ID || 'planificador-agebatp',
    googleApplicationCredentials: env.GOOGLE_APPLICATION_CREDENTIALS,
    serviceAccountJson: env.FIREBASE_SERVICE_ACCOUNT_JSON,
    serviceAccountBase64: env.FIREBASE_SERVICE_ACCOUNT_BASE64,
    storageBucket: env.FIREBASE_STORAGE_BUCKET || 'planificador-agebatp.firebasestorage.app',
    firebaseWebApiKey: env.FIREBASE_WEB_API_KEY,
    functionsRegion: env.FUNCTIONS_REGION || 'us-central1',

    firestoreEmulatorHost: env.FIRESTORE_EMULATOR_HOST,
    authEmulatorHost: env.FIREBASE_AUTH_EMULATOR_HOST,
    storageEmulatorHost: env.FIREBASE_STORAGE_EMULATOR_HOST,

    actorEmail: env.MCP_ACTOR_EMAIL || 'perumaster201@gmail.com',
    soloLectura: parseBooleanEnv(env.MCP_MODO_SOLO_LECTURA, false),
    perfil: env.MCP_PERFIL || 'completo',
    modulos: modulosRaw,
    limiteLista: env.MCP_LIMITE_LISTA ? parseInt(env.MCP_LIMITE_LISTA, 10) : 50,
    enmascararDatos: parseBooleanEnv(env.MCP_ENMASCARAR_DATOS, false),
    tz: env.TZ || 'America/Lima',

    directoriosPermitidos: rawDirs,
    directorioSalida: dirSalida,
    maxMbArchivo: env.MCP_MAX_MB_ARCHIVO ? parseFloat(env.MCP_MAX_MB_ARCHIVO) : 10,

    transporte: env.MCP_TRANSPORT || 'stdio',
    httpHost: env.MCP_HTTP_HOST || '127.0.0.1',
    httpPort: env.MCP_HTTP_PORT ? parseInt(env.MCP_HTTP_PORT, 10) : 8787,
    httpAllowedHosts: env.MCP_HTTP_ALLOWED_HOSTS
      ? env.MCP_HTTP_ALLOWED_HOSTS.split(',').map((h) => h.trim()).filter(Boolean)
      : ['localhost', '127.0.0.1'],
    apiKeysJson: rawApiKeys,
    aceptarIdTokenFirebase: parseBooleanEnv(env.MCP_ACEPTAR_ID_TOKEN_FIREBASE, true),

    n8nBaseUrl: env.N8N_BASE_URL,
    n8nWebhookToken: env.N8N_WEBHOOK_TOKEN,
    n8nNotificarPorDefecto: parseBooleanEnv(env.N8N_NOTIFICAR_POR_DEFECTO, false),

    iaProveedor: env.IA_PROVEEDOR || 'gemini_api',
    geminiApiKey: env.GEMINI_API_KEY,
    vertexLocation: env.VERTEX_LOCATION || 'us-central1',
    iaModeloTexto: env.IA_MODELO_TEXTO || 'gemini-2.5-flash',
    iaModeloVision: env.IA_MODELO_VISION || 'gemini-2.5-pro',

    subidasModo: env.SUBIDAS_MODO || 'callable',
    gdriveSaJson: env.GDRIVE_SA_JSON,
    gdriveSharedDriveId: env.GDRIVE_SHARED_DRIVE_ID,
    msClientId: env.MS_CLIENT_ID,
    msClientSecret: env.MS_CLIENT_SECRET,
    msTenant: env.MS_TENANT,
    sharepointDriveId: env.SHAREPOINT_DRIVE_ID,

    claveInicial: env.MCP_CLAVE_INICIAL || 'enlace',
    reclamoPlazoDiasHabiles: env.RECLAMO_PLAZO_DIAS_HABILES
      ? parseInt(env.RECLAMO_PLAZO_DIAS_HABILES, 10)
      : 30
  };

  const parsed = configSchema.safeParse(rawConfig);
  if (!parsed.success) {
    console.error('Error de validación en la configuración del servidor MCP:');
    console.error(JSON.stringify(parsed.error.format(), null, 2));
    throw new Error('Configuración inválida');
  }

  return parsed.data;
}

let _configInstancia: Config | null = null;
export function obtenerConfig(): Config {
  if (!_configInstancia) {
    _configInstancia = cargarConfiguracion();
  }
  return _configInstancia;
}
