// Перелистывание изображений на главной при наведении на карточку.
(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cards = document.querySelectorAll('.home-product');

    cards.forEach(card => {
        const slides = [...card.querySelectorAll('.home-slide')];
        if (slides.length < 2) return;

        let index = 0;
        let timer = null;

        function showSlide(next) {
            index = next % slides.length;
            slides.forEach((slide, i) => {
                slide.hidden = i !== index;
            });
        }

        function stop() {
            if (timer !== null) clearInterval(timer);
            timer = null;
            showSlide(0);
        }

        card.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch' || reducedMotion.matches || timer !== null) return;
            timer = setInterval(() => {
                if (card.hidden || document.hidden || reducedMotion.matches) {
                    stop();
                    return;
                }
                showSlide(index + 1);
            }, 1000);
        });

        card.addEventListener('pointerleave', stop);
        card.addEventListener('pointercancel', stop);
        window.addEventListener('blur', stop);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stop();
        });
    });
})();
