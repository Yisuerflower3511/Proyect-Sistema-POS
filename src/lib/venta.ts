import type { Devolucion, Linea, Producto, Promo, Venta } from '../types';
import { separarIva } from './dinero';

export function calcularVenta(carrito: Record<string, number>, productos: Producto[], promo: Promo) {
  const lineas: Linea[] = Object.entries(carrito).flatMap(([codigo, cantidad]) => {
    const p = productos.find((x) => x.codigo === codigo);
    if (!p) return [];
    const bruto = p.precio * cantidad;
    let descuento = 0;
    if (promo === 'pct10') descuento = Math.round(bruto * 0.1);
    if (promo === 'dosPorUno' && p.dosPorUno) descuento = Math.floor(cantidad / 2) * p.precio;
    return [{ codigo, nombre: p.nombre, precio: p.precio, cantidad, pagado: bruto - descuento }];
  });
  const subtotal = lineas.reduce((a, l) => a + l.precio * l.cantidad, 0);
  const total = lineas.reduce((a, l) => a + l.pagado, 0);
  return {
    lineas,
    subtotal,
    total,
    descuento: subtotal - total,
    unidades: lineas.reduce((a, l) => a + l.cantidad, 0),
    ...separarIva(total),
  };
}

export function unidadesDevueltas(venta: Venta, codigo: string, devoluciones: Devolucion[]) {
  return devoluciones
    .filter((d) => d.ventaId === venta.id)
    .flatMap((d) => d.lineas)
    .filter((l) => l.codigo === codigo)
    .reduce((a, l) => a + l.cantidad, 0);
}

/** Reparte lo pagado sin perder pesos: la última devolución completa la diferencia. */
export function montoDevolucion(linea: Linea, yaDevueltas: number, devolver: number) {
  const hasta = (n: number) => Math.floor((linea.pagado * n) / linea.cantidad);
  return hasta(yaDevueltas + devolver) - hasta(yaDevueltas);
}
