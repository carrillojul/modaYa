class PaymentGateway {
    constructor() {
        this.currentStep = 1;
        this.cart = [];
        this.shippingInfo = {};
        this.paymentMethod = 'credit-card';
        this.orderNumber = null;
        this.init();
    }

    init() {
        this.loadCartFromStorage();
        this.setupEventListeners();
        this.updateCartDisplay();
        this.setupFormValidation();
        this.setupPaymentMethodSelection();
        this.setupCardInputFormatting();
    }

    loadCartFromStorage() {
        const savedCart = localStorage.getItem('shoppingCart');
        if (savedCart) {
            try {
                this.cart = JSON.parse(savedCart);
            } catch (e) {
                console.error('Error loading cart from storage:', e);
                this.cart = [];
            }
        }
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-primary') ||
                e.target.classList.contains('btn-secondary')) {
                e.preventDefault();
            }
        });

        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', (e) => {
                this.changePaymentMethod(e.target.value);
            });
        });
    }

    setupFormValidation() {
        const requiredFields = document.querySelectorAll('input[required], textarea[required]');

        requiredFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateField(field);
            });

            field.addEventListener('input', () => {
                this.clearFieldError(field);
            });
        });
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                this.formatCardNumber(e);
            });
        }

        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                this.formatExpiryDate(e);
            });
        }

        const cvv = document.getElementById('cvv');
        if (cvv) {
            cvv.addEventListener('input', (e) => {
                this.formatCVV(e);
            });
        }
    }

    setupPaymentMethodSelection() {
        const paymentMethods = document.querySelectorAll('.payment-method');
        paymentMethods.forEach(method => {
            method.addEventListener('click', () => {
                const radio = method.querySelector('input[type="radio"]');
                if (radio) {
                    radio.checked = true;
                    this.changePaymentMethod(radio.value);
                }
            });
        });
    }

    setupCardInputFormatting() {
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s+/g, '');
                if (value.length > 0) {
                    value = value.match(new RegExp('.{1,4}', 'g')).join(' ');
                }
                e.target.value = value;
            });
        }
        const expiryDate = document.getElementById('expiryDate');
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        switch (field.type) {
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Por favor ingresa un email válido';
                }
                break;
            case 'tel':
                if (value.length < 7) {
                    isValid = false;
                    errorMessage = 'Por favor ingresa un número de teléfono válido';
                }
                break;
            default:
                if (field.required && !value) {
                    isValid = false;
                    errorMessage = 'Este campo es requerido';
                }
        }

        if (isValid) {
            this.clearFieldError(field);
        } else {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    showFieldError(field, message) {
        this.clearFieldError(field);

        field.style.borderColor = '#e74c3c';
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #e74c3c;
            font-size: 12px;
            margin-top: 4px;
            display: block;
        `;

        field.parentNode.appendChild(errorDiv);
    }

    clearFieldError(field) {
        field.style.borderColor = '';
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }

    formatCardNumber(e) {
        let value = e.target.value.replace(/\s+/g, '');
        if (value.length > 0) {
            value = value.match(new RegExp('.{1,4}', 'g')).join(' ');
        }
        e.target.value = value;
    }

    formatExpiryDate(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    }

    formatCVV(e) {
        let value = e.target.value.replace(/\D/g, '');
        e.target.value = value.substring(0, 4);
    }

    changePaymentMethod(method) {
        this.paymentMethod = method;

        
        const creditCardForm = document.getElementById('creditCardForm');
        const bankTransferForm = document.getElementById('bankTransferForm');

        if (creditCardForm) creditCardForm.style.display = 'none';
        if (bankTransferForm) bankTransferForm.style.display = 'none';

        
        if (method === 'credit-card' && creditCardForm) {
            creditCardForm.style.display = 'block';
        } else if (method === 'transfer' && bankTransferForm) {
            bankTransferForm.style.display = 'block';
        }

        const paymentMethods = document.querySelectorAll('.payment-method');
        paymentMethods.forEach(methodDiv => {
            const isSelected = methodDiv.querySelector('input[type="radio"]:checked');
            if (isSelected) {
                methodDiv.classList.add('selected');
            } else {
                methodDiv.classList.remove('selected');
            }
        });
    }

    nextStep() {
        if (this.currentStep === 1) {
            if (this.validateShippingStep()) {
                this.currentStep = 2;
                this.showStep(2);
                this.updateCartDisplay();
            }
        }
    }

    previousStep() {
        if (this.currentStep === 2) {
            this.currentStep = 1;
            this.showStep(1);
        }
    }

    showStep(stepNumber) {
        
        const steps = document.querySelectorAll('.checkout-step');
        steps.forEach(step => step.classList.remove('active'));

        
        const currentStepElement = document.getElementById(
            stepNumber === 1 ? 'shippingStep' :
            stepNumber === 2 ? 'paymentStep' : 'confirmationStep'
        );
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }

        
        const stepIndicators = document.querySelectorAll('.step');
        stepIndicators.forEach((indicator, index) => {
            if (index + 1 === stepNumber) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });

        this.currentStep = stepNumber;
    }

    validateShippingStep() {
        const requiredFields = document.querySelectorAll('#shippingStep input[required], #shippingStep textarea[required]');
        let allValid = true;

        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                allValid = false;
            }
        });

        if (!allValid) {
            this.showNotification('Por favor completa todos los campos requeridos', 'error');
        }

        return allValid;
    }

    validatePaymentStep() {
        if (this.paymentMethod === 'credit-card') {
            const cardFields = document.querySelectorAll('#creditCardForm input[required]');
            let allValid = true;

            cardFields.forEach(field => {
                if (!this.validateField(field)) {
                    allValid = false;
                }
            });

            return allValid;
        } else if (this.paymentMethod === 'transfer') {
            
            return this.validateShippingStep();
        } else if (this.paymentMethod === 'cash') {
           
            return this.validateShippingStep();
        }

        return true;
    }

    updateCartDisplay() {
        const cartItemsContainer = document.getElementById('cartItems');
        const subtotalElement = document.getElementById('subtotal');
        const totalElement = document.getElementById('total');

        if (!cartItemsContainer || !subtotalElement || !totalElement) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Tu carrito está vacío</p>';
            return;
        }

        let subtotal = 0;
        let itemsHtml = '';

        this.cart.forEach(item => {
            const itemTotal = item.precio * item.cantidad;
            subtotal += itemTotal;

            itemsHtml += `
                <div class="cart-item">
                    <img src="${item.imagen}" alt="${item.nombre}">
                    <div class="item-details">
                        <h4>${item.nombre}</h4>
                        <p>Cantidad: ${item.cantidad}</p>
                        <p>Precio: ${this.formatPrice(item.precio)}</p>
                    </div>
                    <div class="item-total">
                        ${this.formatPrice(itemTotal)}
                    </div>
                </div>
            `;
        });

        cartItemsContainer.innerHTML = itemsHtml;

        const shipping = 15000; 
        const total = subtotal + shipping;

        subtotalElement.textContent = this.formatPrice(subtotal);
        document.getElementById('shipping').textContent = this.formatPrice(shipping);
        totalElement.textContent = this.formatPrice(total);
    }

    formatPrice(price) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price);
    }

    async processPayment() {
        if (!this.validatePaymentStep()) {
            this.showNotification('Por favor completa todos los campos requeridos', 'error');
            return;
        }

        
        this.showLoading(true);

        try {
           
            await this.simulatePaymentProcessing();

            
            this.orderNumber = this.generateOrderNumber();

            
            this.saveOrderInfo();

            
            this.showStep(3);
            this.updateConfirmationDisplay();

            
            this.clearCart();

        } catch (error) {
            console.error('Error procesando pago:', error);
            this.showNotification('Error procesando el pago. Por favor intenta de nuevo.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    simulatePaymentProcessing() {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
               
                if (Math.random() > 0.1) {
                    resolve();
                } else {
                    reject(new Error('Error de pago simulado'));
                }
            }, 2000);
        });
    }

    generateOrderNumber() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `MODA${timestamp}${random}`;
    }

    saveOrderInfo() {
        const orderInfo = {
            orderNumber: this.orderNumber,
            shippingInfo: this.getShippingInfo(),
            paymentMethod: this.paymentMethod,
            items: this.cart,
            total: this.getTotalAmount(),
            date: new Date().toISOString()
        };

        localStorage.setItem('lastOrder', JSON.stringify(orderInfo));
    }

    getShippingInfo() {
        return {
            nombre: document.getElementById('nombre')?.value || '',
            email: document.getElementById('email')?.value || '',
            telefono: document.getElementById('telefono')?.value || '',
            direccion: document.getElementById('direccion')?.value || '',
            ciudad: document.getElementById('ciudad')?.value || '',
            codigoPostal: document.getElementById('codigoPostal')?.value || '',
            notas: document.getElementById('notas')?.value || ''
        };
    }

    getTotalAmount() {
        const subtotal = this.cart.reduce((total, item) => total + (item.precio * item.cantidad), 0);
        return subtotal + 15000;
    }

    updateConfirmationDisplay() {
        const orderNumberElement = document.getElementById('orderNumber');
        const finalTotalElement = document.getElementById('finalTotal');
        const paymentMethodElement = document.getElementById('paymentMethodText');

        if (orderNumberElement) {
            orderNumberElement.textContent = this.orderNumber;
        }

        if (finalTotalElement) {
            finalTotalElement.textContent = this.formatPrice(this.getTotalAmount());
        }

        if (paymentMethodElement) {
            const methodNames = {
                'credit-card': 'Tarjeta de Crédito',
                'cash': 'Pago contra entrega',
                'transfer': 'Transferencia Bancaria'
            };
            paymentMethodElement.textContent = methodNames[this.paymentMethod] || 'Tarjeta de Crédito';
        }
    }

    clearCart() {
        this.cart = [];
        localStorage.removeItem('shoppingCart');
        if (window.cart) {
            window.cart.clearCart();
        }
    }

    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = show ? 'flex' : 'none';
        }
    }

    showNotification(message, type = 'info') {
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            ${type === 'error' ? 'background: #e74c3c;' : 'background: #2ecc71;'}
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    printOrder() {
        window.print();
    }

    
    getCartContents() {
        return [...this.cart];
    }
}


document.addEventListener('DOMContentLoaded', function() {
    window.paymentGateway = new PaymentGateway();
    console.log('Pasarela de pagos inicializada correctamente');
});


if (typeof module !== 'undefined' && module.exports) {
    module.exports = PaymentGateway;
}
