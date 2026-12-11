// Быстрый переход к поиску на всех страницах.
document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        const search = document.querySelector('.search input');
        if (search) { event.preventDefault(); search.focus(); search.select(); }
    }
});
