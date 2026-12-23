import { NavLink, Outlet } from 'react-router-dom';
import { usePos } from '../store';

export default function AdminLayout() {
  const { salir } = usePos();
  return (
    <div className="admin">
      <nav aria-label="Administración">
        <strong>Mi tienda</strong>
        <NavLink to="/admin" end>Resumen</NavLink>
        <NavLink to="/admin/estadisticas">Estadísticas</NavLink>
        <NavLink to="/admin/arqueo">Arqueo de caja</NavLink>
        <NavLink to="/caja" className="ir-caja">Ir a la caja</NavLink>
        <button onClick={() => salir('admin')}>Cerrar sesión</button>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}
