/**
 * Clase base Autenticacion que maneja la autenticación de usuarios.
 * Incluye inicio de sesión, registro, actualización de perfil y navegación.
 * Puede ser extendida para diferentes métodos de autenticación (polimorfismo).
 */
class Autenticacion {
  /**
   * Constructor para crear una instancia de autenticación.
   */
  constructor() {
    this.formularioInicioSesion = document.getElementById('formulario-inicio-sesion');
    this.formularioRegistro = document.getElementById('formulario-registro');
    this.formularioEditarPerfil = document.getElementById('formulario-editar-perfil');
    this.enlaceCerrarSesion = document.getElementById('enlace-cerrar-sesion');
    this.enlaceInicioSesion = document.getElementById('enlace-inicio-sesion');
    this.enlaceRegistro = document.getElementById('enlace-registro');
    this.enlaceInicioSesionDesdeRegistro = document.getElementById('enlace-inicio-sesion-desde-registro');
    this.enlaceRegistroDesdeLogin = document.getElementById('enlace-registro-desde-login');
  }

  /**
   * Inicializa la autenticación, cargando clientes y configurando event listeners.
   */
  inicializar() {
    window.Cliente.cargarClientes();
    window.Cliente.cargarClienteActual();
    this.actualizarNavegacion();

    if (window.location.pathname.includes('login.html') && window.clienteActual) {
      window.location.href = 'index.html';
    }
    if (window.location.pathname.includes('register.html') && window.clienteActual) {
      window.location.href = 'index.html';
    }
    if (window.location.pathname.includes('perfil.html') && !window.clienteActual) {
      window.location.href = 'login.html';
    }
    if (window.location.pathname.includes('perfil.html') && window.clienteActual) {
      this.prellenarFormularioPerfil();
    }

    if (this.formularioInicioSesion) {
      this.formularioInicioSesion.addEventListener('submit', (event) => this.manejarInicioSesion(event));
    }

    if (this.formularioRegistro) {
      this.formularioRegistro.addEventListener('submit', (event) => this.manejarRegistro(event));
    }

    if (this.formularioEditarPerfil) {
      this.formularioEditarPerfil.addEventListener('submit', (event) => this.manejarActualizarPerfil(event));
    }

    if (this.enlaceCerrarSesion) {
      this.enlaceCerrarSesion.addEventListener('click', (event) => {
        event.preventDefault();
        this.cerrarSesion();
      });
    }

    if (this.enlaceInicioSesion) {
      this.enlaceInicioSesion.href = 'login.html';
    }

    if (this.enlaceRegistro) {
      this.enlaceRegistro.href = 'register.html';
    }

    if (this.enlaceInicioSesionDesdeRegistro) {
      this.enlaceInicioSesionDesdeRegistro.href = 'login.html';
    }

    if (this.enlaceRegistroDesdeLogin) {
      this.enlaceRegistroDesdeLogin.href = 'register.html';
    }
  }

