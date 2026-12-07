# Servidor MCP agebatp-mcp — Sistema de Planificación en Tiempo Real AGEBATP 2026

Servidor oficial compatible con la especificación **Model Context Protocol (MCP)** para el Sistema de Planificación en Tiempo Real del **Área de Gestión de la Educación Básica Alternativa y Técnico-Productiva (AGEBATP)** de la **UGEL 03 (Lima, Perú)**.

Permite a agentes de inteligencia artificial (Antigravity, Claude, Cursor, ChatGPT, etc.) consultar, planificar, auditar y ejecutar operaciones sobre las bases de datos de Firestore, autenticación en Firebase Auth, generación de documentos oficiales en PDF y almacenamiento en Cloud Storage en estricto cumplimiento normativo.

---

## 1. Módulos y Herramientas Soportadas

El servidor cuenta con **162 herramientas activas**, divididas en los siguientes módulos funcionales:

| Módulo | Nombre | Cantidad | Descripción Principal |
| :--- | :--- | :---: | :--- |
| **A** | Sistema y Gobierno | **10** | Estado de conexión, catálogos, auditoría, papelera de reciclaje y verificación de integridad. |
| **B** | Actividades y Calendario | **31** | Gestión completa del planificador mensual, cálculo de SLA, acciones, evidencias y exportaciones ICS/Excel. |
| **C** | Personal y Especialistas | **11** | Cuentas nominales de especialistas, carga de trabajo, restablecimiento de acceso y roles. |
| **E** | Directorio Institucional | **24** | Fichas de CEBA y CETPRO, importación de padrón F-07-v2, geolocalización, programas y directores. |
| **F** | Monitoreo Docente | **14** | Fichas de visita a aula EBA y ETP, rúbricas R1-R5, compromisos y firmas digitales. |
| **G** | Monitoreo Directivo | **7** | Evaluación de dimensiones de gestión escolar (PEI, PAT, RI, PCI) y estadísticas. |
| **H** | Producción Semanal E-SINAD | **12** | Seguimiento de semanas ISO, documentos oficiales emitidos, movimientos y ranking. |
| **I** | Expedientes E-SINAD | **7** | Consulta de expedientes, derivaciones, asignación de responsables y alertas de vencimiento legal. |
| **J** | Informes, Oficios y PDFs | **32** | Generación de PDFs oficiales (Informes, Oficios, Actas, Rúbricas) con captura en memoria y docx. |
| **M** | Reclamaciones | **4** | Libro de Reclamaciones virtual, atención y respuestas oficiales. |
| **N** | Concursos Escolares | **10** | Juegos Florales (JFEN), Eureka, Crea y Emprende y COPAE: actas, sorteo aleatorio y libros maestros. |

*Para la lista exhaustiva de herramientas y parámetros detallados, consulte [TOOLS.md](./TOOLS.md).*

---

## 2. Requisitos Previos

- **Node.js**: Versión `>= 22.0.0`
- **npm**: Versión `>= 10.0.0`
- **Firebase CLI**: Opcional, para ejecución con Firebase Emulator Suite (`firebase emulators:start`).

---

## 3. Instalación y Compilación

Desde el directorio `frontend/mcp-server/`:

```bash
# 1. Instalar dependencias
npm install

# 2. Compilar el paquete distribuible con esbuild
npm run build

# 3. Ejecutar pruebas unitarias
npm test

# 4. Generar catálogo actualizado de herramientas (TOOLS.md)
npm run catalogo
```

---

## 4. Configuración del Entorno (.env)

Copie el archivo de ejemplo y configure las variables pertinentes:

```bash
cp .env.example .env
```

### Variables Principales

