const CHANGE_ANIMATION_INTERVAL = 10000;
const FADE_DURATION = 1000;

const IMAGES = [
    { name: "MainCharacter", src: "img/characters/MainCharacter.png", hideSpinner: true },
    { name: "BackgroundNightJapan", src: "img/backgrounds/BackgroundNightJapan.gif" },
    { name: "BackgroundRainStore", src: "img/backgrounds/BackgroundRainStore.gif" },
    { name: "MainCharacterBeach", src: "img/characters/MainCharacterBeach.png" },
    { name: "BackgroundRain", src: "img/backgrounds/BackgroundRain.gif" },
    { name: "MainCharacterSuit", src: "img/characters/MainCharacterSuit.png" },
];

document.addEventListener("DOMContentLoaded", init);

async function init() {
    try {
        await loadSections();
    } catch (error) {
        console.error(error);
        hideSpinner();
        return;
    }

    applyLanguage();

    const backgroundCarouselEl = document.querySelector("#background-carousel");
    const backgroundCarousel = backgroundCarouselEl ? new bootstrap.Carousel(backgroundCarouselEl) : null;

    loadImages(IMAGES, backgroundCarousel);
    document.querySelectorAll(".tech-stack-image").forEach((img) => bounce(img));
}

async function loadSections() {
    const placeholders = Array.from(document.querySelectorAll("[data-section]"));
    await Promise.all(
        placeholders.map(async (placeholder) => {
            const path = placeholder.dataset.section;
            const response = await fetch(path);
            if (!response.ok) {
                throw new Error(`Failed to load section "${path}" (${response.status})`);
            }
            placeholder.outerHTML = await response.text();
        })
    );
}

function loadImages(imageList, backgroundCarousel, index = 0) {
    if (index >= imageList.length) {
        hideSpinner();
        if (backgroundCarousel) {
            startBackgroundAnimation(backgroundCarousel);
        }
        return;
    }

    const imageInfo = imageList[index];
    const image = document.querySelector(`img[name="${imageInfo.name}"]`);
    if (!image) {
        loadImages(imageList, backgroundCarousel, index + 1);
        return;
    }

    const onDone = () => {
        if (imageInfo.hideSpinner) {
            hideSpinner();
        }
        loadImages(imageList, backgroundCarousel, index + 1);
    };

    image.onload = onDone;
    image.onerror = onDone;
    image.src = imageInfo.src;
}

function hideSpinner() {
    const spinner = document.querySelector("#spinner");
    if (spinner) {
        spinner.style.display = "none";
    }
    document.body.style.overflow = "auto";
}

function startBackgroundAnimation(backgroundCarousel) {
    setInterval(() => {
        if (!document.hidden) {
            changeAnimation(backgroundCarousel);
        }
    }, CHANGE_ANIMATION_INTERVAL);
}

async function changeAnimation(backgroundCarousel) {
    const character = getActiveCharacter();
    const carouselEl = document.querySelector("#background-carousel");
    if (!character || !carouselEl) {
        return;
    }

    carouselEl.addEventListener(
        "slid.bs.carousel",
        () => {
            fadeIn(getNextCharacter(character), FADE_DURATION);
        },
        { once: true }
    );

    await fadeOut(character, FADE_DURATION);
    backgroundCarousel.next();
}

function getActiveCharacter() {
    return Array.from(document.querySelectorAll(".main-character")).find((el) => el.style.display !== "none");
}

function getNextCharacter(character) {
    const characters = Array.from(document.querySelectorAll(".main-character"));
    const index = characters.indexOf(character);
    return characters[(index + 1) % characters.length];
}
