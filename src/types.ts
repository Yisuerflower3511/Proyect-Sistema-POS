export type Medio = 'Efectivo' | 'Tarjeta' | 'Transferencia';
export type Documento = 'boleta' | 'factura';
export type Promo = 'ninguna' | 'pct10' | 'dosPorUno';
export type Motivo = 'Falla' | 'Cambio' | 'Error de cobro' | 'Otro';
export type Rol = 'cajero' | 'admin';

export interface Usuario {
  usuario: string;
  nombre: string;
  rol: Rol;
}

export interface Producto {
  codigo: string;
  nombre: string;
  precio: number;
  stock: number;
  minimo: number;
  dosPorUno?: boolean;
}

/** `pagado` es el total de la línea con su descuento incluido. */
export interface Linea {
  codigo: string;
  nombre: string;
  precio: number;
  cantidad: number;
  pagado: number;
}

export interface Cliente {
  rut: string;
  razonSocial: string;
  giro: string;
}

export interface Venta {
  id: string;
  folio: number;
  documento: Documento;
  fecha: string;
  medio: Medio;
  lineas: Linea[];
  total: number;
  /** Diferencia por redondeo legal; solo en efectivo. */
  redondeo: number;
  operacion?: string;
  cliente?: Cliente;
  turnoId?: string;
  cajero: string;
  enviada: boolean;
  ejemplo?: boolean;
}

export interface Devolucion {
  id: string;
  ventaId: string;
  fecha: string;
  motivo: Motivo;
  medio: Medio;
  lineas: { codigo: string; cantidad: number; monto: number }[];
  total: number;
  /** Monto entregado al cliente, redondeado si es efectivo. */
  entregado: number;
  turnoId?: string;
  autorizadoPor: string;
}

export interface Turno {
  id: string;
  caja: number;
  fondo: number;
  abiertoEn: string;
  cajero: string;
}

export interface ArqueoGuardado {
  id: string;
  caja: number;
  fecha: string;
  conteo: Record<string, number>;
  contado: number;
  esperado: number;
  nota: string;
  provisional: boolean;
  responsable: string;
}
