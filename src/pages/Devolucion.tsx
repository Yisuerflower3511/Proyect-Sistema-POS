import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import FormularioIngreso from '../components/FormularioIngreso';
import Modal from '../components/Modal';
import { clp, nuevoId, numero, redondearEfectivo, separarIva, soloDigitos } from '../lib/dinero';
import { montoDevolucion, unidadesDevueltas } from '../lib/venta';
import { usePos } from '../store';
import type { Motivo } from '../types';

const MOTIVOS: Record<Motivo, string> = {
  Falla: 'El cliente elige entre cambio, reparación o devolución del dinero durante seis meses. El producto va a merma.',
  Cambio: 'Si lleva algo de mayor valor, se emite una boleta por la diferencia y no hace falta la nota de crédito.',
  'Error de cobro': 'Anula la boleta y registra la venta otra vez con el monto correcto.',
  Otro: 'Se aplica la política de devoluciones de la tienda.',
};

export default function Devolucion() {
  const pos = usePos();
  const [folio, setFolio] = useState(1284);
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');
  const [cantidades, setCantidades] = useState<Record<string, number>>({});
  const [motivo, setMotivo] = useState<Motivo>('Falla');
  const [supervisor, setSupervisor] = useState<string | null>(null);
  const [pidiendo, setPidiendo] = useState(false);
  const [hecha, setHecha] = useState<string | null>(null);

  const venta = pos.ventas.find((v) => v.folio === folio)!;
  const filas = venta.lineas.map((l) => {
    const antes = unidadesDevueltas(venta, l.codigo, pos.devoluciones);
    const cantidad = cantidades[l.codigo] ?? 0;
    return { ...l, comprado: l.cantidad, disponible: l.cantidad - antes, devolver: cantidad, monto: montoDevolucion(l, antes, cantidad) };
  });
  const total = filas.reduce((a, f) => a + f.monto, 0);
  const unidades = filas.reduce((a, f) => a + f.devolver, 0);
  const { neto, iva } = separarIva(total);
  const entregar = venta.medio === 'Efectivo' ? redondearEfectivo(total) : total;
  const documento = venta.documento === 'factura' ? 'Factura' : 'Boleta';

  function buscar(e: FormEvent) {
    e.preventDefault();
    const n = soloDigitos(busqueda);
    if (!pos.ventas.some((v) => v.folio === n)) return setError(`No hay ventas con el folio ${busqueda}.`);
    setFolio(n);
    setBusqueda('');
    limpiar();
  }

  function limpiar() {
    setError('');
    setCantidades({});
    setSupervisor(null);
    setHecha(null);
  }

  function cambiar(codigo: string, n: number) {
    setCantidades({ ...cantidades, [codigo]: n });
    setSupervisor(null);
    setHecha(null);
  }

  function emitir() {
    pos.registrarDevolucion({
      id: nuevoId(),
      ventaId: venta.id,
      fecha: new Date().toISOString(),
      motivo,
      medio: venta.medio,
      lineas: filas.filter((f) => f.devolver > 0).map((f) => ({ codigo: f.codigo, cantidad: f.devolver, monto: f.monto })),
      total,
      entregado: entregar,
      turnoId: pos.turno?.id,
      autorizadoPor: supervisor!,
    });
    setHecha(
      venta.medio === 'Tarjeta'
        ? `Devolución registrada. Anula ${clp(entregar)} en la máquina de tarjetas.`
        : venta.medio === 'Transferencia'
          ? `Devolución registrada. Transfiere ${clp(entregar)} al cliente.`
          : `Devolución registrada. Entrega ${clp(entregar)} al cliente.`,
    );
    setCantidades({});
    setSupervisor(null);
  }

  let estado = 'Revisa los productos y el motivo antes de emitir.';
  if (hecha) estado = hecha;
  else if (!pos.enLinea) estado = 'La devolución necesita conexión, para no devolver dos veces el mismo producto.';
  else if (filas.every((f) => f.disponible === 0)) estado = 'Todos los productos de esta venta ya fueron devueltos.';
  else if (total === 0) estado = 'Elige al menos un producto para devolver.';

  return (
    <div className="pantalla">
      <header className="barra">
        <Link className="btn" to="/caja">Volver a caja</Link>
        <h1>Devolución y nota de crédito</h1>
        <form className="fila a-la-derecha" onSubmit={buscar}>
          <input className="folio" aria-label="Buscar venta por folio" placeholder="Buscar folio" inputMode="numeric" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          <button className="btn">Buscar</button>
        </form>
      </header>
      {error && <p role="alert" className="error aviso-barra">{error}</p>}

      <main className="columnas">
        <section className="principal separa">
          <dl className="panel datos">
            <div><dt>{documento}</dt><dd className="destacado">Folio {numero(venta.folio)}</dd></div>
            <div><dt>Fecha</dt><dd>{new Date(venta.fecha).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })}</dd></div>
            <div><dt>Pago</dt><dd>{venta.medio}</dd></div>
            <div><dt>Total</dt><dd>{clp(venta.total)}</dd></div>
          </dl>

          <div className="panel desplaza">
            <h2 className="titulo-panel">¿Qué devuelve el cliente?</h2>
            <table className="tabla ancha">
              <thead><tr><th scope="col">Artículo</th><th scope="col">Disponible</th><th scope="col">Devuelve</th><th scope="col">Destino</th><th scope="col" className="der">Monto</th></tr></thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.codigo}>
                    <th scope="row">{f.nombre}<small>Pagó {clp(f.pagado)}</small></th>
                    <td>{f.disponible} de {f.comprado}</td>
                    <td>
                      <div className="cantidad">
                        <button disabled={f.devolver === 0} aria-label={`Devolver una unidad menos de ${f.nombre}`} onClick={() => cambiar(f.codigo, f.devolver - 1)}>−</button>
                        <span>{f.devolver}</span>
                        <button disabled={f.devolver >= f.disponible} aria-label={`Devolver una unidad más de ${f.nombre}`} onClick={() => cambiar(f.codigo, f.devolver + 1)}>+</button>
                      </div>
                    </td>
                    <td>{f.devolver ? (motivo === 'Falla' ? 'Merma' : 'Stock') : '—'}</td>
                    <td className="der fuerte">{clp(f.monto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="panel con-relleno" role="group" aria-labelledby="motivo">
            <h2 id="motivo" className="titulo-m">Motivo</h2>
            <div className="opciones">
              {(Object.keys(MOTIVOS) as Motivo[]).map((m) => (
                <button key={m} className="opcion" aria-pressed={motivo === m} onClick={() => { setMotivo(m); setSupervisor(null); }}>{m}</button>
              ))}
            </div>
            <p className="suave">{MOTIVOS[motivo]}</p>
          </div>
        </section>

        <aside className="lateral totales">
          <h2 className="titulo-m">Nota de crédito</h2>
          <div className="entre"><span>Anula o corrige</span><span>{documento} {numero(venta.folio)}</span></div>
          <div className="entre"><span>Unidades</span><span>{unidades}</span></div>
          <div className="entre"><span>Neto</span><span>{clp(neto)}</span></div>
          <div className="entre"><span>IVA</span><span>{clp(iva)}</span></div>
          <div className="separado">
            <div className="rotulo">Total de la nota</div>
            <div className="monto-xl">{clp(total)}</div>
            <div className="tenue">Devolver por {venta.medio.toLowerCase()}: {clp(entregar)}</div>
          </div>
          <div className="autorizacion">
            <strong>{supervisor ? `Autorizado por ${supervisor}` : 'Falta la autorización del supervisor'}</strong>
            <button className="btn contorno" disabled={total === 0} onClick={() => (supervisor ? setSupervisor(null) : setPidiendo(true))}>
              {supervisor ? 'Quitar autorización' : 'Autorizar como supervisor'}
            </button>
          </div>
          <button className="btn ambar grande" disabled={!supervisor || total === 0 || !pos.enLinea} onClick={emitir}>Emitir nota de crédito</button>
          <p role="status">{estado}</p>
        </aside>
      </main>

      {pidiendo && (
        <Modal titulo="Autorización del supervisor" alCerrar={() => setPidiendo(false)}>
          <div className="pila">
            <div>
              <h2 className="titulo-l">Autorización del supervisor</h2>
              <p className="suave">Una cuenta de administrador debe aprobar la devolución de {clp(total)}.</p>
            </div>
            <FormularioIngreso rol="admin" boton="Autorizar" alIngresar={(u) => { setSupervisor(u.nombre); setPidiendo(false); }} />
            <button className="btn" onClick={() => setPidiendo(false)}>Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
