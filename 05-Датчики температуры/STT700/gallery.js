const photoGallery = document.querySelector('.gallery');

const photoSlides = [
    ...photoGallery.querySelectorAll('.main-photo .slide')
];

const photoRadios = [
    ...photoGallery.querySelectorAll('.gallery-radio')
];

const photoDialog = document.querySelector('#photo-lightbox');
const photoImage = document.querySelector('#lightbox-image');
const photoCounter = document.querySelector('#lightbox-counter');
const photoCaption = document.querySelector('#lightbox-caption');

// Получение номера текущей фотографии

function getPhotoIndex() {
    return Math.max(
        0,
        photoRadios.findIndex(radio => radio.checked)
    );
}

// Переключение фотографии

function showPhoto(index) {

    const currentIndex =
        (index + photoSlides.length) % photoSlides.length;

    photoRadios[currentIndex].checked = true;

    photoImage.src = photoSlides[currentIndex].src;
    photoImage.alt = photoSlides[currentIndex].alt;

    photoCounter.textContent =
        (currentIndex + 1) + ' / ' + photoSlides.length;

    photoCaption.textContent =
        photoSlides[currentIndex].alt;
}

// Стрелки основной галереи

photoGallery.querySelector('.photo-prev')
    .addEventListener('click', () => {
        showPhoto(getPhotoIndex() - 1);
    });

photoGallery.querySelector('.photo-next')
    .addEventListener('click', () => {
        showPhoto(getPhotoIndex() + 1);
    });

// Открытие большого изображения

photoGallery.querySelector('.photo-view-trigger')
    .addEventListener('click', () => {
        showPhoto(getPhotoIndex());
        photoDialog.showModal();
    });

// Стрелки в большом окне

photoDialog.querySelector('.lightbox-prev')
    .addEventListener('click', () => {
        showPhoto(getPhotoIndex() - 1);
    });

photoDialog.querySelector('.lightbox-next')
    .addEventListener('click', () => {
        showPhoto(getPhotoIndex() + 1);
    });

// Закрытие фотографии

photoDialog.querySelector('.lightbox-close')
    .addEventListener('click', () => {
        photoDialog.close();
    });

// Переключение миниатюр

photoRadios.forEach((radio, index) => {

    radio.addEventListener('change', () => {
        showPhoto(index);
    });

});

// Управление стрелками клавиатуры

photoDialog.addEventListener('keydown', event => {

    if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPhoto(getPhotoIndex() - 1);
    }

    if (event.key === 'ArrowRight') {
        event.preventDefault();
        showPhoto(getPhotoIndex() + 1);
    }

});

// Закрытие при нажатии за пределами окна

photoDialog.addEventListener('click', event => {

    if (event.target !== photoDialog) return;

    const bounds = photoDialog.getBoundingClientRect();

    if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
    ) {
        photoDialog.close();
    }

});

// Перелистывание фотографий на телефоне

let touchStartX = 0;

photoImage.addEventListener('touchstart', event => {

    touchStartX = event.changedTouches[0].clientX;

}, { passive: true });

photoImage.addEventListener('touchend', event => {

    const distance =
        event.changedTouches[0].clientX - touchStartX;

    if (Math.abs(distance) > 50) {

        showPhoto(
            getPhotoIndex() + (distance < 0 ? 1 : -1)
        );

    }

}, { passive: true });