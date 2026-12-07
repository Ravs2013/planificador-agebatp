// jsPDF para Node: default y named export; save() entrega los bytes al capturador en vez de escribir a disco.
const { AsyncLocalStorage } = require('node:async_hooks');
const m = require('../../node_modules/jspdf/dist/jspdf.node.min.js');
const jsPDF = m.jsPDF || m.default;
const capturador = globalThis.__agebatpCapturadorPDF || (globalThis.__agebatpCapturadorPDF = new AsyncLocalStorage());

jsPDF.API.save = function (nombreArchivo) {
  const lote = capturador.getStore();
  if (lote) {
    lote.push({
      nombreArchivo: nombreArchivo || 'documento.pdf',
      bytes: Buffer.from(this.output('arraybuffer'))
    });
  }
  return this;
};

module.exports = jsPDF;
module.exports.default = jsPDF;
module.exports.jsPDF = jsPDF;
