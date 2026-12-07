import { obtenerConfig } from '../config.js';

export async function enviarWebhookN8N(
  endpoint: string,
  payload: any
): Promise<{ enviado: boolean; estado: 'enviada' | 'omitida' | 'fallida'; respuesta?: any; error?: string }> {
  const config = obtenerConfig();
  if (!config.n8nBaseUrl) {
    return { enviado: false, estado: 'omitida', error: 'N8N_BASE_URL no está configurado.' };
  }

  const url = `${config.n8nBaseUrl.replace(/\/+$/, '')}/${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (config.n8nWebhookToken) {
    headers['X-Webhook-Token'] = config.n8nWebhookToken;
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const text = await res.text();
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return {
      enviado: res.ok,
      estado: res.ok ? 'enviada' : 'fallida',
      respuesta: data
    };
  } catch (err: any) {
    console.warn(`[n8n] Error al disparar webhook a ${endpoint}:`, err.message);
    return {
      enviado: false,
      estado: 'fallida',
      error: err.message
    };
  }
}
