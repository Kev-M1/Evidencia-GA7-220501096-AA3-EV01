/**
 * SportZone - Lógica principal de la aplicación (sitio de una sola página).
 *
 * Módulos implementados (según requerimientos funcionales del proyecto):
 *  - Catálogo y ofertas ......... RF-01, RF-02, RF-03
 *  - Detalle de producto ........ RF-04
 *  - Carrito de compras ......... RF-05
 *  - Registro e inicio de sesión  RF-06 (simulado, sin servidor)
 *  - Pago y confirmación ........ RF-07 (simulado, sin pasarela real)
 *  - Contacto ................... RF-08
 *
 * Depende de: Producto, CarritoCompras, PRODUCTOS, ICONOS y formatearMoneda
 * (se cargan antes que este archivo en index.html).
 */

/* ========== Constantes y estado ========== */

/** Duración en milisegundos del aviso emergente (toast). */
const DURACION_TOAST = 2600;

/** Rutas disponibles y la vista (section) que muestra cada una. */
const VISTAS_POR_RUTA = {
  inicio: 'v-inicio',
  catalogo: 'v-catalogo',
  ofertas: 'v-catalogo',
  detalle: 'v-detalle',
  carrito: 'v-carrito',
  login: 'v-login',
  pago: 'v-pago',
  contacto: 'v-contacto',
};

/** Títulos de la pestaña del navegador para cada ruta. */
const TITULOS_POR_RUTA = {
  inicio: 'Tienda deportiva',
  catalogo: 'Catálogo',
  ofertas: 'Ofertas',
  detalle: 'Detalle del producto',
  carrito: 'Mi carrito',
  login: 'Mi cuenta',
  pago: 'Finalizar compra',
  contacto: 'Contacto',
};

/** Estado de la interfaz (filtros del catálogo y producto en detalle). */
const estado = {
  rutaActual: 'inicio',
  categoria: 'Todos',
  busqueda: '',
  orden: 'rel',
  soloOfertas: false,
  talla: null,
};

const carrito = new CarritoCompras((id) => PRODUCTOS.find((producto) => producto.id === id));

/** Referencias a elementos del DOM que se usan con frecuencia. */
const elementos = {
  main: document.getElementById('main'),
  badge: document.getElementById('badge'),
  drawer: document.getElementById('drawer'),
  toast: document.getElementById('toast'),
  buscador: document.getElementById('q'),
};

let temporizadorToast = null;

/* ========== Utilidades de interfaz ========== */

/**
 * Genera el código SVG de un ícono del catálogo.
 * @param {string} clave - Clave del ícono en ICONOS.
 * @param {string} clase - Clase CSS que se aplica al <svg>.
 * @returns {string} Código HTML del ícono.
 */
function crearIcono(clave, clase) {
  return `<svg viewBox="0 0 24 24" class="${clase}" aria-hidden="true">${ICONOS[clave]}</svg>`;
}

/**
 * Muestra un aviso emergente breve en la parte inferior de la pantalla.
 * @param {string} mensaje - Texto del aviso.
 */
function mostrarToast(mensaje) {
  elementos.toast.textContent = mensaje;
  elementos.toast.classList.add('toast--visible');
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => {
    elementos.toast.classList.remove('toast--visible');
  }, DURACION_TOAST);
}

/**
 * Crea un elemento HTML con texto seguro (textContent, nunca innerHTML).
 * @param {string} etiqueta - Nombre de la etiqueta (p, h1, etc.).
 * @param {string} texto - Contenido de texto.
 * @param {string} [clase=''] - Clases CSS opcionales.
 * @returns {HTMLElement} Elemento creado.
 */
function crearElemento(etiqueta, texto, clase = '') {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  if (clase) {
    elemento.className = clase;
  }
  return elemento;
}

/** Actualiza el contador de unidades que aparece sobre el ícono del carrito. */
function actualizarContador() {
  elementos.badge.textContent = carrito.obtenerCantidadTotal();
}

