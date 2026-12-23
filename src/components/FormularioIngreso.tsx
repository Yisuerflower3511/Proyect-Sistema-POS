import { useState, type FormEvent } from 'react';
import { ingresar } from '../services/auth';
import type { Rol, Usuario } from '../types';

interface Props {
  rol: Rol;
  boton: string;
  alIngresar: (usuario: Usuario) => void;
}

export default function FormularioIngreso({ rol, boton, alIngresar }: Props) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState('');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const r = await ingresar(usuario, clave, rol);
    if (r.ok) return alIngresar(r.usuario);
    setClave('');
    setError(r.error);
  }

  return (
    <form className="pila" onSubmit={enviar}>
      <label className="campo">
        Usuario
        <input value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" autoCapitalize="none" autoFocus />
      </label>
      <div className="campo">
        <label htmlFor={`clave-${rol}`}>Clave</label>
        <div className="fila">
          <input
            id={`clave-${rol}`}
            className="crece"
            type={ver ? 'text' : 'password'}
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete="current-password"
          />
          <button type="button" className="btn ver" aria-pressed={ver} onClick={() => setVer(!ver)}>
            {ver ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </div>
      <p role="alert" className="error">{error}</p>
      <button className="btn verde grande">{boton}</button>
    </form>
  );
}
