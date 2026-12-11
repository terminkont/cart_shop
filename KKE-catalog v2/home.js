// Поиск и категории общего каталога.
const search = document.querySelector('#search-input');
const form = document.querySelector('#shop-search');
const categories = [...document.querySelectorAll('[data-filter]')];
const products = [...document.querySelectorAll('.home-product')];
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty-products');
const reset = document.querySelector('#reset-filters');
let category = 'all';
let currentPage = 1;
let pageSize = 8;
const manufacturer = document.querySelector('#manufacturer-filter');
const pages = document.querySelector('#catalog-pages');
const catalogGrid = document.querySelector('#catalog-grid');
const params = new URLSearchParams(location.search);
const favoritesMode = params.get('favorites') === '1';
const favoritesLink = document.querySelector('.favorites-nav');
if (favoritesMode) {
    document.querySelector('#products-heading').textContent = 'Закладки';
    document.querySelector('#products-heading').hidden = false;
    document.querySelector('#all-products-link').hidden = false;
    favoritesLink.setAttribute('aria-current', 'page');
}

const categoryAliases = {
    regulator: 'регулятор регуляторы давления газ газовый',
    reducer: 'редуктор редукторы давления газ газовый',
    controller: 'контроллер контроллеры автоматика автоматизация плк plc',
    sensor: 'датчик датчики давления преобразователь преобразователи pressure transmitter sensor',
    temperature: 'датчик датчики температуры преобразователь преобразователи temperature transmitter термопара термосопротивление'
};

// Например, HON-330, HON 330 и hon330 дают один и тот же запрос.
function normalize(text) {
    return String(text).normalize('NFKC').toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/(?:ханивелл|хоневелл|ханивэлл|хонивелл)/g, 'honeywell')
        .replace(/smart[\s_\-]*line/g, 'smartline')
        .replace(/control[\s_\-]*edge/g, 'controledge')
        .replace(/\b(hon|hc|rtu|std|stg|str|stt)[\s_\-–—]*(\d+)(?:[\s_\-]*([a-z])\b)?/g,
            (_, prefix, digits, suffix) => prefix + digits + (suffix || ''))
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
        .split(/\s+/)
        .map(word => {
            if (/^датчик[а-я]*$/.test(word)) return 'датчик';
            if (/^регулятор[а-я]*$/.test(word)) return 'регулятор';
            if (/^редуктор[а-я]*$/.test(word)) return 'редуктор';
            if (/^контроллер[а-я]*$/.test(word)) return 'контроллер';
            if (/^преобразовател[а-я]*$/.test(word)) return 'преобразовател';
            if (/^температур[а-я]*$/.test(word)) return 'температур';
            if (/^давлен[а-я]*$/.test(word)) return 'давлен';
            if (/^перепад[а-я]*$/.test(word)) return 'перепад';
            if (/^избыточн[а-я]*$/.test(word)) return 'избыточн';
            return word;
        })
        .join(' ');
}
const searchIndex = new Map(products.map(product => [
    product,
    normalize(product.dataset.search + ' ' + (categoryAliases[product.dataset.category] || ''))
]));

