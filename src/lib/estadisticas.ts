import { CONTEOS, DIAS, HORAS, MEDIOS_HOY, PARTICIPACION, SEMANAS } from '../data/ejemplo';
import type { Devolucion, Medio, Producto, Venta } from '../types';

export type Periodo = 'hoy' | 'semana' | 'mes';

const DIA_MS = 86_400_000;
const medianoche = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const restarDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
const diasAtras = (fecha: string, hoy: Date) =>
  Math.round((medianoche(hoy).getTime() - medianoche(new Date(fecha)).getTime()) / DIA_MS);
const diaCorto = (d: Date) => {
  const nombre = d.toLocaleDateString('es-CL', { weekday: 'short' }).replace('.', '');
  return `${nombre[0].toUpperCase()}${nombre.slice(1)} ${d.getDate()}`;
};
const diaMes = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;

/** Suma los datos de ejemplo con las ventas reales de esta caja. Todo es neto de devoluciones. */
export function calcularEstadisticas(
  periodo: Periodo,
  ventas: Venta[],
  devoluciones: Devolucion[],
  productos: Producto[],
  hoy = new Date(),
) {
  const alcance = { hoy: 1, semana: 7, mes: 28 }[periodo];
  const dentro = (fecha: string) => {
    const d = diasAtras(fecha, hoy);
    return d >= 0 && d < alcance;
  };
  const propias = ventas.filter((v) => !v.ejemplo && dentro(v.fecha));
  const devueltas = devoluciones.filter((d) => dentro(d.fecha));
  const movimientos = [
    ...propias.map((v) => ({ fecha: v.fecha, medio: v.medio, monto: v.total })),
    ...devueltas.map((d) => ({ fecha: d.fecha, medio: d.medio, monto: -d.total })),
  ];

  let barras: { etiqueta: string; monto: number }[];
  if (periodo === 'hoy') {
    const horas: Record<number, number> = { ...HORAS };
    for (const m of movimientos) {
      const h = new Date(m.fecha).getHours();
      horas[h] = (horas[h] ?? 0) + m.monto;
    }
    barras = Object.keys(horas).map(Number).sort((a, b) => a - b).map((h) => ({ etiqueta: `${h} h`, monto: horas[h] }));
  } else if (periodo === 'semana') {
    barras = DIAS.map((monto, i) => ({ etiqueta: diaCorto(restarDias(hoy, 6 - i)), monto }));
    for (const m of movimientos) barras[6 - diasAtras(m.fecha, hoy)].monto += m.monto;
  } else {
    barras = SEMANAS.map((monto, i) => ({
      etiqueta: `${diaMes(restarDias(hoy, 27 - i * 7))} al ${diaMes(restarDias(hoy, 21 - i * 7))}`,
      monto,
    }));
    for (const m of movimientos) barras[3 - Math.floor(diasAtras(m.fecha, hoy) / 7)].monto += m.monto;
  }

  const base = { hoy: DIAS[6], semana: DIAS.reduce((a, b) => a + b, 0), mes: SEMANAS.reduce((a, b) => a + b, 0) }[periodo];
  const total = barras.reduce((a, b) => a + b.monto, 0);

  const factor = base / DIAS[6];
  const efectivo = Math.round(MEDIOS_HOY.Efectivo * factor);
  const tarjeta = Math.round(MEDIOS_HOY.Tarjeta * factor);
  const medios: Record<Medio, number> = { Tarjeta: tarjeta, Efectivo: efectivo, Transferencia: base - efectivo - tarjeta };
  for (const m of movimientos) medios[m.medio] += m.monto;

  const vendidos = productos
    .map((p) => {
      const unidadesBase = Math.round((base * (PARTICIPACION[p.codigo] ?? 0)) / p.precio);
      let unidades = unidadesBase;
      let monto = unidadesBase * p.precio;
      for (const l of propias.flatMap((v) => v.lineas)) if (l.codigo === p.codigo) { unidades += l.cantidad; monto += l.pagado; }
      for (const l of devueltas.flatMap((d) => d.lineas)) if (l.codigo === p.codigo) { unidades -= l.cantidad; monto -= l.monto; }
      return { codigo: p.codigo, nombre: p.nombre, unidades, monto };
    })
    .sort((a, b) => b.monto - a.monto)
    .slice(0, 5);

  const cantidad = CONTEOS[periodo].ventas + propias.length;
  return {
    barras,
    total,
    cantidad,
    promedio: total / cantidad,
    devoluciones: CONTEOS[periodo].devoluciones + devueltas.reduce((a, d) => a + d.total, 0),
    medios: Object.entries(medios).map(([nombre, monto]) => ({ nombre, monto, parte: monto / total })),
    vendidos,
  };
}
