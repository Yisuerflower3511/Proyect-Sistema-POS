import { Link, Navigate } from 'react-router-dom';
import FormularioIngreso from '../components/FormularioIngreso';
import { usePos } from '../store';

export default function AdminLogin() {
  const { admin, cajero, entrar } = usePos();
  if (admin) return <Navigate to="/admin" replace />;
  return (
    <main className="acceso oscuro">
      <div className="tarjeta-acceso pila">
        <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="#0B6B4F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="19" width="28" height="20" rx="4" />
          <path d="M14 19v-5a8 8 0 0116 0v5M22 27v5" />
        </svg>
        <div>
          <h1 className="titulo-xl">Administración</h1>
          <p className="suave">Ingresa con tu cuenta de administrador.</p>
        </div>
        <FormularioIngreso rol="admin" boton="Ingresar" alIngresar={entrar} />
        <Link className="enlace-centro" to={cajero ? '/caja' : '/login'}>{cajero ? 'Volver a la caja' : 'Entrar como cajero'}</Link>
      </div>
    </main>
  );
}
