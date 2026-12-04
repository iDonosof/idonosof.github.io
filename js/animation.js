function fade(element, from, to, duration) {
    return new Promise((resolve) => {
        if (to > from) {
            element.style.display = "block";
        }
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            element.style.opacity = from + (to - from) * progress;

            if (progress < 1) {
                requestAnimationFrame(step);
                return;
            }
            if (to === 0) {
                element.style.display = "none";
            }
            resolve();
        }

        requestAnimationFrame(step);
    });
}

function fadeIn(element, duration) {
    return fade(element, 0, 1, duration);
}

function fadeOut(element, duration) {
    return fade(element, 1, 0, duration);
}

const bounceItems = [];
const BOUNCE_SPEED = 1;

function getBounceContainer(element) {
    return element.closest(".carousel-inner")?.querySelector(".carousel-item.active") || element.parentElement;
}

function bounce(element) {
    if (bounceItems.some((item) => item.element === element)) {
        return;
    }

    const container = getBounceContainer(element);
    const maxX = Math.max(0, (container?.clientWidth || 0) - element.clientWidth);
    const maxY = Math.max(0, (container?.clientHeight || 0) - element.clientHeight);

    const item = {
        element,
        x: Math.random() * maxX,
        y: Math.random() * maxY,
        dirX: Math.random() < 0.5 ? -1 : 1,
        dirY: Math.random() < 0.5 ? -1 : 1,
    };

    element.style.left = `${item.x}px`;
    element.style.top = `${item.y}px`;
    bounceItems.push(item);

    if (bounceItems.length === 1) {
        requestAnimationFrame(bounceAnimation);
    }
}

function bounceAnimation() {
    bounceItems.forEach((item) => {
        const container = getBounceContainer(item.element);
        if (!container || container.clientWidth === 0 || container.clientHeight === 0) {
            return;
        }

        const maxX = Math.max(0, container.clientWidth - item.element.clientWidth);
        const maxY = Math.max(0, container.clientHeight - item.element.clientHeight);

        if ((item.y >= maxY && item.dirY > 0) || (item.y <= 0 && item.dirY < 0)) {
            item.dirY *= -1;
        }
        if ((item.x >= maxX && item.dirX > 0) || (item.x <= 0 && item.dirX < 0)) {
            item.dirX *= -1;
        }

        item.x = Math.min(Math.max(0, item.x + item.dirX * BOUNCE_SPEED), maxX);
        item.y = Math.min(Math.max(0, item.y + item.dirY * BOUNCE_SPEED), maxY);
        item.element.style.left = `${item.x}px`;
        item.element.style.top = `${item.y}px`;
    });

    requestAnimationFrame(bounceAnimation);
}
