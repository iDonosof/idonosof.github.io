const LANGUAGES = { es: esES, en: enEN };

function applyLanguage() {
    const requested = new URLSearchParams(window.location.search).get("lang") || "es";
    const languageCode = Object.hasOwn(LANGUAGES, requested) ? requested : "es";
    const strings = LANGUAGES[languageCode];

    document.documentElement.lang = languageCode;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;
        if (Object.hasOwn(strings, key)) {
            element.innerHTML = strings[key];
        }
    });
}
