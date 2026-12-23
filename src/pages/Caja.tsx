import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Cobro from '../components/Cobro';
import { clp, numero } from '../lib/dinero';
import { rutValido } from '../lib/rut';
import { calcularVenta } from '../lib/venta';
import { usePos } from '../store';
import type { Documento, Promo } from '../types';

const simple = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SIN_CLIENTE = { rut: '', razonSocial: '', giro: '' };

export default function Caja() {
  const pos = usePos();
  const buscador = useRef<HTMLInputElement>(null);
  const [documento, setDocumento] = useState<Documento>('boleta');
  const [cliente, setCliente] = useState(SIN_CLIENTE);
  const [texto, setTexto] = useState('');
  const [consulta, setConsulta] = useState(false);
  const [aviso, setAviso] = useState({ texto: '', error: false });
  const [cobrando, setCobrando] = useState(false);
  const venta = calcularVenta(pos.carrito, pos.productos, pos.promo);
  const vacio = venta.lineas.length === 0;

  function buscar(e: FormEvent) {
    e.preventDefault();
    const t = simple(texto.trim());
    if (!t) return;
    const p = pos.productos.find((x) => x.codigo === t) ?? pos.productos.find((x) => simple(x.nombre).includes(t));
    buscador.current?.focus();
    if (!p) return setAviso({ texto: `No encontramos "${texto}". Revisa el código o busca por nombre.`, error: true });
    setTexto('');
    if (consulta) {
      const stock = p.stock > 0 ? `Quedan ${p.stock} unidades.` : 'Sin stock registrado.';
      return setAviso({ texto: `${p.nombre}: ${clp(p.precio)}. ${stock}`, error: false });
    }
    pos.cambiarCantidad(p.codigo, (pos.carrito[p.codigo] ?? 0) + 1);
    setAviso({ texto: `Agregado: ${p.nombre}`, error: false });
  }

  function cobrar() {
    if (documento === 'factura') {
      if (!rutValido(cliente.rut)) return setAviso({ texto: 'El RUT del cliente no es válido.', error: true });
      if (!cliente.razonSocial.trim() || !cliente.giro.trim()) {
        return setAviso({ texto: 'Completa la razón social y el giro para emitir la factura.', error: true });
      }
    }
    setAviso({ texto: '', error: false });
    setCobrando(true);
  }

  function terminar() {
    setCobrando(false);
    setDocumento('boleta');
    setCliente(SIN_CLIENTE);
    setTimeout(() => buscador.current?.focus());
  }

  return (
    <div className="pantalla">
      <header className="barra">
        <h1>Caja {pos.turno!.caja}</h1>
        <div className="segmentos" role="group" aria-label="Documento">
          <button aria-pressed={documento === 'boleta'} onClick={() => setDocumento('boleta')}>Boleta</button>
          <button aria-pressed={documento === 'factura'} onClick={() => setDocumento('factura')}>Factura</button>
        </div>
        <button
          className="btn a-la-derecha consulta"
          aria-pressed={consulta}
          onClick={() => { setConsulta(!consulta); setAviso({ texto: '', error: false }); buscador.current?.focus(); }}
        >
          Consultar precio
        </button>
        <Link className="btn" to="/devolucion">Devolución</Link>
        <Link className="btn" to="/admin">Administración</Link>
      </header>

      <main className="columnas estirar">
        <section className="principal">
          <form className="fila" onSubmit={buscar}>
            <input
              ref={buscador}
              className="buscador"
              aria-label="Código o nombre del producto"
              placeholder="Escanea o escribe código o nombre"
              autoComplete="off"
              autoFocus
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <button className="btn verde boton-buscar">{consulta ? 'Consultar' : 'Agregar'}</button>
          </form>
          <p role="status" className={aviso.error ? 'aviso error' : 'aviso'}>
            {aviso.texto || (consulta ? 'Modo consulta: el producto no se agrega a la venta.' : '')}
          </p>

          {documento === 'factura' && (
            <div className="panel cliente">
              <label className="campo">RUT del cliente<input placeholder="12.345.678-5" value={cliente.rut} onChange={(e) => setCliente({ ...cliente, rut: e.target.value })} /></label>
              <label className="campo">Razón social<input value={cliente.razonSocial} onChange={(e) => setCliente({ ...cliente, razonSocial: e.target.value })} /></label>
              <label className="campo">Giro<input value={cliente.giro} onChange={(e) => setCliente({ ...cliente, giro: e.target.value })} /></label>
            </div>
          )}

          <div className="panel desplaza lista-venta">
            {vacio ? (
              <div className="vacio">
                <svg aria-hidden="true" width="72" height="52" viewBox="0 0 72 52" fill="none" stroke="#0B6B4F" strokeWidth="4">
                  <path d="M4 4v44M14 4v44M22 4v44M34 4v44M42 4v44M54 4v44M60 4v44M68 4v44" />
                </svg>
                <h2 className="titulo-l">Listo para vender</h2>
                <p className="suave">Escanea el primer producto para comenzar.</p>
              </div>
            ) : (
              <table className="tabla ancha">
                <thead>
                  <tr><th scope="col">Artículo</th><th scope="col">Cantidad</th><th scope="col" className="der">Precio</th><th scope="col" className="der">Total</th><th scope="col"><span className="oculto">Eliminar</span></th></tr>
                </thead>
                <tbody>
                  {venta.lineas.map((l) => (
                    <tr key={l.codigo}>
                      <th scope="row">{l.nombre}<small>{l.codigo}</small></th>
                      <td>
                        <div className="cantidad">
                          <button aria-label={`Quitar una unidad de ${l.nombre}`} onClick={() => pos.cambiarCantidad(l.codigo, l.cantidad - 1)}>−</button>
                          <span>{l.cantidad}</span>
                          <button aria-label={`Agregar una unidad de ${l.nombre}`} onClick={() => pos.cambiarCantidad(l.codigo, l.cantidad + 1)}>+</button>
                        </div>
                      </td>
                      <td className="der">{clp(l.precio)}</td>
                      <td className="der fuerte">{clp(l.precio * l.cantidad)}</td>
                      <td>
                        <button className="eliminar" aria-label={`Eliminar ${l.nombre}`} onClick={() => pos.cambiarCantidad(l.codigo, 0)}>
                          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <aside className="lateral">
          <label className="panel campo con-relleno">
            Promoción
            <select value={pos.promo} onChange={(e) => pos.elegirPromo(e.target.value as Promo)}>
              <option value="ninguna">Sin promoción</option>
              <option value="pct10">10% de descuento</option>
              <option value="dosPorUno">2x1 en agua mineral</option>
            </select>
          </label>
          <div className="totales crece">
            <div className="entre"><span>Artículos</span><span>{venta.unidades}</span></div>
            <div className="entre"><span>Subtotal</span><span>{clp(venta.subtotal)}</span></div>
            <div className="entre"><span>Descuento</span><span>{clp(-venta.descuento)}</span></div>
            <div className="entre tenue"><span>IVA incluido</span><span>{clp(venta.iva)}</span></div>
            <div className="separado">
              <div className="rotulo">Total a pagar</div>
              <div className="monto-xl">{clp(venta.total)}</div>
            </div>
            <button className="btn ambar cobrar al-fondo" disabled={vacio} onClick={cobrar}>Cobrar</button>
            <button className="btn contorno" disabled={vacio} onClick={() => { pos.vaciarCarrito(); setAviso({ texto: '', error: false }); }}>Cancelar venta</button>
          </div>
        </aside>
      </main>

      <footer className="pie">
        <button className={pos.enLinea ? 'red' : 'red cortada'} title="Simular corte de internet" onClick={pos.cambiarConexion}>
          {pos.enLinea ? 'En línea' : `Sin internet: ${pos.porEnviar} por enviar`}
        </button>
        <span>Cajero: {pos.cajero!.nombre}</span>
        <span>Folios disponibles: {numero(pos.foliosDisponibles)}</span>
        <button className="enlace a-la-derecha" onClick={() => pos.salir('cajero')}>Cerrar sesión</button>
      </footer>

      {cobrando && (
        <Cobro
          lineas={venta.lineas}
          total={venta.total}
          documento={documento}
          cliente={documento === 'factura' ? cliente : undefined}
          alCerrar={() => setCobrando(false)}
          alTerminar={terminar}
        />
      )}
    </div>
  );
}
