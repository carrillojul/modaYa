
class SistemaAutenticacion {
    constructor() {
        this.mensajesError = {
            'email-requerido': 'El correo electrónico es requerido',
            'email-invalido': 'Ingresa un correo electrónico válido',
            'contrasena-requerida': 'La contraseña es requerida',
            'contrasena-corta': 'La contraseña debe tener al menos 8 caracteres',
            'contrasena-debil': 'La contraseña es muy débil',
            'contrasenas-no-coinciden': 'Las contraseñas no coinciden',
            'nombre-requerido': 'El nombre completo es requerido',
            'terminos-requeridos': 'Debes aceptar los términos y condiciones',
            'login-fallido': 'Credenciales incorrectas. Verifica tu email y contraseña.',
            'registro-exitoso': '¡Cuenta creada exitosamente! Redirigiendo al inicio de sesión...',
            'login-exitoso': '¡Inicio de sesión exitoso! Bienvenido a ModaYa.',
            'login-admin-exitoso': '¡Inicio de sesión como administrador exitoso!'
        };

        this.init();
    }

    init() {
        this.configurarEventListeners();
        this.configurarValidacionTiempoReal();
    }

    configurarEventListeners() {

        const botonUsuarioNormal = document.getElementById('boton-usuario-normal');
        if (botonUsuarioNormal) {
            botonUsuarioNormal.addEventListener('click', () => this.cambiarTipoLogin('usuario'));
        }

        const botonAdministrador = document.getElementById('boton-administrador');
        if (botonAdministrador) {
            botonAdministrador.addEventListener('click', () => this.cambiarTipoLogin('admin'));
        }

        const formularioLoginUsuario = document.getElementById('formulario-login-usuario');
        if (formularioLoginUsuario) {
            formularioLoginUsuario.addEventListener('submit', (e) => this.manejarLoginUsuario(e));
        }

        const formularioLoginAdmin = document.getElementById('formulario-login-admin');
        if (formularioLoginAdmin) {
            formularioLoginAdmin.addEventListener('submit', (e) => this.manejarLoginAdmin(e));
        }

   
        const formularioRegistro = document.getElementById('formulario-registro');
        if (formularioRegistro) {
            formularioRegistro.addEventListener('submit', (e) => this.manejarRegistro(e));
        }

        const botonIrRegistro = document.getElementById('boton-ir-registro');
        if (botonIrRegistro) {
            botonIrRegistro.addEventListener('click', () => this.navegarARegistro());
        }

        const botonIrLogin = document.getElementById('boton-ir-login');
        if (botonIrLogin) {
            botonIrLogin.addEventListener('click', () => this.navegarALogin());
        }
    }

    configurarValidacionTiempoReal() {
        
        const contrasenaRegistro = document.getElementById('contrasena-registro');
        if (contrasenaRegistro) {
            contrasenaRegistro.addEventListener('input', () => this.validarFuerzaContrasena());
        }

        
        const confirmarContrasena = document.getElementById('confirmar-contrasena');
        if (confirmarContrasena) {
            confirmarContrasena.addEventListener('input', () => this.validarConfirmacionContrasena());
        }
    }

    cambiarTipoLogin(tipo) {
        
        const botonUsuario = document.getElementById('boton-usuario-normal');
        const botonAdmin = document.getElementById('boton-administrador');

      
        const formularioUsuario = document.getElementById('formulario-login-usuario');
        const formularioAdmin = document.getElementById('formulario-login-admin');

        if (tipo === 'usuario') {
           
            botonUsuario.classList.add('activo');
            botonAdmin.classList.remove('activo');

            formularioUsuario.classList.add('activo');
            formularioAdmin.classList.remove('activo');

            
            this.limpiarMensajes();
        } else {
        
            botonAdmin.classList.add('activo');
            botonUsuario.classList.remove('activo');

            formularioAdmin.classList.add('activo');
            formularioUsuario.classList.remove('activo');

           
            this.limpiarMensajes();
        }
    }

