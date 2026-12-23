import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './pages/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import AbrirTurno from './pages/AbrirTurno';
import Arqueo from './pages/Arqueo';
import Caja from './pages/Caja';
import Devolucion from './pages/Devolucion';
import Estadisticas from './pages/Estadisticas';
import LoginCajero from './pages/LoginCajero';
import Resumen from './pages/Resumen';
import { usePos } from './store';

function SoloCajero({ children, conTurno = true }: { children: ReactNode; conTurno?: boolean }) {
  const { cajero, turno } = usePos();
  if (!cajero) return <Navigate to="/login" replace />;
  if (conTurno && !turno) return <Navigate to="/turno" replace />;
  return children;
}

function SoloAdmin({ children }: { children: ReactNode }) {
  const { admin } = usePos();
  return admin ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginCajero />} />
      <Route path="/turno" element={<SoloCajero conTurno={false}><AbrirTurno /></SoloCajero>} />
      <Route path="/caja" element={<SoloCajero><Caja /></SoloCajero>} />
      <Route path="/devolucion" element={<SoloCajero><Devolucion /></SoloCajero>} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<SoloAdmin><AdminLayout /></SoloAdmin>}>
        <Route index element={<Resumen />} />
        <Route path="estadisticas" element={<Estadisticas />} />
        <Route path="arqueo" element={<Arqueo />} />
      </Route>
      <Route path="*" element={<Navigate to="/caja" replace />} />
    </Routes>
  );
}
