import './preambulo.js';
import { crearAppExpressMCP } from './transporte/http.js';
import { inicializarFirebase } from './firebase/admin.js';

let _appInstancia: any = null;

export function obtenerMcpApp() {
  if (!_appInstancia) {
    inicializarFirebase();
    _appInstancia = crearAppExpressMCP();
  }
  return _appInstancia;
}

export { crearAppExpressMCP };
export default obtenerMcpApp;