/* ========== Plantillas HTML ========== */

/**
 * Plantilla de las estrellas de calificación.
 * @param {number} calificacion - Valor de 0 a 5.
 * @returns {string} Código HTML.
 */
function crearCalificacion(calificacion) {
  return `<span class="calificacion" aria-label="Calificación ${calificacion} de 5">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>${calificacion}</span>`;
}

/**
 * Plantilla de la tarjeta de un producto (catálogo, destacados y relacionados).
 * @param {Producto} producto - Producto a mostrar.
 * @returns {string} Código HTML de la tarjeta.
 */
function crearTarjetaProducto(producto) {
  const etiquetaDescuento = producto.estaEnOferta
    ? `<span class="tarjeta__descuento">-${producto.porcentajeDescuento}%</span>`
    : '';
  const precioAnterior = producto.estaEnOferta
    ? `<span class="precio--anterior">${formatearMoneda(producto.precioAnterior)}</span>`
    : '';

  return `
  <article class="tarjeta">
    <a class="tarjeta__imagen ${producto.gradiente}" href="#detalle/${producto.id}" aria-label="Ver ${producto.nombre}">
      ${etiquetaDescuento}
      ${crearIcono(producto.icono, 'tarjeta__icono')}
    </a>
    <div class="tarjeta__cuerpo">
      <div class="tarjeta__meta"><span>${producto.categoria}</span>${crearCalificacion(producto.calificacion)}</div>
      <h3 class="tarjeta__titulo">${producto.nombre}</h3>
      <div class="tarjeta__pie">
        <p class="precio">${formatearMoneda(producto.precio)}${precioAnterior}</p>
        <button class="btn btn--primario btn--sm" type="button" data-accion="agregar" data-id="${producto.id}">Agregar</button>
      </div>
    </div>
  </article>`;
}

/**
 * Obtiene las categorías sin repetir, en el orden del catálogo.
 * @param {Producto[]} productos - Lista de productos.
 * @returns {string[]} Nombres de categorías.
 */
function obtenerCategorias(productos) {
  return [...new Set(productos.map((producto) => producto.categoria))];
}

/* ========== Vista: Inicio ========== */

/** Dibuja las categorías y los productos destacados de la página de inicio. */
function renderizarInicio() {
  const categorias = obtenerCategorias(PRODUCTOS);
  document.getElementById('categorias').innerHTML = categorias
    .map((categoria) => {
      const icono = PRODUCTOS.find((producto) => producto.categoria === categoria).icono;
      return `<a class="categoria" href="#catalogo/${encodeURIComponent(categoria)}">${crearIcono(icono, '')}<span>${categoria}</span></a>`;
    })
    .join('');

  document.getElementById('destacados').innerHTML = PRODUCTOS.slice(0, 4).map(crearTarjetaProducto).join('');
}

/* ========== Vista: Catálogo y ofertas (RF-01, RF-02, RF-03) ========== */

/**
 * Aplica filtros de categoría, búsqueda y orden sobre el catálogo.
 * @returns {Producto[]} Productos que cumplen los filtros actuales.
 */
function obtenerProductosFiltrados() {
  const termino = estado.busqueda.trim().toLowerCase();

  const lista = PRODUCTOS.filter((producto) => {
    const cumpleOferta = !estado.soloOfertas || producto.estaEnOferta;
    const cumpleCategoria = estado.categoria === 'Todos' || producto.categoria === estado.categoria;
    const cumpleBusqueda = `${producto.nombre} ${producto.categoria}`.toLowerCase().includes(termino);
    return cumpleOferta && cumpleCategoria && cumpleBusqueda;
  });

  const criteriosOrden = {
    asc: (a, b) => a.precio - b.precio,
    desc: (a, b) => b.precio - a.precio,
    rat: (a, b) => b.calificacion - a.calificacion,
  };
  if (criteriosOrden[estado.orden]) {
    lista.sort(criteriosOrden[estado.orden]);
  }
  return lista;
}

