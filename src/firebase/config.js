/* ════════════════════════════════════════════════════════════════
   Firebase Configuration — AGEBATP UGEL 03
   Lee todas las credenciales de variables de entorno (VITE_*)
   ════════════════════════════════════════════════════════════════ */

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, enableMultiTabIndexedDbPersistence } from "firebase/firestore";
import { getStorage } from "firebase/storage";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/* Habilitar persistencia offline multi-tab para Firestore */
enableMultiTabIndexedDbPersistence(db).catch((err) => {
  if (err.code === "failed-precondition") {
    console.warn(
      "Firestore offline: multiples tabs abiertos, solo uno puede habilitar persistencia."
    );
  } else if (err.code === "unimplemented") {
    console.warn("Firestore offline: este navegador no soporta persistencia.");
  }
});

/* ── Firebase App Check (reCAPTCHA v3) ──
   Protege Firestore, Storage y AI Logic contra abusos.
   En desarrollo se usa debug token; en producción se requiere
   la clave del sitio reCAPTCHA v3 en VITE_RECAPTCHA_SITE_KEY. */
if (import.meta.env.DEV) {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
if (recaptchaSiteKey) {
  import("firebase/app-check").then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
      console.log("[OK] Firebase App Check inicializado con reCAPTCHA v3");
    } catch (e) {
      console.warn("[WARN] Error al inicializar App Check:", e);
    }
  });
}

/* ── Google Gemini API Direct Client (sin depender de Firebase AI Logic / App Check) ──
   Llama directamente a generativelanguage.googleapis.com usando VITE_GEMINI_API_KEY,
   manteniendo compatibilidad total con model.generateContent() y model.generateContentStream(). */
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function getGeminiApiKey() {
  return (
    import.meta.env.VITE_GEMINI_API_KEY ||
    (typeof window !== "undefined" && window.localStorage?.getItem("AGEBATP_GEMINI_API_KEY")) ||
    import.meta.env.VITE_FIREBASE_API_KEY
  );
}

function buildGeminiPayload(input, defaultGenerationConfig = {}) {
  let rawContents = input;
  let extraConfig = {};

  if (input && typeof input === "object" && !Array.isArray(input) && Array.isArray(input.contents)) {
    rawContents = input.contents;
    extraConfig = input.generationConfig || {};
  }

  let contents;
  if (typeof rawContents === "string") {
    contents = [{ role: "user", parts: [{ text: rawContents }] }];
  } else if (Array.isArray(rawContents)) {
    const isContentObjects = rawContents.every(
      (item) => item && typeof item === "object" && Array.isArray(item.parts)
    );
    if (isContentObjects) {
      contents = rawContents;
    } else {
      const parts = rawContents.map((item) =>
        typeof item === "string" ? { text: item } : item
      );
      contents = [{ role: "user", parts }];
    }
  } else {
    contents = [{ role: "user", parts: [{ text: String(rawContents ?? "") }] }];
  }

  const mergedConfig = { ...defaultGenerationConfig, ...extraConfig };
  const payload = { contents };
  if (Object.keys(mergedConfig).length > 0) {
    payload.generationConfig = mergedConfig;
  }
  return payload;
}

function extractTextFromCandidate(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || "").join("");
}

async function fetchGeminiWithFallback(modelName, endpointSuffix, payload, apiKey) {
  const modelsToTry =
    modelName === "gemini-2.5-pro"
      ? ["gemini-2.5-pro", "gemini-2.5-flash"]
      : [modelName];

  let lastError = null;
  for (const currentModel of modelsToTry) {
    const url = `${GEMINI_API_BASE}/${currentModel}:${endpointSuffix}?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return res;
    }

    const errText = await res.text();
    let errMsg = `Error ${res.status} en Gemini (${currentModel})`;
    try {
      const errJson = JSON.parse(errText);
      if (errJson?.error?.message) {
        errMsg = errJson.error.message;
      }
    } catch {
      if (errText) errMsg = errText.slice(0, 300);
    }
    lastError = new Error(errMsg);

    // Si es un error de cuota/sobrecarga en 2.5-pro (429/503), reintenta automáticamente con 2.5-flash
    if (res.status !== 429 && res.status !== 503 && res.status !== 500) {
      break;
    }
    console.warn(`[WARN] ${currentModel} devolvió ${res.status}, cambiando automáticamente a respaldo...`);
  }

  throw lastError || new Error("No se pudo conectar con Google Gemini API.");
}

function createDirectGeminiModel(modelName, defaultGenerationConfig = {}) {
  return {
    async generateContent(input) {
      const apiKey = getGeminiApiKey();
      const payload = buildGeminiPayload(input, defaultGenerationConfig);
      const res = await fetchGeminiWithFallback(modelName, "generateContent", payload, apiKey);
      const data = await res.json();
      const fullText = extractTextFromCandidate(data);
      return {
        response: {
          text: () => fullText,
          candidates: data.candidates,
        },
      };
    },

    async generateContentStream(input) {
      const apiKey = getGeminiApiKey();
      const payload = buildGeminiPayload(input, defaultGenerationConfig);
      const res = await fetchGeminiWithFallback(modelName, "generateContent", payload, apiKey);
      const data = await res.json();
      const fullText = extractTextFromCandidate(data);

      // Emitir en fragmentos para actualizar fluidamente la barra de progreso de la UI
      async function* chunkGenerator() {
        const chunkSize = 180;
        for (let i = 0; i < fullText.length; i += chunkSize) {
          const slice = fullText.slice(i, i + chunkSize);
          yield { text: () => slice };
        }
      }

      return {
        stream: chunkGenerator(),
        response: Promise.resolve({
          text: () => fullText,
          candidates: data.candidates,
        }),
      };
    },
  };
}

let _chatModel = null;

export async function getAIInstance() {
  return { backend: "google-gemini-direct" };
}

export async function getChatModel() {
  if (!_chatModel) {
    _chatModel = createDirectGeminiModel("gemini-2.5-flash");
  }
  return _chatModel;
}

export async function getVisionModel(modelName = "gemini-2.5-pro") {
  return createDirectGeminiModel(modelName, {
    responseMimeType: "application/json",
  });
}


