import * as originalMembrete from '../../../src/pdf/membrete.js';
import { ACTIVOS_DATA_URL } from './activos.js';

export const M = originalMembrete.M;
export const CONTENT_W = originalMembrete.CONTENT_W;
export const BANNER_BOTTOM = originalMembrete.BANNER_BOTTOM;
export const BODY_TOP_PAGE1 = originalMembrete.BODY_TOP_PAGE1;
export const BODY_TOP_OTHER = originalMembrete.BODY_TOP_OTHER;
export const BODY_BOTTOM = originalMembrete.BODY_BOTTOM;
export const mmFromPt = originalMembrete.mmFromPt;
export const aplicarFuentesArial = originalMembrete.aplicarFuentesArial;
export const marcoEsquinasQR = originalMembrete.marcoEsquinasQR;
export const drawChrome = originalMembrete.drawChrome;
export const dibujarPieEsinad = originalMembrete.dibujarPieEsinad;
export const drawAnio = originalMembrete.drawAnio;
export const drawSignatureBlock = originalMembrete.drawSignatureBlock;

/**
 * Reemplazo en Node de loadImageDataURL para servir data URLs precargados
 * sin depender de fetch ni FileReader de navegador.
 */
export async function loadImageDataURL(url) {
  if (!url) return null;
  const clave = String(url).trim();
  const nombreLimpio = clave.split('/').pop() || clave;
  return ACTIVOS_DATA_URL[clave] || ACTIVOS_DATA_URL[nombreLimpio] || ACTIVOS_DATA_URL['/' + nombreLimpio] || null;
}
