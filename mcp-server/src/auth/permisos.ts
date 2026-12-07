import { Actor } from './actor.js';

export type Capacidad =
  | 'planificador_leer'
  | 'actividad_escribir'
  | 'actividad_eliminar'
  | 'personal_escribir'
  | 'personal_reasignar'
  | 'esinad_gestionar'
  | 'esinad_eliminar'
  | 'produccion_registrar'
  | 'produccion_acumulado_editar'
  | 'monitoreo_leer'
  | 'monitoreo_escribir'
  | 'informe_gestionar'
  | 'informe_eliminar'
  | 'directorio_leer'
  | 'directorio_editar'
  | 'directorio_administrar'
  | 'reclamaciones_administrar'
  | 'concursos_leer'
  | 'concursos_sortear'
  | 'concursos_reabrir'
  | 'auditoria_leer'
  | 'sistema_administrar';

export interface ContextoPermiso {
  creadoPorUid?: string;
  institucionId?: string;
  estado?: string;
  modulo?: string;
  [key: string]: any;
}

export class ErrorPermiso extends Error {
  public codigo = 'PERMISO_DENEGADO';
  public capacidad: Capacidad;
  public rol: string;
  public rolesPermitidos: string[];

  constructor(capacidad: Capacidad, rol: string, rolesPermitidos: string[], detalle?: string) {
    super(
      `Permiso denegado: Se requiere capacidad '${capacidad}'. Rol del actor: '${rol}'. Roles autorizados: ${rolesPermitidos.join(', ')}.${detalle ? ' ' + detalle : ''}`
    );
    this.capacidad = capacidad;
    this.rol = rol;
    this.rolesPermitidos = rolesPermitidos;
  }
}

export function normalizarCapacidad(raw: string): Capacidad {
  const c = String(raw).replace(/:/g, '_').toLowerCase();
  if (c.startsWith('actividades_leer') || c.startsWith('planificador_leer') || c.startsWith('personal_leer') || c.startsWith('usuarios_leer')) {
    return 'planificador_leer';
  }
  if (c.startsWith('actividades_escribir') || c.startsWith('planificador_escribir')) {
    return 'actividad_escribir';
  }
  if (c.startsWith('actividades_eliminar')) {
    return 'actividad_eliminar';
  }
  if (c.startsWith('directorio_leer') || c.startsWith('directorio_exportar')) {
    return 'directorio_leer';
  }
  if (c.startsWith('directorio_escribir') || c.startsWith('directorio_editar')) {
    return 'directorio_editar';
  }
  if (c.startsWith('directorio_eliminar') || c.startsWith('directorio_administrar') || c.startsWith('usuarios_escribir')) {
    return 'directorio_administrar';
  }
  if (c.startsWith('monitoreo_leer') || c.startsWith('monitoreo_exportar')) {
    return 'monitoreo_leer';
  }
  if (c.startsWith('monitoreo_escribir')) {
    return 'monitoreo_escribir';
  }
  if (c.startsWith('informes_leer') || c.startsWith('informes_escribir') || c.startsWith('informes_generar') || c.startsWith('informe_gestionar')) {
    return 'informe_gestionar';
  }
  if (c.startsWith('informes_eliminar') || c.startsWith('informe_eliminar')) {
    return 'informe_eliminar';
  }
  if (c.startsWith('concursos_leer') || c.startsWith('concursos_exportar')) {
    return 'concursos_leer';
  }
  if (c.startsWith('concursos_escribir') || c.startsWith('concursos_generar')) {
    return 'concursos_sortear';
  }
  if (c.startsWith('sistema_admin') || c.startsWith('sistema_administrar')) {
    return 'sistema_administrar';
  }
  return c as Capacidad;
}

