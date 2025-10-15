/**
 * Clase CarritoCompra que maneja la lógica del carrito de compras.
 * Contiene la lista de productos, cantidades y calcula el total.
 * Esta clase se enfoca en la lógica de negocio, no en la UI.
 */
class CarritoCompra {
  /**
   * Constructor para crear un carrito vacío.
   */
  constructor() {
    this.listaProductos = []; // Array de objetos {producto, cantidad}
    this.total = 0;
  }

  /**
   * Agrega un producto al carrito o incrementa su cantidad si ya existe.
   * @param {Producto} producto - El producto a agregar.
   */
  agregarProducto(producto) {
    const item = this.listaProductos.find(p => p.producto.idProducto === producto.idProducto);
    if (item) {
      item.cantidad += 1;
    } else {
      this.listaProductos.push({ producto, cantidad: 1 });
    }
    this.calcularTotal();
  }

  /**
   * Elimina una unidad de un producto del carrito.
   * Si la cantidad llega a 0, remueve el producto.
   * @param {number} idProducto - ID del producto a eliminar.
   */
  eliminarProducto(idProducto) {
    const index = this.listaProductos.findIndex(p => p.producto.idProducto === idProducto);
    if (index !== -1) {
      if (this.listaProductos[index].cantidad > 1) {
        this.listaProductos[index].cantidad -= 1;
      } else {
        this.listaProductos.splice(index, 1);
      }
      this.calcularTotal();
    }
  }

  /**
   * Actualiza la cantidad de un producto en el carrito.
   * @param {number} idProducto - ID del producto.
   * @param {number} cantidad - Nueva cantidad.
   */
  actualizarCantidad(idProducto, cantidad) {
    const item = this.listaProductos.find(p => p.producto.idProducto === idProducto);
    if (item) {
      item.cantidad = cantidad;
      if (item.cantidad <= 0) {
        this.listaProductos = this.listaProductos.filter(p => p.producto.idProducto !== idProducto);
      }
      this.calcularTotal();
    }
  }

  /**
   * Calcula el total del carrito basado en productos y cantidades.
   */
  calcularTotal() {
    this.total = this.listaProductos.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);
  }

  /**
   * Vacía completamente el carrito.
   */
  vaciar() {
    this.listaProductos = [];
    this.calcularTotal();
  }
}

/**
 * Clase CarritoUI que maneja la interfaz de usuario del carrito.
 * Se encarga de renderizar el carrito, manejar eventos y actualizar la UI.
 * Recibe una instancia de CarritoCompra para interactuar con la lógica.
 */
class CarritoUI {
  /**
   * Constructor para crear la UI del carrito.
   * @param {CarritoCompra} carrito - Instancia del carrito de compras.
   */
  constructor(carrito) {
    this.carrito = carrito;
  }