/** Dibuja el catálogo (o las ofertas) con sus filtros, conteo y productos. */
function renderizarCatalogo() {
  const productosBase = PRODUCTOS.filter((producto) => !estado.soloOfertas || producto.estaEnOferta);
  const categorias = ['Todos', ...obtenerCategorias(productosBase)];
  const lista = obtenerProductosFiltrados();

  document.getElementById('migas-cat').textContent = estado.soloOfertas ? 'Ofertas' : 'Catálogo';
  document.getElementById('cat-titulo').textContent = estado.soloOfertas ? 'Ofertas de la semana' : 'Catálogo de productos';
  document.getElementById('cat-sub').hidden = !estado.soloOfertas;
  document.getElementById('orden').value = estado.orden;

  document.getElementById('filtros').innerHTML = categorias
    .map((categoria) => {
      const claseActiva = categoria === estado.categoria ? ' chip--activo' : '';
      return `<button class="chip${claseActiva}" type="button" data-accion="filtrar" data-categoria="${categoria}" aria-pressed="${categoria === estado.categoria}">${categoria}</button>`;
    })
    .join('');

  document.getElementById('conteo').textContent = `${lista.length} producto(s) encontrado(s)`;
  document.getElementById('grid').innerHTML =
    lista.map(crearTarjetaProducto).join('') || '<p class="rejilla__vacia">No hay resultados para tu búsqueda.</p>';
}

/* ========== Vista: Detalle de producto (RF-04) ========== */

/**
 * Dibuja la ficha de un producto con selector de talla y productos relacionados.
 * @param {Producto} producto - Producto a mostrar.
 */
function renderizarDetalle(producto) {
  const precioAnterior = producto.estaEnOferta
    ? `<span class="precio--anterior">${formatearMoneda(producto.precioAnterior)}</span>`
    : '';

  const selectorTalla = producto.requiereTalla
    ? `<p class="mt-6 text-sm font-semibold">Talla</p>
       <div class="detalle__tallas" role="group" aria-label="Elegir talla">
         ${producto.tallas
           .map((talla) => {
             const claseActiva = talla === estado.talla ? ' talla--activa' : '';
             return `<button class="talla${claseActiva}" type="button" data-accion="talla" data-talla="${talla}" aria-pressed="${talla === estado.talla}">${talla}</button>`;
           })
           .join('')}
       </div>`
    : '';

  const relacionados = PRODUCTOS.filter((otro) => otro.id !== producto.id).slice(0, 4);

  document.getElementById('v-detalle').innerHTML = `
    <p class="migas"><a href="#inicio">Inicio</a> / <a href="#catalogo">Catálogo</a> / ${producto.nombre}</p>
    <div class="detalle">
      <div class="detalle__imagen ${producto.gradiente}">${crearIcono(producto.icono, 'detalle__icono')}</div>
      <div class="detalle__info">
        <span class="detalle__categoria">${producto.categoria}</span>
        <h1 class="detalle__titulo">${producto.nombre}</h1>
        <div class="mt-2">${crearCalificacion(producto.calificacion)}</div>
        <p class="detalle__precio">${formatearMoneda(producto.precio)}${precioAnterior}</p>
        <p class="detalle__descripcion">${producto.descripcion}</p>
        ${selectorTalla}
        <div class="detalle__acciones">
          <button class="btn btn--primario" type="button" data-accion="agregar-detalle" data-id="${producto.id}">Agregar al carrito</button>
          <a class="btn btn--contorno" href="#catalogo">Seguir comprando</a>
        </div>
        <ul class="detalle__beneficios">
          <li>✔ Envío gratis en compras desde ${formatearMoneda(ENVIO_GRATIS_DESDE)}</li>
          <li>✔ Devolución sin costo por 30 días</li>
        </ul>
      </div>
    </div>
    <h2 class="tit">También te puede gustar</h2>
    <div class="rejilla">${relacionados.map(crearTarjetaProducto).join('')}</div>`;
}