    async manejarLoginUsuario(e) {
        e.preventDefault();

       
        this.mostrarLoading('boton-iniciar-sesion-usuario', 'Iniciando sesión...');

        try {
            
            await new Promise(resolve => setTimeout(resolve, 500));

            this.mostrarMensaje('exito', this.mensajesError['login-exitoso']);

            setTimeout(() => {
                window.location.href = '../html/perfil-usuario.html';
            }, 1000);
        } catch (error) {
            this.mostrarMensaje('error', error.message);
        } finally {
            this.ocultarLoading('boton-iniciar-sesion-usuario', 'Iniciar Sesión como Usuario');
        }
    }

    async manejarLoginAdmin(e) {
        e.preventDefault();

       
        this.mostrarLoading('boton-iniciar-sesion-admin', 'Verificando acceso...');

        try {
            
            await new Promise(resolve => setTimeout(resolve, 500));

            this.mostrarMensaje('exito', this.mensajesError['login-admin-exitoso']);

           
            setTimeout(() => {
                window.location.href = '../html/perfil-administrador.html';
            }, 1000);
        } catch (error) {
            this.mostrarMensaje('error', error.message);
        } finally {
            this.ocultarLoading('boton-iniciar-sesion-admin', 'Acceder como Administrador');
        }
    }

    async manejarLogin(e) {
        e.preventDefault();

        const email = document.getElementById('correo-electronico').value;
        const contrasena = document.getElementById('contrasena').value;
        const esAdmin = document.getElementById('modo-admin').checked;

      
        if (!this.validarLogin(email, contrasena)) {
            return;
        }

       
        this.mostrarLoading('boton-iniciar-sesion', 'Iniciando sesión...');

        try {
            
            await this.simularAutenticacion(email, contrasena, esAdmin);

            if (esAdmin) {
                this.mostrarMensaje('exito', this.mensajesError['login-admin-exitoso']);
               
                setTimeout(() => {
                    window.location.href = '../html/perfil-administrador.html';
                }, 1000);
            } else {
                this.mostrarMensaje('exito', this.mensajesError['login-exitoso']);
                
                setTimeout(() => {
                    window.location.href = '../html/perfil-usuario.html';
                }, 1000);
            }
        } catch (error) {
            this.mostrarMensaje('error', error.message);
        } finally {
            this.ocultarLoading('boton-iniciar-sesion', 'Iniciar Sesión');
        }
    }

    async manejarRegistro(e) {
        e.preventDefault();

        const nombre = document.getElementById('nombre-completo').value;
        const email = document.getElementById('correo-registro').value;
        const contrasena = document.getElementById('contrasena-registro').value;
        const confirmarContrasena = document.getElementById('confirmar-contrasena').value;
        const aceptarTerminos = document.getElementById('aceptar-terminos').checked;

       
        if (!this.validarRegistro(nombre, email, contrasena, confirmarContrasena, aceptarTerminos)) {
            return;
        }

        this.mostrarLoading('boton-registrarse', 'Creando cuenta...');

        try {
            
            await this.simularRegistroUsuario(nombre, email, contrasena);

            this.mostrarMensaje('exito', this.mensajesError['registro-exitoso']);

            
            setTimeout(() => {
                this.navegarALogin();
            }, 3000);
        } catch (error) {
            this.mostrarMensaje('error', error.message);
        } finally {
            this.ocultarLoading('boton-registrarse', 'Crear Cuenta');
        }
    }

    validarLogin(email, contrasena) {
        this.limpiarMensajes();

        if (!email) {
            this.mostrarMensaje('error', this.mensajesError['email-requerido']);
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarMensaje('error', this.mensajesError['email-invalido']);
            return false;
        }

        if (!contrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-requerida']);
            return false;
        }

        return true;
    }

    validarLoginUsuario(email, contrasena) {
        this.limpiarMensajes();

        if (!email) {
            this.mostrarMensaje('error', this.mensajesError['email-requerido']);
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarMensaje('error', this.mensajesError['email-invalido']);
            return false;
        }

        if (!contrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-requerida']);
            return false;
        }

        return true;
    }

    validarLoginAdmin(email, contrasena, codigo) {
        this.limpiarMensajes();

        if (!email) {
            this.mostrarMensaje('error', 'El correo de administrador es requerido');
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarMensaje('error', this.mensajesError['email-invalido']);
            return false;
        }

        if (!contrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-requerida']);
            return false;
        }

        if (!codigo) {
            this.mostrarMensaje('error', 'El código de seguridad es requerido');
            return false;
        }

        if (codigo.length < 4) {
            this.mostrarMensaje('error', 'El código de seguridad debe tener al menos 4 caracteres');
            return false;
        }

        return true;
    }

