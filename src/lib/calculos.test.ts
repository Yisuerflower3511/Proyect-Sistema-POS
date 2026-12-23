import { describe, expect, it } from 'vitest';
import { PRODUCTOS } from '../data/ejemplo';
import type { Venta } from '../types';
import { redondearEfectivo, separarIva } from './dinero';
import { calcularEstadisticas } from './estadisticas';
import { rutValido } from './rut';
import { calcularVenta, montoDevolucion } from './venta';

describe('dinero', () => {
  it('redondea el efectivo según la regla legal', () => {
    expect([1990, 1991, 1995, 1996, 1999].map(redondearEfectivo)).toEqual([1990, 1990, 1990, 2000, 2000]);
  });
  it('neto más IVA siempre suma el total', () => {
    expect(separarIva(1995)).toEqual({ neto: 1676, iva: 319 });
    for (let t = 1; t < 3000; t++) expect(separarIva(t).neto + separarIva(t).iva).toBe(t);
  });
});

describe('venta', () => {
  const carrito = { '7801001': 3, '7801002': 1 };
  it('aplica cada promoción', () => {
    expect(calcularVenta(carrito, PRODUCTOS, 'ninguna').total).toBe(7490);
    expect(calcularVenta(carrito, PRODUCTOS, 'pct10').descuento).toBe(749);
    expect(calcularVenta(carrito, PRODUCTOS, 'dosPorUno').descuento).toBe(1500);
  });
  it('las devoluciones parciales suman exactamente lo pagado', () => {
    const linea = { codigo: 'x', nombre: 'x', precio: 4000, cantidad: 3, pagado: 10000 };
    expect([0, 1, 2].map((ya) => montoDevolucion(linea, ya, 1))).toEqual([3333, 3333, 3334]);
  });
});

describe('estadísticas', () => {
  const hoy = new Date(2026, 11, 23, 12);
  const venta: Venta = {
    id: 'v', folio: 1, documento: 'boleta', fecha: hoy.toISOString(), medio: 'Tarjeta', total: 1500, redondeo: 0, cajero: 'a', enviada: true,
    lineas: [{ codigo: '7801001', nombre: 'Agua', precio: 1500, cantidad: 1, pagado: 1500 }],
  };
  it('suma las ventas nuevas y los medios de pago cuadran', () => {
    for (const periodo of ['hoy', 'semana', 'mes'] as const) {
      const antes = calcularEstadisticas(periodo, [], [], PRODUCTOS, hoy);
      const despues = calcularEstadisticas(periodo, [venta], [], PRODUCTOS, hoy);
      expect(despues.total - antes.total).toBe(1500);
      expect(despues.medios.reduce((a, m) => a + m.monto, 0)).toBe(despues.total);
    }
  });
});

describe('rut', () => {
  it('valida el dígito verificador', () => {
    expect(rutValido('12.345.678-5')).toBe(true);
    expect(rutValido('12.345.678-9')).toBe(false);
    expect(rutValido('abc')).toBe(false);
  });
});