/* ========== Vista: Carrito (RF-05) ========== */

/**
 * Plantilla de una fila del carrito.
 * @param {{clave: string, producto: Producto, talla: (string|null), cantidad: number}} item - Ítem del carrito.
 * @returns {string} Código HTML de la fila.
 */
function crearItemCarrito({ clave, producto, talla, cantidad }) {
  const detalleTalla = talla ? ` · Talla ${talla}` : '';
  return `
  <div class="item">
    <div class="item__imagen ${producto.gradiente}">${crearIcono(producto.icono, 'item__icono')}</div>
    <div class="item__info">
      <p class="item__nombre">${producto.nombre}</p>
      <p class="item__detalle">${producto.categoria}${detalleTalla}</p>
      <p class="item__precio">${formatearMoneda(producto.precio)}</p>
    </div>
    <div class="cantidad">
      <button type="button" data-accion="cantidad" data-clave="${clave}" data-variacion="-1" aria-label="Quitar una unidad">−</button>
      <span aria-live="polite">${cantidad}</span>
      <button type="button" data-accion="cantidad" data-clave="${clave}" data-variacion="1" aria-label="Agregar una unidad" ${cantidad >= MAX_UNIDADES ? 'disabled' : ''}>+</button>
    </div>
    <button class="item__quitar" type="button" data-accion="quitar" data-clave="${clave}" aria-label="Quitar ${producto.nombre} del carrito">✕</button>
  </div>`;
}

/** Dibuja la lista del carrito y el resumen con subtotal, envío y total. */
function renderizarCarrito() {
  const cuerpo = document.getElementById('carrito-body');

  if (carrito.estaVacio) {
    cuerpo.innerHTML = `<div class="vacio"><p>Aún no has agregado productos.</p><a class="btn btn--primario" href="#catalogo">Ir al catálogo</a></div>`;
    return;
  }

  const envio = carrito.calcularEnvio();
  cuerpo.innerHTML = `
    <div class="carrito">
      <div class="carrito__lista">${carrito.obtenerItems().map(crearItemCarrito).join('')}</div>
      <aside class="resumen" aria-label="Resumen del pedido">
        <h2>Resumen del pedido</h2>
        <dl>
          <div class="resumen__fila"><dt>Subtotal</dt><dd>${formatearMoneda(carrito.calcularSubtotal())}</dd></div>
          <div class="resumen__fila"><dt>Envío</dt><dd>${envio ? formatearMoneda(envio) : 'Gratis'}</dd></div>
        </dl>
        <div class="resumen__total"><span>Total</span><span>${formatearMoneda(carrito.calcularTotal())}</span></div>
        <a class="btn btn--primario" href="#pago">Finalizar compra</a>
        <p class="resumen__nota">Pago seguro con PSE, tarjetas y Nequi</p>
      </aside>
    </div>`;
}

/* ========== Validación de formularios ========== */

/**
 * Valida un campo y muestra el mensaje de error debajo de él.
 * @param {HTMLInputElement|HTMLTextAreaElement} campo - Campo a validar.
 * @returns {boolean} Verdadero si el campo es válido.
 */
function validarCampo(campo) {
  const mensajeError = campo.parentElement.querySelector('.error');
  if (!mensajeError) {
    return true;
  }

  let mensaje = '';
  if (campo.validity.valueMissing || (campo.required && campo.value.trim() === '')) {
    mensaje = 'Este campo es obligatorio.';
  } else if (campo.validity.typeMismatch) {
    mensaje = 'Escribe un correo válido, por ejemplo correo@ejemplo.com.';
  } else if (campo.minLength > 0 && campo.value.length < campo.minLength) {
    mensaje = `Debe tener al menos ${campo.minLength} caracteres.`;
  } else if (campo.validity.patternMismatch) {
    mensaje = 'El formato no es válido (solo números, entre 10 y 13 dígitos).';
  }

  mensajeError.id = mensajeError.id || `${campo.id}-error`;
  mensajeError.textContent = mensaje;
  campo.setAttribute('aria-invalid', String(mensaje !== ''));
  campo.setAttribute('aria-describedby', mensajeError.id);
  return mensaje === '';
}

