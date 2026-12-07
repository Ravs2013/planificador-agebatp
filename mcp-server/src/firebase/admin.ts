import { initializeApp, getApps, cert, applicationDefault, App } from 'firebase-admin/app';
import { getFirestore, Firestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getStorage, Storage } from 'firebase-admin/storage';
import { obtenerConfig } from '../config.js';
import fs from 'node:fs';
import path from 'node:path';

let _app: App | null = null;
let _db: Firestore | null = null;
let _auth: Auth | null = null;
let _storage: Storage | null = null;

export function inicializarFirebase(): {
  app: App;
  db: Firestore;
  auth: Auth;
  storage: Storage;
  esEmulador: boolean;
} {
  if (_app && _db && _auth && _storage) {
    const esEmulador = Boolean(
      process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST
    );
    return { app: _app, db: _db, auth: _auth, storage: _storage, esEmulador };
  }

  const config = obtenerConfig();
  const esEmulador = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
    config.firestoreEmulatorHost ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST ||
    config.authEmulatorHost
  );

  let credential: any = undefined;

  // Rutas candidatas para serviceAccountKey.json
  const rutasCandidatas = [
    config.googleApplicationCredentials,
    path.resolve(process.cwd(), 'serviceAccountKey.json'),
    path.resolve(process.cwd(), '../serviceAccountKey.json'),
    path.resolve(process.cwd(), 'frontend/serviceAccountKey.json'),
    'C:\\Users\\perum\\Desktop\\PLANIFICADOR-MENSUAL-AGEBATP\\frontend\\serviceAccountKey.json'
  ].filter(Boolean) as string[];

  const rutaSaEncontrada = rutasCandidatas.find((p) => fs.existsSync(p));

  if (rutaSaEncontrada) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = rutaSaEncontrada;
  }

  if (esEmulador) {
    // En modo emulador no se requiere credencial estricta
    credential = applicationDefault();
  } else if (config.serviceAccountBase64) {
    const jsonStr = Buffer.from(config.serviceAccountBase64, 'base64').toString('utf-8');
    const sa = JSON.parse(jsonStr);
    credential = cert(sa);
  } else if (config.serviceAccountJson) {
    const sa = JSON.parse(config.serviceAccountJson);
    credential = cert(sa);
  } else if (rutaSaEncontrada) {
    const sa = JSON.parse(fs.readFileSync(rutaSaEncontrada, 'utf-8'));
    credential = cert(sa);
  } else {
    // Si no se proporcionó archivo explícito, intentar Application Default Credentials
    credential = applicationDefault();
  }

  const apps = getApps();
  if (apps.length > 0 && apps[0]) {
    _app = apps[0];
  } else {
    _app = initializeApp({
      credential,
      projectId: config.projectId,
      storageBucket: config.storageBucket
    });
  }

  _db = getFirestore(_app);
  _db.settings({ ignoreUndefinedProperties: true });

  _auth = getAuth(_app);
  _storage = getStorage(_app);

  return { app: _app, db: _db, auth: _auth, storage: _storage, esEmulador };
}

export function obtenerFirestore(): Firestore {
  if (!_db) inicializarFirebase();
  return _db!;
}

export function obtenerAuth(): Auth {
  if (!_auth) inicializarFirebase();
  return _auth!;
}

export function obtenerStorage(): Storage {
  if (!_storage) inicializarFirebase();
  return _storage!;
}

export { FieldValue };
