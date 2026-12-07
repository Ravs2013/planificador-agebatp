import { describe, it, expect } from 'vitest';
import { verificarPermiso, puedeActor, ErrorPermiso } from '../../src/auth/permisos.js';
import { Actor } from '../../src/auth/actor.js';

describe('Matriz Canónica de Permisos', () => {
  const adminActor: Actor = {
    uid: 'admin-1',
    email: 'admin@ugel03.gob.pe',
    nombre: 'Administrador AGEBATP',
    rol: 'admin'
  };

  const personalActor: Actor = {
    uid: 'pers-1',
    email: 'especialista@ugel03.gob.pe',
    nombre: 'Especialista EBA',
    rol: 'personal'
  };

  const directorActor: Actor = {
    uid: 'dir-1',
    email: 'director@ugel03.gob.pe',
    nombre: 'Director CEBA',
    rol: 'director',
    institucionId: '0345678',
    institucionTipo: 'CEBA'
  };

  const juradoActor: Actor = {
    uid: 'jur-1',
    email: 'juradoteatro1@ugel03.gob.pe',
    nombre: 'Marco Tulio Tocto Ruiz',
    rol: 'jurado',
    disciplinaId: 'teatro'
  };

  it('admin tiene acceso pleno a todas las operaciones', () => {
    expect(puedeActor(adminActor, 'sistema_administrar')).toBe(true);
    expect(puedeActor(adminActor, 'actividad_eliminar')).toBe(true);
    expect(puedeActor(adminActor, 'directorio_administrar')).toBe(true);
    expect(puedeActor(adminActor, 'personal_escribir')).toBe(true);
  });

  it('personal puede leer y escribir actividades e informes, pero no administrar personal', () => {
    expect(puedeActor(personalActor, 'actividad_escribir')).toBe(true);
    expect(puedeActor(personalActor, 'informe_gestionar')).toBe(true);
    expect(puedeActor(personalActor, 'personal_escribir')).toBe(false);
  });

  it('director solo puede consultar directorio de su institucion y no administrar actividades', () => {
    expect(puedeActor(directorActor, 'directorio_leer', { institucionId: '0345678' })).toBe(true);
    expect(puedeActor(directorActor, 'actividad_escribir')).toBe(false);
    expect(puedeActor(directorActor, 'directorio_administrar')).toBe(false);
  });

  it('jurado solo puede calificar en concursos y no acceder a actividades internas', () => {
    expect(puedeActor(juradoActor, 'concursos_leer')).toBe(true);
    expect(puedeActor(juradoActor, 'actividad_escribir')).toBe(false);
    expect(puedeActor(juradoActor, 'directorio_administrar')).toBe(false);
  });

  it('verificarPermiso lanza ErrorPermiso cuando la capacidad no esta autorizada', () => {
    expect(() => {
      verificarPermiso(directorActor, 'actividad_escribir');
    }).toThrow(ErrorPermiso);
  });
});
