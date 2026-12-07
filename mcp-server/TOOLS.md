# Catalogo Oficial de Herramientas — Servidor MCP agebatp-mcp

Servidor Model Context Protocol (MCP) para el **Sistema de Planificacion en Tiempo Real AGEBATP 2026 (UGEL 03)**.

Total de herramientas activas registradas: **162**

---

## Tabla de Contenidos
- [A. Sistema y Gobierno (10)](#a-sistema-y-gobierno)
- [B. Actividades y Calendario (31)](#b-actividades-y-calendario)
- [C. Personal y Especialistas (11)](#c-personal-y-especialistas)
- [E. Directorio Institucional (24)](#e-directorio-institucional)
- [F. Monitoreo Docente (14)](#f-monitoreo-docente)
- [G. Monitoreo Directivo (7)](#g-monitoreo-directivo)
- [H. Produccion Semanal y E-SINAD (12)](#h-produccion-semanal-y-e-sinad)
- [I. Expedientes E-SINAD (7)](#i-expedientes-e-sinad)
- [J. Informes, Oficios y PDFs (32)](#j-informes-oficios-y-pdfs)
- [M. Reclamaciones (4)](#m-reclamaciones)
- [N. Concursos (10)](#n-concursos)

---

## A. Sistema y Gobierno

### `sistema_estado`

**Descripcion:** Devuelve la fecha, hora y semana ISO actuales en Lima, el entorno (EMULADOR o PRODUCCIÓN), modo solo lectura, actor actual, estado de integraciones y conteo total de documentos por colección.

*Esta herramienta no requiere parametros obligatorios.*

### `sistema_quien_soy`

**Descripcion:** Devuelve el usuario identificado en la sesión actual, su rol enriquecido, institución asignada, capacidades autorizadas y denegadas.

*Esta herramienta no requiere parametros obligatorios.*

### `sistema_catalogos`

**Descripcion:** Devuelve los catálogos del sistema: typeConfig, priorityConfig, statusConfig, roles, programas, especialistas de monitoreo, jefatura, personal E-SINAD, antecedentes 2026 e ítems de gestión.

*Esta herramienta no requiere parametros obligatorios.*

### `sistema_buscar_global`

**Descripcion:** Busca un término de texto en actividades, directorio CEBA/CETPRO, personal nominal, informes y expedientes.

*Esta herramienta no requiere parametros obligatorios.*

### `sistema_alertas`

**Descripcion:** Detecta actividades vencidas o en SLA crítico, por vencer en N días, actividades sin personal asignado, informes en borrador estancados e inconsistencias.

*Esta herramienta no requiere parametros obligatorios.*

### `sistema_validar_integridad`

**Descripcion:** Examina la base de datos detectando documentos sin campos de orden requeridos por orderBy, desincronización de espejos (progress/progreso, status/estado), fechas ISO faltantes y asignaciones huérfanas.

*Esta herramienta no requiere parametros obligatorios.*

### `auditoria_listar`

**Descripcion:** Consulta las operaciones registradas en mcpAuditoria con filtros por herramienta, actor, colección y fechas.

*Esta herramienta no requiere parametros obligatorios.*

### `papelera_listar`

**Descripcion:** Muestra los documentos enviados a la papelera (mcpPapelera) antes de su eliminación, con fecha y motivo.

*Esta herramienta no requiere parametros obligatorios.*

### `papelera_restaurar`

**Descripcion:** Restaura un documento eliminado y sus subcolecciones desde mcpPapelera hacia su colección de origen.

*Esta herramienta no requiere parametros obligatorios.*

### `papelera_purgar`

**Descripcion:** Elimina definitivamente los registros de la papelera con más de N días de antigüedad (por defecto 30 días).

*Esta herramienta no requiere parametros obligatorios.*

## B. Actividades y Calendario

### `actividad_listar`

**Descripcion:** Lista actividades del planificador con filtros opcionales de tipo, estado, mes, especialista y paginacion.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_obtener`

**Descripcion:** Obtiene los detalles completos de una actividad por su ID, incluyendo subcoleccion de evidencias.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_crear`

**Descripcion:** Crea una nueva actividad en el planificador mensual con espejo de campos de progreso y estado.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_crear_lote`

**Descripcion:** Crea un lote de hasta 50 actividades en una unica transaccion atómica.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_crear_recurrente`

**Descripcion:** Genera actividades recurrentes (semanal, quincenal, mensual) en un rango de fechas.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_importar_archivo`

**Descripcion:** Importa actividades desde un archivo Excel o CSV (base64 o ruta local).

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_actualizar`

**Descripcion:** Actualiza campos de una actividad manteniendo sincronizados los espejos de datos.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_reprogramar`

**Descripcion:** Reprograma la fecha u hora de una actividad registrando el motivo en auditoria.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_duplicar`

**Descripcion:** Duplica una actividad existente asignandole una nueva fecha y nuevo ID.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_eliminar`

**Descripcion:** Elimina una actividad moviendola a la papelera mcpPapelera para permitir recuperacion.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_eliminar_lote`

**Descripcion:** Elimina multiples actividades en lote enviandolas a la papelera.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_asignar_personal`

**Descripcion:** Asigna o desasigna especialistas a una actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_accion_agregar`

**Descripcion:** Agrega una tarea o accion al checklist de la actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_accion_editar`

**Descripcion:** Edita el texto de una accion existente del checklist.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_accion_eliminar`

**Descripcion:** Elimina una accion del checklist de la actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_accion_reordenar`

**Descripcion:** Reordena la lista de acciones del checklist segun el orden de IDs especificado.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_checklist_marcar`

**Descripcion:** Marca o desmarca una accion del checklist y recalcula el progreso automaticamente.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_progreso_establecer`

**Descripcion:** Establece manualmente el porcentaje de progreso (0-100) y ajusta el estado a completada si llega al 100%.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_progreso_recalcular`

**Descripcion:** Recalcula el progreso de la actividad a partir del conteo de checklist y evidencias adjuntas.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_evidencia_subir`

**Descripcion:** Sube un archivo de evidencia a Cloud Storage y registra la entrada en la subcoleccion de la actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_evidencia_listar`

**Descripcion:** Lista todas las evidencias adjuntas a una actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_evidencia_eliminar`

**Descripcion:** Elimina un registro de evidencia de la subcoleccion de la actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_adjunto_gestionar`

**Descripcion:** Enlaza o desenlaza un enlace externo de Google Drive o OneDrive a una actividad.

*Esta herramienta no requiere parametros obligatorios.*

### `calendario_mes`

**Descripcion:** Obtiene la vista de calendario agrupada por dias para un ano y mes especifico.

*Esta herramienta no requiere parametros obligatorios.*

### `agenda_consultar`

**Descripcion:** Consulta la agenda de actividades para una fecha o rango especifico.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_alertas_sla`

**Descripcion:** Detecta actividades vencidas o proximas a vencer segun la hora actual de Lima.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_conflictos`

**Descripcion:** Detecta cruces de horario o sobrecarga de actividades para especialistas en una fecha dada.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_estadisticas`

**Descripcion:** Genera metricas consolidadas de actividades por tipo, estado, prioridad y mes.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_exportar`

**Descripcion:** Exporta actividades a un archivo Excel (.xlsx) o CSV guardado en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_exportar_ics`

**Descripcion:** Exporta las actividades en formato iCalendar (.ics) para sincronizacion con Google Calendar o Outlook.

*Esta herramienta no requiere parametros obligatorios.*

### `actividad_notificar`

**Descripcion:** Envia una notificacion por webhook de n8n para alertar sobre la creacion o estado de una actividad.

*Esta herramienta no requiere parametros obligatorios.*

## C. Personal y Especialistas

### `personal_listar`

**Descripcion:** Lista el equipo de especialistas y personal de AGEBATP registrado en el sistema.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_obtener`

**Descripcion:** Obtiene la ficha de un especialista o miembro del personal por su UID o correo electronico.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_carga_trabajo`

**Descripcion:** Calcula la carga de trabajo y rendimiento de los especialistas basada en actividades asignadas.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_crear`

**Descripcion:** Crea un nuevo especialista tanto en Firebase Auth como en la coleccion usuarios de Firestore.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_actualizar`

**Descripcion:** Actualiza la informacion de perfil de un especialista.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_desactivar`

**Descripcion:** Desactiva el acceso de un especialista en Firebase Auth y marca activo=false en Firestore.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_eliminar`

**Descripcion:** Elimina un especialista de Firestore enviandolo a la papelera y deshabilitando su cuenta en Auth.

*Esta herramienta no requiere parametros obligatorios.*

### `personal_reasignar_actividades`

**Descripcion:** Reasigna de forma masiva todas las actividades de un especialista a otro.

*Esta herramienta no requiere parametros obligatorios.*

### `usuario_listar`

**Descripcion:** Lista las cuentas de usuario registradas en el sistema con filtro por rol.

*Esta herramienta no requiere parametros obligatorios.*

### `usuario_cambiar_rol`

**Descripcion:** Modifica el rol de un usuario del sistema (admin, jefatura, personal, director, jurado, publico).

*Esta herramienta no requiere parametros obligatorios.*

### `usuario_restablecer_acceso`

**Descripcion:** Genera un enlace o restablece la contrasena de acceso para un usuario en Firebase Auth.

*Esta herramienta no requiere parametros obligatorios.*

## E. Directorio Institucional

### `directorio_ceba_listar`

**Descripcion:** Lista las instituciones CEBA con filtros opcionales de distrito, gestion y paginacion.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_ceba_obtener`

**Descripcion:** Obtiene los datos completos de un CEBA por su identificador o codigo modular.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_ceba_crear`

**Descripcion:** Registra un nuevo CEBA con ID determinista segun precedencia oficial.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_ceba_actualizar`

**Descripcion:** Actualiza campos generales o de infraestructura de un CEBA existente.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_ceba_eliminar`

**Descripcion:** Elimina un CEBA del directorio enviandolo a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_cetpro_listar`

**Descripcion:** Lista las instituciones CETPRO con filtros opcionales de distrito, gestion y paginacion.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_cetpro_obtener`

**Descripcion:** Obtiene los datos completos de un CETPRO por su identificador o codigo modular.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_cetpro_crear`

**Descripcion:** Registra un nuevo CETPRO con ID determinista segun precedencia oficial.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_cetpro_actualizar`

**Descripcion:** Actualiza campos generales o de infraestructura de un CETPRO existente.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_cetpro_eliminar`

**Descripcion:** Elimina un CETPRO del directorio enviandolo a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_buscar`

**Descripcion:** Busqueda global en simultaneo sobre CEBAs y CETPROs por nombre, codigo modular, director o DNI.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_estadisticas`

**Descripcion:** Calcula estadisticas consolidadas de instituciones, matricula censo y plana docente de CEBA y CETPRO.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_exportar`

**Descripcion:** Exporta el directorio completo de CEBA o CETPRO a formato Excel (.xlsx) o CSV en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_importar_excel`

**Descripcion:** Importa el padron institucional F-07-v2 desde Excel para CEBA o CETPRO.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_sublista_gestionar`

**Descripcion:** Gestiona sublistas embebidas de una institucion (sedes, areas, programas, talleres, formacion continua, personal).

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_director_actualizar`

**Descripcion:** Actualiza los datos del director de una institucion (nombre, DNI, correo, telefono).

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_director_generar_credenciales`

**Descripcion:** Genera o verifica la cuenta de acceso en Firebase Auth para el director de una institucion.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_validar_consistencia`

**Descripcion:** Audita la integridad y consistencia de los datos del directorio institucional.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_auditar_perifericos`

**Descripcion:** Lista y audita todas las sedes perifericas de los CEBAs y talleres desconcentrados de CETPROs.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_programas_cetpro`

**Descripcion:** Lista y agrupa todos los programas tecnicos y modulos formativos impartidos en los CETPROs.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_geolocalizacion_listar`

**Descripcion:** Lista las direcciones, distritos y referencias geograficas de todas las instituciones.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_contactos_exportar`

**Descripcion:** Exporta la agenda de contactos de directores (telefonos, correos, DNI) a Excel o CSV.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_marcar_ficha_pendiente`

**Descripcion:** Marca o desmarca la bandera de ficha pendiente para seguimiento de una institucion.

*Esta herramienta no requiere parametros obligatorios.*

### `directorio_purgar_legacy`

**Descripcion:** Purga los campos legacy de versiones anteriores en los documentos de CEBA segun especificacion oficial.

*Esta herramienta no requiere parametros obligatorios.*

## F. Monitoreo Docente

### `monitoreo_docente_listar`

**Descripcion:** Lista las fichas de monitoreo docente (EBA o ETP) con filtros de fecha, institucion, docente o especialista.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_obtener`

**Descripcion:** Obtiene los detalles completos de una ficha de monitoreo docente por su ID y programa.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_crear`

**Descripcion:** Crea una nueva ficha de monitoreo docente en EBA o ETP calculando puntajes y nivel promedio.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_actualizar`

**Descripcion:** Actualiza campos generales o de rubricas de una ficha de monitoreo docente.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_eliminar`

**Descripcion:** Elimina una ficha de monitoreo docente enviandola a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_rubrica_calificar`

**Descripcion:** Establece o actualiza los puntajes de las 5 rubricas R1-R5 y recalcula puntaje y promedio.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_compromiso_gestionar`

**Descripcion:** Agrega o marca como cumplido un compromiso asumido por el docente monitoreado.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_firma_registrar`

**Descripcion:** Registra la firma digital en Base64 del especialista, docente o director.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_estadisticas`

**Descripcion:** Calcula la distribucion de niveles (1, 2, 3, 4) por rubrica R1-R5 para EBA o ETP.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_cobertura`

**Descripcion:** Calcula la cobertura de monitoreo docente respecto al padron total de instituciones.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_alertas_nivel`

**Descripcion:** Identifica docentes o rubricas con niveles criticos (nivel 1 o 2) que requieren asistencia tecnica prioritaria.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_exportar_consolidado`

**Descripcion:** Exporta el consolidado de monitoreos docentes a formato Excel (.xlsx) en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_importar_ficha`

**Descripcion:** Importa un lote o registro de monitoreo docente a partir de datos estructurados.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_docente_duplicar`

**Descripcion:** Duplica la estructura de una ficha para realizar una segunda visita de seguimiento al mismo docente.

*Esta herramienta no requiere parametros obligatorios.*

## G. Monitoreo Directivo

### `monitoreo_director_listar`

**Descripcion:** Lista las fichas de monitoreo a directivos de CEBA o CETPRO.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_obtener`

**Descripcion:** Obtiene la ficha de monitoreo de gestion directiva por su ID y programa.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_crear`

**Descripcion:** Crea una ficha de monitoreo a la gestion escolar y directiva institucional.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_actualizar`

**Descripcion:** Actualiza campos o dimensiones de la ficha de monitoreo directivo.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_eliminar`

**Descripcion:** Elimina una ficha de monitoreo directivo enviandola a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_dimension_calificar`

**Descripcion:** Asigna calificacion o estado de cumplimiento a una dimension de gestion directiva.

*Esta herramienta no requiere parametros obligatorios.*

### `monitoreo_director_estadisticas`

**Descripcion:** Calcula porcentaje general de cumplimiento de instrumentos de gestion escolar (PEI, PAT, RI, PCI).

*Esta herramienta no requiere parametros obligatorios.*

## H. Produccion Semanal y E-SINAD

### `produccion_semanas_listar`

**Descripcion:** Lista las semanas epidemiologicas/laborales ISO registradas en E-SINAD.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_semana_obtener`

**Descripcion:** Obtiene los documentos, movimientos y productividad por persona para una semana ISO.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_semana_crear`

**Descripcion:** Inicializa o crea manualmente un registro semanal de produccion E-SINAD.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_semana_importar_excel`

**Descripcion:** Importa el archivo Excel de reporte E-SINAD clasificando automaticamente documentos y especialistas.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_persona_resumen`

**Descripcion:** Calcula la productividad total de un miembro del equipo E-SINAD a lo largo de las semanas.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_ranking_especialistas`

**Descripcion:** Genera el ranking de productividad del equipo ordenado por documentos resueltos.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_tipos_documentos`

**Descripcion:** Calcula la distribucion por tipo de documento oficial procesado en E-SINAD.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_cuello_botella`

**Descripcion:** Detecta expedientes o movimientos con dias de retraso en la atencion documental.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_eliminar_semana`

**Descripcion:** Elimina un registro semanal de E-SINAD enviandolo a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_exportar_semana`

**Descripcion:** Exporta el reporte detallado de una semana E-SINAD a Excel en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_movimiento_deduplicar`

**Descripcion:** Audita los movimientos de una semana contra duplicidad segun el hash estandar.

*Esta herramienta no requiere parametros obligatorios.*

### `produccion_comparativo_mensual`

**Descripcion:** Compara la produccion documental entre semanas consecutivas de un mes.

*Esta herramienta no requiere parametros obligatorios.*

## I. Expedientes E-SINAD

### `expediente_listar`

**Descripcion:** Lista los expedientes registrados en el sistema con filtros opcionales de estado y especialista.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_obtener`

**Descripcion:** Obtiene el historial completo de movimientos y derivaciones de un expediente especifico.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_actualizar_estado`

**Descripcion:** Actualiza el estado de tramite de un expediente.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_buscar`

**Descripcion:** Busca expedientes por remitente, asunto, destino o codigo.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_alertas_vencimiento`

**Descripcion:** Identifica expedientes con mas de 30 dias de ingreso sin movimiento resolutivo.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_asignar`

**Descripcion:** Asigna formalmente un expediente a un especialista o asistente de AGEBATP.

*Esta herramienta no requiere parametros obligatorios.*

### `expediente_exportar`

**Descripcion:** Exporta el consolidado de expedientes a formato Excel (.xlsx) en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

## J. Informes, Oficios y PDFs

### `informe_listar`

**Descripcion:** Lista los informes oficiales registrados en el sistema.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_obtener`

**Descripcion:** Obtiene los datos completos de un informe oficial por su identificador.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_crear`

**Descripcion:** Crea un nuevo documento de informe tecnico o pedagogico en el sistema.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_actualizar`

**Descripcion:** Actualiza campos o secciones de un informe existente.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_eliminar`

**Descripcion:** Elimina un informe enviandolo a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_generar_pdf`

**Descripcion:** Genera el archivo PDF oficial del Informe de Monitoreo Docente y lo guarda en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_at_generar_pdf`

**Descripcion:** Genera el PDF del Informe de Asistencia Tecnica Pedagogica (AT).

*Esta herramienta no requiere parametros obligatorios.*

### `informe_director_generar_pdf`

**Descripcion:** Genera el PDF oficial del Informe de Monitoreo Directivo a Instituciones.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_dia_logro_generar_pdf`

**Descripcion:** Genera el PDF del Informe del Dia del Logro institucional.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_listar`

**Descripcion:** Lista los oficios emitidos por la jefatura o especialistas de AGEBATP.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_obtener`

**Descripcion:** Obtiene los datos completos de un oficio por su ID.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_crear`

**Descripcion:** Crea un nuevo oficio oficial en el sistema.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_actualizar`

**Descripcion:** Actualiza campos de un oficio existente.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_eliminar`

**Descripcion:** Elimina un oficio enviandolo a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `oficio_generar_pdf`

**Descripcion:** Genera el PDF del Oficio oficial segun el formato institucional.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_listar`

**Descripcion:** Lista las actas de monitoreo y acuerdos institucionales.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_obtener`

**Descripcion:** Obtiene los detalles completos de un acta de monitoreo pedagógico.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_crear`

**Descripcion:** Crea un acta de monitoreo con participantes, acuerdos y compromisos asumidos.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_actualizar`

**Descripcion:** Actualiza campos o acuerdos de un acta de monitoreo.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_eliminar`

**Descripcion:** Elimina un acta de monitoreo enviandola a la papelera mcpPapelera.

*Esta herramienta no requiere parametros obligatorios.*

### `acta_generar_pdf`

**Descripcion:** Genera el PDF del Acta de Monitoreo Pedagogico con tipografia Arial 10.5 pt y margenes oficiales de 30mm.

*Esta herramienta no requiere parametros obligatorios.*

### `ficha_eba_generar_pdf`

**Descripcion:** Genera el PDF oficial de la Ficha de Monitoreo Docente EBA con paginacion determinista y calce perfecto.

*Esta herramienta no requiere parametros obligatorios.*

### `ficha_etp_generar_pdf`

**Descripcion:** Genera el PDF oficial de la Ficha de Monitoreo ETP CETPRO (4 paginas fijas + rubricas opcionales).

*Esta herramienta no requiere parametros obligatorios.*

### `ficha_gestion_generar_pdf`

**Descripcion:** Genera el PDF oficial de la Ficha de Evaluacion de la Gestion Institucional.

*Esta herramienta no requiere parametros obligatorios.*

### `pdf_combinar`

**Descripcion:** Concatena multiples archivos PDF en un solo archivo unificado.

*Esta herramienta no requiere parametros obligatorios.*

### `pdf_extraer_texto`

**Descripcion:** Extrae el texto crudo y metadatos de un archivo PDF utilizando pdfjs-dist.

*Esta herramienta no requiere parametros obligatorios.*

### `pdf_firmar_digitalmente`

**Descripcion:** Registra o asocia la firma digital de conformidad sobre un informe o acta.

*Esta herramienta no requiere parametros obligatorios.*

### `docx_generar_informe`

**Descripcion:** Genera el archivo Microsoft Word (.docx) del informe tecnico.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_numero_correlativo`

**Descripcion:** Asigna el siguiente numero correlativo oficial para un informe u oficio del ano en curso.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_subir_storage`

**Descripcion:** Sube el archivo PDF generado de un informe a Cloud Storage y actualiza la URL en el documento.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_redactar_con_ia`

**Descripcion:** Genera el texto de conclusiones, recomendaciones o analisis de resultados utilizando Google Gemini.

*Esta herramienta no requiere parametros obligatorios.*

### `informe_auditar_firmas`

**Descripcion:** Audita los informes y actas verificando si cuentan con todas las firmas requeridas.

*Esta herramienta no requiere parametros obligatorios.*

## M. Reclamaciones

### `reclamacion_listar`

**Descripcion:** Lista las reclamaciones y quejas registradas en el Libro de Reclamaciones virtual.

*Esta herramienta no requiere parametros obligatorios.*

### `reclamacion_obtener`

**Descripcion:** Obtiene los detalles completos de una reclamacion por su identificador o codigo de registro.

*Esta herramienta no requiere parametros obligatorios.*

### `reclamacion_actualizar_estado`

**Descripcion:** Actualiza el estado de atencion de una reclamacion y anade respuesta formal.

*Esta herramienta no requiere parametros obligatorios.*

### `reclamacion_exportar`

**Descripcion:** Exporta el libro de reclamaciones a formato Excel (.xlsx) en mcp-server/salidas/.

*Esta herramienta no requiere parametros obligatorios.*

## N. Concursos

### `concurso_participantes_listar`

**Descripcion:** Lista los participantes inscritos por concurso (Juegos Florales, Eureka, Crea y Emprende, COPAE).

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_evaluacion_obtener`

**Descripcion:** Obtiene la calificacion individual emitida por un jurado especifico a un participante.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_evaluacion_guardar`

**Descripcion:** Guarda la evaluacion individual de un jurado con autoguardado determinista.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_evaluacion_reabrir`

**Descripcion:** Reabre de forma auditada una evaluacion cerrada de jurado para permitir rectificaciones.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_consolidado_calcular`

**Descripcion:** Calcula el consolidado de puntajes, promedios y orden de merito para una categoria.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_acta_generar_pdf`

**Descripcion:** Genera el PDF del Acta Oficial de Resultados y Ganadores (A11 en JF, E20 en Eureka, D15 en CYE).

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_anexo_generar_pdf`

**Descripcion:** Genera el PDF del Consolidado de Calificacion (Anexo A10, E19, D14).

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_empates_detectar`

**Descripcion:** Detecta empates en los 3 primeros puestos (podio) que requieran dirimencia colegiada.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_sortear_orden`

**Descripcion:** Ejecuta el sorteo aleatorio de orden de presentacion de participantes con algoritmo Fisher-Yates.

*Esta herramienta no requiere parametros obligatorios.*

### `concurso_exportar_libro_maestro`

**Descripcion:** Exporta el libro maestro oficial de 4 hojas (Primer Puesto, Podio, Todos, Medallero) a Excel (.xlsx).

*Esta herramienta no requiere parametros obligatorios.*