| Variable | Tipo | Valor por Defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `MCP_TRANSPORTE` | string | `stdio` | Protocolo de transporte: `stdio` (CLI) o `http` (HTTP Streamable). |
| `MCP_PUERTO_HTTP` | number | `3001` | Puerto para transporte HTTP. |
| `MCP_MODO_SOLO_LECTURA` | boolean | `true` | **Seguridad:** En `true` bloquea escrituras y mutaciones de datos. |
| `MCP_ACTOR_EMAIL` | string | `perumaster201@gmail.com` | Correo institucional del usuario que ejecuta las herramientas. |
| `FIREBASE_PROJECT_ID` | string | `demo-agebatp` | Identificador del proyecto de Firebase. |
| `FIRESTORE_EMULATOR_HOST`| string | `127.0.0.1:8080` | Host del emulador Firestore (déjelo vacío para producción). |
| `FIREBASE_AUTH_EMULATOR_HOST`| string | `127.0.0.1:9099` | Host del emulador Auth (déjelo vacío para producción). |
| `FIREBASE_STORAGE_EMULATOR_HOST`| string | `127.0.0.1:9199` | Host del emulador Storage. |

---

## 5. Integración con Clientes MCP

### A. Antigravity IDE (`mcp_config.json`)

Para integrar el servidor dentro de Antigravity IDE, agregue el servidor en su configuración local de MCP (`~/.gemini/antigravity-ide/mcp_config.json`):

```json
{
  "mcpServers": {
    "agebatp": {
      "command": "node",
      "args": [
        "c:/Users/perum/Desktop/PLANIFICADOR-MENSUAL-AGEBATP/frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "MCP_TRANSPORTE": "stdio",
        "MCP_MODO_SOLO_LECTURA": "false",
        "MCP_ACTOR_EMAIL": "perumaster201@gmail.com",
        "FIRESTORE_EMULATOR_HOST": "127.0.0.1:8080",
        "FIREBASE_AUTH_EMULATOR_HOST": "127.0.0.1:9099",
        "FIREBASE_STORAGE_EMULATOR_HOST": "127.0.0.1:9199"
      }
    }
  }
}
```

### B. Claude Desktop (`claude_desktop_config.json`)

En `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "agebatp": {
      "command": "node",
      "args": [
        "c:\\Users\\perum\\Desktop\\PLANIFICADOR-MENSUAL-AGEBATP\\frontend\\mcp-server\\dist\\index.js"
      ],
      "env": {
        "MCP_TRANSPORTE": "stdio",
        "MCP_MODO_SOLO_LECTURA": "true",
        "MCP_ACTOR_EMAIL": "perumaster201@gmail.com"
      }
    }
  }
}
```

### C. Inspector MCP Oficial

Para depurar e interactuar visualmente con las herramientas mediante el inspector web de Anthropic:

```bash
npm run inspector
```

---

## 6. Pruebas y Emulador de Firebase

### Iniciar el Emulador Local
```bash
npm run emulador
```

### Sembrar Datos Iniciales en el Emulador
```bash
npm run sembrar
```

### Ejecutar Pruebas Automatizadas de Integración
```bash
npm run test:emulador
```

---

## 7. Principios y Reglas de Desarrollo

1. **R1 (Golden Rule):** La creación del servidor MCP se ubica en su propio submódulo `frontend/mcp-server` y no altera la compilación productiva de la aplicación web React Vite (`npm run build`).
2. **R2 (Solo Lectura por Defecto):** En entornos de producción, el modo solo lectura previene modificaciones accidentales hasta que el usuario desactive explícitamente `MCP_MODO_SOLO_LECTURA`.
3. **R3 (Campos Espejo):** Las herramientas garantizan la sincronización bidireccional entre campos heredados (`progress` $\leftrightarrow$ `progreso`, `status` $\leftrightarrow$ `estado`, `assigned` $\leftrightarrow$ `asignados`).
4. **R6 (Preservación de Nulos):** Las entradas vacías se preservan como `null`, evitando conversiones erróneas a `0`.
5. **R7 (Cero Emojis):** Todo el servidor MCP utiliza redacción técnica formal sin emoticones.
6. **R8 (Español Formal Peruano):** Nomenclatura oficial y alineada a las directivas de MINEDU, DRELM y UGEL 03.
7. **R9 (Zona Horaria America/Lima):** Todas las fechas, horas y cálculos de SLA operan fijados en UTC-5.
