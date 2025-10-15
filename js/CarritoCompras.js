class CarritoCompras {
    constructor() {
        this.carrito = [];
        this.iconoCarrito = null;
        this.contadorCarrito = null;
        this.dropdownCarrito = null;
        this.estaActualizandoCarrito = false; 
        this.init();
    }

    init() {
        this.cargarCarritoDesdeStorage();
        this.configurarElementosDOM();
        this.configurarEventListeners();
        this.actualizarVistaCarrito();
    }

    configurarElementosDOM() {
        this.iconoCarrito = document.querySelector('.nav-cart img');
        this.contadorCarrito = document.createElement('span');
        this.contadorCarrito.className = 'cart-count';
        this.contadorCarrito.style.cssText = `
            position: absolute;
            top: -8px;
            right: -8px;
            background: #ff6b6b;
            color: white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
        `;
        if (this.iconoCarrito && this.iconoCarrito.parentElement) {
            this.iconoCarrito.parentElement.style.position = 'relative';
            this.iconoCarrito.parentElement.appendChild(this.contadorCarrito);
        }

        this.crearDropdownCarrito();
    }

    crearDropdownCarrito() {
        this.dropdownCarrito = document.createElement('div');
        this.dropdownCarrito.className = 'cart-dropdown';
        this.dropdownCarrito.style.cssText = `
            position: absolute;
            top: 100%;
            right: 0;
            width: 420px;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.12);
            z-index: 1000;
            display: none;
            max-height: 500px;
            overflow-y: auto;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;


        if (this.iconoCarrito && this.iconoCarrito.parentElement) {
            this.iconoCarrito.parentElement.style.position = 'relative';
            this.iconoCarrito.parentElement.appendChild(this.dropdownCarrito);
        }
    }

    configurarEventListeners() {
        const botonesAgregarCarrito = document.querySelectorAll('.boton-agregar-carrito');
        botonesAgregarCarrito.forEach(boton => {
            boton.addEventListener('click', (e) => {
                e.preventDefault();
                const tarjetaProducto = boton.closest('.tarjeta-producto');
                if (tarjetaProducto) {
                    this.agregarAlCarrito(tarjetaProducto);
                }
            });
        });

        if (this.iconoCarrito) {
            this.iconoCarrito.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleDropdownCarrito();
            });
        }

        document.addEventListener('click', (e) => {
            if (this.estaActualizandoCarrito ||
                this.dropdownCarrito &&
                (!this.iconoCarrito.contains(e.target) &&
                 !this.dropdownCarrito.contains(e.target) &&
                 !e.target.classList.contains('boton-agregar-carrito'))) {
                return;
            }

            if (this.dropdownCarrito &&
                !this.iconoCarrito.contains(e.target) &&
                !this.dropdownCarrito.contains(e.target)) {
                this.dropdownCarrito.style.display = 'none';
            }
        });


        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-item')) {
                const idProducto = e.target.dataset.productId;
                this.eliminarDelCarrito(idProducto);
            }
        });
    }

    agregarAlCarrito(tarjetaProducto) {
        this.estaActualizandoCarrito = true;

        const idProducto = tarjetaProducto.id;
        const nombreProducto = tarjetaProducto.querySelector('.nombre-producto')?.textContent || 'Producto sin nombre';
        const precioProducto = this.analizarPrecio(tarjetaProducto.querySelector('.precio-producto')?.textContent || '0');
        const imagenProducto = tarjetaProducto.querySelector('img')?.src || '';

        const productoExistente = this.carrito.find(item => item.id === idProducto);

        if (productoExistente) {
            productoExistente.cantidad += 1;
        } else {
            this.carrito.push({
                id: idProducto,
                nombre: nombreProducto,
                precio: precioProducto,
                imagen: imagenProducto,
                cantidad: 1
            });
        }

        this.guardarCarritoEnStorage();
        this.actualizarVistaCarrito();
        this.mostrarFeedbackAgregarAlCarrito();

        if (this.dropdownCarrito && this.dropdownCarrito.style.display === 'block') {

            setTimeout(() => {
                this.actualizarDropdownCarrito();
  
                this.estaActualizandoCarrito = false;
            }, 100);
        } else {

            this.estaActualizandoCarrito = false;
        }
    }

    eliminarDelCarrito(idProducto) {
        this.carrito = this.carrito.filter(item => item.id !== idProducto);
        this.guardarCarritoEnStorage();
        this.actualizarVistaCarrito();
    }

    actualizarCantidad(idProducto, nuevaCantidad) {
        if (nuevaCantidad <= 0) {
            this.eliminarDelCarrito(idProducto);
            return;
        }

        const producto = this.carrito.find(item => item.id === idProducto);
        if (producto) {
            producto.cantidad = nuevaCantidad;
            this.guardarCarritoEnStorage();
            this.actualizarVistaCarrito();
        }
    }

    analizarPrecio(textoPrecio) {
     
        return parseInt(textoPrecio.replace(/[$.]/g, '')) || 0;
    }

    formatearPrecio(precio) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(precio);
    }

    obtenerTotalItems() {
        return this.carrito.reduce((total, item) => total + item.cantidad, 0);
    }

    obtenerPrecioTotal() {
        return this.carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
    }

    actualizarVistaCarrito() {
        const totalItems = this.obtenerTotalItems();

        
        if (this.contadorCarrito) {
            this.contadorCarrito.textContent = totalItems;
            this.contadorCarrito.style.display = totalItems > 0 ? 'flex' : 'none';
        }

       
        this.actualizarDropdownCarrito();

        
        this.actualizarBotonesProductos();
    }

    actualizarDropdownCarrito() {
        if (!this.dropdownCarrito) return;

        if (this.carrito.length === 0) {
            this.dropdownCarrito.innerHTML = `
                <div style="padding: 40px 20px; text-align: center;">
                    <p style="color: #333; font-size: 16px; margin: 0 0 8px 0; font-weight: 500;">Tu carrito está vacío</p>
                    <p style="color: #666; font-size: 14px; margin: 0;">¡Agrega algunos productos!</p>
                </div>
            `;
        } else {
            let contenidoDropdown = `
                <div style="padding: 24px 20px 16px; border-bottom: 1px solid #f0f0f0;">
                    <h4 style="margin: 0; color: #000; font-size: 18px; font-weight: 600;">Carrito de Compras</h4>
                </div>
            `;

            this.carrito.forEach(item => {
                contenidoDropdown += `
                    <div style="display: flex; align-items: center; padding: 20px; border-bottom: 1px solid #f5f5f5;">
                        <img src="${item.imagen}" alt="${item.nombre}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; margin-right: 16px; flex-shrink: 0;">
                        <div style="flex: 1; min-width: 0;">
                            <h5 style="margin: 0 0 6px 0; color: #000; font-size: 15px; font-weight: 500; line-height: 1.3;">${item.nombre}</h5>
                            <p style="margin: 0; color: #000; font-size: 16px; font-weight: 600;">${this.formatearPrecio(item.precio)}</p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; margin-left: 16px;">
                            <button class="quantity-btn" onclick="carrito.actualizarCantidad('${item.id}', ${item.cantidad - 1})" style="width: 20px; height: 24px; border: 1px solid #e0e0e0; background: white; color: #000; cursor: pointer; border-radius: 3px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center;">−</button>
                            <span style="min-width: 16px; text-align: center; color: #000; font-weight: 500;">${item.cantidad}</span>
                            <button class="quantity-btn" onclick="carrito.actualizarCantidad('${item.id}', ${item.cantidad + 1})" style="width: 20px; height: 24px; border: 1px solid #e0e0e0; background: white; color: #000; cursor: pointer; border-radius: 3px; font-size: 11px; font-weight: 500; display: flex; align-items: center; justify-content: center;">+</button>
                            <button class="remove-item" data-product-id="${item.id}" style="width: 20px; height: 24px; border: 1px solid #ffcdd2; background: #ffebee; color: #d32f2f; border-radius: 3px; cursor: pointer; font-size: 11px; margin-left: 8px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">×</button>
                        </div>
                    </div>
                `;
            });

            contenidoDropdown += `
                <div style="padding: 20px; background: #fafafa; border-top: 1px solid #f0f0f0;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <span style="color: #000; font-size: 16px; font-weight: 600;">Total:</span>
                        <span style="color: #000; font-size: 18px; font-weight: 700;">${this.formatearPrecio(this.obtenerPrecioTotal())}</span>
                    </div>
                    <button onclick="carrito.procederAlPago()" style="width: 100%; padding: 14px; background: #2ed573; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600; transition: background 0.2s;">Proceder al Pago</button>
                </div>
            `;

            this.dropdownCarrito.innerHTML = contenidoDropdown;
        }
    }

    actualizarBotonesProductos() {
        const botonesAgregar = document.querySelectorAll('.boton-agregar-carrito');
        botonesAgregar.forEach(boton => {
            const tarjetaProducto = boton.closest('.tarjeta-producto');
            if (tarjetaProducto) {
                const idProducto = tarjetaProducto.id;
                const estaEnCarrito = this.carrito.some(item => item.id === idProducto);

                if (estaEnCarrito) {
                    boton.textContent = 'Agregado ✓';
                    boton.style.background = '#4CAF50';
                    boton.style.color = 'white';
                } else {
                    boton.textContent = 'Agregar al Carrito';
                    boton.style.background = '';
                    boton.style.color = '';
                }
            }
        });
    }

    toggleDropdownCarrito() {
        if (this.dropdownCarrito) {
            const estaVisible = this.dropdownCarrito.style.display === 'block';
            this.dropdownCarrito.style.display = estaVisible ? 'none' : 'block';
        }
    }

    mostrarFeedbackAgregarAlCarrito() {
       
        const feedback = document.createElement('div');
        feedback.textContent = '¡Agregado al carrito!';
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 10px 20px;
            border-radius: 4px;
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
        `;

        const estilo = document.createElement('style');
        estilo.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(estilo);

        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                document.body.removeChild(feedback);
            }, 300);
        }, 2000);
    }

    procederAlPago() {
        if (this.carrito.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }


        window.location.href = '../html/Pagos.html';
    }

    cargarCarritoDesdeStorage() {
        const carritoGuardado = localStorage.getItem('shoppingCart');
        if (carritoGuardado) {
            try {
                this.carrito = JSON.parse(carritoGuardado);
            } catch (e) {
                console.error('Error al cargar el carrito desde el almacenamiento:', e);
                this.carrito = [];
            }
        }
    }

    guardarCarritoEnStorage() {
        localStorage.setItem('shoppingCart', JSON.stringify(this.carrito));
    }


    limpiarCarrito() {
        this.carrito = [];
        this.guardarCarritoEnStorage();
        this.actualizarVistaCarrito();
    }

 
    obtenerContenidoCarrito() {
        return [...this.carrito];
    }
}


document.addEventListener('DOMContentLoaded', function() {
    
    window.carrito = new CarritoCompras();
    console.log('Carrito de compras inicializado correctamente');
});


if (typeof module !== 'undefined' && module.exports) {
    module.exports = CarritoCompras;
}
