// Поиск и категории общего каталога.
const search = document.querySelector('#search-input');
const form = document.querySelector('#shop-search');
const categories = [...document.querySelectorAll('[data-filter]')];
const products = [...document.querySelectorAll('.home-product')];
const count = document.querySelector('#result-count');
const empty = document.querySelector('#empty-products');
const reset = document.querySelector('#reset-filters');
let category = 'all';
const params = new URLSearchParams(location.search);
const favoritesMode = params.get('favorites') === '1';
const favoritesLink = document.querySelector('.favorites-nav');
if (favoritesMode) {
    document.querySelector('#products-heading').textContent = 'Закладки';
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
    let visible = 0;
    products.forEach(product => {
        const categoryMatches = category === 'all' ||
            (category === 'pressure' && ['regulator', 'reducer'].includes(product.dataset.category)) ||
            product.dataset.category === category;
        const textMatches = words.every(word => searchIndex.get(product).includes(word));
        const favoriteMatches = !favoritesMode || window.KIPFavorites.has(product.querySelector("[data-favorite-id]").dataset.favoriteId);
        product.hidden = !(categoryMatches && textMatches && favoriteMatches);
        if (!product.hidden) visible++;
    });
    document.querySelectorAll('[data-product-section]').forEach(section => {
        section.hidden = ![...section.querySelectorAll('.home-product')].some(product => !product.hidden);
    });
    const last = visible % 10, lastTwo = visible % 100;
    count.textContent = visible + (last === 1 && lastTwo !== 11 ? ' позиция' :
        last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? ' позиции' : ' позиций');
    empty.hidden = visible !== 0;
    const anyFavorite = products.some(product => window.KIPFavorites.has(product.querySelector('[data-favorite-id]').dataset.favoriteId));
    empty.textContent = favoritesMode && !anyFavorite
        ? 'В закладках пока нет оборудования. Нажмите значок закладки на нужной карточке в каталоге.'
        : 'По вашему запросу ничего не найдено. Попробуйте изменить название модели или фильтр.';
    reset.hidden = !query && category === 'all';
}
function selectCategory(value) {
    category = value;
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
    else filterProducts();
});
form.addEventListener('submit', event => {
    event.preventDefault();
    filterProducts();
    document.querySelector('#products').scrollIntoView({behavior:'smooth'});
});
reset.addEventListener('click', () => {
    search.value = '';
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
});
document.querySelector('.filter-clear').addEventListener('click', () => {
    search.value = ''; sort.value = 'default'; sort.dispatchEvent(new Event('change')); selectCategory('all');
});
