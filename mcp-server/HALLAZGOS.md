# Hallazgos de Arquitectura y Negocio — Servidor MCP «agebatp-mcp»

Este documento registra los hallazgos técnicos detectados durante la inspección del código fuente del repositorio (`planificador-agebatp`) y las decisiones de diseño adoptadas por el servidor MCP `agebatp-mcp`.

---

## Decisiones de Alcance Solicitadas por el Usuario

1. **Módulos Reuniones, Requerimientos y Reportes:**
   En la copia de trabajo del repositorio, los componentes de la interfaz de usuario `MeetingRequest.jsx`, `RequerimientosCEBA.jsx`, `RequerimientosCETPRO.jsx`, `RequerimientosModule.jsx` y `ReportesModule.jsx` fueron retirados de la aplicación web principal. En concordancia con la instrucción explícita del usuario, se omiten las herramientas específicas de estos módulos del catálogo activo del MCP, reduciendo el catálogo total de 188 a 162 herramientas.
2. **Preservación de `src/`:**
   No se modifican los archivos originales de la aplicación web en `src/`. Toda lógica compartida y funciones de enriquecimiento de credenciales y cálculo se portan de forma autónoma con pruebas unitarias de equivalencia directa.
3. **Actor de Producción:**
   Se utiliza el usuario con rol `admin` existente en Firestore para operaciones en producción tras validación en modo solo lectura.

---

## Registro de Hallazgos (§11 de la Especificación)

### Críticos

- **H1. Escalamiento de privilegios en `usuarios` (`firestore.rules`):**
  *Severidad:* Crítico.
  *Descripción:* La regla `allow write: if isRole('admin') || (isAuthenticated() && request.auth.uid == userId)` permite a cualquier usuario autenticado sobreescribir su propio documento en `usuarios/{userId}`, incluyendo el campo `rol` (p. ej. elevarse a `admin`). Dado que el registro público está habilitado en `LoginScreen` (`rol: 'publico'`), cualquier persona puede registrarse y asignarse `rol: 'admin'`.
  *Acción MCP:* El servidor MCP valida permisos en código de servidor (`verificarPermiso`) utilizando el Firebase Admin SDK y no confía en datos cliente no validados. Se preparó la regla corregida para evaluación del administrador.

### Altos

- **H2. Credenciales de director con contraseña igual a DNI:**
  *Severidad:* Alta.
  *Descripción:* La creación de directores desde el frontend fija la contraseña por defecto como el número de DNI y la bandera `mustChangePassword` se fuerza a `false` en `AuthContext.jsx`.
  *Acción MCP:* En el MCP la variable `MCP_CLAVE_INICIAL` usa por defecto el modo `enlace` (`generatePasswordResetLink`), enviando un enlace seguro y requiriendo confirmación si se desea usar el modo `dni` por compatibilidad.
- **H3. Personal agregado como `usuarios/staff_<N>` sin cuenta en Auth:**
  *Severidad:* Alta.
  *Descripción:* El botón "Agregar Personal" en la UI escribe en `usuarios/staff_<N>` en lugar del UID de Auth. Esas cuentas no pueden autenticarse con rol en Firebase Auth.
  *Acción MCP:* `personal_crear` crea formalmente el usuario en Firebase Auth mediante Admin SDK y guarda `usuarios/{uid}` con `staffId` numérico único.
- **H4. `reuniones` legible por cualquier autenticado:**
  *Severidad:* Alta.
  *Descripción:* Cualquier usuario con sesión pública puede leer datos de contacto privados (teléfonos y correos) de terceros en solicitudes de citas.
  *Acción MCP:* Datos personales enmascarados por defecto en todas las salidas del servidor MCP.
- **H5. Enlaces abiertos en Drive y OneDrive:**
  *Severidad:* Alta.
  *Descripción:* Las Cloud Functions `subirEvidenciaActividad` y `subirDocumentoMonitoreo` configuran permisos anónimos (`anyone: reader`).
  *Acción MCP:* Documentado para el área de TI de la UGEL 03; el MCP no altera el comportamiento establecido por las Cloud Functions institucionales.

### Medios

- **H6. Clasificación invertida en Encuesta de Asistencia Técnica:**
  *Severidad:* Media.
  *Descripción:* En `InformeAsistenciaTecnica.jsx`, la función `mapValue` evalúa `"en desacuerdo"` antes que `"totalmente en desacuerdo"`, clasificando el nivel 1 erróneamente como nivel 2 y sesgando el índice de satisfacción.
  *Acción MCP:* En el MCP se evalúa primero `"totalmente en desacuerdo"` para asignar correctamente el valor `1`.
- **H7. `informe.numero` omitido en borrador:**
  *Severidad:* Media.
  *Descripción:* El asistente docente lee `initialData.informe.numero` al montar, pero la función de guardado `saveDraft` no lo persistía explícitamente en ciertos flujos.
  *Acción MCP:* La herramienta `informe_establecer_numero` persiste incondicionalmente el campo `informe.numero`.
