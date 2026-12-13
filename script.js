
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



// Interactive vinyl parallax

if (typeof gsap !== "undefined") {

    const vinylMotion = gsap.matchMedia();

    vinylMotion.add(
        "(min-width: 769px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {

            const hero = document.querySelector("#home");
            const visual = hero?.querySelector(".hero-visual");

            if (!visual) return;

            const position = { x: 0, y: 0 };

            function renderPosition() {
                visual.style.translate =
                    `${position.x}px ${position.y}px`;
            }

            const moveX = gsap.quickTo(position, "x", {
                duration: 0.6,
                ease: "power3.out",
                onUpdate: renderPosition
            });

            const moveY = gsap.quickTo(position, "y", {
                duration: 0.6,
                ease: "power3.out",
                onUpdate: renderPosition
            });

            function handleMovement(event) {

                if (event.pointerType === "touch") return;

                const bounds = hero.getBoundingClientRect();

                const x =
                    (event.clientX - bounds.left) /
                    bounds.width - 0.5;

                const y =
                    (event.clientY - bounds.top) /
                    bounds.height - 0.5;

                moveX(x * 36);
                moveY(y * 24);
            }

            function resetPosition() {
                moveX(0);
                moveY(0);
            }

            hero.addEventListener(
                "pointermove", handleMovement
            );

            hero.addEventListener(
                "pointerleave", resetPosition
            );

            return () => {

                hero.removeEventListener(
                    "pointermove", handleMovement
                );

                hero.removeEventListener(
                    "pointerleave", resetPosition
                );

                moveX.tween.kill();
                moveY.tween.kill();

                visual.style.removeProperty("translate");
            };
        }
    );
}



// Scroll reveal animations

if (
    typeof gsap !== "undefined" &&
    "IntersectionObserver" in window
) {

    const scrollMotion = gsap.matchMedia();
    const revealedSections = new WeakSet();

    scrollMotion.add(
        "(prefers-reduced-motion: no-preference)",
        (context) => {

            const sections = document.querySelectorAll(
                "main > section:not(#home)"
            );

            context.add("revealSection", (section) => {

                gsap.fromTo(section, {
                    opacity: 0.2,
                    y: 50
                }, {
                    opacity: 1,
                    y: 0,
                    duration: 0.9,
                    ease: "power3.out",
                    clearProps: "opacity,transform"
                });
            });

            const observer = new IntersectionObserver(
                (entries) => {

                    entries.forEach(entry => {

                        if (
                            !entry.isIntersecting ||
                            entry.intersectionRatio < 0.25
                        ) return;

                        const section = entry.target;

                        revealedSections.add(section);
                        observer.unobserve(section);

                        // Preserve destination highlights

                        if (
                            section.matches(":target") ||
                            section.contains(document.activeElement)
                        ) return;

                        context.revealSection(section);
                    });
                },
                {
                    threshold: 0.25
                }
            );

            sections.forEach(section => {
                if (!revealedSections.has(section)) {
                    observer.observe(section);
                }
            });

            return () => observer.disconnect();
        }
    );
}



// Active navigation indicators

{
    const navLinks = Array.from(
        document.querySelectorAll('nav a[href^="#"]')
    );

    const pageSections = Array.from(
        document.querySelectorAll("main > section[id]")
    );

    let updatePending = false;

    function updateActiveNavigation() {

        const headerHeight =
            document.querySelector("header").offsetHeight;

        const readingPosition = headerHeight + 40;

        let activeSection = pageSections[0]?.id;

        pageSections.forEach(section => {

            if (
                section.getBoundingClientRect().top
                <= readingPosition
            ) {
                activeSection = section.id;
            }
        });

        // Handle the bottom of the page

        const page = document.scrollingElement;

        if (
            page.scrollHeight > page.clientHeight &&
            page.scrollTop + page.clientHeight
            >= page.scrollHeight - 5
        ) {
            activeSection =
                pageSections[pageSections.length - 1]?.id;
        }

        // Update navigation links

        navLinks.forEach(link => {

            const isActive =
                link.getAttribute("href") ===
                `#${activeSection}`;

            link.classList.toggle("is-active", isActive);

            if (isActive) {
                link.setAttribute(
                    "aria-current", "location"
                );
            } else {
                link.removeAttribute("aria-current");
            }
        });

        updatePending = false;
    }

    function scheduleNavigationUpdate() {

        if (!updatePending) {

            updatePending = true;

            requestAnimationFrame(
                updateActiveNavigation
            );
        }
    }

    window.addEventListener(
        "scroll",
        scheduleNavigationUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        scheduleNavigationUpdate
    );

    window.addEventListener(
        "load",
        scheduleNavigationUpdate
    );

    updateActiveNavigation();
}