function filterProducts() {
    const query = normalize(search.value);
    const words = query ? query.split(/\s+/) : [];
    const ordered = [...catalogGrid.querySelectorAll('.home-product')];
    const matching = ordered.filter(product => {
        const categoryMatches = category === 'all' || (category === 'pressure' && ['regulator','reducer'].includes(product.dataset.category)) || product.dataset.category === category;
        return manufacturer.checked && categoryMatches && words.every(word => searchIndex.get(product).includes(word)) && (!favoritesMode || window.KIPFavorites.has(product.querySelector('[data-favorite-id]').dataset.favoriteId));
    });
    const visible = matching.length;
    const totalPages = Math.max(1, Math.ceil(visible / pageSize));
    currentPage = Math.max(1, Math.min(currentPage, totalPages));
    const shown = new Set(matching.slice((currentPage-1)*pageSize,currentPage*pageSize));
    products.forEach(product => { product.hidden = !shown.has(product); });
    const last = visible % 10, lastTwo = visible % 100;
    count.textContent = visible + (last === 1 && lastTwo !== 11 ? ' позиция' : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? ' позиции' : ' позиций');
    empty.hidden = visible !== 0;
    const anyFavorite = products.some(product => window.KIPFavorites.has(product.querySelector('[data-favorite-id]').dataset.favoriteId));
    empty.textContent = favoritesMode && !anyFavorite ? 'В закладках пока нет оборудования.' : 'По вашему запросу ничего не найдено. Попробуйте изменить название модели или фильтр.';
    reset.hidden = !query && category === 'all' && manufacturer.checked;
    pages.replaceChildren();
    pages.hidden = totalPages <= 1;
    function pageButton(label, number, disabled, current) {
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = label; button.disabled = disabled;
        if (current) button.setAttribute('aria-current','page');
        button.addEventListener('click', () => { currentPage = number; filterProducts(); document.querySelector('#products').scrollIntoView({block:'start'}); });
        pages.append(button);
    }
    if (totalPages > 1) {
        pageButton('‹',currentPage-1,currentPage===1,false);
        for (let n=1;n<=totalPages;n++) pageButton(String(n),n,false,n===currentPage);
        pageButton('›',currentPage+1,currentPage===totalPages,false);
    }
}
function selectCategory(value) {
    category = value;
    currentPage = 1;
    categories.forEach(button => {
        const active = button.dataset.filter === value;
        button.classList.toggle('selected', active);
        button.setAttribute('aria-pressed', String(active));
    });
    filterProducts();
}
categories.forEach(button => {
    button.addEventListener('click', () => selectCategory(button.dataset.filter));
});

// Каждый новый непустой запрос ищет во всех разделах.
// После ввода можно уточнить результаты фильтром категории.
search.addEventListener('input', () => {
    if (search.value.trim()) selectCategory('all');
    else { currentPage = 1; filterProducts(); }
});
form.addEventListener('submit', event => {
    event.preventDefault();
    filterProducts();
    document.querySelector('#products').scrollIntoView({behavior:'smooth'});
});
reset.addEventListener('click', () => {
    search.value = ''; manufacturer.checked = true;
    selectCategory('all');
});
window.addEventListener('kipmarket:favorites-change', filterProducts);
search.value = params.get('q') || '';
const requested = params.get('category');
selectCategory(['all', 'regulator', 'reducer', 'controller', 'pressure', 'sensor', 'temperature'].includes(requested)
    ? requested : 'all');

// Сортировка карточек и сброс фильтров.
const grid = document.querySelector('#catalog-grid');
const initialOrder = [...grid.querySelectorAll('.home-product')];
const sort = document.querySelector('#sort-products');
sort.addEventListener('change', () => {
    const ordered = [...initialOrder];
    if (sort.value !== 'default') ordered.sort((a,b) => {
        const result = a.querySelector('h3').textContent.trim().localeCompare(b.querySelector('h3').textContent.trim(), 'ru', {numeric:true});
        return sort.value === 'asc' ? result : -result;
    });
    ordered.forEach(card => grid.append(card));
    currentPage = 1; filterProducts();
});
document.querySelector('.filter-clear').addEventListener('click', () => {
    search.value = ''; manufacturer.checked = true; sort.value = 'default'; sort.dispatchEvent(new Event('change')); selectCategory('all');
});

manufacturer.addEventListener('change', () => { currentPage = 1; filterProducts(); });
const viewButtons = [...document.querySelectorAll('[data-view]')];
function setView(view) {
    catalogGrid.classList.toggle('list-view', view === 'list');
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    try { localStorage.setItem('kke-catalog-view', view); } catch (_) {}
}
viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
try { setView(localStorage.getItem('kke-catalog-view') === 'list' ? 'list' : 'grid'); } catch (_) { setView('grid'); }
if (!favoritesMode) document.querySelectorAll('[data-section]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault(); search.value = ''; manufacturer.checked = true; selectCategory(link.dataset.section); document.querySelector('#products').scrollIntoView({block:'start'});
}));

const filterToggle = document.querySelector('.filter-toggle');
const filterContent = document.querySelector('#filter-content');
filterToggle.addEventListener('click', () => {
    const expanded = filterToggle.getAttribute('aria-expanded') === 'true';
    filterToggle.setAttribute('aria-expanded', String(!expanded));
    filterToggle.setAttribute('aria-label', expanded ? 'Развернуть фильтры' : 'Свернуть фильтры');
    filterToggle.textContent = expanded ? '⌄' : '⌃';
    filterContent.hidden = expanded;
});
