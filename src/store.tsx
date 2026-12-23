import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PRODUCTOS, VENTA_EJEMPLO } from './data/ejemplo';
import { nuevoId } from './lib/dinero';
import type { ArqueoGuardado, Devolucion, Producto, Promo, Turno, Usuario, Venta } from './types';

interface Datos {
  productos: Producto[];
  ventas: Venta[];
  devoluciones: Devolucion[];
  arqueos: ArqueoGuardado[];
  carrito: Record<string, number>;
  promo: Promo;
  turno: Turno | null;
  siguienteFolio: number;
  foliosDisponibles: number;
  enLinea: boolean;
}

interface Sesion {
  cajero: Usuario | null;
  admin: Usuario | null;
}

const INICIAL: Datos = {
  productos: PRODUCTOS,
  ventas: [VENTA_EJEMPLO],
  devoluciones: [],
  arqueos: [],
  carrito: {},
  promo: 'ninguna',
  turno: null,
  siguienteFolio: 1285,
  foliosDisponibles: 2840,
  enLinea: true,
};

function leer<T extends object>(almacen: Storage, llave: string, porDefecto: T): T {
  try {
    const texto = almacen.getItem(llave);
    return texto ? { ...porDefecto, ...(JSON.parse(texto) as T) } : porDefecto;
  } catch {
    return porDefecto;
  }
}

function moverStock(productos: Producto[], lineas: { codigo: string; cantidad: number }[], signo: 1 | -1) {
  return productos.map((p) => {
    const cantidad = lineas.filter((l) => l.codigo === p.codigo).reduce((a, l) => a + l.cantidad, 0);
    return cantidad ? { ...p, stock: p.stock + signo * cantidad } : p;
  });
}

function useEstado() {
  const [datos, setDatos] = useState(() => leer(localStorage, 'pos.datos', INICIAL));
  const [sesion, setSesion] = useState(() => leer<Sesion>(sessionStorage, 'pos.sesion', { cajero: null, admin: null }));

  useEffect(() => localStorage.setItem('pos.datos', JSON.stringify(datos)), [datos]);
  useEffect(() => sessionStorage.setItem('pos.sesion', JSON.stringify(sesion)), [sesion]);

  // Sigue la conexión del equipo. Al volver, marca las ventas pendientes como enviadas.
  useEffect(() => {
    const actualizar = () => {
      const enLinea = navigator.onLine;
      setDatos((d) => ({
        ...d,
        enLinea,
        ventas: enLinea ? d.ventas.map((v) => (v.enviada ? v : { ...v, enviada: true })) : d.ventas,
      }));
    };
    actualizar();
    window.addEventListener('online', actualizar);
    window.addEventListener('offline', actualizar);
    return () => {
      window.removeEventListener('online', actualizar);
      window.removeEventListener('offline', actualizar);
    };
  }, []);

  return useMemo(
    () => ({
      ...datos,
      ...sesion,
      porEnviar: datos.ventas.filter((v) => !v.enviada).length,

      entrar: (u: Usuario) => setSesion((s) => ({ ...s, [u.rol]: u })),
      salir: (rol: Usuario['rol']) => setSesion((s) => ({ ...s, [rol]: null })),

      abrirTurno: (caja: number, fondo: number, cajero: string) => {
        const turno: Turno = { id: nuevoId(), caja, fondo, cajero, abiertoEn: new Date().toISOString() };
        setDatos((d) => ({ ...d, turno }));
      },
      cambiarCantidad: (codigo: string, cantidad: number) =>
        setDatos((d) => {
          const carrito = { ...d.carrito };
          if (cantidad > 0) carrito[codigo] = cantidad;
          else delete carrito[codigo];
          return { ...d, carrito };
        }),
      elegirPromo: (promo: Promo) => setDatos((d) => ({ ...d, promo })),
      vaciarCarrito: () => setDatos((d) => ({ ...d, carrito: {}, promo: 'ninguna' })),

      /** Repetir la misma venta (mismo id) no la duplica. */
      registrarVenta: (venta: Venta) =>
        setDatos((d) =>
          d.ventas.some((v) => v.id === venta.id)
            ? d
            : {
                ...d,
                ventas: [...d.ventas, venta],
                productos: moverStock(d.productos, venta.lineas, -1),
                siguienteFolio: d.siguienteFolio + 1,
                foliosDisponibles: d.foliosDisponibles - 1,
                carrito: {},
                promo: 'ninguna',
              },
        ),
      registrarDevolucion: (dev: Devolucion) =>
        setDatos((d) =>
          d.devoluciones.some((x) => x.id === dev.id)
            ? d
            : {
                ...d,
                devoluciones: [...d.devoluciones, dev],
                productos: dev.motivo === 'Falla' ? d.productos : moverStock(d.productos, dev.lineas, 1),
              },
        ),
      /** Un arqueo definitivo de la caja con turno abierto también lo cierra. */
      guardarArqueo: (arqueo: ArqueoGuardado) =>
        setDatos((d) => ({
          ...d,
          arqueos: [...d.arqueos, arqueo],
          turno: d.turno?.caja === arqueo.caja && !arqueo.provisional ? null : d.turno,
        })),
    }),
    [datos, sesion],
  );
}

const Contexto = createContext<ReturnType<typeof useEstado> | null>(null);

export function PosProvider({ children }: { children: ReactNode }) {
  return <Contexto.Provider value={useEstado()}>{children}</Contexto.Provider>;
}

export function usePos() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('usePos debe usarse dentro de PosProvider');
  return valor;
}
