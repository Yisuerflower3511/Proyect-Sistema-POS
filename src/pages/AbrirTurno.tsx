import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { clp, soloDigitos } from '../lib/dinero';
import { usePos } from '../store';

export default function AbrirTurno() {
  const { cajero, turno, abrirTurno, salir } = usePos();
  const [caja, setCaja] = useState(3);
  const [fondo, setFondo] = useState('');
  if (turno) return <Navigate to="/caja" replace />;

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (fondo) abrirTurno(caja, soloDigitos(fondo), cajero!.nombre);
  }

  return (
    <main className="acceso">
      <form className="tarjeta-acceso pila" onSubmit={enviar}>
        <div>
          <h1 className="titulo-xl">Hola, {cajero!.nombre}</h1>
          <p className="suave">Abre tu turno para comenzar a vender.</p>
        </div>
        <label className="campo">
          Caja
          <select value={caja} onChange={(e) => setCaja(Number(e.target.value))}>
            <option value={3}>Caja 3</option>
          </select>
        </label>
        <label className="campo">
          Fondo inicial en efectivo
          <input
            className="monto-entrada"
            inputMode="numeric"
            placeholder="$0"
            autoFocus
            value={fondo}
            onChange={(e) => setFondo(/\d/.test(e.target.value) ? clp(soloDigitos(e.target.value)) : '')}
          />
        </label>
        <button className="btn verde grande" disabled={!fondo}>Abrir turno</button>
        <button type="button" className="btn" onClick={() => salir('cajero')}>Cambiar de usuario</button>
      </form>
    </main>
  );
}
