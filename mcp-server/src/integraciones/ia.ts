import { GoogleGenAI } from '@google/genai';
import { obtenerConfig } from '../config.js';
import { ErrorNegocio } from '../nucleo/errores.js';

let _aiClient: GoogleGenAI | null = null;

function obtenerClienteIA(): GoogleGenAI {
  if (_aiClient) return _aiClient;

  const config = obtenerConfig();
  if (config.iaProveedor === 'ninguno') {
    throw new ErrorNegocio(
      'INTEGRACION_NO_CONFIGURADA',
      'La integración con Inteligencia Artificial está desactivada (IA_PROVEEDOR=ninguno).',
      'Configure IA_PROVEEDOR=gemini_api o IA_PROVEEDOR=vertex junto con GEMINI_API_KEY o credenciales de GCP.'
    );
  }

  if (config.iaProveedor === 'gemini_api') {
    if (!config.geminiApiKey) {
      throw new ErrorNegocio(
        'INTEGRACION_NO_CONFIGURADA',
        'Falta configurar la variable GEMINI_API_KEY para el proveedor gemini_api.',
        'Obtenga una clave en Google AI Studio y defina GEMINI_API_KEY.'
      );
    }
    _aiClient = new GoogleGenAI({ apiKey: config.geminiApiKey });
  } else {
    // Vertex AI
    _aiClient = new GoogleGenAI({
      vertexAI: {
        project: config.projectId,
        location: config.vertexLocation
      }
    });
  }

  return _aiClient;
}

/**
 * Genera texto estructurado o JSON con el modelo de lenguaje
 */
export async function generarContenidoIA(
  prompt: string,
  opciones: {
    modelo?: string;
    esquemaJson?: boolean;
    temperatura?: number;
  } = {}
): Promise<string> {
  const ai = obtenerClienteIA();
  const config = obtenerConfig();
  const modelName = opciones.modelo || config.iaModeloTexto;

  const configGen: any = {};
  if (opciones.esquemaJson) {
    configGen.responseMimeType = 'application/json';
  }
  if (opciones.temperatura !== undefined) {
    configGen.temperature = opciones.temperatura;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: configGen
    });

    return response.text || '';
  } catch (err: any) {
    throw new ErrorNegocio(
      'INTEGRACION_FALLIDA',
      `Fallo en la llamada al modelo Gemini (${modelName}): ${err.message}`,
      'Verifique la conectividad, las cuotas de la API o la validez de la clave/proyecto GCP.'
    );
  }
}

/**
 * Procesa imágenes o documentos PDF mediante visión computacional y OCR
 */
export async function procesarVisionIA(
  prompt: string,
  archivoBase64: string,
  mimeType: string,
  opciones: {
    modelo?: string;
    esquemaJson?: boolean;
  } = {}
): Promise<string> {
  const ai = obtenerClienteIA();
  const config = obtenerConfig();
  const modelName = opciones.modelo || config.iaModeloVision;

  const configGen: any = {};
  if (opciones.esquemaJson) {
    configGen.responseMimeType = 'application/json';
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: archivoBase64,
                mimeType
              }
            }
          ]
        }
      ],
      config: configGen
    });

    return response.text || '';
  } catch (err: any) {
    throw new ErrorNegocio(
      'INTEGRACION_FALLIDA',
      `Fallo en la llamada de visión Gemini (${modelName}): ${err.message}`,
      'Verifique que el formato y tamaño del archivo sean aceptados por el modelo de visión.'
    );
  }
}
