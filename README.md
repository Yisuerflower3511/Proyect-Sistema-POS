# Sistema POS

Punto de venta para un local, en pesos chilenos. Hecho con React, TypeScript y Vite.

## Cómo iniciarlo

Necesitas Node.js 22.12 o superior (`node -v` muestra tu versión).

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

| Cuenta | Usuario | Clave |
| --- | --- | --- |
| Cajero | `adrian` | `caja1234` |
| Administrador | `admin` | `admin1234` |

Otros comandos: `npm test` ejecuta las pruebas de los cálculos y `npm run build` genera la versión final en `dist`.

## Qué funciona

- Ingreso separado para cajeros y administrador, con bloqueo de 15 minutos al quinto intento fallido.
- Apertura de turno con fondo inicial.
- Venta por código o nombre, promociones, boleta o factura, IVA y redondeo en efectivo.
- Devolución total o parcial, con autorización del administrador.
- Resumen, estadísticas y arqueo por billetes y monedas.
- Detección automática de cortes de internet: el indicador **En línea** cambia solo al perder o recuperar la conexión.

Productos para probar: `7801001` a `7801005`. Un lector USB que envíe Enter después del código funciona en el buscador.

## Qué falta antes de usarlo en una tienda

- **Backend:** los datos se guardan en el `localStorage` de este navegador. Si se borran sus datos, se pierden.
- **Seguridad:** las cuentas de `src/services/auth.ts` son de demostración y cualquiera puede verlas en el código. El servidor debe validar claves y permisos.
- **Documentos tributarios:** las boletas, facturas y notas de crédito son simuladas. No se envían al SII.
- **Funcionamiento sin internet:** la página no se puede abrir sin conexión al servidor que la entrega; falta convertirla en PWA.
- **Ingresos y retiros de caja:** aún no tienen pantalla; el arqueo de la Caja 3 los considera en $0.

Las estadísticas suman datos de ejemplo (`src/data/ejemplo.ts`) con las ventas que hagas.

## Estructura

```
src/
  pages/        Una pantalla por archivo
  components/   Cobro, formulario de ingreso y ventana modal
  lib/          Cálculos puros y sus pruebas
  services/     Ingreso de usuarios (aquí se conecta la API)
  data/         Datos de ejemplo
  store.tsx     Estado de la aplicación y guardado local
  styles.css    Colores y estilos
```

## Empezar de cero

Para borrar ventas y turnos, ejecuta esto en la consola del navegador:

```js
localStorage.clear(); sessionStorage.clear(); location.reload();
```
