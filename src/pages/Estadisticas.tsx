import { useState } from 'react';
import { clp, numero } from '../lib/dinero';
import { calcularEstadisticas, type Periodo } from '../lib/estadisticas';
import { usePos } from '../store';

const PERIODOS: Record<Periodo, { nombre: string; grafico: string }> = {
  hoy: { nombre: 'Hoy', grafico: 'Ventas por hora' },
  semana: { nombre: '7 días', grafico: 'Ventas por día' },
  mes: { nombre: '4 semanas', grafico: 'Ventas por semana' },
};

export default function Estadisticas() {
  const pos = usePos();
  const [periodo, setPeriodo] = useState<Periodo>('semana');
  const [elegida, setElegida] = useState<number | null>(null);
  const e = calcularEstadisticas(periodo, pos.ventas, pos.devoluciones, pos.productos);
  const maximo = Math.max(...e.barras.map((b) => b.monto));
  const activa = elegida ?? e.barras.findIndex((b) => b.monto === maximo);

  return (
    <>
      <div className="entre encabezado">
        <div><h1>Estadísticas de ventas</h1><p className="suave">Netas de devoluciones. Incluye datos de ejemplo.</p></div>
        <div className="segmentos claro" role="group" aria-label="Período">
          {(Object.keys(PERIODOS) as Periodo[]).map((p) => (
            <button key={p} aria-pressed={periodo === p} onClick={() => { setPeriodo(p); setElegida(null); }}>{PERIODOS[p].nombre}</button>
          ))}
        </div>
      </div>

      <dl className="panel datos indicadores">
        <div><dt>Total vendido</dt><dd className="principal-dato">{clp(e.total)}</dd></div>
        <div><dt>Ventas</dt><dd>{numero(e.cantidad)}</dd></div>
        <div><dt>Promedio por venta</dt><dd>{clp(e.promedio)}</dd></div>
        <div><dt>Devoluciones</dt><dd>{clp(e.devoluciones)}</dd></div>
      </dl>

      <section className="panel con-relleno">
        <div className="entre encabezado">
          <h2 className="titulo-m">{PERIODOS[periodo].grafico}</h2>
          <strong role="status">{elegida === null && 'Mayor venta, '}{e.barras[activa].etiqueta}: {clp(e.barras[activa].monto)}</strong>
        </div>
        <div className="grafico">
          {e.barras.map((b, i) => (
            <button
              key={b.etiqueta}
              className={i === activa ? 'barra-dato activa' : 'barra-dato'}
              aria-label={`${b.etiqueta}: ${clp(b.monto)}`}
              onMouseEnter={() => setElegida(i)}
              onFocus={() => setElegida(i)}
              onClick={() => setElegida(i)}
            >
              <span className="zona"><span style={{ height: `${Math.max(0, (b.monto / maximo) * 95)}%` }} /></span>
              <span className="etiqueta">{b.etiqueta}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="dos">
        <section className="panel desplaza">
          <h2 className="titulo-panel">Productos más vendidos</h2>
          <table className="tabla">
            <thead><tr><th scope="col">Producto</th><th scope="col" className="der">Unidades</th><th scope="col" className="der">Vendido</th></tr></thead>
            <tbody>{e.vendidos.map((p) => <tr key={p.codigo}><th scope="row">{p.nombre}</th><td className="der">{numero(p.unidades)}</td><td className="der">{clp(p.monto)}</td></tr>)}</tbody>
          </table>
        </section>
        <section className="panel con-relleno medios">
          <h2 className="titulo-m">Medios de pago</h2>
          {e.medios.map((m) => (
            <div key={m.nombre}>
              <div className="entre"><strong>{m.nombre}</strong><span>{clp(m.monto)}, {Math.round(m.parte * 100)}%</span></div>
              <div className="medidor"><div style={{ width: `${m.parte * 100}%` }} /></div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
