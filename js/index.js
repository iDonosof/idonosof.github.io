const CHANGE_ANIMATION_INTERVAL = 10000;
const FADE_DURATION = 1000;
const HERO_SPINNER_TIMEOUT = 3000;
const VIDEO_READY_TIMEOUT = 4000;

let isTransitioning = false;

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
    const backgroundCarousel = backgroundCarouselEl
        ? new bootstrap.Carousel(backgroundCarouselEl, {
              interval: false,
              ride: false,
              pause: false,
              touch: false,
          })
        : null;

    await loadHeroScene();
    hideSpinner();

    if (backgroundCarousel) {
        startBackgroundAnimation(backgroundCarousel);
    }

    setupVisibilityHandling();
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

function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);
}

function scheduleIdle(callback, fallbackDelay = 1500) {
    if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(callback, { timeout: 3000 });
    } else {
        setTimeout(callback, fallbackDelay);
    }
}

function waitForImage(img) {
    if (!img) {
        return Promise.resolve();
    }

    const decodeImage = () => (typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve());

    if (img.complete && img.naturalWidth > 0) {
        return decodeImage();
    }

    return new Promise((resolve) => {
        const done = () => {
            decodeImage().finally(resolve);
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", resolve, { once: true });
    });
}

function preloadPoster(url) {
    if (!url) {
        return Promise.resolve();
    }
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    return waitForImage(img);
}

function hydratePicture(picture) {
    if (!picture) {
        return Promise.resolve();
    }

    picture.querySelectorAll("source[data-srcset]").forEach((source) => {
        source.srcset = source.dataset.srcset;
        delete source.dataset.srcset;
    });

    const img = picture.querySelector("img");
    if (img && img.dataset.src) {
        img.src = img.dataset.src;
        delete img.dataset.src;
    }

    return waitForImage(img);
}

function playVideo(video) {
    if (!video) {
        return;
    }
    // Setting muted via JS is required after outerHTML injection so browser autoplay policy allows playback
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;

    const attemptPlay = () => {
        const promise = video.play();
        if (promise && typeof promise.catch === "function") {
            promise.catch(() => {});
        }
    };

    if (video.readyState >= 2) {
        attemptPlay();
    } else {
        video.addEventListener("canplay", attemptPlay, { once: true });
        attemptPlay();
    }
}

function hydrateVideo(video, { autoplay = false } = {}) {
    if (!video) {
        return Promise.resolve();
    }

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;

    if (video.dataset.poster) {
        video.poster = video.dataset.poster;
        delete video.dataset.poster;
    }

    if (video.dataset.hydrated !== "true") {
        video.dataset.hydrated = "true";
        video.querySelectorAll("source[data-src]").forEach((source) => {
            source.src = source.dataset.src;
            delete source.dataset.src;
        });
        video.preload = "auto";
        video.load();
    }

    const readyPromise =
        video.readyState >= 2
            ? Promise.resolve()
            : withTimeout(
                  new Promise((resolve) => {
                      video.addEventListener("loadeddata", resolve, { once: true });
                      video.addEventListener("error", resolve, { once: true });
                  }),
                  VIDEO_READY_TIMEOUT
              );

    if (autoplay) {
        playVideo(video);
    }

    return readyPromise;
}

async function loadHeroScene() {
    const firstCharacter = document.querySelector(".main-character");
    const firstVideo = document.querySelector("#background-carousel .carousel-item.active video.background");

    // Paint the hero character + static poster in parallel as fast as possible
    await withTimeout(
        Promise.all([
            hydratePicture(firstCharacter),
            preloadPoster(firstVideo?.poster || firstVideo?.dataset.poster),
        ]),
        HERO_SPINNER_TIMEOUT
    );

    // Stream and play the first animated background immediately
    if (firstVideo) {
        hydrateVideo(firstVideo, { autoplay: true });
    }

    // Quietly preload the next carousel slide during browser idle time
    scheduleIdle(() => preloadSlide(1));
}

function getSlides() {
    return Array.from(document.querySelectorAll("#background-carousel .carousel-item"));
}

function getCharacters() {
    return Array.from(document.querySelectorAll(".main-character"));
}

function preloadSlide(index) {
    const slides = getSlides();
    const characters = getCharacters();
    if (!slides.length) {
        return Promise.resolve();
    }

    const normalizedIndex = ((index % slides.length) + slides.length) % slides.length;
    const video = slides[normalizedIndex]?.querySelector("video.background");
    const character = characters[normalizedIndex];

    return Promise.all([hydratePicture(character), hydrateVideo(video, { autoplay: false })]);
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
        if (!document.hidden && !isTransitioning) {
            changeAnimation(backgroundCarousel);
        }
    }, CHANGE_ANIMATION_INTERVAL);
}

async function changeAnimation(backgroundCarousel) {
    const carouselEl = document.querySelector("#background-carousel");
    const slides = getSlides();
    const characters = getCharacters();
    const currentCharacter = getActiveCharacter();
    if (!currentCharacter || !carouselEl || slides.length < 2) {
        return;
    }

    isTransitioning = true;
    try {
        const currentIndex = characters.indexOf(currentCharacter);
        const nextIndex = (currentIndex + 1) % slides.length;
        const currentVideo = slides[currentIndex]?.querySelector("video.background");
        const nextVideo = slides[nextIndex]?.querySelector("video.background");
        const nextCharacter = characters[nextIndex];

        // Ensure next slide's character and background are ready before transitioning
        await preloadSlide(nextIndex);
        playVideo(nextVideo);

        const slidPromise = new Promise((resolve) => {
            carouselEl.addEventListener("slid.bs.carousel", resolve, { once: true });
        });

        await fadeOut(currentCharacter, FADE_DURATION);
        backgroundCarousel.next();
        await slidPromise;

        if (currentVideo) {
            currentVideo.pause();
        }
        playVideo(nextVideo);

        await fadeIn(nextCharacter, FADE_DURATION);

        // Preload the following slide during idle time
        scheduleIdle(() => preloadSlide((nextIndex + 1) % slides.length));
    } finally {
        isTransitioning = false;
    }
}

function setupVisibilityHandling() {
    document.addEventListener("visibilitychange", () => {
        const activeVideo = document.querySelector("#background-carousel .carousel-item.active video.background");
        if (!activeVideo) {
            return;
        }
        if (document.hidden) {
            activeVideo.pause();
        } else if (activeVideo.dataset.hydrated === "true") {
            playVideo(activeVideo);
        }
    });
}

function getActiveCharacter() {
    return getCharacters().find((el) => el.style.display !== "none");
}
