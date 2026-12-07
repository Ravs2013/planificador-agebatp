import { AsyncLocalStorage } from 'node:async_hooks';

export interface PDFCapturado {
  nombreArchivo: string;
  bytes: Buffer;
}

// Capturador compartido con src/compat/jspdf.cjs
const capturador: AsyncLocalStorage<PDFCapturado[]> =
  (globalThis as any).__agebatpCapturadorPDF ||
  ((globalThis as any).__agebatpCapturadorPDF = new AsyncLocalStorage<PDFCapturado[]>());

/**
 * Ejecuta una función generadora de PDF interceptando llamadas a doc.save()
 * o capturando la salida jsPDF directamente sin escribir archivos sueltos a disco.
 */
export async function capturarPDFs<T>(
  fn: () => Promise<T> | T
): Promise<{ resultado: T; archivos: PDFCapturado[] }> {
  const lote: PDFCapturado[] = [];
  const resultado = await capturador.run(lote, async () => {
    return await fn();
  });

  // Si no se llamó a save() pero fn retornó la instancia jsPDF
  if (lote.length === 0 && resultado && typeof (resultado as any).output === 'function') {
    const doc = resultado as any;
    const arrayBuffer = doc.output('arraybuffer');
    lote.push({
      nombreArchivo: 'documento.pdf',
      bytes: Buffer.from(arrayBuffer)
    });
  }

  return { resultado, archivos: lote };
}