/**
 * Valida todos los campos de un formulario y enfoca el primero con error.
 * @param {HTMLFormElement} formulario - Formulario a validar.
 * @returns {boolean} Verdadero si todos los campos son válidos.
 */
function validarFormulario(formulario) {
  const campos = [...formulario.querySelectorAll('input:not([type="radio"]):not([type="checkbox"]), textarea')];
  const resultados = campos.map(validarCampo);
  const primerInvalido = campos[resultados.indexOf(false)];
  if (primerInvalido) {
    primerInvalido.focus();
  }
  return !primerInvalido;
}

/* ========== Vista: Login y registro (RF-06) ========== */

/**
 * Cambia entre las pestañas "Iniciar sesión" y "Crear cuenta".
 * @param {boolean} mostrarRegistro - Verdadero para mostrar el registro.
 */
function cambiarPestanaLogin(mostrarRegistro) {
  document.getElementById('tab-in').setAttribute('aria-selected', String(!mostrarRegistro));
  document.getElementById('tab-reg').setAttribute('aria-selected', String(mostrarRegistro));
  document.getElementById('form-in').hidden = mostrarRegistro;
  document.getElementById('form-reg').hidden = !mostrarRegistro;
}

/**
 * Maneja el envío del formulario de inicio de sesión (simulado).
 * @param {SubmitEvent} evento - Evento submit.
 */
function alIniciarSesion(evento) {
  evento.preventDefault();
  if (!validarFormulario(evento.target)) {
    return;
  }
  mostrarToast('Sesión iniciada correctamente.');
  location.hash = '#inicio';
}

/**
 * Maneja el envío del formulario de registro (simulado).
 * Solo se guarda el nombre y el correo; la contraseña nunca se almacena.
 * @param {SubmitEvent} evento - Evento submit.
 */
function alRegistrarse(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  if (!validarFormulario(formulario)) {
    return;
  }

  const nombre = document.getElementById('reg-nombre').value.trim();
  try {
    localStorage.setItem('sportzone:usuario', JSON.stringify({ nombre, correo: document.getElementById('reg-correo').value.trim() }));
  } catch (error) {
    console.error('No se pudo guardar el usuario:', error);
  }
  formulario.reset();
  mostrarToast(`¡Cuenta creada! Bienvenido, ${nombre.split(' ')[0]}.`);
  location.hash = '#inicio';
}

/* ========== Vista: Pago (RF-07) ========== */

/** Dibuja el resumen del pedido en la página de pago y alterna sus paneles. */
function renderizarPago() {
  const vacio = carrito.estaVacio;
  document.getElementById('pago-gracias').hidden = true;
  document.getElementById('pago-vacio').hidden = !vacio;
  document.getElementById('pago-form').hidden = vacio;
  if (vacio) {
    return;
  }

  const lineas = carrito
    .obtenerItems()
    .map(({ producto, cantidad }) => `<div class="resumen__fila"><span>${cantidad} × ${producto.nombre}</span><span>${formatearMoneda(producto.precio * cantidad)}</span></div>`)
    .join('');
  const envio = carrito.calcularEnvio();

  document.getElementById('pago-resumen').innerHTML = `
    <h2>Resumen del pedido</h2>
    <div class="resumen__lista">${lineas}</div>
    <dl>
      <div class="resumen__fila"><dt>Subtotal</dt><dd>${formatearMoneda(carrito.calcularSubtotal())}</dd></div>
      <div class="resumen__fila"><dt>Envío</dt><dd>${envio ? formatearMoneda(envio) : 'Gratis'}</dd></div>
    </dl>
    <div class="resumen__total"><span>Total</span><span>${formatearMoneda(carrito.calcularTotal())}</span></div>`;
}

/**
 * Confirma el pedido: valida los datos, muestra el agradecimiento y vacía el carrito.
 * @param {SubmitEvent} evento - Evento submit.
 */