- **H8. Parámetros invertidos en `agregarJuradoCYE`:**
  *Severidad:* Media.
  *Descripción:* `agregarJuradoCYE` llamaba `credencialCYE(grupo, numeroCredencial)` cuando la firma requería `(categoria, grupo, numero)`, produciendo `NaN` en los correos institucionales.
  *Acción MCP:* Manejado correctamente en los helpers del MCP.
- **H9. Conflicto en `monitoreoAcumulado/resumen`:**
  *Severidad:* Media.
  *Descripción:* Tanto la vista manual de producción como la eliminación de semanas E-SINAD sobreescribían el documento `resumen` con lógicas dispares.
  *Acción MCP:* Herramienta `produccion_recalcular_acumulado` con selector de fuente explícito (`manual` o `esinad`).
- **H10. Inconsistencia de campos en `ReportesModule`:**
  *Severidad:* Media.
  *Descripción:* El componente utilizaba selectores como `expedientes.length` y `requerimiento.estado` que no existen en los esquemas base de Firestore.
  *Acción MCP:* Calculado directamente sobre las colecciones y esquemas vigentes.
- **H11. Restricción de aprobación de reuniones:**
  *Severidad:* Media.
  *Descripción:* En la UI la jefatura no tenía permiso habilitado para aprobar (`canApprove = admin || personal`).
  *Acción MCP:* Política de permisos MCP permite a `jefatura` responder y aprobar.
- **H12. Extracción de director en Día del Logro:**
  *Severidad:* Media.
  *Descripción:* Se consultaban campos inexistentes `directorNombre` o `directorDni` en el directorio.
  *Acción MCP:* Utiliza los campos normalizados `directorNombreCompleto` / `nombres` y `dni`.
- **H13. Restricción de escritura en monitoreo para rol `personal`:**
  *Severidad:* Media.
  *Descripción:* La UI permitía al personal intentar subir fichas, pero las reglas de Firestore exigen `admin` o `jefatura`.
  *Acción MCP:* `verificarPermiso` exige rol `admin` o `jefatura` para carga de monitoreo, evitando operaciones rechazadas por Firestore.
- **H14. IDs no deterministas en altas manuales de Directorio:**
  *Severidad:* Media.
  *Descripción:* `addCeba` utilizaba `addDoc` (ID aleatorio), mientras que las importaciones usaban ID determinista basado en código modular.
  *Acción MCP:* Todas las operaciones de creación en el MCP usan el ID determinista canónico (`getCebaId` / `getCetproId`).
- **H15. Cálculo de semana en producción manual:**
  *Severidad:* Media.
  *Descripción:* `getCurrentWeek()` en la UI no seguía estrictamente el algoritmo ISO 8601 base jueves.
  *Acción MCP:* Uso de `isoWeekId` estándar ISO en todo el servidor MCP.
- **H16. Notificaciones estáticas en cabecera:**
  *Severidad:* Media.
  *Descripción:* La lista de notificaciones en `App.jsx` era un array hardcodeado de ejemplo.
  *Acción MCP:* `sistema_alertas` computa alertas dinámicas y en tiempo real a partir del estado real de la base de datos.

### Bajos

- **H17. Codificación excesiva de rutas en `functions/onedrive.js`:**
  *Severidad:* Baja.
  *Descripción:* Se aplicaba `encodeURIComponent` a la ruta completa incluyendo barras separadoras `/`.
  *Acción MCP:* En modo de subida directo se codifica segmento por segmento.
- **H18. Sanitización de carpetas de evidencias en Drive:**
  *Severidad:* Baja.
  *Descripción:* La expresión regular `[^a-zA-Z0-9 ]` elimina tildes y caracteres como la `ñ`.
  *Acción MCP:* El MCP replica idénticamente la sanitización para garantizar paridad exacta de carpetas en Google Drive.
- **H19. Código legado sin uso:**
  *Severidad:* Baja.
  *Descripción:* `src/api/monitoreoApi.js` y `BACKEND_ENDPOINTS_README.md` quedaron obsoletos al migrar a Firebase AI Logic.
  *Acción MCP:* No se referencian en ningún punto del servidor MCP.
- **H20. Diferencia en campos legacy de CEBA:**
  *Severidad:* Baja.
  *Descripción:* La documentación de migración mencionaba 32 campos, pero el código de `batchSetCebas` elimina 9 campos específicos.
  *Acción MCP:* Regla "manda el código": se eliminan los 9 campos que el código vigente purga.
- **H21. Envío de contraseña en texto plano a n8n:**
  *Severidad:* Baja.
  *Descripción:* El webhook `agebatp-agregar-personal` transmite la contraseña en claro en el payload JSON.
  *Acción MCP:* En modo `enlace`, el campo `contrasena` se envía vacío hacia n8n para no exponer secretos.
