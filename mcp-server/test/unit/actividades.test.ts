import { describe, it, expect } from 'vitest';
import { calcularSLAActividad } from '../../src/nucleo/fechas.js';

describe('SLA y Espejos de Actividades', () => {
  it('identifica actividades completadas al 100%', () => {
    const res = calcularSLAActividad('2026-06-05', 100);
    expect(res.estado).toBe('completado');
    expect(res.etiqueta).toBe('COMPLETADO');
    expect(res.horasRetraso).toBe(0);
  });

  it('calcula correctamente actividad en plazo', () => {
    const ahora = new Date('2026-06-05T12:00:00-05:00');
    const res = calcularSLAActividad('2026-06-05', 50, ahora);
    expect(res.estado).toBe('normal');
    expect(res.etiqueta).toBe('EN PLAZO');
  });

  it('calcula correctamente retraso crítico mayor a 48 horas habiles', () => {
    // Viernes 2026-06-05 a las 18:00 vencimiento.
    // Consulta dos semanas después (más de 48 horas hábiles)
    const ahora = new Date('2026-06-25T18:00:00-05:00');
    const res = calcularSLAActividad('2026-06-05', 20, ahora);
    expect(res.estado).toBe('danger');
    expect(res.etiqueta).toBe('RETRASO CRITICO');
    expect(res.horasRetraso).toBeGreaterThan(48);
  });
});
