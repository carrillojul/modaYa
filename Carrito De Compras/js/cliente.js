/**
 * Clase base Cliente que representa un cliente estándar de la tienda.
 * Maneja registro, inicio de sesión, modificación de datos y persistencia en localStorage.
 * Esta clase puede ser extendida para tipos especiales de clientes (ej. premium).
 */
class Cliente {
  /**
   * Constructor para crear un cliente.
   * @param {string} nombre - Nombre del cliente.
   * @param {string} correo - Correo electrónico del cliente.
   * @param {string} direccionEnvio - Dirección de envío (opcional).
   * @param {string} usuario - Nombre de usuario.
   * @param {string} contraseña - Contraseña del cliente.
   */
  constructor(nombre, correo, direccionEnvio = '', usuario, contraseña) {
    this.nombre = nombre;
    this.correo = correo;
    this.direccionEnvio = direccionEnvio;
    this.usuario = usuario;
    this.contraseña = contraseña;
  }

  /**
   * Registra al cliente en el sistema, verificando que no exista ya.
   * @throws {Error} Si el correo o usuario ya están registrados.
   */
  registrar() {
    if (!window.clientes) {
      window.clientes = [];
    }
    // Verificar si ya existe
    const existe = window.clientes.find(c => c.correo === this.correo || c.usuario === this.usuario);
    if (existe) {
      throw new Error('Usuario o correo ya registrado');
    }
    window.clientes.push(this);
    Cliente.guardarClientes();
  }

  /**
   * Método estático para iniciar sesión con correo y contraseña.
   * @param {string} correo - Correo del cliente.
   * @param {string} contraseña - Contraseña del cliente.
   * @returns {Cliente} El cliente autenticado.
   * @throws {Error} Si las credenciales son incorrectas.
   */
  static iniciarSesion(correo, contraseña) {
    if (!window.clientes) {
      window.clientes = [];
    }
    const cliente = window.clientes.find(c => c.correo === correo && c.contraseña === contraseña);
    if (cliente) {
      window.clienteActual = cliente;
      this.guardarClienteActual();
      return cliente;
    }
    throw new Error('Contraseña o correo incorrectos');
  }

  /**
   * Modifica los datos del cliente.
   * @param {Object} nuevosDatos - Objeto con los nuevos datos (nombre, correo, etc.).
   */
  modificarDatos(nuevosDatos) {
    if (nuevosDatos.nombre) this.nombre = nuevosDatos.nombre;
    if (nuevosDatos.correo) this.correo = nuevosDatos.correo;
    if (nuevosDatos.direccionEnvio) this.direccionEnvio = nuevosDatos.direccionEnvio;
    if (nuevosDatos.usuario) this.usuario = nuevosDatos.usuario;
    if (nuevosDatos.contraseña) this.contraseña = nuevosDatos.contraseña;

    // Update the corresponding object in window.clientes
    const index = window.clientes.findIndex(c => c.correo === this.correo);
    if (index !== -1) {
      window.clientes[index].nombre = this.nombre;
      window.clientes[index].correo = this.correo;
      window.clientes[index].direccionEnvio = this.direccionEnvio;
      window.clientes[index].usuario = this.usuario;
      window.clientes[index].contraseña = this.contraseña;
    }

    Cliente.guardarClientes();
    Cliente.guardarClienteActual();
  }

  /**
   * Calcula el descuento aplicable al cliente (base: 0%).
   * Este método puede ser sobrescrito (polimorfismo) por subclases para ofrecer descuentos.
   * @param {number} total - Total de la compra.
   * @returns {number} Descuento en pesos.
   */
  calcularDescuento(total) {
    return 0; // Sin descuento para cliente estándar
  }

  /**
   * Método estático para cargar clientes desde localStorage.
   */
  static cargarClientes() {
    const guardados = localStorage.getItem('clientes');
    if (guardados) {
      const datos = JSON.parse(guardados);
      window.clientes = datos.map(d => {
        // Para simplificar, asumimos todos son Cliente base; en producción, verificar tipo
        return new Cliente(d.nombre, d.correo, d.direccionEnvio, d.usuario, d.contraseña);
      });
    } else {
      window.clientes = [];
    }
  }

  /**
   * Método estático para guardar clientes en localStorage.
   */
  static guardarClientes() {
    localStorage.setItem('clientes', JSON.stringify(window.clientes));
  }



  /**
   * Método estático para cargar el cliente actual desde localStorage.
   */
  static cargarClienteActual() {
    const guardado = localStorage.getItem('clienteActual');
    if (guardado) {
      const d = JSON.parse(guardado);
      // Recreate Cliente or ClientePremium instance based on saved data
      if (d.nivel !== undefined) {
        window.clienteActual = new ClientePremium(d.nombre, d.correo, d.direccionEnvio, d.usuario, d.contraseña, d.nivel);
      } else {
        window.clienteActual = new Cliente(d.nombre, d.correo, d.direccionEnvio, d.usuario, d.contraseña);
      }
    }
  }

  /**
   * Método estático para guardar el cliente actual en localStorage.
   */
  static guardarClienteActual() {
    if (window.clienteActual) {
      localStorage.setItem('clienteActual', JSON.stringify(window.clienteActual));
    } else {
      localStorage.removeItem('clienteActual');
    }
  }
}

/**
 * Clase ClientePremium que hereda de Cliente.
 * Representa un cliente premium con beneficios adicionales como descuentos.
 * Ejemplo de herencia y polimorfismo: sobrescribe calcularDescuento para aplicar un 10% de descuento.
 */
class ClientePremium extends Cliente {
  /**
   * Constructor para crear un cliente premium.
   * @param {string} nombre
   * @param {string} correo
   * @param {string} direccionEnvio
   * @param {string} usuario
   * @param {string} contraseña
   * @param {number} nivel - Nivel de premium (ej. 1, 2).
   */
  constructor(nombre, correo, direccionEnvio = '', usuario, contraseña, nivel = 1) {
    super(nombre, correo, direccionEnvio, usuario, contraseña);
    this.nivel = nivel; // Nivel de membresía premium
  }

  /**
   * Sobrescribe calcularDescuento para aplicar un descuento del 10% para premium.
   * @param {number} total - Total de la compra.
   * @returns {number} Descuento calculado.
   */
  calcularDescuento(total) {
    return total * 0.1; // 10% de descuento
  }

  /**
   * Método adicional para clientes premium: acceso a envíos gratuitos.
   * @returns {boolean} Siempre true para premium.
   */
  tieneEnvioGratuito() {
    return true;
  }
}



window.Cliente = Cliente;
window.ClientePremium = ClientePremium;

/**
 * Inicializa el localStorage con clientes de ejemplo si no existen.
 */
function inicializarClientesEjemplo() {
  if (!localStorage.getItem('clientes')) {
    const clientesEjemplo = [
      new Cliente('Juan Perez', 'juan@test.com', 'Calle 123', 'juanp', '123456'),
      new Cliente('Maria Gomez', 'maria@example.com', 'Avenida 456', 'mariag', 'password2'),
      new ClientePremium('Carlos Ruiz', 'carlos@example.com', 'Carrera 789', 'carlosr', 'password3', 2),
    ];
    localStorage.setItem('clientes', JSON.stringify(clientesEjemplo));
  }
}

// Inicializar clientes de ejemplo si es necesario
inicializarClientesEjemplo();

Cliente.cargarClientes();
Cliente.cargarClienteActual();