function alConfirmarPedido(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  if (carrito.estaVacio || !validarFormulario(formulario)) {
    return;
  }

  const nombre = document.getElementById('p-nombre').value.trim();
  const metodo = formulario.elements.pago.value;
  const total = formatearMoneda(carrito.calcularTotal());
  const numeroPedido = `SZ-${Math.floor(100000 + Math.random() * 900000)}`;

  const gracias = document.getElementById('pago-gracias');
  gracias.replaceChildren(
    crearElemento('h1', '¡Gracias por tu compra!'),
    crearElemento('p', `${nombre}, recibimos tu pedido ${numeroPedido}.`),
    crearElemento('p', `Total pagado: ${total} con ${metodo}.`),
    crearElemento('a', 'Seguir comprando', 'btn btn--primario'),
  );
  gracias.lastElementChild.href = '#catalogo';

  carrito.vaciar();
  actualizarContador();
  formulario.reset();
  document.getElementById('pago-form').hidden = true;
  gracias.hidden = false;
  window.scrollTo(0, 0);
}

/* ========== Vista: Contacto (RF-08) ========== */

/**
 * Maneja el envío del formulario de contacto (simulado).
 * @param {SubmitEvent} evento - Evento submit.
 */
function alEnviarContacto(evento) {
  evento.preventDefault();
  if (!validarFormulario(evento.target)) {
    return;
  }
  evento.target.reset();
  mostrarToast('Mensaje enviado. Te responderemos pronto.');
}

/* ========== Navegación (enrutador por hash) ========== */

/**
 * Lee la ruta actual del hash de la URL.
 * @returns {{nombre: string, parametro: string}} Nombre de la ruta y su parámetro.
 */
function leerRuta() {
  const [nombre, parametro = ''] = location.hash.slice(1).split('/');
  let valor = parametro;
  try {
    valor = decodeURIComponent(parametro);
  } catch (error) {
    valor = '';
  }
  return { nombre: VISTAS_POR_RUTA[nombre] ? nombre : 'inicio', parametro: valor };
}

