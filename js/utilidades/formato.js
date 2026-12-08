/**
 * Utilidades de formato para mostrar datos al usuario.
 */

/**
 * Da formato de moneda colombiana a un valor numérico.
 * @param {number} valor - Valor en pesos colombianos.
 * @returns {string} Texto con el formato "$89.900".
 */
function formatearMoneda(valor) {
  return `$${valor.toLocaleString('es-CO')}`;
}
