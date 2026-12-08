/**
 * Modelo Producto.
 * Representa un artículo del catálogo de SportZone (RF-01, RF-03, RF-04).
 * Corresponde a la clase "Producto" del diagrama de clases del proyecto.
 */
class Producto {
  /**
   * @param {object} datos - Datos del producto.
   * @param {number} datos.id - Identificador único.
   * @param {string} datos.nombre - Nombre comercial.
   * @param {string} datos.categoria - Categoría (Fútbol, Running, etc.).
   * @param {number} datos.precio - Precio vigente en pesos colombianos.
   * @param {number|null} [datos.precioAnterior=null] - Precio antes del descuento.
   * @param {number} datos.calificacion - Calificación promedio (0 a 5).
   * @param {string} datos.icono - Clave del ícono en ICONOS.
   * @param {string} datos.gradiente - Clases de Tailwind del degradado de fondo.
   * @param {string} datos.descripcion - Descripción para la vista de detalle.
   * @param {string[]} [datos.tallas=[]] - Tallas disponibles (vacío si no aplica).
   */
  constructor({
    id,
    nombre,
    categoria,
    precio,
    precioAnterior = null,
    calificacion,
    icono,
    gradiente,
    descripcion,
    tallas = [],
  }) {
    this.id = id;
    this.nombre = nombre;
    this.categoria = categoria;
    this.precio = precio;
    this.precioAnterior = precioAnterior;
    this.calificacion = calificacion;
    this.icono = icono;
    this.gradiente = gradiente;
    this.descripcion = descripcion;
    this.tallas = tallas;
  }

  /** @returns {boolean} Verdadero si el producto tiene descuento. */
  get estaEnOferta() {
    return this.precioAnterior !== null;
  }

  /** @returns {number} Porcentaje de descuento redondeado (0 si no hay oferta). */
  get porcentajeDescuento() {
    if (!this.estaEnOferta) {
      return 0;
    }
    return Math.round((1 - this.precio / this.precioAnterior) * 100);
  }

  /** @returns {boolean} Verdadero si el cliente debe elegir una talla. */
  get requiereTalla() {
    return this.tallas.length > 0;
  }
}
