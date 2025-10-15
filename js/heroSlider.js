/**
 * Hero Slider Functionality
 * Maneja el slider del hero section con autoplay y controles manuales
 */

class HeroSlider {
    constructor() {
        this.currentSlide = 0;
        this.slides = [];
        this.indicators = [];
        this.autoplayInterval = null;
        this.autoplayDelay = 5000; // 5 segundos
        this.isPlaying = true;

        this.init();
    }

    init() {
        this.setupElements();
        this.setupEventListeners();
        this.startAutoplay();
    }

    setupElements() {
        // Obtener elementos del DOM
        this.slider = document.querySelector('.hero-slider');
        this.slides = document.querySelectorAll('.hero-slide');
        this.indicators = document.querySelectorAll('.indicator');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');

        // Verificar que todos los elementos existen
        if (this.slides.length === 0) {
            console.error('No se encontraron slides en el DOM');
            return;
        }

        // Asegurar que el primer slide esté activo
        this.showSlide(0);
    }

    setupEventListeners() {
        // Controles de navegación
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.prevSlide();
            });
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.nextSlide();
            });
        }

        // Indicadores
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                this.goToSlide(index);
            });
        });

        // Pausar autoplay al hacer hover
        if (this.slider) {
            this.slider.addEventListener('mouseenter', () => {
                this.pauseAutoplay();
            });

            this.slider.addEventListener('mouseleave', () => {
                this.resumeAutoplay();
            });
        }

        // Pausar autoplay cuando la página no es visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseAutoplay();
            } else {
                this.resumeAutoplay();
            }
        });

        // Manejo del teclado
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.prevSlide();
            } else if (e.key === 'ArrowRight') {
                this.nextSlide();
            }
        });
    }

    showSlide(index) {
        // Ocultar todos los slides
        this.slides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (this.indicators[i]) {
                this.indicators[i].classList.remove('active');
            }
        });

        // Mostrar el slide actual
        if (this.slides[index]) {
            this.slides[index].classList.add('active');
        }

        if (this.indicators[index]) {
            this.indicators[index].classList.add('active');
        }

        this.currentSlide = index;
    }

    nextSlide() {
        const nextIndex = (this.currentSlide + 1) % this.slides.length;
        this.goToSlide(nextIndex);
    }

    prevSlide() {
        const prevIndex = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
        this.goToSlide(prevIndex);
    }

    goToSlide(index) {
        if (index >= 0 && index < this.slides.length) {
            this.showSlide(index);
            this.restartAutoplay();
        }
    }

    startAutoplay() {
        if (this.slides.length <= 1) return; // No necesita autoplay si solo hay un slide

        this.autoplayInterval = setInterval(() => {
            if (this.isPlaying) {
                this.nextSlide();
            }
        }, this.autoplayDelay);
    }

    pauseAutoplay() {
        this.isPlaying = false;
    }

    resumeAutoplay() {
        this.isPlaying = true;
    }

    restartAutoplay() {
        // Reiniciar el temporizador del autoplay
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
        }
        this.startAutoplay();
    }

    destroy() {
        // Limpiar event listeners y intervalos
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
        }

        // Remover event listeners si es necesario
        if (this.prevBtn) {
            this.prevBtn.removeEventListener('click', () => this.prevSlide());
        }

        if (this.nextBtn) {
            this.nextBtn.removeEventListener('click', () => this.nextSlide());
        }
    }
}

// Inicializar el slider cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    // Crear instancia del slider
    const heroSlider = new HeroSlider();

    // Hacer la instancia global para debugging si es necesario
    window.heroSlider = heroSlider;

    console.log('Hero Slider inicializado correctamente');
});

// Exportar para uso en módulos si es necesario
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HeroSlider;
}
