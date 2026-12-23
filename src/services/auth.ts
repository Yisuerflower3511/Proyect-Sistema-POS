// SOLO DEMOSTRACIÓN: estas claves viajan en el código del navegador y no protegen nada.
// Al conectar el backend, reemplaza el contenido de `ingresar` por un POST /api/v1/auth/login
// y elimina CUENTAS. El servidor debe guardar las claves con BCrypt y validar el rol en cada ruta.
import type { Rol, Usuario } from '../types';

const CUENTAS: (Usuario & { clave: string })[] = [
  { usuario: 'adrian', nombre: 'Adrian', rol: 'cajero', clave: 'caja1234' },
  { usuario: 'admin', nombre: 'Administrador', rol: 'admin', clave: 'admin1234' },
];

const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60_000;

type Resultado = { ok: true; usuario: Usuario } | { ok: false; error: string };

function leerIntentos(llave: string): { fallos: number; hasta: number } {
  try {
    return JSON.parse(localStorage.getItem(llave) ?? '') as { fallos: number; hasta: number };
  } catch {
    return { fallos: 0, hasta: 0 };
  }
}

export async function ingresar(usuario: string, clave: string, rol: Rol): Promise<Resultado> {
  if (!usuario.trim() || !clave) return { ok: false, error: 'Escribe tu usuario y tu clave.' };

  const llave = `pos.intentos.${rol}`;
  let { fallos, hasta } = leerIntentos(llave);
  if (hasta > Date.now()) {
    return { ok: false, error: `Acceso bloqueado. Intenta otra vez en ${Math.ceil((hasta - Date.now()) / 60_000)} min.` };
  }
  if (hasta) fallos = hasta = 0;

  const cuenta = CUENTAS.find((c) => c.rol === rol && c.usuario === usuario.trim().toLowerCase() && c.clave === clave);
  if (cuenta) {
    localStorage.removeItem(llave);
    return { ok: true, usuario: { usuario: cuenta.usuario, nombre: cuenta.nombre, rol } };
  }

  fallos += 1;
  if (fallos >= MAX_INTENTOS) hasta = Date.now() + BLOQUEO_MS;
  localStorage.setItem(llave, JSON.stringify({ fallos, hasta }));
  return {
    ok: false,
    error: hasta
      ? 'Acceso bloqueado por 15 minutos por demasiados intentos.'
      : `Usuario o clave incorrectos. Intentos restantes: ${MAX_INTENTOS - fallos}.`,
  };
}
