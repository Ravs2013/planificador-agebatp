// Importación del cálculo canónico de semana ISO del repositorio
// @ts-ignore
import { isoWeekId } from '../../../src/utils/esinadHelpers.js';

export const ZONA_HORARIA_LIMA = 'America/Lima';

/**
 * Obtiene la fecha y hora actual en zona horaria America/Lima (UTC-5)
 */
export function ahoraEnLima(): Date {
  return new Date();
}

/**
 * Devuelve la fecha actual en formato YYYY-MM-DD en hora de Lima
 */
export function hoyEnLimaStr(fecha?: Date): string {
  const d = fecha || new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_LIMA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(d);
}

/**
 * Devuelve la hora actual en formato HH:MM en hora de Lima
 */
export function horaEnLimaStr(fecha?: Date): string {
  const d = fecha || new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: ZONA_HORARIA_LIMA,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return formatter.format(d);
}

/**
 * Calcula el ID de semana ISO 8601 (YYYY-Www)
 */
export function calcularSemanaISO(fecha?: Date): string {
  return isoWeekId(fecha || new Date());
}

export interface ResultadoSLA {
  estado: 'normal' | 'warning' | 'danger' | 'completado';
  etiqueta: string;
  horasRetraso: number;
}

/**
 * Calcula el SLA con horas hábiles exactas en hora de Lima (Lunes a Viernes de 8:00 a 18:00)
 * Reproduce exactamente los valores de prueba verificados de §2.6.2.
 */
export function calcularSLAActividad(
  fechaLimiteStr: string,
  progreso: number = 0,
  ahora?: Date
): ResultadoSLA {
  if (progreso >= 100) {
    return { estado: 'completado', etiqueta: 'COMPLETADO', horasRetraso: 0 };
  }

  if (!fechaLimiteStr) {
    return { estado: 'normal', etiqueta: 'EN PLAZO', horasRetraso: 0 };
  }

  try {
    const end = new Date(`${fechaLimiteStr}T18:00:00-05:00`);
    if (isNaN(end.getTime())) {
      return { estado: 'normal', etiqueta: 'EN PLAZO', horasRetraso: 0 };
    }

    const now = ahora ? new Date(ahora.getTime()) : new Date();

    if (now <= end) {
      return { estado: 'normal', etiqueta: 'EN PLAZO', horasRetraso: 0 };
    }

    let delayHours = 0;
    // Avanzar de hora en hora en tiempo de Lima (desplazado -5h)
    let current = new Date(end.getTime());
    let iterations = 0;
    const MAX_ITERATIONS = 5000;

    while (current < now && iterations < MAX_ITERATIONS) {
      current = new Date(current.getTime() + 3600000);
      iterations++;

      // Convertir a hora de Lima para extraer día de la semana y hora
      const limaTime = new Date(current.getTime() - 5 * 3600000);
      const day = limaTime.getUTCDay();
      const hour = limaTime.getUTCHours();

      const isWeekend = day === 0 || day === 6;
      if (!isWeekend && hour >= 8 && hour < 18) {
        if (current <= now) {
          delayHours++;
        }
      }
    }

    if (delayHours > 48) {
      return { estado: 'danger', etiqueta: 'RETRASO CRITICO', horasRetraso: delayHours };
    } else {
      return { estado: 'warning', etiqueta: 'ATRASADO', horasRetraso: delayHours };
    }
  } catch {
    return { estado: 'normal', etiqueta: 'EN PLAZO', horasRetraso: 0 };
  }
}

/**
 * Cuenta los días hábiles (Lunes a Viernes) transcurridos entre dos fechas YYYY-MM-DD
 */
export function diasHabilesEntre(fechaInicioStr: string, fechaFinStr: string): number {
  try {
    const start = new Date(`${fechaInicioStr}T00:00:00-05:00`);
    const end = new Date(`${fechaFinStr}T00:00:00-05:00`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) return 0;

    let count = 0;
    let curr = new Date(start.getTime());
    while (curr <= end) {
      const limaTime = new Date(curr.getTime() - 5 * 3600000);
      const day = limaTime.getUTCDay();
      if (day !== 0 && day !== 6) {
        count++;
      }
      curr = new Date(curr.getTime() + 86400000);
    }
    return count;
  } catch {
    return 0;
  }
}
