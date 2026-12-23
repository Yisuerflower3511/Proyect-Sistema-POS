const puntos = (n: number) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const numero = (n: number) => (n < 0 ? '−' : '') + puntos(n);
export const clp = (n: number) => (n < 0 ? '−$' : '$') + puntos(n);
export const soloDigitos = (texto: string) => Number(texto.replace(/\D/g, '').slice(0, 9));

/** Redondeo legal para pagos en efectivo: 1 a 5 baja, 6 a 9 sube. */
export function redondearEfectivo(monto: number) {
  const resto = monto % 10;
  return resto <= 5 ? monto - resto : monto + 10 - resto;
}

/** Los precios incluyen IVA de 19%. */
export function separarIva(total: number) {
  const neto = Math.round(total / 1.19);
  return { neto, iva: total - neto };
}

export function nuevoId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
