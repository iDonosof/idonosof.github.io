function fadeIn(element, duration) {
    return new Promise((resolve) => {
        element.style.display = "block"; // Ensure the element is visible
        let opacity = 0;
        const interval = 16; // Approximate time for each frame (60fps)
        const increment = interval / duration;

        function increase() {
            opacity += increment;
            if (opacity <= 1) {
                element.style.opacity = opacity;
                requestAnimationFrame(increase);
            } else {
                element.style.opacity = 1; // Ensure it's fully visible
                resolve(); // Resolve the promise
            }
        }
        increase();
    });
}

function fadeOut(element, duration) {
    return new Promise((resolve) => {
        let opacity = 1;
        const interval = 16; // Approximate time for each frame (60fps)
        const decrement = interval / duration;

        function decrease() {
            opacity -= decrement;
            if (opacity >= 0) {
                element.style.opacity = opacity;
                requestAnimationFrame(decrease);
            } else {
                element.style.opacity = 0; // Ensure it's fully hidden
                element.style.display = "none"; // Hide the element after fade out
                resolve(); // Resolve the promise
            }
        }
        decrease();
    });
}

const bounceElements = [];
const bounceSpeed = 1;

function bounce(element) {
    const parentElement = element.parentElement.parentElement.querySelector(".active");
    const screenHeight = parentElement.clientHeight;
    const screenWidth = parentElement.clientWidth;
    element.dirX = Math.random() < 0.5 ? -1 : 1;
    element.dirY = Math.random() < 0.5 ? -1 : 1;
    element.style.left = parseInt(element.style.left, 10) || Math.random() * (screenWidth - element.clientWidth) + "px";
    element.style.top = parseInt(element.style.top, 10) || Math.random() * (screenHeight - element.clientHeight) + "px";
    bounceElements.push(element);

    if (bounceElements.length === 1) {
        window.requestAnimationFrame(bounceAnimation);
    }
}

function bounceAnimation() {
    bounceElements.forEach((element) => {
        const parentElement = element.parentElement.parentElement.querySelector(".active");
        const screenHeight = parentElement.clientHeight;
        const screenWidth = parentElement.clientWidth;
        let x = parseInt(element.style.left, 10);
        let y = parseInt(element.style.top, 10);

        if ((y + element.clientHeight >= screenHeight && element.dirY !== -1) || y < 0) {
            element.dirY *= -1;
        }
        if ((x + element.clientWidth >= screenWidth && element.dirX !== -1) || x < 0) {
            element.dirX *= -1;
        }
        x += element.dirX * bounceSpeed;
        y += element.dirY * bounceSpeed;
        element.style.left = x + "px";
        element.style.top = y + "px";
    });
    window.requestAnimationFrame(bounceAnimation);
}
