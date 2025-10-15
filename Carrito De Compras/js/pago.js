/**
 * Clase base Pago que maneja el proceso de pago.
 * Contiene carrito, cliente y formulario de pago.
 * Puede ser extendida para diferentes métodos de pago (polimorfismo).
 */
class Pago {
  /**
   * Constructor para crear una instancia de pago.
   * @param {CarritoCompra} carrito - Carrito de compras.
   * @param {Cliente} cliente - Cliente que realiza el pago.
   */
  constructor(carrito, cliente) {
    this.carrito = carrito;
    this.cliente = cliente;
    this.formularioPago = document.getElementById('formulario-pago');
  }

  /**
   * Inicializa el proceso de pago, validando cliente y carrito.
   */
  inicializar() {
    if (!this.cliente) {
      showNotification('Debes iniciar sesión para realizar un pago.', 'error');
      window.location.href = 'login.html';
      return;
    }

    if (this.carrito.listaProductos.length === 0) {
      showNotification('El carrito está vacío. Agrega productos antes de pagar.', 'error');
      window.location.href = 'index.html';
      return;
    }

    this.renderResumenCarrito();
    this.formularioPago.addEventListener('submit', (event) => this.manejarPago(event));
    this.configurarMascaras();
  }

  /**
   * Renderiza el resumen del carrito en la UI.
   */
  renderResumenCarrito() {
    const itemsContainer = document.getElementById('items-resumen');
    const totalElement = document.getElementById('total-resumen');
    itemsContainer.innerHTML = '';

    this.carrito.listaProductos.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'resumen-item';
      itemDiv.innerHTML = `
        <img src="${item.producto.img}" alt="${item.producto.nombre}" style="width: 50px;">
        <span>${item.producto.nombre} x${item.cantidad}</span>
        <span>COP ${formatPrice(item.producto.precio * item.cantidad)}</span>
      `;
      itemsContainer.appendChild(itemDiv);
    });

    totalElement.textContent = `Total: COP ${formatPrice(this.carrito.total)}`;
  }

  /**
   * Maneja el evento de pago.
   * @param {Event} event - Evento submit del formulario.
   */
  manejarPago(event) {
    event.preventDefault();

    const nombreDestinatario = document.getElementById('nombre-destinatario').value.trim();
    const direccion = document.getElementById('direccion').value.trim();
    const ciudad = document.getElementById('ciudad').value.trim();
    const codigoPostal = document.getElementById('codigo-postal').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const nombreTarjeta = document.getElementById('nombre-tarjeta').value.trim();
    const numeroTarjeta = document.getElementById('numero-tarjeta').value.replace(/\s/g, '');
    const fechaExpiracion = document.getElementById('fecha-expiracion').value;
    const cvv = document.getElementById('cvv').value;

    if (!this.validarFormularioPago(nombreDestinatario, direccion, ciudad, codigoPostal, telefono, nombreTarjeta, numeroTarjeta, fechaExpiracion, cvv)) {
      return;
    }

    // Simulación de pago exitoso
    const pagoExitoso = Math.random() > 0.1; // 90% de éxito

    if (pagoExitoso) {
      // Crear la orden
      const orden = new Orden('', this.cliente, this.carrito.listaProductos, this.carrito.total);
      orden.generarOrden();

      // Mostrar resumen de la orden en modal
      const modal = document.getElementById('modal-orden');
      const detalles = document.getElementById('orden-detalles');
      detalles.textContent = orden.mostrarResumen();
      modal.style.display = 'flex';

      showNotification('Pago realizado con éxito. Gracias por su compra.', 'success');
    } else {
      showNotification('Error en el pago. Intente nuevamente.', 'error');
    }
  }

  /**
   * Valida el formulario de pago.
   * @returns {boolean} True si es válido, false si no.
   */
  validarFormularioPago(nombreDestinatario, direccion, ciudad, codigoPostal, telefono, nombreTarjeta, numero, fecha, cvv) {
    if (!nombreDestinatario) {
      showNotification('Ingresa el nombre del destinatario.', 'error');
      return false;
    }

    if (!direccion) {
      showNotification('Ingresa la dirección de envío.', 'error');
      return false;
    }

    if (!ciudad) {
      showNotification('Ingresa la ciudad.', 'error');
      return false;
    }

    if (!/^\d{5,6}$/.test(codigoPostal)) {
      showNotification('El código postal debe tener 5 o 6 dígitos.', 'error');
      return false;
    }

    if (!/^\d{7,10}$/.test(telefono.replace(/\s/g, ''))) {
      showNotification('Ingresa un teléfono válido (7-10 dígitos).', 'error');
      return false;
    }

    if (!nombreTarjeta) {
      showNotification('Ingresa el nombre en la tarjeta.', 'error');
      return false;
    }

    if (!/^\d{16}$/.test(numero)) {
      showNotification('El número de tarjeta debe tener exactamente 16 dígitos.', 'error');
      return false;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fecha)) {
      showNotification('Formato de fecha inválido. Usa MM/YY.', 'error');
      return false;
    }
    const [mes, ano] = fecha.split('/').map(Number);
    const anoActual = new Date().getFullYear() % 100;
    if (ano < anoActual || (ano === anoActual && mes < new Date().getMonth() + 1)) {
      showNotification('La tarjeta ha expirado.', 'error');
      return false;
    }

    if (!/^\d{3}$/.test(cvv)) {
      showNotification('El CVV debe tener exactamente 3 dígitos.', 'error');
      return false;
    }

    return true;
  }

  /**
   * Configura máscaras para inputs de tarjeta y fecha.
   */
  configurarMascaras() {
    const numeroInput = document.getElementById('numero-tarjeta');
    numeroInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
      let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
      e.target.value = formatted;
    });

    const fechaInput = document.getElementById('fecha-expiracion');
    fechaInput.addEventListener('input', function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      e.target.value = value;
    });
  }
}

/**
 * Clase PagoTarjetaCredito que hereda de Pago.
 * Implementa validaciones y manejo específico para pagos con tarjeta de crédito.
 */
class PagoTarjetaCredito extends Pago {
  /**
   * Sobrescribe validarFormularioPago para agregar validaciones específicas.
   */
  validarFormularioPago(nombreDestinatario, direccion, ciudad, codigoPostal, telefono, nombreTarjeta, numero, fecha, cvv) {
    // Llamar a la validación base
    if (!super.validarFormularioPago(nombreDestinatario, direccion, ciudad, codigoPostal, telefono, nombreTarjeta, numero, fecha, cvv)) {
      return false;
    }
    // Validación adicional para tarjeta de crédito (ejemplo)
    if (!numero.startsWith('4') && !numero.startsWith('5')) {
      showNotification('Solo se aceptan tarjetas Visa o MasterCard.', 'error');
      return false;
    }
    return true;
  }
}

// Instanciar y inicializar el pago al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  const pago = new PagoTarjetaCredito(window.carrito, window.clienteActual);
  pago.inicializar();
});

// Función para aceptar la orden y vaciar carrito
function aceptarOrden() {
  const modal = document.getElementById('modal-orden');
  modal.style.display = 'none';
  window.carritoUI.emptyCart();
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 2000);
}

window.aceptarOrden = aceptarOrden;
