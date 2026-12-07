import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './styles/globals.css'

// Detectar fallos en la importación dinámica (por ejemplo, cuando se despliega una nueva versión
// y los fragmentos/chunks antiguos ya no existen en el servidor de Firebase) y recargar de forma limpia.
const cleanCacheAndReload = async () => {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        await reg.unregister();
      }
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      for (const key of keys) {
        await caches.delete(key);
      }
    }
  } catch (err) {
    console.warn('Error al limpiar caché:', err);
  }
  const url = new URL(window.location.href);
  url.searchParams.set('_v', Date.now().toString());
  window.location.href = url.toString();
};

window.addEventListener('error', (event) => {
  const msg = event.message || '';
  if (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    (event.target && event.target.tagName === 'SCRIPT' && event.target.src && event.target.src.includes('/assets/'))
  ) {
    console.warn('Fallo detectado al cargar un módulo de la versión desplegada. Limpiando caché y recargando...', msg);
    const lastReload = Number(sessionStorage.getItem('last_auto_reload') || 0);
    if (Date.now() - lastReload > 10000) {
      sessionStorage.setItem('last_auto_reload', Date.now().toString());
      cleanCacheAndReload();
    }
  }
}, true);

window.addEventListener('unhandledrejection', (event) => {
  const errorMsg = event.reason?.message || '';
  if (
    errorMsg.includes('Failed to fetch dynamically imported module') ||
    errorMsg.includes('Importing a module script failed')
  ) {
    console.warn('Rechazo no manejado por carga de módulo dinámico. Limpiando caché y recargando...', errorMsg);
    const lastReload = Number(sessionStorage.getItem('last_auto_reload') || 0);
    if (Date.now() - lastReload > 10000) {
      sessionStorage.setItem('last_auto_reload', Date.now().toString());
      cleanCacheAndReload();
    }
  }
});

class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('GlobalErrorBoundary capturó un error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'DM Sans', sans-serif",
          background: '#F5F6FA',
          color: '#1E293B',
          padding: 24,
          textAlign: 'center'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid #D6DCE8',
            padding: '36px 32px',
            maxWidth: 520,
            width: '100%',
            boxShadow: '0 8px 30px rgba(15,23,42,0.08)'
          }}>
            <img src="/logo-agebatp.jpeg" alt="AGEBATP" style={{ width: 64, height: 64, borderRadius: 10, marginBottom: 16, objectFit: 'cover' }} />
            <h2 style={{ fontFamily: "'DM Serif Display', Georgia, serif", fontSize: 22, color: '#122240', marginBottom: 8 }}>
              Actualización del Planificador
            </h2>
            <p style={{ fontSize: 13, color: '#64748B', lineHeight: 1.6, marginBottom: 20 }}>
              Se ha detectado una nueva versión en el servidor. Presione el botón a continuación para actualizar su navegador a la versión más reciente.
            </p>
            {this.state.error?.message && (
              <div style={{
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                padding: '10px 14px',
                borderRadius: 6,
                fontSize: 12,
                fontFamily: 'monospace',
                textAlign: 'left',
                marginBottom: 20,
                wordBreak: 'break-word',
                maxHeight: 120,
                overflowY: 'auto'
              }}>
                {this.state.error.message}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                onClick={cleanCacheAndReload}
                style={{
                  background: 'linear-gradient(180deg, #1E4D7B 0%, #122240 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(18,34,64,0.25)'
                }}
              >
                🔄 Actualizar a la Última Versión
              </button>
              <button
                onClick={() => {
                  try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
                  cleanCacheAndReload();
                }}
                style={{
                  background: 'transparent',
                  color: '#64748B',
                  border: '1px solid #D6DCE8',
                  padding: '10px 16px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                Limpiar Datos de Sesión y Reiniciar
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </GlobalErrorBoundary>
  </React.StrictMode>
)