export function verificarPermiso(
  actor: Actor,
  capacidadRaw: Capacidad | string,
  contexto?: ContextoPermiso
): void {
  const rol = actor.rol;

  // El rol 'admin' tiene autorización plena e irrestricta sobre todas las herramientas del sistema
  if (rol === 'admin') {
    return;
  }

  const capacidad = normalizarCapacidad(capacidadRaw);

  // 1. Capacidad: sistema_administrar (papelera, corrección de integridad)
  if (capacidad === 'sistema_administrar') {
    if (rol !== 'admin') {
      throw new ErrorPermiso(capacidad, rol, ['admin']);
    }
    return;
  }

  // 2. Capacidad: auditoria_leer
  if (capacidad === 'auditoria_leer') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 3. Capacidad: reclamaciones_administrar (Libro de reclamaciones)
  if (capacidad === 'reclamaciones_administrar') {
    if (rol !== 'admin') {
      throw new ErrorPermiso(capacidad, rol, ['admin']);
    }
    return;
  }

  // 4. Capacidad: personal_escribir
  if (capacidad === 'personal_escribir') {
    if (rol !== 'admin') {
      throw new ErrorPermiso(capacidad, rol, ['admin']);
    }
    return;
  }

  // 5. Capacidad: personal_reasignar
  if (capacidad === 'personal_reasignar') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 6. Capacidad: planificador_leer
  if (capacidad === 'planificador_leer') {
    if (rol !== 'admin' && rol !== 'jefatura' && rol !== 'personal') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
    }
    return;
  }

  // 7. Capacidad: actividad_escribir
  if (capacidad === 'actividad_escribir') {
    if (rol !== 'admin' && rol !== 'jefatura' && rol !== 'personal') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
    }
    return;
  }

  // 8. Capacidad: actividad_eliminar
  if (capacidad === 'actividad_eliminar') {
    if (rol === 'admin' || rol === 'jefatura') return;
    if (rol === 'personal') {
      if (contexto?.creadoPorUid && contexto.creadoPorUid === actor.uid) {
        return;
      }
      throw new ErrorPermiso(
        capacidad,
        rol,
        ['admin', 'jefatura', 'personal (propias)'],
        'El rol personal solo puede eliminar actividades creadas por sí mismo.'
      );
    }
    throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
  }

  // 9. Capacidad: esinad_gestionar / produccion_registrar
  if (capacidad === 'esinad_gestionar' || capacidad === 'produccion_registrar') {
    if (rol !== 'admin' && rol !== 'jefatura' && rol !== 'personal') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
    }
    return;
  }

  // 10. Capacidad: esinad_eliminar / produccion_acumulado_editar
  if (capacidad === 'esinad_eliminar' || capacidad === 'produccion_acumulado_editar') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 11. Capacidad: monitoreo_leer
  if (capacidad === 'monitoreo_leer') {
    if (rol !== 'admin' && rol !== 'jefatura' && rol !== 'personal') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
    }
    return;
  }

  // 12. Capacidad: monitoreo_escribir
  if (capacidad === 'monitoreo_escribir') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 13. Capacidad: informe_gestionar
  if (capacidad === 'informe_gestionar') {
    if (rol !== 'admin' && rol !== 'jefatura' && rol !== 'personal') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
    }
    return;
  }

  // 14. Capacidad: informe_eliminar
  if (capacidad === 'informe_eliminar') {
    if (rol === 'admin' || rol === 'jefatura') return;
    if (rol === 'personal') {
      if (
        contexto?.estado === 'borrador' &&
        (!contexto?.creadoPorUid || contexto.creadoPorUid === actor.uid)
      ) {
        return;
      }
      throw new ErrorPermiso(
        capacidad,
        rol,
        ['admin', 'jefatura', 'personal (propios en borrador)'],
        'El rol personal solo puede eliminar informes propios en estado borrador.'
      );
    }
    throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal']);
  }

  // 15. Capacidad: directorio_leer
  if (capacidad === 'directorio_leer') {
    if (rol === 'admin' || rol === 'jefatura' || rol === 'personal') return;
    if (rol === 'director') {
      if (!contexto?.institucionId || contexto.institucionId === actor.institucionId) {
        return;
      }
      throw new ErrorPermiso(
        capacidad,
        rol,
        ['admin', 'jefatura', 'personal', 'director (su IE)'],
        'El director solo tiene acceso a los datos de su propia institución.'
      );
    }
    throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal', 'director']);
  }

  // 16. Capacidad: directorio_editar
  if (capacidad === 'directorio_editar') {
    if (rol === 'admin' || rol === 'jefatura') return;
    if (rol === 'director') {
      if (contexto?.institucionId && contexto.institucionId === actor.institucionId) {
        return;
      }
      throw new ErrorPermiso(
        capacidad,
        rol,
        ['admin', 'jefatura', 'director (su IE)'],
        'El director solo puede editar los datos de su propia institución.'
      );
    }
    throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'director']);
  }

  // 17. Capacidad: directorio_administrar
  if (capacidad === 'directorio_administrar') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 18. Capacidad: concursos_leer
  if (capacidad === 'concursos_leer') {
    if (rol === 'admin' || rol === 'jefatura' || rol === 'personal') return;
    if (rol === 'admin_cye') {
      if (contexto?.modulo === 'creayemprende' || !contexto?.modulo) return;
      throw new ErrorPermiso(capacidad, rol, ['admin_cye (solo Crea y Emprende)']);
    }
    if (rol === 'jurado') {
      if (!contexto?.modulo || contexto.modulo === actor.modulo) return;
      throw new ErrorPermiso(capacidad, rol, [`jurado (solo ${actor.modulo || 'su concurso'})`]);
    }
    throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura', 'personal', 'jurado', 'admin_cye']);
  }

  // 19. Capacidad: concursos_sortear
  if (capacidad === 'concursos_sortear') {
    if (rol !== 'admin' && rol !== 'jefatura') {
      throw new ErrorPermiso(capacidad, rol, ['admin', 'jefatura']);
    }
    return;
  }

  // 20. Capacidad: concursos_reabrir
  if (capacidad === 'concursos_reabrir') {
    if (rol === 'admin') return;
    if (rol === 'admin_cye' && contexto?.modulo === 'creayemprende') return;
    throw new ErrorPermiso(capacidad, rol, ['admin', 'admin_cye (solo CYE)']);
  }

  throw new ErrorPermiso(capacidad, rol, ['admin']);
}

export function puedeActor(
  actor: Actor,
  capacidad: Capacidad,
  contexto?: ContextoPermiso
): boolean {
  try {
    verificarPermiso(actor, capacidad, contexto);
    return true;
  } catch {
    return false;
  }
}

