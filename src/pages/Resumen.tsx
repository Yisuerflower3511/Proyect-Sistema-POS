import { POR_REVISAR, VENDIDO_CAJA_1 } from '../data/ejemplo';
import { clp, numero } from '../lib/dinero';
import { calcularEstadisticas } from '../lib/estadisticas';
import { usePos } from '../store';

export default function Resumen() {
  const pos = usePos();
  const e = calcularEstadisticas('hoy', pos.ventas, pos.devoluciones, pos.productos);
  const monto = (nombre: string) => clp(e.medios.find((m) => m.nombre === nombre)!.monto);
  const bajos = pos.productos.filter((p) => p.stock < p.minimo).sort((a, b) => a.stock - b.stock);
  const caja3 = !pos.turno ? 'Sin turno abierto' : pos.enLinea ? 'Abierta, en línea' : `Sin internet, ${pos.porEnviar} por enviar`;
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <div className="entre encabezado">
        <h1>Resumen de hoy</h1>
        <span className="suave fecha">{fecha}, incluye datos de ejemplo</span>
      </div>
      <dl className="panel datos indicadores">
        <div><dt>Ventas netas de devoluciones</dt><dd className="principal-dato">{clp(e.total)}</dd></div>
        <div><dt>Ventas</dt><dd>{numero(e.cantidad)}</dd></div>
        <div><dt>Efectivo</dt><dd>{monto('Efectivo')}</dd></div>
        <div><dt>Tarjeta</dt><dd>{monto('Tarjeta')}</dd></div>
        <div><dt>Transferencia</dt><dd>{monto('Transferencia')}</dd></div>
      </dl>

      <section className="panel desplaza">
        <h2 className="titulo-panel">Por revisar</h2>
        <table className="tabla ancha">
          <thead><tr><th scope="col">Problema</th><th scope="col">Detalle</th><th scope="col">Desde</th></tr></thead>
          <tbody>{POR_REVISAR.map((r) => <tr key={r.problema}><th scope="row">{r.problema}</th><td>{r.detalle}</td><td>{r.desde}</td></tr>)}</tbody>
        </table>
      </section>

      <div className="dos">
        <section className="panel desplaza">
          <h2 className="titulo-panel">Cajas</h2>
          <table className="tabla">
            <thead><tr><th scope="col">Caja</th><th scope="col">Estado</th><th scope="col" className="der">Vendido</th></tr></thead>
            <tbody>
              <tr><th scope="row">Caja 1</th><td>Abierta, en línea</td><td className="der">{clp(VENDIDO_CAJA_1)}</td></tr>
              <tr><th scope="row">Caja 2</th><td>Cerrada</td><td className="der">$0</td></tr>
              <tr><th scope="row">Caja 3</th><td>{caja3}</td><td className="der">{clp(e.total - VENDIDO_CAJA_1)}</td></tr>
            </tbody>
          </table>
        </section>
        <section className="panel desplaza">
          <h2 className="titulo-panel">Stock por reponer</h2>
          <table className="tabla">
            <thead><tr><th scope="col">Producto</th><th scope="col" className="der">Quedan</th><th scope="col" className="der">Mínimo</th></tr></thead>
            <tbody>{bajos.map((p) => <tr key={p.codigo}><th scope="row">{p.nombre}</th><td className={p.stock < 0 ? 'der negativo' : 'der'}>{numero(p.stock)}</td><td className="der">{p.minimo}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </>
  );
}
