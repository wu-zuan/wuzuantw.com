const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'data');
const publicDir = path.join(root, 'public');

function readItems(file) {
    const raw = fs.readFileSync(path.join(dataDir, file), 'utf-8');
    let json;
    try {
        json = JSON.parse(raw);
    } catch (err) {
        throw new Error(`data/${file} 不是合法的 JSON：${err.message}`);
    }
    if (!Array.isArray(json.items)) {
        throw new Error(`data/${file} 需要有 "items" 陣列`);
    }
    return json.items;
}

function str(value) {
    return typeof value === 'string' ? value.trim() : '';
}

// 只接受 http(s) 連結，避免 javascript: 之類的內容被渲染成 href。
function safeUrl(value) {
    const url = str(value);
    return /^https?:\/\//i.test(url) ? url : '';
}

function imagePath(dir, file, label) {
    const name = str(file);
    if (!name) return '';
    if (/^https?:\/\//i.test(name)) return name;
    if (name.includes('/') || name.includes('\\') || name.includes('..')) {
        console.warn(`[data] ${label}: image 只要填檔名（放在 public/images/${dir}/），略過 "${name}"`);
        return '';
    }
    if (!fs.existsSync(path.join(publicDir, 'images', dir, name))) {
        console.warn(`[data] ${label}: 找不到 public/images/${dir}/${name}，改用預設樣式`);
        return '';
    }
    return `/images/${dir}/${encodeURIComponent(name)}`;
}

function loadSingers() {
    return readItems('singers.json')
        .filter(item => str(item.name))
        .map(item => ({
            name: str(item.name),
            en: str(item.en),
            note: str(item.note),
            link: safeUrl(item.link),
            image: imagePath('singers', item.image, `歌手 ${item.name}`)
        }));
}

function loadWishlist() {
    return readItems('wishlist.json')
        .filter(item => str(item.name))
        .map(item => ({
            name: str(item.name),
            price: str(item.price),
            note: str(item.note),
            reason: str(item.reason),
            url: safeUrl(item.url),
            bought: str(item.status).toLowerCase() === 'bought',
            image: imagePath('wishlist', item.image, `願望 ${item.name}`)
        }));
}

function loadGoals() {
    return readItems('goals.json')
        .filter(item => str(item.name))
        .map(item => ({
            name: str(item.name),
            detail: str(item.detail)
        }));
}

function loadDiscoverData() {
    return { singers: loadSingers(), wishlist: loadWishlist(), goals: loadGoals() };
}

module.exports = { loadDiscoverData };