/** Muestra la vista que corresponde a la ruta actual y la dibuja. */
function navegar() {
  const { nombre, parametro } = leerRuta();
  const esCatalogo = nombre === 'catalogo' || nombre === 'ofertas';
  let producto = null;

  if (nombre === 'detalle') {
    producto = PRODUCTOS.find((item) => item.id === Number(parametro));
    if (!producto) {
      location.hash = '#catalogo';
      return;
    }
    estado.talla = producto.requiereTalla ? producto.tallas[0] : null;
  }

  estado.rutaActual = nombre;
  if (esCatalogo) {
    estado.soloOfertas = nombre === 'ofertas';
    estado.categoria = parametro || 'Todos';
  }

  document.querySelectorAll('.vista').forEach((vista) => {
    vista.hidden = vista.id !== VISTAS_POR_RUTA[nombre];
  });

  const dibujar = {
    inicio: renderizarInicio,
    catalogo: renderizarCatalogo,
    ofertas: renderizarCatalogo,
    detalle: () => renderizarDetalle(producto),
    carrito: renderizarCarrito,
    pago: renderizarPago,
  };
  if (dibujar[nombre]) {
    dibujar[nombre]();
  }

  document.title = `SportZone | ${TITULOS_POR_RUTA[nombre]}`;
  document.querySelectorAll('.nav a').forEach((enlace) => {
    const activo = enlace.getAttribute('href') === `#${nombre}`;
    if (activo) {
      enlace.setAttribute('aria-current', 'page');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });

  cerrarMenu();
  window.scrollTo(0, 0);
  elementos.main.focus({ preventScroll: true });
}

/* ========== Menú lateral ========== */

/** Abre el menú lateral (versión móvil). */
function abrirMenu() {
  elementos.drawer.hidden = false;
}

/** Cierra el menú lateral. */
function cerrarMenu() {
  elementos.drawer.hidden = true;
}

/* ========== Acciones del carrito desde la interfaz ========== */

/**
 * Agrega un producto al carrito y avisa al usuario.
 * @param {Producto} producto - Producto a agregar.
 * @param {string|null} talla - Talla elegida o null.
 */
function agregarAlCarrito(producto, talla) {
  carrito.agregarProducto(producto, talla);
  actualizarContador();
  mostrarToast(`${producto.nombre} agregado al carrito.`);
}

/**
 * Atiende los clics sobre cualquier elemento con el atributo data-accion.
 * Se usa delegación de eventos porque las tarjetas se generan dinámicamente.
 * @param {MouseEvent} evento - Evento click.
 */
function alHacerClic(evento) {
  if (evento.target.closest('[data-cerrar]') || evento.target.closest('.drawer__nav a')) {
    cerrarMenu();
  }

  const boton = evento.target.closest('[data-accion]');
  if (!boton) {
    return;
  }
  const { accion, id, clave, categoria, talla, variacion } = boton.dataset;

  const acciones = {
    agregar: () => {
      const producto = PRODUCTOS.find((item) => item.id === Number(id));
      if (producto.requiereTalla) {
        mostrarToast('Elige tu talla para agregar este producto.');
        location.hash = `#detalle/${producto.id}`;
        return;
      }
      agregarAlCarrito(producto, null);
    },
    'agregar-detalle': () => {
      const producto = PRODUCTOS.find((item) => item.id === Number(id));
      agregarAlCarrito(producto, estado.talla);
    },
    filtrar: () => {
      estado.categoria = categoria;
      renderizarCatalogo();
    },
    talla: () => {
      estado.talla = talla;
      renderizarDetalle(PRODUCTOS.find((item) => item.id === Number(leerRuta().parametro)));
    },
    cantidad: () => {
      carrito.cambiarCantidad(clave, Number(variacion));
      actualizarContador();
      renderizarCarrito();
    },
    quitar: () => {
      carrito.eliminarProducto(clave);
      actualizarContador();
      renderizarCarrito();
    },
  };

  if (acciones[accion]) {
    acciones[accion]();
  }
}

/**
 * Filtra el catálogo mientras el usuario escribe en el buscador (RF-02).
 */
function alBuscar() {
  estado.busqueda = elementos.buscador.value;
  if (estado.rutaActual === 'catalogo' || estado.rutaActual === 'ofertas') {
    renderizarCatalogo();
  } else {
    location.hash = '#catalogo';
  }
}

/* ========== Inicialización ========== */

/** Registra todos los eventos y dibuja la vista inicial. */
function iniciar() {
  document.addEventListener('click', alHacerClic);
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      cerrarMenu();
    }
  });
  window.addEventListener('hashchange', navegar);

  document.getElementById('abrir-menu').addEventListener('click', abrirMenu);
  elementos.buscador.addEventListener('input', alBuscar);
  document.getElementById('orden').addEventListener('change', (evento) => {
    estado.orden = evento.target.value;
    renderizarCatalogo();
  });

  document.getElementById('tab-in').addEventListener('click', () => cambiarPestanaLogin(false));
  document.getElementById('tab-reg').addEventListener('click', () => cambiarPestanaLogin(true));
  document.getElementById('form-in').addEventListener('submit', alIniciarSesion);
  document.getElementById('form-reg').addEventListener('submit', alRegistrarse);
  document.getElementById('form-pago').addEventListener('submit', alConfirmarPedido);
  document.getElementById('form-contacto').addEventListener('submit', alEnviarContacto);

  // Valida cada campo al salir de él, para dar retroalimentación inmediata
  document.querySelectorAll('form').forEach((formulario) => {
    formulario.addEventListener('focusout', (evento) => {
      if (evento.target.matches('input:not([type="radio"]):not([type="checkbox"]), textarea')) {
        validarCampo(evento.target);
      }
    });
  });

  actualizarContador();
  navegar();
}

iniciar();
