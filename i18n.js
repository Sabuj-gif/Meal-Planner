// Local translation dictionaries; English source text is the fallback.
let dictionary = {};
let language = 'en';
let languageRequest = 0;
function t(key) { return dictionary[key] ?? key; }
async function setLanguage(next) {
    if (!['en','sv','bn'].includes(next)) next = 'en';
    const request = ++languageRequest;
    try {
        const response = await fetch(`translations/${next}.json`);
        if (!response.ok) throw new Error('Translation file unavailable');
        const data = await response.json();
        if (request !== languageRequest) return;
        dictionary = data;
        language = next;
        document.documentElement.lang = next;
        document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
        for (const attr of ['placeholder','aria-label']) {
            document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => el.setAttribute(attr,t(el.getAttribute(`data-i18n-${attr}`))));
        }
        document.getElementById('language-select').value = next;
        try { localStorage.setItem('workoutMeals.language',next); } catch {}
        document.dispatchEvent(new Event('languagechange'));
    } catch (error) {
        if (request !== languageRequest) return;
        document.getElementById('language-select').value = language;
        console.error(error);
        document.getElementById('notice').textContent = 'Could not load language. Open this project using a web server (e.g. Live Server).';
    }
}
function initializeLanguage() {
    let preferred = 'en';
    try { preferred = localStorage.getItem('workoutMeals.language') || 'en'; } catch {}
    document.getElementById('language-select').addEventListener('change', e => setLanguage(e.target.value));
    setLanguage(preferred);
}