    validarRegistro(nombre, email, contrasena, confirmarContrasena, aceptarTerminos) {
        this.limpiarMensajes();

        if (!nombre.trim()) {
            this.mostrarMensaje('error', this.mensajesError['nombre-requerido']);
            return false;
        }

        if (!email) {
            this.mostrarMensaje('error', this.mensajesError['email-requerido']);
            return false;
        }

        if (!this.validarEmail(email)) {
            this.mostrarMensaje('error', this.mensajesError['email-invalido']);
            return false;
        }

        if (!contrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-requerida']);
            return false;
        }

        if (contrasena.length < 8) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-corta']);
            return false;
        }

        if (!confirmarContrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasena-requerida']);
            return false;
        }

        if (contrasena !== confirmarContrasena) {
            this.mostrarMensaje('error', this.mensajesError['contrasenas-no-coinciden']);
            return false;
        }

        if (!aceptarTerminos) {
            this.mostrarMensaje('error', this.mensajesError['terminos-requeridos']);
            return false;
        }

        return true;
    }

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    validarFuerzaContrasena() {
        const contrasena = document.getElementById('contrasena-registro').value;
        const indicador = document.getElementById('indicador-fuerza');

        if (!contrasena) {
            indicador.style.display = 'none';
            return;
        }

        let fuerza = 0;
        let mensaje = '';

        // Criterios de fuerza
        if (contrasena.length >= 8) fuerza++;
        if (/[A-Z]/.test(contrasena)) fuerza++;
        if (/[a-z]/.test(contrasena)) fuerza++;
        if (/[0-9]/.test(contrasena)) fuerza++;
        if (/[^A-Za-z0-9]/.test(contrasena)) fuerza++;

        switch (fuerza) {
            case 0:
            case 1:
                mensaje = 'Contraseña muy débil';
                indicador.className = 'indicador-fuerza fuerza-debil';
                break;
            case 2:
            case 3:
                mensaje = 'Contraseña media';
                indicador.className = 'indicador-fuerza fuerza-media';
                break;
            case 4:
            case 5:
                mensaje = 'Contraseña fuerte';
                indicador.className = 'indicador-fuerza fuerza-fuerte';
                break;
        }

        indicador.textContent = mensaje;
        indicador.style.display = 'block';
    }

    validarConfirmacionContrasena() {
        const contrasena = document.getElementById('contrasena-registro').value;
        const confirmar = document.getElementById('confirmar-contrasena').value;

        if (confirmar && contrasena !== confirmar) {
            this.mostrarMensaje('error', this.mensajesError['contrasenas-no-coinciden']);
        } else {
            this.limpiarMensajes();
        }
    }

    manejarToggleAdmin(e) {
        const toggle = e.target;
        const label = toggle.nextElementSibling;

        if (toggle.checked) {
            label.textContent = 'Iniciando sesión como Administrador';
            this.mostrarMensaje('exito', 'Modo administrador activado. Se redirigirá al panel de administración.');
        } else {
            label.textContent = 'Iniciar sesión como Administrador';
            this.limpiarMensajes();
        }
    }

    async simularAutenticacionUsuario(email, contrasena) {
    
        await new Promise(resolve => setTimeout(resolve, 1500));

      
        const usuariosValidos = {
            'usuario@modaya.com': { contrasena: 'usuario123', esAdmin: false },
            'cliente@modaya.com': { contrasena: 'cliente123', esAdmin: false },
            'test@modaya.com': { contrasena: 'test123', esAdmin: false }
        };

        const usuario = usuariosValidos[email];

        if (!usuario) {
            throw new Error(this.mensajesError['login-fallido']);
        }

        if (usuario.contrasena !== contrasena) {
            throw new Error(this.mensajesError['login-fallido']);
        }

       
        localStorage.setItem('usuario', JSON.stringify({
            email: email,
            esAdmin: false,
            nombre: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1)
        }));
    }

    async simularAutenticacionAdmin(email, contrasena, codigo) {
       
        await new Promise(resolve => setTimeout(resolve, 2000));

    
        const adminsValidos = {
            'admin@modaya.com': { contrasena: 'admin123', codigo: '1234', esAdmin: true },
            'gerente@modaya.com': { contrasena: 'gerente123', codigo: '5678', esAdmin: true },
            'superadmin@modaya.com': { contrasena: 'super123', codigo: '9999', esAdmin: true }
        };

        const admin = adminsValidos[email];

        if (!admin) {
            throw new Error('Credenciales de administrador incorrectas');
        }

        if (admin.contrasena !== contrasena) {
            throw new Error('Contraseña de administrador incorrecta');
        }

        if (admin.codigo !== codigo) {
            throw new Error('Código de seguridad incorrecto');
        }

        
        localStorage.setItem('usuario', JSON.stringify({
            email: email,
            esAdmin: true,
            nombre: 'Administrador',
            nivelAcceso: 'admin'
        }));
    }

    async simularAutenticacion(email, contrasena, esAdmin) {
       
        await new Promise(resolve => setTimeout(resolve, 1500));

   
        const usuariosValidos = {
            'admin@modaya.com': { contrasena: 'admin123', esAdmin: true },
            'usuario@modaya.com': { contrasena: 'usuario123', esAdmin: false }
        };

        const usuario = usuariosValidos[email];

        if (!usuario) {
            throw new Error(this.mensajesError['login-fallido']);
        }

        if (usuario.contrasena !== contrasena) {
            throw new Error(this.mensajesError['login-fallido']);
        }

        if (esAdmin && !usuario.esAdmin) {
            throw new Error('No tienes permisos de administrador');
        }

       
        localStorage.setItem('usuario', JSON.stringify({
            email: email,
            esAdmin: esAdmin && usuario.esAdmin,
            nombre: email === 'admin@modaya.com' ? 'Administrador' : 'Usuario'
        }));
    }

    async simularRegistroUsuario(nombre, email, contrasena) {
   
        await new Promise(resolve => setTimeout(resolve, 2000));

        
        console.log('Usuario registrado:', { nombre, email, contrasena });

        
        localStorage.setItem('usuarioRegistrado', JSON.stringify({
            nombre,
            email,
            fechaRegistro: new Date().toISOString()
        }));
    }

    navegarARegistro() {
        window.location.href = '../html/registro.html';
    }

    navegarALogin() {
        window.location.href = '../html/login.html';
    }

    mostrarMensaje(tipo, mensaje) {
        const contenedorMensaje = document.getElementById(`mensaje-${tipo}`);
        if (contenedorMensaje) {
            contenedorMensaje.textContent = mensaje;
            contenedorMensaje.style.display = 'block';

           
            setTimeout(() => {
                contenedorMensaje.style.display = 'none';
            }, 5000);
        }
    }

    limpiarMensajes() {
        const mensajes = document.querySelectorAll('.mensaje-error, .mensaje-exito');
        mensajes.forEach(mensaje => {
            mensaje.style.display = 'none';
        });
    }

    mostrarLoading(botonId, texto) {
        const boton = document.getElementById(botonId);
        if (boton) {
            boton.disabled = true;
            boton.textContent = texto;
            boton.style.opacity = '0.7';
        }
    }

    ocultarLoading(botonId, textoOriginal) {
        const boton = document.getElementById(botonId);
        if (boton) {
            boton.disabled = false;
            boton.textContent = textoOriginal;
            boton.style.opacity = '1';
        }
    }
}


document.addEventListener('DOMContentLoaded', () => {
    new SistemaAutenticacion();
});


document.addEventListener('DOMContentLoaded', () => {
    
    const campos = document.querySelectorAll('.campo-entrada');
    campos.forEach(campo => {
        campo.addEventListener('focus', function() {
            this.parentElement.classList.add('campo-enfocado');
        });

        campo.addEventListener('blur', function() {
            this.parentElement.classList.remove('campo-enfocado');
        });
    });

    const togglesContrasena = document.querySelectorAll('.toggle-contrasena');
    togglesContrasena.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const campo = this.previousElementSibling;
            if (campo.type === 'password') {
                campo.type = 'text';
                this.textContent = '';
            } else {
                campo.type = 'password';
                this.textContent = '';
            }
        });
    });
});
