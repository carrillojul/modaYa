document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.querySelector('.tarjetas-carousel');
    const tarjetasContainer = document.querySelector('.tarjetas');
    const prevBtn = document.getElementById('prevBtnCards');
    const nextBtn = document.getElementById('nextBtnCards');

    if (!carousel || !tarjetasContainer || !prevBtn || !nextBtn) {
        console.log('Elementos del carrusel no encontrados');
        return;
    }

    let currentIndex = 0;
    const cardsToShow = 4; // Número de tarjetas visibles
    const totalCards = document.querySelectorAll('.tarjeta-producto').length;
    const maxIndex = Math.max(0, totalCards - cardsToShow);

    // Calcular el ancho de cada tarjeta
    function getCardWidth() {
        const firstCard = document.querySelector('.tarjeta-producto');
        if (firstCard) {
            const cardStyle = window.getComputedStyle(firstCard);
            const cardWidth = firstCard.offsetWidth;
            const gap = parseInt(cardStyle.gap) || 20;
            return cardWidth + gap;
        }
        return 280; // Ancho por defecto
    }

    // Actualizar la posición del carrusel
    function updateCarousel() {
        const cardWidth = getCardWidth();
        const translateX = -currentIndex * cardWidth;
        tarjetasContainer.style.transform = `translateX(${translateX}px)`;

        // Actualizar estado de los botones
        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex >= maxIndex;

        // Agregar clase visual para botones deshabilitados
        prevBtn.classList.toggle('disabled', currentIndex === 0);
        nextBtn.classList.toggle('disabled', currentIndex >= maxIndex);
    }

    // Event listeners para los botones
    prevBtn.addEventListener('click', function() {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    nextBtn.addEventListener('click', function() {
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });

    // Manejar cambios de tamaño de ventana
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            // Ajustar el índice si es necesario
            const newMaxIndex = Math.max(0, totalCards - cardsToShow);
            if (currentIndex > newMaxIndex) {
                currentIndex = newMaxIndex;
            }
            updateCarousel();
        }, 250);
    });

    // Inicializar carrusel
    updateCarousel();

    // Agregar funcionalidad de swipe para móviles
    let startX = 0;
    let startY = 0;
    let isScrolling = null;

    tarjetasContainer.addEventListener('touchstart', function(e) {
        startX = e.touches[0].pageX;
        startY = e.touches[0].pageY;
        isScrolling = null;
    });

    tarjetasContainer.addEventListener('touchmove', function(e) {
        if (!startX || !startY) return;

        const deltaX = e.touches[0].pageX - startX;
        const deltaY = e.touches[0].pageY - startY;

        if (isScrolling === null) {
            isScrolling = Math.abs(deltaX) < Math.abs(deltaY);
        }

        if (!isScrolling) {
            e.preventDefault();
        }
    });

    tarjetasContainer.addEventListener('touchend', function(e) {
        if (isScrolling || !startX) return;

        const deltaX = e.changedTouches[0].pageX - startX;
        const threshold = 50;

        if (Math.abs(deltaX) > threshold) {
            if (deltaX > 0 && currentIndex > 0) {
                // Swipe derecha - anterior
                currentIndex--;
            } else if (deltaX < 0 && currentIndex < maxIndex) {
                // Swipe izquierda - siguiente
                currentIndex++;
            }
            updateCarousel();
        }

        startX = 0;
        startY = 0;
        isScrolling = null;
    });

    // Agregar navegación con teclado
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft' && currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        } else if (e.key === 'ArrowRight' && currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });
});
