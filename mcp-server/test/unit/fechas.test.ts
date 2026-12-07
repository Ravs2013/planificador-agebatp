import { describe, it, expect } from 'vitest';
import { calcularSLAActividad, hoyEnLimaStr, calcularSemanaISO, diasHabilesEntre } from '../../src/nucleo/fechas.js';

describe('Cálculo de Fechas y SLA en America/Lima', () => {
  it('Semana ISO base jueves', () => {
    expect(calcularSemanaISO(new Date('2026-06-05T12:00:00Z'))).toBe('2026-W23');
    expect(calcularSemanaISO(new Date('2026-01-01T12:00:00Z'))).toBe('2026-W01');
    expect(calcularSemanaISO(new Date('2026-10-28T12:00:00Z'))).toBe('2026-W44');
  });

  it('Valores verificados de SLA (§2.6.2 y §8.1) con fecha límite 2026-10-23', () => {
    const fin = '2026-10-23';

    // 1. 2026-10-23 17:59 -> normal
    const r1 = calcularSLAActividad(fin, 0, new Date('2026-10-23T17:59:00-05:00'));
    expect(r1.estado).toBe('normal');
    expect(r1.horasRetraso).toBe(0);

    // 2. 2026-10-26 10:00 -> warning (3 h de retraso hábil: 8:00, 9:00, 10:00 del lunes)
    const r2 = calcularSLAActividad(fin, 0, new Date('2026-10-26T10:00:00-05:00'));
    expect(r2.estado).toBe('warning');
    expect(r2.horasRetraso).toBe(3);

    // 3. 2026-10-29 10:00 -> warning (33 h)
    const r3 = calcularSLAActividad(fin, 0, new Date('2026-10-29T10:00:00-05:00'));
    expect(r3.estado).toBe('warning');
    expect(r3.horasRetraso).toBe(33);

    // 4. 2026-10-30 15:00 -> warning (48 h)
    const r4 = calcularSLAActividad(fin, 0, new Date('2026-10-30T15:00:00-05:00'));
    expect(r4.estado).toBe('warning');
    expect(r4.horasRetraso).toBe(48);

    // 5. 2026-10-30 16:00 -> danger (49 h)
    const r5 = calcularSLAActividad(fin, 0, new Date('2026-10-30T16:00:00-05:00'));
    expect(r5.estado).toBe('danger');
    expect(r5.horasRetraso).toBe(49);

    // 6. Progreso 100% -> completado
    const r6 = calcularSLAActividad(fin, 100, new Date('2026-10-30T16:00:00-05:00'));
    expect(r6.estado).toBe('completado');
  });

  it('Días hábiles entre dos fechas', () => {
    // Lunes a Viernes de la misma semana = 5 días
    expect(diasHabilesEntre('2026-10-26', '2026-10-30')).toBe(5);
    // Cruzando fin de semana
    expect(diasHabilesEntre('2026-10-23', '2026-10-26')).toBe(2); // Viernes y Lunes
  });
});
