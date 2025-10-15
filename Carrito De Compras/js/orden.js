/**
 * Clase base Orden que representa una orden de compra.
 * Contiene información del cliente, productos, total, fecha y estado.
 */
class Orden {
  /**
   * Constructor para crear una orden.
   * @param {string} numeroOrden - Identificador único de la orden.
   * @param {Cliente} cliente - Cliente que realizó la orden.
   * @param {Array} listaProductos - Lista de productos con cantidades.
   * @param {number} total - Total de la orden.
   * @param {Date} fecha - Fecha de la orden.
   * @param {string} estado - Estado de la orden (ej. Pendiente, Enviada).
   */
  constructor(numeroOrden, cliente, listaProductos, total, fecha = new Date(), estado = 'Pendiente') {
    this.numeroOrden = numeroOrden;
    this.cliente = cliente;
    this.listaProductos = listaProductos; // Array de objetos {producto, cantidad}
    this.total = total;
    this.fecha = fecha;
    this.estado = estado;
  }

  /**
   * Genera un número único para la orden y establece fecha y estado inicial.
   */
  generarOrden() {
    this.numeroOrden = 'ORD-' + Date.now();
    this.fecha = new Date();
    this.estado = 'Pendiente';
  }

  /**
   * Muestra un resumen de la orden con detalles de cliente, productos y total.
   * @returns {string} Resumen de la orden.
   */
  mostrarResumen() {
    let resumen = `Orden Nº: ${this.numeroOrden}\nCliente: ${this.cliente.nombre}\nFecha: ${this.fecha.toLocaleString()}\nEstado: ${this.estado}\nProductos:\n`;
    this.listaProductos.forEach(item => {
      resumen += `- ${item.producto.nombre} x${item.cantidad} - Precio unitario: ${item.producto.precio}\n`;
    });
    resumen += `Total: ${this.total}`;
    return resumen;
  }

  /**
   * Calcula el costo de envío para la orden.
   * Método base que puede ser sobrescrito por subclases para diferentes cálculos.
   * @returns {number} Costo de envío.
   */
  calcularEnvio() {
    return 5000; // Costo base de envío
  }
}

window.Orden = Orden;
