import { Link, Navigate } from 'react-router-dom';
import FormularioIngreso from '../components/FormularioIngreso';
import { usePos } from '../store';

export default function LoginCajero() {
  const { cajero, entrar } = usePos();
  if (cajero) return <Navigate to="/turno" replace />;
  return (
    <main className="acceso">
      <div className="tarjeta-acceso pila">
        <svg aria-hidden="true" width="56" height="40" viewBox="0 0 72 52" fill="none" stroke="#0B6B4F" strokeWidth="4">
          <path d="M4 4v44M14 4v44M22 4v44M34 4v44M42 4v44M54 4v44M60 4v44M68 4v44" />
        </svg>
        <div>
          <h1 className="titulo-xl">Entrar a la caja</h1>
          <p className="suave">Usa tu cuenta personal. Cada venta queda a tu nombre.</p>
        </div>
        <FormularioIngreso rol="cajero" boton="Ingresar" alIngresar={entrar} />
        <Link className="enlace-centro" to="/admin/login">Entrar como administrador</Link>
      </div>
    </main>
  );
}
