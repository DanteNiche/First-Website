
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



// GSAP hero entrance animation

if (typeof gsap !== "undefined") {

    document.documentElement.classList.add("gsap-ready");

    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {

        const heroTimeline = gsap.timeline({
            defaults: {
                duration: 0.65,
                ease: "power3.out"
            }
        });

        heroTimeline

            .from(".hero-eyebrow", {
                opacity: 0,
                y: 15
            }, 0)

            .from(".hero-line", {
                opacity: 0,
                y: 35,
                stagger: 0.15
            }, 0.2)

            .from(".hero-content p", {
                opacity: 0,
                y: 20
            }, 0.65)

            .from(".hero-actions a", {
                opacity: 0,
                stagger: 0.15
            }, 0.8)

            .from(".hero-visual", {
                opacity: 0,
                scale: 0.88,
                duration: 1.1,
                ease: "power2.out"
            }, 0.25);
    });
}
