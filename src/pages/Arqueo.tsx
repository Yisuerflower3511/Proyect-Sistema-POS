import { useState } from 'react';
import { CAJA_1 } from '../data/ejemplo';
import { clp, nuevoId, soloDigitos } from '../lib/dinero';
import { usePos } from '../store';

const DINERO = [
  { titulo: 'Billetes', valores: [20000, 10000, 5000, 2000, 1000] },
  { titulo: 'Monedas', valores: [500, 100, 50, 10] },
];

export default function Arqueo() {
  const pos = usePos();
  const [caja, setCaja] = useState(pos.turno ? 3 : 1);
  const [conteo, setConteo] = useState<Record<string, number>>({});
  const [comparado, setComparado] = useState(false);
  const [nota, setNota] = useState('');
  const [resultado, setResultado] = useState<string | null>(null);
  const [montos, setMontos] = useState(CAJA_1);

  const contado = Object.entries(conteo).reduce((a, [valor, n]) => a + Number(valor) * n, 0);
  const esperado = montos.fondo + montos.ventas - montos.retiros - montos.devoluciones;
  const diferencia = contado - esperado;
  const sinTurno = caja === 3 && !pos.turno && !resultado;

  function limpiar() {
    setConteo({});
    setComparado(false);
    setNota('');
    setResultado(null);
  }

  function comparar() {
    if (caja === 1) setMontos(CAJA_1);
    else {
      const id = pos.turno!.id;
      setMontos({
        fondo: pos.turno!.fondo,
        ventas: pos.ventas.filter((v) => v.turnoId === id && v.medio === 'Efectivo').reduce((a, v) => a + v.total + v.redondeo, 0),
        retiros: 0,
        devoluciones: pos.devoluciones.filter((d) => d.turnoId === id && d.medio === 'Efectivo').reduce((a, d) => a + d.entregado, 0),
      });
    }
    setComparado(true);
  }

  function guardar() {
    const pendientes = caja === 3 ? pos.porEnviar : 0;
    pos.guardarArqueo({
      id: nuevoId(), caja, conteo, contado, esperado, nota: nota.trim(), provisional: pendientes > 0,
      fecha: new Date().toISOString(), responsable: pos.admin!.nombre,
    });
    setResultado(
      pendientes > 0
        ? `Arqueo guardado como provisional: faltan ${pendientes} ventas por enviar.`
        : caja === 3 ? 'Arqueo guardado y turno cerrado.' : 'Arqueo guardado.',
    );
  }

  const poner = (valor: number, n: number) => setConteo({ ...conteo, [valor]: Math.max(0, Math.min(9999, n)) });

  return (
    <>
      <div className="entre encabezado">
        <div><h1>Arqueo de caja</h1><p className="suave">Cuenta el efectivo y escribe cuántos billetes y monedas hay.</p></div>
        <label className="campo en-linea">
          Caja
          <select value={caja} onChange={(e) => { setCaja(Number(e.target.value)); limpiar(); }}>
            <option value={1}>Caja 1 (ejemplo)</option>
            <option value={3}>Caja 3</option>
          </select>
        </label>
      </div>

      {sinTurno ? (
        <div className="panel vacio"><h2 className="titulo-l">La Caja 3 no tiene un turno abierto</h2><p className="suave">El arqueo estará disponible cuando un cajero abra su turno.</p></div>
      ) : (
        <div className="arqueo">
          {DINERO.map(({ titulo, valores }) => (
            <section key={titulo} className="panel desplaza">
              <div className="entre titulo-panel"><h2>{titulo}</h2><strong>{clp(valores.reduce((a, v) => a + v * (conteo[v] ?? 0), 0))}</strong></div>
              {valores.map((v) => {
                const n = conteo[v] ?? 0;
                const que = `${titulo.toLowerCase()} de ${clp(v)}`;
                return (
                  <div key={v} className="denominacion">
                    <strong>{clp(v)}</strong>
                    <div className="cantidad">
                      <button disabled={comparado || n === 0} aria-label={`Restar uno en ${que}`} onClick={() => poner(v, n - 1)}>−</button>
                      <input disabled={comparado} inputMode="numeric" placeholder="0" aria-label={`Cantidad de ${que}`} value={n || ''} onChange={(e) => poner(v, soloDigitos(e.target.value))} />
                      <button disabled={comparado} aria-label={`Sumar uno en ${que}`} onClick={() => poner(v, n + 1)}>+</button>
                    </div>
                    <span className="der">{clp(v * n)}</span>
                  </div>
                );
              })}
            </section>
          ))}

          <aside className="totales">
            <div className="rotulo">Efectivo contado</div>
            <div className="monto-l">{clp(contado)}</div>
            {!comparado ? (
              <>
                <p className="tenue">El monto esperado aparece después de contar, para que el arqueo sea confiable.</p>
                <button className="btn ambar grande" onClick={comparar}>Comparar con el sistema</button>
                <button className="btn contorno" onClick={limpiar}>Borrar conteo</button>
              </>
            ) : (
              <>
                <div className="separado detalle">
                  <div className="entre"><span>Fondo inicial</span><span>{clp(montos.fondo)}</span></div>
                  <div className="entre"><span>Ventas en efectivo</span><span>{clp(montos.ventas)}</span></div>
                  <div className="entre"><span>Retiros</span><span>{clp(-montos.retiros)}</span></div>
                  <div className="entre"><span>Devoluciones</span><span>{clp(-montos.devoluciones)}</span></div>
                  <div className="entre"><strong>Efectivo esperado</strong><strong>{clp(esperado)}</strong></div>
                </div>
                <div className={diferencia === 0 ? 'diferencia cuadra' : 'diferencia'}>
                  <span>{diferencia === 0 ? 'La caja cuadra' : diferencia > 0 ? 'Sobra' : 'Falta'}</span>
                  <strong>{clp(Math.abs(diferencia))}</strong>
                </div>
                {resultado ? (
                  <>
                    <p role="status">{resultado}</p>
                    <button className="btn contorno" onClick={limpiar}>Nuevo arqueo</button>
                  </>
                ) : (
                  <>
                    {diferencia !== 0 && (
                      <label className="campo">Explica la diferencia<textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} /></label>
                    )}
                    <button className="btn ambar grande" disabled={diferencia !== 0 && !nota.trim()} onClick={guardar}>Guardar arqueo</button>
                    <button className="btn contorno" onClick={() => { setComparado(false); setNota(''); }}>Volver a contar</button>
                  </>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
