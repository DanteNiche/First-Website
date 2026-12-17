// Mobile navigation and sticky header spacing
const header = document.querySelector("header");
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");
const desktop = window.matchMedia("(min-width: 1061px)");

function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
    setMenu(!header.classList.contains("menu-open"));
});
document.addEventListener("click", event => {
    if (!header.contains(event.target) || event.target.closest("header a")) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
        setMenu(false);
        menuToggle.focus();
    }
});
desktop.addEventListener("change", () => setMenu(false));
header.classList.add("menu-ready");

function updateHeaderHeight() {
    document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
}
updateHeaderHeight();
if ("ResizeObserver" in window) {
    new ResizeObserver(updateHeaderHeight).observe(header);
} else {
    window.addEventListener("resize", updateHeaderHeight);
}

// The page and the jog wheel still work if GSAP is unavailable.
if (typeof gsap !== "undefined") {
    document.documentElement.classList.add("gsap-ready");
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.timeline({ defaults: { duration: 0.65, ease: "power3.out" } })
            .from(".hero-eyebrow", { opacity: 0, y: 15 }, 0)
            .from(".hero-line", { opacity: 0, y: 35, stagger: 0.15 }, 0.2)
            .from(".hero-content p", { opacity: 0, y: 20 }, 0.65)
            .from(".hero-actions a", { opacity: 0, stagger: 0.15 }, 0.8)
            .from(".hero-visual", {
                opacity: 0, scale: 0.88, duration: 1.1, ease: "power2.out"
            }, 0.25);
    });
}

// Scroll reveal animations
if (typeof gsap !== "undefined" && "IntersectionObserver" in window) {
    const scrollMotion = gsap.matchMedia();
    const revealedSections = new WeakSet();
    scrollMotion.add("(prefers-reduced-motion: no-preference)", context => {
        const sections = document.querySelectorAll("main > section:not(#home)");
        context.add("revealSection", section => {
            gsap.fromTo(section, { opacity: 0.2, y: 50 }, {
                opacity: 1, y: 0, duration: 0.9, ease: "power3.out", clearProps: "opacity,transform"
            });
        });
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting || entry.intersectionRatio < 0.25) return;
                const section = entry.target;
                revealedSections.add(section);
                observer.unobserve(section);
                if (section.matches(":target") || section.contains(document.activeElement) ||
                    section.contains(document.querySelector(":target"))) return;
                context.revealSection(section);
            });
        }, { threshold: 0.25 });
        sections.forEach(section => {
            if (!revealedSections.has(section)) observer.observe(section);
        });
        return () => observer.disconnect();
    });
}

// Old links to #tickets still lead to advance ticket information under Events.
function destination(hash) {
    if (!hash || hash === "#") return null;
    return document.getElementById(hash.slice(1))?.closest("main > section") || null;
}

// Active navigation indicators
const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"], a[data-home-section]'));
const pageSections = Array.from(document.querySelectorAll("main > section[id]"));
let updatePending = false;
let chosen = destination(window.location.hash);

function updateActiveNavigation() {
    updatePending = false;
    const readingPosition = header.offsetHeight + 40;
    let active = pageSections[0];
    for (const section of pageSections) {
        if (section.getBoundingClientRect().top <= readingPosition) active = section;
    }

    // Short sections can share the same final scroll position.
    const page = document.scrollingElement;
    const bottom = page.scrollHeight > page.clientHeight &&
        page.scrollTop + page.clientHeight >= page.scrollHeight - 5;
    if (bottom) {
        const top = chosen?.getBoundingClientRect().top;
        active = top >= header.offsetHeight - 1 && top < page.clientHeight
            ? chosen : pageSections[pageSections.length - 1];
    }

    for (const link of navLinks) {
        const selected = (link.dataset.homeSection || link.getAttribute("href")?.slice(1)) === active.id;
        link.classList.toggle("is-active", selected);
        if (selected) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
}

function scheduleNavigationUpdate() {
    if (updatePending) return;
    updatePending = true;
    requestAnimationFrame(updateActiveNavigation);
}
window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
window.addEventListener("load", scheduleNavigationUpdate);
updateActiveNavigation();

// Repeatable sequential destination highlights
let pendingSection = null;
let highlightedSection = null;
let scrollTimer;
let highlightTimer;

function clearHighlight() {
    clearTimeout(highlightTimer);
    highlightedSection?.classList.remove("destination-highlight");
    highlightedSection = null;
}
function playHighlight() {
    if (!pendingSection) return;
    const section = pendingSection;
    pendingSection = null;
    clearHighlight();
    void section.offsetWidth;
    section.classList.add("destination-highlight");
    highlightedSection = section;
    highlightTimer = setTimeout(clearHighlight, 2500);
}
function waitForScroll() {
    clearTimeout(scrollTimer);
    if (pendingSection) scrollTimer = setTimeout(playHighlight, 180);
}
function prepareHighlight(hash) {
    clearTimeout(scrollTimer);
    clearHighlight();
    chosen = destination(hash);
    pendingSection = chosen?.id === "home" ? null : chosen;
    scheduleNavigationUpdate();
    waitForScroll();
}
document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || event.button > 0) return;
    prepareHighlight(link.getAttribute("href"));
});
window.addEventListener("scroll", waitForScroll, { passive: true });
window.addEventListener("hashchange", () => prepareHighlight(window.location.hash));
window.addEventListener("load", () => prepareHighlight(window.location.hash), { once: true });
