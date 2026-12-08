# SportZone – E-commerce de artículos deportivos

Tienda en línea de calzado, ropa y accesorios deportivos. Proyecto de formación del
programa **Tecnología en Análisis y Desarrollo de Software (SENA)**.

- **Evidencia:** GA7-220501096-AA3-EV01 – Codificación de módulos del software web
- **Aprendiz:** Kevin Moncada Alvarez – Ficha 3336197

## Tecnologías

| Capa | Herramienta |
|---|---|
| Estructura | HTML5 semántico |
| Estilos | **Tailwind CSS 3** (framework) con paleta de marca propia y metodología BEM |
| Comportamiento | JavaScript (ES2022) con clases, sin librerías adicionales |
| Versionamiento | Git y GitHub (flujo `main` / `develop` / `feature/*`) |

## Cómo ejecutarlo

**Opción 1 (más simple):** abrir `index.html` con doble clic en el navegador. El CSS ya
viene compilado en `css/styles.css`, no se necesita instalar nada.

**Opción 2 (para modificar los estilos):**

```bash
npm install          # instala Tailwind CSS
npm run build:css    # compila src/input.css -> css/styles.css
npm run watch:css    # recompila automáticamente al guardar
```

## Estructura del proyecto

```
sportzone-ecommerce/
├── index.html                  Estructura de todas las vistas (SPA)
├── src/input.css               Estilos fuente (Tailwind + @apply, BEM)
├── css/styles.css              CSS compilado
├── tailwind.config.js          Paleta "brand" y tipografía
├── js/
│   ├── app.js                  Enrutador, vistas, eventos y validaciones
│   ├── modelos/
│   │   ├── producto.js         Clase Producto
│   │   └── carrito-compras.js  Clase CarritoCompras
│   ├── datos/
│   │   ├── productos.js        Catálogo de ejemplo
│   │   └── iconos.js           Íconos SVG
│   └── utilidades/formato.js   Formato de moneda
├── .editorconfig  .gitignore  package.json
```

## Módulos y requerimientos funcionales

| Módulo | Requerimiento | Estado |
|---|---|---|
| Catálogo: listar, filtrar, buscar y ordenar | RF-01, RF-02 | Completo |
| Ofertas | RF-03 | Completo |
| Detalle de producto con selección de talla | RF-04 | Completo |
| Carrito: agregar, cambiar cantidad, eliminar, totales y envío | RF-05 | Completo (se conserva al recargar) |
| Registro e inicio de sesión | RF-06 | Simulado (sin servidor) |
| Pago y confirmación del pedido | RF-07 | Simulado (sin pasarela real) |
| Contacto | RF-08 | Validación y aviso (sin envío real) |

Reglas de negocio implementadas: envío gratis desde $150.000 (si no, $12.000) y máximo
10 unidades por producto.

## Estándares de codificación

Se aplica el informe de estándares de la evidencia GA7-220501096-AA1-EV02:

- JavaScript: `camelCase` (variables, funciones, métodos), `PascalCase` (clases),
  `MAYUSCULAS_CON_GUION_BAJO` (constantes), propiedades privadas con `#`, comentarios JSDoc.
- CSS: `kebab-case` con BEM (`bloque__elemento--modificador`).
- HTML: etiquetas semánticas, `id` en `kebab-case`, sin estilos ni eventos en línea.
- Formato: 2 espacios, comillas simples en JS, punto y coma (ver `.editorconfig`).

## Flujo de trabajo con Git

- `main`: versión estable. `develop`: integración. `feature/<nombre>`: cada funcionalidad.
- Mensajes de commit con *Conventional Commits* (`feat:`, `fix:`, `docs:`, `chore:`).
- Versiones con versionamiento semántico (etiqueta `v0.2.0` en esta entrega).

## Limitaciones conocidas

Es un prototipo funcional del lado del cliente: no hay servidor ni base de datos. El
catálogo es estático, la sesión y el pago son simulados y las contraseñas nunca se almacenan.
