// Общий список закладок всех страниц каталога.
(() => {
    const key = 'kipmarket-favorites-v1';
    const eventName = 'kipmarket:favorites-change';
    const read = () => {
        try {
            const data = JSON.parse(localStorage.getItem(key) || '[]');
            return new Set(Array.isArray(data) ? data.filter(id => typeof id === 'string' && /^[a-z0-9-]+\.html$/.test(id)) : []);
        } catch { return new Set(); }
    };
    let favorites = read();
    const has = id => favorites.has(id);
    function set(id, selected) {
        if (!/^[a-z0-9-]+\.html$/.test(id)) return;
        if (selected) favorites.add(id);
        else favorites.delete(id);
        try { localStorage.setItem(key, JSON.stringify([...favorites])); }
        catch { /* В режиме без доступа к хранилищу изменения работают до ухода со страницы. */ }
        refresh();
        window.dispatchEvent(new Event(eventName));
    }
    function refresh() {
        document.querySelectorAll('[data-favorite-id]').forEach(control => {
            const selected = has(control.dataset.favoriteId);
            const action = selected ? 'Удалить из закладок' : 'Добавить в закладки';
            control.title = action;
            control.setAttribute('aria-label', action + (control.dataset.favoriteName ? ': ' + control.dataset.favoriteName : ''));
            if (control.type === 'checkbox') {
                control.checked = selected;
                control.closest('label').title = action;
            } else {
                control.setAttribute('aria-pressed', String(selected));
            }
        });
        document.querySelectorAll('[data-favorite-count]').forEach(badge => {
            badge.textContent = String(favorites.size);
            badge.hidden = favorites.size === 0;
        });
    }
    window.KIPFavorites = Object.freeze({has, set});
    document.querySelectorAll('[data-favorite-id]').forEach(control => {
        if (control.type === 'checkbox') {
            control.addEventListener('change', () => set(control.dataset.favoriteId, control.checked));
        } else {
            control.addEventListener('click', () => set(control.dataset.favoriteId, !has(control.dataset.favoriteId)));
        }
    });
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) {
            favorites = read();
            refresh();
            window.dispatchEvent(new Event(eventName));
        }
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            favorites = read();
            refresh();
            window.dispatchEvent(new Event(eventName));
        }
    });
    refresh();
})();
