// Datos de ejemplo. Al conectar el backend, este archivo se elimina.
import type { Producto, Venta } from '../types';

export const PRODUCTOS: Producto[] = [
  { codigo: '7801001', nombre: 'Agua mineral 500 ml', precio: 1500, stock: 48, minimo: 24, dosPorUno: true },
  { codigo: '7801002', nombre: 'Chocolate de leche 100 g', precio: 2990, stock: 31, minimo: 15 },
  { codigo: '7801003', nombre: 'Almohada de viaje', precio: 14990, stock: 6, minimo: 8 },
  { codigo: '7801004', nombre: 'Cable USB-C 1 m', precio: 7995, stock: -1, minimo: 10 },
  { codigo: '7801005', nombre: 'Libreta de notas', precio: 4490, stock: 19, minimo: 20 },
];

export const VENTA_EJEMPLO: Venta = {
  id: 'ejemplo-1284',
  folio: 1284,
  documento: 'boleta',
  fecha: '2026-12-20T13:35:00-03:00',
  medio: 'Efectivo',
  lineas: [
    { codigo: '7801001', nombre: 'Agua mineral 500 ml', precio: 1500, cantidad: 2, pagado: 3000 },
    { codigo: '7801002', nombre: 'Chocolate de leche 100 g', precio: 2990, cantidad: 3, pagado: 8970 },
    { codigo: '7801003', nombre: 'Almohada de viaje', precio: 14990, cantidad: 1, pagado: 14990 },
  ],
  total: 26960,
  redondeo: 0,
  cajero: 'Adrian',
  enviada: true,
  ejemplo: true,
};

export const CAJA_1 = { fondo: 50000, ventas: 113390, retiros: 20000, devoluciones: 14990 };
export const VENDIDO_CAJA_1 = 389200;

export const POR_REVISAR = [
  { problema: 'Nota de crédito rechazada', detalle: 'Boleta 1.271, Caja 1', desde: 'Hoy, 10:12' },
  { problema: 'Venta con stock insuficiente', detalle: 'Cable USB-C 1 m quedó en −1', desde: 'Hoy, 09:48' },
  { problema: 'Diferencia de caja', detalle: 'Faltan $3.000 en Caja 2', desde: 'Ayer, 22:05' },
];

export const HORAS: Record<number, number> = {
  10: 48200, 11: 71350, 12: 96400, 13: 118900, 14: 84300, 15: 62700, 16: 74500, 17: 103200, 18: 121800, 19: 61000,
};
/** Del día más antiguo a hoy. */
export const DIAS = [612400, 798300, 1104700, 936200, 587900, 721500, 842350];
/** De la semana más antigua a la actual. */
export const SEMANAS = [3614200, 4387900, 5296400, 5603350];

export const CONTEOS = {
  hoy: { ventas: 64, devoluciones: 14990 },
  semana: { ventas: 391, devoluciones: 68940 },
  mes: { ventas: 1386, devoluciones: 197380 },
};
export const MEDIOS_HOY = { Efectivo: 218400, Tarjeta: 571960, Transferencia: 51990 };
export const PARTICIPACION: Record<string, number> = {
  '7801003': 0.26, '7801004': 0.21, '7801002': 0.17, '7801005': 0.11, '7801001': 0.09,
};