  /**
   * Maneja el inicio de sesión.
   * Método base que puede ser sobrescrito por subclases.
   * @param {Event} event - Evento de submit.
   */
  manejarInicioSesion(event) {
    event.preventDefault();

    const email = document.getElementById('email-inicio-sesion').value.trim();
    const contrasena = document.getElementById('contrasena-inicio-sesion').value;

    if (!email || !contrasena) {
      showNotification('Por favor, ingresa email y contraseña.', 'error');
      return;
    }

    try {
      const cliente = window.Cliente.iniciarSesion(email, contrasena);
      showNotification(`Bienvenido, ${cliente.nombre}! Redirigiendo a la tienda.`, 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } catch (error) {
      showNotification('Contraseña o correo incorrectos', 'error');
    }
  }

  /**
   * Maneja el registro de nuevos usuarios.
   * Método base que puede ser sobrescrito por subclases.
   * @param {Event} event - Evento de submit.
   */
  manejarRegistro(event) {
    event.preventDefault();

    const nombre = document.getElementById('nombre-registro').value.trim();
    const email = document.getElementById('email-registro').value.trim();
    const contrasena = document.getElementById('contrasena-registro').value;
    const confirmarContrasena = document.getElementById('confirmar-contrasena-registro').value;

    if (!nombre || !email || !contrasena || !confirmarContrasena) {
      showNotification('Por favor, completa todos los campos.', 'error');
      return;
    }

    if (contrasena !== confirmarContrasena) {
      showNotification('Las contraseñas no coinciden.', 'error');
      return;
    }

    try {
      const nuevoCliente = new window.Cliente(nombre, email, '', email, contrasena);
      nuevoCliente.registrar();
      showNotification('Registro exitoso. Redirigiendo al inicio de sesión.', 'success');
      window.location.href = 'login.html';
    } catch (error) {
      showNotification(error.message, 'error');
    }
  }

  /**
   * Maneja la actualización del perfil del usuario.
   * @param {Event} event - Evento de submit.
   */
  manejarActualizarPerfil(event) {
    event.preventDefault();

    const nombre = document.getElementById('nombre-editar').value.trim();
    const email = document.getElementById('email-editar').value.trim();
    const nuevaContrasena = document.getElementById('contrasena-editar').value;
    const confirmarContrasena = document.getElementById('confirmar-contrasena-editar').value;

    if (!nombre || !email) {
      showNotification('Por favor, completa nombre y email.', 'error');
      return;
    }

    if (nuevaContrasena && nuevaContrasena !== confirmarContrasena) {
      showNotification('Las nuevas contraseñas no coinciden.', 'error');
      return;
    }

    if (nuevaContrasena && nuevaContrasena.length < 6) {
      showNotification('La nueva contraseña debe tener al menos 6 caracteres.', 'error');
      return;
    }

    try {
      window.clienteActual.modificarDatos({ nombre, correo: email, contraseña: nuevaContrasena });
      showNotification('Perfil actualizado exitosamente. Redirigiendo a la tienda.', 'success');
      window.location.href = 'index.html';
    } catch (error) {
      showNotification(error.message, 'error');
    }
  }

  /**
   * Actualiza la navegación basada en el estado de autenticación.
   */
  actualizarNavegacion() {
    const liInicioSesion = document.getElementById('li-inicio-sesion');
    const perfilUsuario = document.getElementById('perfil-usuario');
    const nombreUsuario = document.getElementById('nombre-usuario');

    if (liInicioSesion && perfilUsuario && nombreUsuario) {
      if (window.clienteActual) {
        liInicioSesion.style.display = 'none';
        perfilUsuario.style.display = 'list-item';
        nombreUsuario.textContent = `Bienvenido, ${window.clienteActual.nombre}`;
      } else {
        liInicioSesion.style.display = 'list-item';
        perfilUsuario.style.display = 'none';
      }
    }
  }

  /**
   * Prellena el formulario de perfil con datos del usuario actual.
   */
  prellenarFormularioPerfil() {
    if (window.clienteActual) {
      document.getElementById('nombre-editar').value = window.clienteActual.nombre;
      document.getElementById('email-editar').value = window.clienteActual.correo;
    }
  }

  /**
   * Cierra la sesión del usuario actual.
   */
  cerrarSesion() {
    window.clienteActual = null;
    window.Cliente.guardarClienteActual();
    showNotification('Sesión cerrada.', 'info');
    window.location.href = 'index.html';
  }
}

/**
 * Clase AutenticacionEmail que hereda de Autenticacion.
 * Maneja autenticación basada en email y contraseña.
 */
class AutenticacionEmail extends Autenticacion {
  // Puede sobrescribir métodos si se necesita lógica específica para email
}

window.Autenticacion = Autenticacion;
window.AutenticacionEmail = AutenticacionEmail;

/**
 * Muestra una notificación al usuario.
 * @param {string} message - Mensaje a mostrar.
 * @param {string} type - Tipo de notificación ('info', 'success', 'error').
 */
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    ${message}
    <button class="close-btn">&times;</button>
  `;
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);
  const closeBtn = notification.querySelector('.close-btn');
  closeBtn.addEventListener('click', () => {
    notification.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  });
  setTimeout(() => {
    if (notification.parentNode) {
      notification.classList.remove('show');
      setTimeout(() => {
        if (notification.parentNode) {
          document.body.removeChild(notification);
        }
      }, 300);
    }
  }, 4000);
}
window.showNotification = showNotification;

const auth = new AutenticacionEmail();
auth.inicializar();
