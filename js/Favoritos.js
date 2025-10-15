class SistemaFavoritos {
    constructor() {
        this.favoritos = [];
        this.iconoFavoritos = null;
        this.contadorFavoritos = null;
        this.dropdownFavoritos = null;
        this.estaActualizandoFavoritos = false;
        this.init();
    }

    init() {
        this.cargarFavoritosDesdeStorage();
        this.configurarElementosDOM();
        this.configurarEventListeners();
        this.actualizarVistaFavoritos();
        this.agregarBotonesFavoritosAProductos();
    }

    configurarElementosDOM() {
        this.iconoFavoritos = document.querySelector('.nav-favorite img');
        this.contadorFavoritos = document.createElement('span');
        this.contadorFavoritos.className = 'favorites-count';
        this.contadorFavoritos.style.cssText = `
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

        if (this.iconoFavoritos && this.iconoFavoritos.parentElement) {
            this.iconoFavoritos.parentElement.style.position = 'relative';
            this.iconoFavoritos.parentElement.appendChild(this.contadorFavoritos);
        }


        this.crearDropdownFavoritos();
    }

    crearDropdownFavoritos() {
        this.dropdownFavoritos = document.createElement('div');
        this.dropdownFavoritos.className = 'favorites-dropdown';
        this.dropdownFavoritos.style.cssText = `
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

        if (this.iconoFavoritos && this.iconoFavoritos.parentElement) {
            this.iconoFavoritos.parentElement.style.position = 'relative';
            this.iconoFavoritos.parentElement.appendChild(this.dropdownFavoritos);
        }
    }

    configurarEventListeners() {
        if (this.iconoFavoritos) {
            this.iconoFavoritos.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleDropdownFavoritos();
            });
        }

        document.addEventListener('click', (e) => {
            if (this.dropdownFavoritos &&
                !this.iconoFavoritos.contains(e.target) &&
                !this.dropdownFavoritos.contains(e.target)) {
                this.dropdownFavoritos.style.display = 'none';
            }
        });


        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('remove-favorite')) {
                const idProducto = e.target.dataset.productId;
                this.eliminarDeFavoritos(idProducto);
            }
        });
    }

    agregarBotonesFavoritosAProductos() {
        const tarjetasProducto = document.querySelectorAll('.tarjeta-producto');

        tarjetasProducto.forEach(tarjeta => {
            if (!tarjeta.querySelector('.boton-favorito')) {
                const botonFavorito = document.createElement('button');
                botonFavorito.className = 'boton-favorito';
                botonFavorito.innerHTML = '♡';
                botonFavorito.style.cssText = `
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    background: rgba(255, 255, 255, 0.9);
                    border: none;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    z-index: 10;
                    color: #666;
                `;

              
                const idProducto = tarjeta.id;
                if (this.favoritos.some(item => item.id === idProducto)) {
                    botonFavorito.innerHTML = '-';
                    botonFavorito.style.color = '#ff6b6b';
                    botonFavorito.style.background = 'rgba(255, 107, 107, 0.1)';
                }

            
                botonFavorito.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.toggleFavorito(tarjeta);
                });

          
                tarjeta.style.position = 'relative';
                tarjeta.appendChild(botonFavorito);
            }
        });
    }

    toggleFavorito(tarjetaProducto) {
        const idProducto = tarjetaProducto.id;
        const nombreProducto = tarjetaProducto.querySelector('.nombre-producto')?.textContent || 'Producto sin nombre';
        const precioProducto = this.analizarPrecio(tarjetaProducto.querySelector('.precio-producto')?.textContent || '0');
        const imagenProducto = tarjetaProducto.querySelector('img')?.src || '';

  
        const productoExistente = this.favoritos.find(item => item.id === idProducto);

        if (productoExistente) {
         
            this.eliminarDeFavoritos(idProducto);
            this.actualizarBotonFavorito(tarjetaProducto, false);
        } else {
    
            this.favoritos.push({
                id: idProducto,
                nombre: nombreProducto,
                precio: precioProducto,
                imagen: imagenProducto,
                fechaAgregado: new Date().toISOString()
            });

            this.guardarFavoritosEnStorage();
            this.actualizarVistaFavoritos();
            this.actualizarBotonFavorito(tarjetaProducto, true);
            this.mostrarFeedbackFavorito('¡Agregado a favoritos!');
        }
    }

    actualizarBotonFavorito(tarjetaProducto, esFavorito) {
        const botonFavorito = tarjetaProducto.querySelector('.boton-favorito');
        if (botonFavorito) {
            if (esFavorito) {
                botonFavorito.innerHTML = '♥';
                botonFavorito.style.color = '#ff6b6b';
                botonFavorito.style.background = 'rgba(255, 107, 107, 0.1)';
            } else {
                botonFavorito.innerHTML = '♡';
                botonFavorito.style.color = '#666';
                botonFavorito.style.background = 'rgba(255, 255, 255, 0.9)';
            }
        }
    }

    eliminarDeFavoritos(idProducto) {
        this.favoritos = this.favoritos.filter(item => item.id !== idProducto);
        this.guardarFavoritosEnStorage();
        this.actualizarVistaFavoritos();

    
        const tarjetaProducto = document.getElementById(idProducto);
        if (tarjetaProducto) {
            this.actualizarBotonFavorito(tarjetaProducto, false);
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

    obtenerTotalFavoritos() {
        return this.favoritos.length;
    }

    actualizarVistaFavoritos() {
        const totalFavoritos = this.obtenerTotalFavoritos();


        if (this.contadorFavoritos) {
            this.contadorFavoritos.textContent = totalFavoritos;
            this.contadorFavoritos.style.display = totalFavoritos > 0 ? 'flex' : 'none';
        }

        this.actualizarDropdownFavoritos();
    }

    actualizarDropdownFavoritos() {
        if (!this.dropdownFavoritos) return;

        if (this.favoritos.length === 0) {
            this.dropdownFavoritos.innerHTML = `
                <div style="padding: 40px 20px; text-align: center;">
                    <p style="color: #333; font-size: 16px; margin: 0 0 8px 0; font-weight: 500;">No tienes productos favoritos</p>
                    <p style="color: #666; font-size: 14px; margin: 0;">¡Agrega productos que te gusten!</p>
                </div>
            `;
        } else {
            let contenidoDropdown = `
                <div style="padding: 24px 20px 16px; border-bottom: 1px solid #f0f0f0;">
                    <h4 style="margin: 0; color: #000; font-size: 18px; font-weight: 600;">Mis Favoritos</h4>
                </div>
            `;

            this.favoritos.forEach(item => {
                contenidoDropdown += `
                    <div style="display: flex; align-items: center; padding: 20px; border-bottom: 1px solid #f5f5f5;">
                        <img src="${item.imagen}" alt="${item.nombre}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; margin-right: 16px; flex-shrink: 0;">
                        <div style="flex: 1; min-width: 0;">
                            <h5 style="margin: 0 0 6px 0; color: #000; font-size: 15px; font-weight: 500; line-height: 1.3;">${item.nombre}</h5>
                            <p style="margin: 0; color: #000; font-size: 16px; font-weight: 600;">${this.formatearPrecio(item.precio)}</p>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 8px; margin-left: 16px;">
                            <button class="remove-favorite" data-product-id="${item.id}" style="width: 24px; height: 24px; border: 1px solid #ffcdd2; background: #ffebee; color: #d32f2f; border-radius: 3px; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;">×</button>
                        </div>
                    </div>
                `;
            });

            contenidoDropdown += `
                <div style="padding: 20px; background: #fafafa; border-top: 1px solid #f0f0f0;">
                    <button onclick="favoritos.verFavoritos()" style="width: 100%; padding: 14px; background: #ff6b6b; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600; transition: background 0.2s;">Ver Todos los Favoritos</button>
                </div>
            `;

            this.dropdownFavoritos.innerHTML = contenidoDropdown;
        }
    }

    toggleDropdownFavoritos() {
        if (this.dropdownFavoritos) {
            const estaVisible = this.dropdownFavoritos.style.display === 'block';
            this.dropdownFavoritos.style.display = estaVisible ? 'none' : 'block';
        }
    }

    mostrarFeedbackFavorito(mensaje) {

        const feedback = document.createElement('div');
        feedback.textContent = mensaje;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ff6b6b;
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

    verFavoritos() {
     
        this.mostrarModalFavoritos();
    }

    mostrarModalFavoritos() {
 
        const modal = document.createElement('div');
        modal.className = 'favorites-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        `;

        let contenidoModal = `
            <div style="background: white; border-radius: 12px; width: 100%; max-width: 900px; max-height: 90vh; overflow-y: auto;">
                <div style="padding: 24px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #000; font-size: 24px; font-weight: 600;">Mis Favoritos</h2>
                    <button onclick="this.closest('.favorites-modal').remove()" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #666;">×</button>
                </div>
                <div style="padding: 24px;">
        `;

        if (this.favoritos.length === 0) {
            contenidoModal += `
                <div style="text-align: center; padding: 40px;">
                    <p style="color: #333; font-size: 18px; margin: 0 0 8px 0;">No tienes productos favoritos</p>
                    <p style="color: #666; font-size: 14px; margin: 0;">¡Agrega productos que te gusten!</p>
                </div>
            `;
        } else {
            contenidoModal += `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px;">`;

            this.favoritos.forEach(item => {
                contenidoModal += `
                    <div style="border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background: white;">
                        <img src="${item.imagen}" alt="${item.nombre}" style="width: 100%; height: 200px; object-fit: cover;">
                        <div style="padding: 16px;">
                            <h3 style="margin: 0 0 8px 0; color: #000; font-size: 16px; font-weight: 500;">${item.nombre}</h3>
                            <p style="margin: 0 0 16px 0; color: #000; font-size: 18px; font-weight: 600;">${this.formatearPrecio(item.precio)}</p>
                            <div style="display: flex; gap: 8px;">
                                <button onclick="favoritos.eliminarDeFavoritos('${item.id}'); this.closest('.favorites-modal').remove()" style="flex: 1; padding: 10px; background: #ff6b6b; color: white; border: none; border-radius: 4px; cursor: pointer;">Eliminar</button>
                                <button onclick="favoritos.agregarAlCarritoDesdeFavoritos('${item.id}');" style="flex: 1; padding: 10px; background: #2ed573; color: white; border: none; border-radius: 4px; cursor: pointer;">Al Carrito</button>
                            </div>
                        </div>
                    </div>
                `;
            });

            contenidoModal += `</div>`;
        }

        contenidoModal += `
                </div>
            </div>
        `;

        modal.innerHTML = contenidoModal;
        document.body.appendChild(modal);


        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    agregarAlCarritoDesdeFavoritos(idProducto) {
        const productoFavorito = this.favoritos.find(item => item.id === idProducto);
        if (productoFavorito && window.carrito) {
   
            const productoParaCarrito = {
                id: productoFavorito.id,
                name: productoFavorito.nombre,
                price: productoFavorito.precio,
                image: productoFavorito.imagen,
                quantity: 1
            };


            window.carrito.carrito.push(productoParaCarrito);
            window.carrito.guardarCarritoEnStorage();
            window.carrito.actualizarVistaCarrito();

            this.mostrarFeedbackFavorito('¡Agregado al carrito! 🛒');
        }
    }

    cargarFavoritosDesdeStorage() {
        const favoritosGuardados = localStorage.getItem('favorites');
        if (favoritosGuardados) {
            try {
                this.favoritos = JSON.parse(favoritosGuardados);
            } catch (e) {
                console.error('Error al cargar los favoritos desde el almacenamiento:', e);
                this.favoritos = [];
            }
        }
    }

    guardarFavoritosEnStorage() {
        localStorage.setItem('favorites', JSON.stringify(this.favoritos));
    }


    limpiarFavoritos() {
        this.favoritos = [];
        this.guardarFavoritosEnStorage();
        this.actualizarVistaFavoritos();
    }


    obtenerContenidoFavoritos() {
        return [...this.favoritos];
    }
}


document.addEventListener('DOMContentLoaded', function() {

    window.favoritos = new SistemaFavoritos();
    console.log('Sistema de favoritos inicializado correctamente');
});


if (typeof module !== 'undefined' && module.exports) {
    module.exports = SistemaFavoritos;
}
