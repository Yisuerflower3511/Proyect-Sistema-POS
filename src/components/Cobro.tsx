import { useState } from 'react';
import { createPortal } from 'react-dom';
import { clp, nuevoId, redondearEfectivo, separarIva, soloDigitos } from '../lib/dinero';
import { usePos } from '../store';
import type { Cliente, Documento, Linea, Medio, Venta } from '../types';
import Modal from './Modal';

const MEDIOS: Medio[] = ['Efectivo', 'Tarjeta', 'Transferencia'];

interface Props {
  lineas: Linea[];
  total: number;
  documento: Documento;
  cliente?: Cliente;
  alCerrar: () => void;
  alTerminar: () => void;
}

export default function Cobro({ lineas, total, documento, cliente, alCerrar, alTerminar }: Props) {
  const pos = usePos();
  const [id] = useState(nuevoId);
  const [medio, setMedio] = useState<Medio>('Efectivo');
  const [recibido, setRecibido] = useState(0);
  const [operacion, setOperacion] = useState('');
  const [hecha, setHecha] = useState<{ venta: Venta; vuelto: number } | null>(null);

  const efectivo = medio === 'Efectivo';
  const aPagar = efectivo ? redondearEfectivo(total) : total;
  const diferencia = recibido - aPagar;
  const listo = efectivo ? diferencia >= 0 : operacion.trim() !== '';

  function confirmar() {
    const venta: Venta = {
      id,
      folio: pos.siguienteFolio,
      documento,
      cliente,
      fecha: new Date().toISOString(),
      medio,
      lineas,
      total,
      redondeo: aPagar - total,
      operacion: efectivo ? undefined : operacion.trim(),
      turnoId: pos.turno?.id,
      cajero: pos.cajero!.nombre,
      enviada: pos.enLinea,
    };
    pos.registrarVenta(venta);
    setHecha({ venta, vuelto: efectivo ? redondearEfectivo(diferencia) : 0 });
  }

  if (hecha) {
    return (
      <Modal titulo="Venta registrada" alCerrar={alTerminar}>
        <div className="pila">
          <h2 className="titulo-xl">Venta registrada</h2>
          <p className="texto-l">
            {hecha.vuelto > 0 && `Entrega ${clp(hecha.vuelto)} de vuelto. `}
            {hecha.venta.enviada
              ? 'El comprobante está listo para imprimir.'
              : 'Quedó guardada en esta caja y se enviará al volver internet.'}
          </p>
          <button className="btn verde grande" autoFocus onClick={alTerminar}>Nueva venta</button>
          <button className="btn" onClick={() => window.print()}>Imprimir comprobante</button>
        </div>
        {createPortal(<Comprobante venta={hecha.venta} />, document.body)}
      </Modal>
    );
  }

  return (
    <Modal titulo="Cobrar" alCerrar={alCerrar}>
      <form className="pila" onSubmit={(e) => { e.preventDefault(); if (listo) confirmar(); }}>
        <div className="entre">
          <h2 className="titulo-l">Cobrar</h2>
          <strong className="monto-m">{clp(aPagar)}</strong>
        </div>
        <div className="opciones">
          {MEDIOS.map((m) => (
            <button key={m} type="button" className="opcion" aria-pressed={medio === m} onClick={() => setMedio(m)}>{m}</button>
          ))}
        </div>
        {efectivo ? (
          <>
            <label className="campo">
              Monto recibido
              <input
                className="monto-entrada"
                inputMode="numeric"
                placeholder="$0"
                autoFocus
                value={recibido ? clp(recibido) : ''}
                onChange={(e) => setRecibido(soloDigitos(e.target.value))}
              />
            </label>
            <div className="vuelto entre" role="status">
              <span>{diferencia >= 0 ? 'Vuelto' : 'Falta'}</span>
              <strong>{clp(diferencia >= 0 ? redondearEfectivo(diferencia) : -diferencia)}</strong>
            </div>
          </>
        ) : (
          <label className="campo">
            Número de operación
            <input autoFocus key={medio} value={operacion} onChange={(e) => setOperacion(e.target.value)} />
          </label>
        )}
        <div className="fila">
          <button type="button" className="btn grande crece" onClick={alCerrar}>Volver</button>
          <button className="btn verde grande crece-2" disabled={!listo}>Confirmar y emitir {documento}</button>
        </div>
      </form>
    </Modal>
  );
}

function Comprobante({ venta }: { venta: Venta }) {
  const { neto, iva } = separarIva(venta.total);
  return (
    <div className="ticket">
      <strong>Mi tienda</strong>
      <p>NO VÁLIDO COMO {venta.documento.toUpperCase()}</p>
      <p>Folio de prueba {venta.folio}<br />{new Date(venta.fecha).toLocaleString('es-CL')}<br />Cajero: {venta.cajero}</p>
      {venta.cliente && <p>{venta.cliente.razonSocial}<br />{venta.cliente.rut}<br />{venta.cliente.giro}</p>}
      <table>
        <tbody>
          {venta.lineas.map((l) => (
            <tr key={l.codigo}><td>{l.cantidad} x {l.nombre}</td><td>{clp(l.pagado)}</td></tr>
          ))}
          <tr><td>Neto</td><td>{clp(neto)}</td></tr>
          <tr><td>IVA</td><td>{clp(iva)}</td></tr>
          <tr><th>Total</th><th>{clp(venta.total)}</th></tr>
          <tr><td>{venta.medio}</td><td>{clp(venta.total + venta.redondeo)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