  /**
   * Renderiza el contenido del carrito en el DOM.
   */
  renderCart() {
    const container = document.getElementById('carrito-items');
    container.innerHTML = '';

    this.carrito.listaProductos.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'carrito-item';

      const img = document.createElement('img');
      img.src = item.producto.img;
      img.alt = item.producto.nombre;

      const detailsDiv = document.createElement('div');
      detailsDiv.className = 'carrito-item-details';

      const nameH3 = document.createElement('h3');
      nameH3.textContent = item.producto.nombre;

      const priceP = document.createElement('p');
      priceP.textContent = `COP ${formatPrice(item.producto.precio * item.cantidad)}`;

      detailsDiv.appendChild(nameH3);
      detailsDiv.appendChild(priceP);

      const controlsDiv = document.createElement('div');
      controlsDiv.className = 'carrito-item-controls';

      const decreaseBtn = document.createElement('button');
      decreaseBtn.className = 'btn-control btn-decrease';
      decreaseBtn.textContent = '-';
      decreaseBtn.onclick = () => this.removeOne(index);

      const quantitySpan = document.createElement('span');
      quantitySpan.className = 'carrito-item-quantity';
      quantitySpan.textContent = item.cantidad;

      const increaseBtn = document.createElement('button');
      increaseBtn.className = 'btn-control btn-increase';
      increaseBtn.textContent = '+';
      increaseBtn.onclick = () => this.addOne(index);

      controlsDiv.appendChild(decreaseBtn);
      controlsDiv.appendChild(quantitySpan);
      controlsDiv.appendChild(increaseBtn);

      itemDiv.appendChild(img);
      itemDiv.appendChild(detailsDiv);
      itemDiv.appendChild(controlsDiv);

      container.appendChild(itemDiv);
    });
  }

  /**
   * Actualiza el total mostrado en la UI.
   */
  updateTotal() {
    document.getElementById('carrito-total').textContent = `Total: COP ${formatPrice(this.carrito.total)}`;
  }

  /**
   * Actualiza el contador de productos en el carrito.
   */
  updateCartCount() {
    const count = this.carrito.listaProductos.reduce((sum, item) => sum + item.cantidad, 0);
    document.getElementById('cart-count').textContent = count;
  }

  /**
   * Guarda el carrito en localStorage.
   */
  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.carrito.listaProductos));
  }

  /**
   * Carga el carrito desde localStorage.
   */
  loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      this.carrito.listaProductos = JSON.parse(savedCart);
      this.carrito.calcularTotal();
    }
  }

  /**
   * Maneja el evento de agregar un producto al carrito desde la UI.
   * @param {number} id - ID del producto.
   */
  addToCart(id) {
    const product = this.getProductData(id);
    this.carrito.agregarProducto(product);
    this.renderCart();
    this.updateTotal();
    this.updateCartCount();
    this.saveCart();
    document.getElementById('carrito-dropdown').classList.add('show');
  }

  /**
   * Elimina una unidad de un producto (usado en UI).
   * @param {number} index - Índice en la lista del carrito.
   */
  removeOne(index) {
    const item = this.carrito.listaProductos[index];
    this.carrito.eliminarProducto(item.producto.idProducto);
    this.renderCart();
    this.updateTotal();
    this.updateCartCount();
    this.saveCart();
  }

  /**
   * Agrega una unidad de un producto (usado en UI).
   * @param {number} index - Índice en la lista del carrito.
   */
  addOne(index) {
    const item = this.carrito.listaProductos[index];
    this.carrito.agregarProducto(item.producto);
    this.renderCart();
    this.updateTotal();
    this.updateCartCount();
    this.saveCart();
  }

  /**
   * Vacía el carrito completamente.
   */
  emptyCart() {
    this.carrito.vaciar();
    this.renderCart();
    this.updateTotal();
    this.updateCartCount();
    this.saveCart();
  }

  /**
   * Obtiene datos de un producto desde el DOM.
   * @param {number} id - ID del producto.
   * @returns {Object} Datos del producto.
   */
  getProductData(id) {
    const nameElement = document.getElementById(`name-${id}`);
    const priceElement = document.getElementById(`price-${id}`);
    // Corregir el selector de imgElement para obtener correctamente el elemento de imagen
    const buttonElement = document.getElementById(`btn-${id}`);
    let imgElement = null;
    if (buttonElement) {
      // La imagen es el primer hermano antes del contenedor padre del botón
      imgElement = buttonElement.parentElement.querySelector('img');
    }

    const name = nameElement ? nameElement.textContent : '';
    const priceText = priceElement ? priceElement.textContent : 'COP 0';
    const price = parseInt(priceText.replace('COP ', '').replace(/\./g, '')) || 0;
    const img = imgElement ? imgElement.getAttribute('src') : '';

    return { idProducto: id, nombre: name, precio: price, img };
  }

  /**
   * Alterna la visibilidad del dropdown del carrito.
   */
  toggleCartDropdown() {
    const dropdown = document.getElementById('carrito-dropdown');
    dropdown.classList.toggle('show');
  }

  /**
   * Oculta el dropdown del carrito si se hace clic fuera.
   * @param {Event} event - Evento de clic.
   */
  hideCartDropdown(event) {
    const dropdown = document.getElementById('carrito-dropdown');
    const link = document.getElementById('carrito-link');

    if (event.target.id.startsWith('btn-') && event.target.id !== 'btn-vaciar-carrito') {
      return;
    }
    if (event.target.classList.contains('btn-control')) {
      return;
    }
    if (!link.contains(event.target) && !dropdown.contains(event.target)) {
      dropdown.classList.remove('show');
    }
  }
}

// Instancias globales del carrito y su UI
window.carrito = new CarritoCompra();
window.carritoUI = new CarritoUI(window.carrito);

/**
 * Función global para agregar producto al carrito (llama a método de UI).
 * @param {number} id - ID del producto.
 */
function addToCart(id) {
  window.carritoUI.addToCart(id);
}

/**
 * Función global para vaciar carrito (llama a método de UI).
 */
function emptyCart() {
  window.carritoUI.emptyCart();
}

/**
 * Función global para alternar dropdown (llama a método de UI).
 */
function toggleCartDropdown() {
  window.carritoUI.toggleCartDropdown();
}

/**
 * Función global para ocultar dropdown (llama a método de UI).
 * @param {Event} event - Evento de clic.
 */
function hideCartDropdown(event) {
  window.carritoUI.hideCartDropdown(event);
}

/**
 * Función auxiliar para formatear precios.
 * @param {number} price - Precio a formatear.
 * @returns {string} Precio formateado.
 */
function formatPrice(price) {
  return price.toString().split('').reverse().join('').replace(/(\d{3})(?=\d)/g, '$1.').split('').reverse().join('');
}

document.addEventListener('DOMContentLoaded', function() {
  // Configurar event listeners usando métodos de UI
  // Nota: Los botones de agregar usan onclick en HTML, por lo que no es necesario agregar listeners aquí para evitar llamadas dobles
  // const addButtons = document.querySelectorAll('[id^="btn-"]:not(#btn-vaciar-carrito)');
  // addButtons.forEach(button => {
  //   const id = button.id.replace('btn-', '');
  //   button.addEventListener('click', () => window.carritoUI.addToCart(id));
  // });

  document.getElementById('btn-vaciar-carrito').addEventListener('click', () => window.carritoUI.emptyCart());

  document.getElementById('btn-comprar').addEventListener('click', function() {
    if (window.carritoUI.carrito.listaProductos.length === 0) {
      showNotification('El carrito está vacío. Agrega productos antes de comprar.', 'error');
      return;
    }
    setTimeout(() => {
      if (!window.clienteActual) {
        showNotification('Debes iniciar sesión para realizar una compra.', 'error');
        window.location.href = 'login.html';
        return;
      }
      window.location.href = 'pago.html';
    }, 100);
  });

  document.getElementById('carrito-link').addEventListener('click', function(event) {
    event.preventDefault();
    window.carritoUI.toggleCartDropdown();
  });

  document.addEventListener('click', (event) => window.carritoUI.hideCartDropdown(event));

  // Inicializar carrito desde localStorage y renderizar
  window.carritoUI.loadCart();
  window.carritoUI.renderCart();
  window.carritoUI.updateTotal();
  window.carritoUI.updateCartCount();
});
