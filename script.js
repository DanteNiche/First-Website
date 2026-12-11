
// Mobile navigation

const header = document.querySelector("header");
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
        "aria-label",
        open ? "Close menu" : "Open menu"
    );
}

menuToggle.addEventListener("click", () => {
    setMenu(!header.classList.contains("menu-open"));
});

// Close menu when a link is selected

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        setMenu(false);
    });
});

// Close menu when tapping outside

document.addEventListener("click", event => {
    if (!header.contains(event.target)) {
        setMenu(false);
    }
});

// Close menu using Escape

document.addEventListener("keydown", event => {
    if (event.key === "Escape" &&
        header.classList.contains("menu-open")) {
        setMenu(false);
        menuToggle.focus();
    }
});

// Reset menu on desktop

window.matchMedia("(min-width: 769px)")
    .addEventListener("change", () => setMenu(false));

// Enable interactive navigation

header.classList.add("menu-ready");

// Prevent sticky header from covering sections

function updateHeaderHeight() {
    document.documentElement.style.setProperty(
        "--header-height",
        `${header.offsetHeight}px`
    );
}

updateHeaderHeight();

new ResizeObserver(updateHeaderHeight).observe(header);
