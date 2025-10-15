

document.addEventListener('DOMContentLoaded', function() {
    
    const menuLateral = document.getElementById('menu-lateral');
    const contenidoPrincipal = document.getElementById('contenido-principal');
    const enlacesMenu = document.querySelectorAll('.enlace-menu');
    const seccionesContenido = document.querySelectorAll('.seccion-contenido');
    const botonesGuardar = document.querySelectorAll('.boton-guardar');
    const botonesCancelar = document.querySelectorAll('.boton-cancelar');
    const interruptores = document.querySelectorAll('.interruptor input[type="checkbox"]');

 
    enlacesMenu.forEach(enlace => {
        enlace.addEventListener('click', function(e) {
            e.preventDefault();

            const targetId = this.getAttribute('href').substring(1);

           
            enlacesMenu.forEach(en => en.classList.remove('activo'));

            
            this.classList.add('activo');

            
            seccionesContenido.forEach(seccion => {
                seccion.classList.remove('activo');
            });

            
            const seccionTarget = document.getElementById(`seccion-${targetId}`);
            if (seccionTarget) {
                seccionTarget.classList.add('activo');
            }

            
            if (window.innerWidth <= 1024) {
                menuLateral.classList.remove('abierto');
            }
        });
    });

    
    botonesGuardar.forEach(boton => {
        boton.addEventListener('click', function() {
            
            mostrarMensaje('Cambios guardados correctamente', 'exito');

            
            console.log('Guardando cambios...');
        });
    });

   
    botonesCancelar.forEach(boton => {
        boton.addEventListener('click', function() {
            
            resetearFormulario();
        });
    });

  
    interruptores.forEach(interruptor => {
        interruptor.addEventListener('change', function() {
            const preferencia = this.id;
            const estado = this.checked;

            console.log(`Preferencia ${preferencia}: ${estado ? 'activada' : 'desactivada'}`);

            const etiqueta = this.closest('.opcion-preferencia').querySelector('.etiqueta');
            if (etiqueta) {
                etiqueta.style.color = estado ? 'var(--color-primario)' : 'var(--color-texto)';
            }
        });
    });

   
    const filtroEstado = document.getElementById('filtro-estado');
    const filtroDesde = document.getElementById('filtro-desde');
    const filtroHasta = document.getElementById('filtro-hasta');

    if (filtroEstado) {
        filtroEstado.addEventListener('change', filtrarPedidos);
    }

    if (filtroDesde) {
        filtroDesde.addEventListener('change', filtrarPedidos);
    }

    if (filtroHasta) {
        filtroHasta.addEventListener('change', filtrarPedidos);
    }

 
    const botonesEditarDireccion = document.querySelectorAll('.boton-editar');
    botonesEditarDireccion.forEach(boton => {
        boton.addEventListener('click', function() {
            const direccionId = this.id.split('-')[2];
            editarDireccion(direccionId);
        });
    });

    const botonAgregarDireccion = document.getElementById('agregar-direccion');
    if (botonAgregarDireccion) {
        botonAgregarDireccion.addEventListener('click', function() {
            agregarDireccion();
        });
    }

    
    const botonesEliminarFavorito = document.querySelectorAll('.boton-eliminar-favorito');
    botonesEliminarFavorito.forEach(boton => {
        boton.addEventListener('click', function(e) {
            e.stopPropagation();
            const tarjetaFavorito = this.closest('.tarjeta-favorito');
            eliminarFavorito(tarjetaFavorito);
        });
    });

    
    const enlaceCerrarSesion = document.getElementById('enlace-cerrar-sesion');
    if (enlaceCerrarSesion) {
        enlaceCerrarSesion.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
              
                console.log('Cerrando sesión...');
                window.location.href = '../html/login.html';
            }
        });
    }

    
    const botonMenuMovil = document.createElement('button');
    botonMenuMovil.className = 'boton-menu-movil';
    botonMenuMovil.innerHTML = '<i class="fas fa-bars"></i>';
    botonMenuMovil.addEventListener('click', function() {
        menuLateral.classList.toggle('abierto');
    });


    document.body.appendChild(botonMenuMovil);

   
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 1024 &&
            !menuLateral.contains(e.target) &&
            !botonMenuMovil.contains(e.target)) {
            menuLateral.classList.remove('abierto');
        }
    });

   
    function mostrarMensaje(mensaje, tipo = 'info') {
       
        const mensajesAnteriores = document.querySelectorAll('.mensaje-temporal');
        mensajesAnteriores.forEach(msg => msg.remove());

        
        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = `mensaje-temporal mensaje-${tipo}`;
        mensajeDiv.textContent = mensaje;

    
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 9999;
            animation: slideIn 0.3s ease;
            ${tipo === 'exito' ? 'background: linear-gradient(135deg, var(--color-primario), #45a049);' :
              tipo === 'error' ? 'background: linear-gradient(135deg, #f44336, #d32f2f);' :
              'background: linear-gradient(135deg, #2196F3, #1976D2);'}
        `;

    
        if (!document.querySelector('#animaciones-mensajes')) {
            const style = document.createElement('style');
            style.id = 'animaciones-mensajes';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(mensajeDiv);

    
        setTimeout(() => {
            mensajeDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (mensajeDiv.parentNode) {
                    mensajeDiv.remove();
                }
            }, 300);
        }, 3000);
    }

    function resetearFormulario() {
        const camposFormulario = document.querySelectorAll('.campo-formulario');
        camposFormulario.forEach(campo => {
          
            console.log('Reseteando campo:', campo.id);
        });

        mostrarMensaje('Cambios cancelados', 'info');
    }

    function filtrarPedidos() {
        const estado = filtroEstado.value;
        const desde = filtroDesde.value;
        const hasta = filtroHasta.value;

        console.log('Filtrando pedidos:', { estado, desde, hasta });

        mostrarMensaje('Filtros aplicados', 'info');
    }

    function editarDireccion(direccionId) {
        console.log('Editando dirección:', direccionId);
        mostrarMensaje('Función de editar dirección - pendiente de implementar', 'info');
        
    }

    function agregarDireccion() {
        console.log('Agregando nueva dirección');
        mostrarMensaje('Función de agregar dirección - pendiente de implementar', 'info');
       
    }

    function eliminarFavorito(tarjetaFavorito) {
        if (confirm('¿Estás seguro de que deseas eliminar este producto de favoritos?')) {
            tarjetaFavorito.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                tarjetaFavorito.remove();
            }, 300);

            mostrarMensaje('Producto eliminado de favoritos', 'exito');
        }
    }

    
    const avatarUsuario = document.getElementById('avatar-usuario');
    if (avatarUsuario) {
        avatarUsuario.addEventListener('click', function() {
          
            console.log('Cambiando avatar...');
            mostrarMensaje('Función de cambiar avatar - pendiente de implementar', 'info');
        });
    }

   
    const camposRequeridos = document.querySelectorAll('.campo-formulario[required]');
    camposRequeridos.forEach(campo => {
        campo.addEventListener('blur', function() {
            validarCampo(this);
        });

        campo.addEventListener('input', function() {
            
            this.classList.remove('error');
            const errorMsg = this.parentNode.querySelector('.mensaje-error');
            if (errorMsg) {
                errorMsg.remove();
            }
        });
    });

    function validarCampo(campo) {
        const valor = campo.value.trim();

        if (campo.hasAttribute('required') && !valor) {
            mostrarErrorCampo(campo, 'Este campo es requerido');
            return false;
        }

        if (campo.type === 'email' && valor) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(valor)) {
                mostrarErrorCampo(campo, 'Ingresa un email válido');
                return false;
            }
        }

        return true;
    }

    function mostrarErrorCampo(campo, mensaje) {
        campo.classList.add('error');

        
        const errorAnterior = campo.parentNode.querySelector('.mensaje-error');
        if (errorAnterior) {
            errorAnterior.remove();
        }

       
        const errorDiv = document.createElement('div');
        errorDiv.className = 'mensaje-error';
        errorDiv.textContent = mensaje;
        errorDiv.style.cssText = `
            color: #f44336;
            font-size: 0.85em;
            margin-top: 5px;
        `;

        campo.parentNode.appendChild(errorDiv);
    }

    
    inicializarTooltips();

    function inicializarTooltips() {
        const elementosConTooltip = document.querySelectorAll('[data-tooltip]');
        elementosConTooltip.forEach(elemento => {
            elemento.addEventListener('mouseenter', function() {
                mostrarTooltip(this, this.getAttribute('data-tooltip'));
            });

            elemento.addEventListener('mouseleave', function() {
                ocultarTooltip();
            });
        });
    }

    function mostrarTooltip(elemento, texto) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = texto;
        tooltip.style.cssText = `
            position: absolute;
            background: var(--color-texto);
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 0.85em;
            white-space: nowrap;
            z-index: 10000;
            pointer-events: none;
        `;

        document.body.appendChild(tooltip);

        const rect = elemento.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
    }

    function ocultarTooltip() {
        const tooltip = document.querySelector('.tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }

  
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            menuLateral.classList.remove('abierto');
        }
    });

   
    console.log('Perfil de usuario inicializado correctamente');
    mostrarMensaje('Bienvenido a tu perfil, María', 'exito');
});
