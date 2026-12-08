/**
 * Modelo CarritoCompras.
 * Gestiona los productos elegidos por el cliente y calcula los valores del
 * pedido (RF-05). Persiste su contenido en localStorage.
 */

/** Valor de compra desde el cual el envío es gratis (pesos colombianos). */
const ENVIO_GRATIS_DESDE = 150000;

/** Costo del envío cuando la compra no alcanza el valor mínimo. */
const COSTO_ENVIO = 12000;

/** Máximo de unidades permitidas por producto en el carrito. */
const MAX_UNIDADES = 10;

/** Clave con la que se guarda el carrito en localStorage. */
const CLAVE_CARRITO = 'sportzone:carrito';

class CarritoCompras {
  /** @type {{producto: Producto, talla: (string|null), cantidad: number}[]} */
  #items = [];

  /** @type {function(number): (Producto|undefined)} */
  #buscarProducto;

  /**
   * @param {function(number): (Producto|undefined)} buscarProducto - Función que
   *   devuelve un producto del catálogo a partir de su id. Se usa para
   *   reconstruir el carrito guardado.
   */
  constructor(buscarProducto) {
    this.#buscarProducto = buscarProducto;
    this.#cargar();
  }

  /**
   * Agrega un producto o suma unidades si ya estaba en el carrito.
   * @param {Producto} producto - Producto a agregar.
   * @param {string|null} [talla=null] - Talla elegida (si el producto la requiere).
   * @param {number} [cantidad=1] - Unidades a agregar.
   */
  agregarProducto(producto, talla = null, cantidad = 1) {
    const clave = CarritoCompras.crearClave(producto.id, talla);
    const existente = this.#items.find((item) => item.clave === clave);

    if (existente) {
      existente.cantidad = Math.min(existente.cantidad + cantidad, MAX_UNIDADES);
    } else {
      this.#items.push({ clave, producto, talla, cantidad: Math.min(cantidad, MAX_UNIDADES) });
    }
    this.#guardar();
  }

  /**
   * Cambia la cantidad de un ítem (suma o resta unidades).
   * Si la cantidad llega a cero, el ítem se elimina.
   * @param {string} clave - Clave del ítem (ver crearClave).
   * @param {number} variacion - Unidades a sumar (positivo) o restar (negativo).
   */
  cambiarCantidad(clave, variacion) {
    const item = this.#items.find((elemento) => elemento.clave === clave);
    if (!item) {
      return;
    }

    item.cantidad = Math.min(item.cantidad + variacion, MAX_UNIDADES);
    if (item.cantidad <= 0) {
      this.eliminarProducto(clave);
      return;
    }
    this.#guardar();
  }

  /**
   * Quita un ítem del carrito.
   * @param {string} clave - Clave del ítem a eliminar.
   */
  eliminarProducto(clave) {
    this.#items = this.#items.filter((item) => item.clave !== clave);
    this.#guardar();
  }

  /** Elimina todos los ítems del carrito. */
  vaciar() {
    this.#items = [];
    this.#guardar();
  }

  /** @returns {object[]} Copia de los ítems actuales del carrito. */
  obtenerItems() {
    return this.#items.map((item) => ({ ...item }));
  }

  /** @returns {boolean} Verdadero si el carrito no tiene productos. */
  get estaVacio() {
    return this.#items.length === 0;
  }

  /** @returns {number} Total de unidades en el carrito (para el contador). */
  obtenerCantidadTotal() {
    return this.#items.reduce((total, item) => total + item.cantidad, 0);
  }

  /** @returns {number} Suma de los precios de los productos, sin envío. */
  calcularSubtotal() {
    return this.#items.reduce((total, item) => total + item.producto.precio * item.cantidad, 0);
  }

  /** @returns {number} Costo de envío: gratis desde ENVIO_GRATIS_DESDE o con carrito vacío. */
  calcularEnvio() {
    const subtotal = this.calcularSubtotal();
    return subtotal === 0 || subtotal >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
  }

  /** @returns {number} Total a pagar (subtotal más envío). */
  calcularTotal() {
    return this.calcularSubtotal() + this.calcularEnvio();
  }

  /**
   * Crea la clave única de un ítem a partir del producto y su talla.
   * @param {number} idProducto - Identificador del producto.
   * @param {string|null} talla - Talla elegida o null.
   * @returns {string} Clave con el formato "id|talla".
   */
  static crearClave(idProducto, talla) {
    return `${idProducto}|${talla ?? ''}`;
  }

  /** Guarda en localStorage solo los datos mínimos (id, talla y cantidad). */
  #guardar() {
    try {
      const datos = this.#items.map(({ producto, talla, cantidad }) => ({
        id: producto.id,
        talla,
        cantidad,
      }));
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(datos));
    } catch (error) {
      console.error('No se pudo guardar el carrito:', error);
    }
  }

  /** Recupera el carrito guardado; si hay un error, empieza vacío. */
  #cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO) ?? '[]');
      this.#items = datos
        .map(({ id, talla, cantidad }) => {
          const producto = this.#buscarProducto(id);
          return producto ? { clave: CarritoCompras.crearClave(id, talla), producto, talla, cantidad } : null;
        })
        .filter((item) => item !== null);
    } catch (error) {
      console.error('No se pudo leer el carrito guardado:', error);
      this.#items = [];
    }
  }
}
