/* ============================================================
   ASHWATH RAJ — PERSONAL TECHNICAL PROFILE
   script.js

   Purpose:
   - Mobile navigation
   - Active table-of-contents tracking
   - Smooth navigation
   - External-link safety
   - Automatic current year
   - Small accessibility improvements
   - No frameworks / dependencies

   The page is intentionally content-heavy and editorial.
   JavaScript therefore stays deliberately restrained.
   ============================================================ */


/* ============================================================
   01. DOM REFERENCES
   ============================================================ */

const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-navigation");

const navigationLinks = document.querySelectorAll(
    ".main-navigation a"
);

const profileSections = document.querySelectorAll(
    ".profile-section"
);

const tocLinks = document.querySelectorAll(
    ".table-of-contents a"
);

const yearElements = document.querySelectorAll(
    "[data-current-year]"
);


/* ============================================================
   02. MOBILE NAVIGATION
   ============================================================ */

/*
 * The CSS controls whether the mobile navigation is visible.
 * JavaScript only controls the state class and accessibility
 * attributes.
 */

function closeMobileMenu() {

    if (!siteHeader) return;

    siteHeader.classList.remove("menu-open");

    if (menuToggle) {
        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.textContent = "Menu";
    }

}


function openMobileMenu() {

    if (!siteHeader) return;

    siteHeader.classList.add("menu-open");

    if (menuToggle) {
        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        menuToggle.textContent = "Close";
    }

}


if (menuToggle && siteHeader) {

    /*
     * Start with the correct accessibility state.
     */
    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    menuToggle.setAttribute(
        "aria-controls",
        "main-navigation"
    );


    menuToggle.addEventListener("click", (event) => {

        event.stopPropagation();

        const isOpen =
            siteHeader.classList.contains("menu-open");

        if (isOpen) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }

    });

}


/* ============================================================
   03. NAVIGATION LINK HANDLING
   ============================================================ */

/*
 * Clicking a section link should:
 *
 * 1. Close the mobile menu.
 * 2. Allow the browser's native anchor navigation.
 *
 * Native anchor navigation is preferable here because it remains
 * functional even if JavaScript fails.
 */

navigationLinks.forEach((link) => {

    link.addEventListener("click", () => {
        closeMobileMenu();
    });

});


tocLinks.forEach((link) => {

    link.addEventListener("click", () => {
        closeMobileMenu();
    });

});


/* ============================================================
   04. CLOSE MENU WHEN CLICKING OUTSIDE
   ============================================================ */

document.addEventListener("click", (event) => {

    if (!siteHeader) return;

    if (!siteHeader.classList.contains("menu-open")) {
        return;
    }

    const clickedInsideHeader =
        siteHeader.contains(event.target);

    if (!clickedInsideHeader) {
        closeMobileMenu();
    }

});


/* ============================================================
   05. ESCAPE KEY
   ============================================================ */

/*
 * Small but useful accessibility detail:
 * Escape always closes the mobile navigation.
 */

document.addEventListener("keydown", (event) => {

    if (event.key !== "Escape") {
        return;
    }

    closeMobileMenu();

});


/* ============================================================
   06. CLOSE MENU WHEN SCREEN BECOMES DESKTOP-SIZED
   ============================================================ */

/*
 * If someone opens the mobile menu and then rotates/resizes
 * their device, prevent the mobile state from leaking into
 * the desktop layout.
 */

const desktopMediaQuery = window.matchMedia(
    "(min-width: 821px)"
);


function handleDesktopResize(event) {

    if (event.matches) {
        closeMobileMenu();
    }

}


if (desktopMediaQuery.addEventListener) {

    desktopMediaQuery.addEventListener(
        "change",
        handleDesktopResize
    );

} else {

    /*
     * Older browser fallback.
     */
    desktopMediaQuery.addListener(
        handleDesktopResize
    );

}


/* ============================================================
   07. ACTIVE TABLE OF CONTENTS
   ============================================================ */

/*
 * The Contents panel behaves like Wikipedia's article navigation:
 *
 * As the reader moves through the page, the corresponding section
 * is highlighted.
 *
 * IntersectionObserver is used instead of a scroll listener so
 * the page does not perform unnecessary calculations on every
 * scroll event.
 */

function setActiveTocLink(sectionId) {

    tocLinks.forEach((link) => {

        const target =
            link.getAttribute("href");

        const isActive =
            target === `#${sectionId}`;

        link.classList.toggle(
            "active",
            isActive
        );

    });

}


if (
    profileSections.length &&
    tocLinks.length &&
    "IntersectionObserver" in window
) {

    const sectionObserver =
        new IntersectionObserver(
            (entries) => {

                /*
                 * Multiple sections can technically intersect
                 * at the same time. Pick the intersecting section
                 * closest to the top of the viewport.
                 */

                const visibleSections =
                    entries
                        .filter((entry) =>
                            entry.isIntersecting
                        )
                        .sort(
                            (a, b) =>
                                a.boundingClientRect.top -
                                b.boundingClientRect.top
                        );

                if (!visibleSections.length) {
                    return;
                }

                setActiveTocLink(
                    visibleSections[0].target.id
                );

            },
            {
                /*
                 * Treat the upper portion of the viewport as the
                 * "reading zone".
                 */
                rootMargin:
                    "-18% 0px -68% 0px",

                threshold: 0
            }
        );


    profileSections.forEach((section) => {

        sectionObserver.observe(section);

    });

}


/* ============================================================
   08. FALLBACK ACTIVE TOC BEHAVIOUR
   ============================================================ */

/*
 * Very old browsers may not support IntersectionObserver.
 * In that case the Contents links still work normally.
 *
 * No expensive fallback scroll listener is necessary.
 */


/* ============================================================
   09. AUTOMATIC CURRENT YEAR
   ============================================================ */

/*
 * HTML example:
 *
 * <span data-current-year></span>
 *
 * This keeps the footer current without editing the HTML every
 * year.
 */

if (yearElements.length) {

    const currentYear =
        new Date().getFullYear();

    yearElements.forEach((element) => {

        element.textContent = currentYear;

    });

}


/* ============================================================
   10. EXTERNAL LINK SECURITY
   ============================================================ */

/*
 * Any link intentionally opening a new tab receives
 * rel="noopener noreferrer".
 *
 * This is harmless for normal external profile links and avoids
 * the reverse-tabnabbing class of issues.
 */

const externalLinks =
    document.querySelectorAll(
        'a[target="_blank"]'
    );


externalLinks.forEach((link) => {

    link.setAttribute(
        "rel",
        "noopener noreferrer"
    );

});


/* ============================================================
   11. IMAGE FALLBACK
   ============================================================ */

/*
 * If the profile image is moved, renamed, or temporarily missing,
 * avoid leaving a broken-image icon dominating the hero.
 *
 * The image is hidden only after a genuine loading error.
 */

const profileImages =
    document.querySelectorAll(
        ".profile-image"
    );


profileImages.forEach((image) => {

    image.addEventListener(
        "error",
        () => {

            image.style.display = "none";

        },
        {
            once: true
        }
    );

});


/* ============================================================
   12. REDUCED MOTION
   ============================================================ */

/*
 * The design does not depend on animation, but this explicitly
 * marks the document as motion-conscious for browsers where
 * reduced-motion preferences are enabled.
 */

const reducedMotionQuery =
    window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


if (reducedMotionQuery.matches) {

    document.documentElement.style.scrollBehavior =
        "auto";

}


/* ============================================================
   13. PRINT BEHAVIOUR
   ============================================================ */

/*
 * Before printing, close the mobile menu if it happens to be
 * open. The print stylesheet handles the rest.
 */

window.addEventListener(
    "beforeprint",
    () => {
        closeMobileMenu();
    }
);


/* ============================================================
   14. INITIAL STATE
   ============================================================ */

/*
 * If the page loads directly at a hash such as:
 *
 * #quantum-computing
 *
 * identify the matching Contents entry immediately rather than
 * waiting for the observer to fire.
 */

function initialiseFromHash() {

    const hash =
        window.location.hash;

    if (!hash) {
        return;
    }

    const matchingSection =
        document.querySelector(hash);

    if (
        matchingSection &&
        matchingSection.classList.contains(
            "profile-section"
        )
    ) {

        setActiveTocLink(
            matchingSection.id
        );

    }

}


initialiseFromHash();


/* ============================================================
   15. HASH CHANGE
   ============================================================ */

/*
 * Handles navigation when the URL hash changes without a full
 * page reload.
 */

window.addEventListener(
    "hashchange",
    () => {

        const hash =
            window.location.hash;

        if (!hash) {
            return;
        }

        const section =
            document.querySelector(hash);

        if (
            section &&
            section.classList.contains(
                "profile-section"
            )
        ) {

            setActiveTocLink(
                section.id
            );

        }

    }
);


/* ============================================================
   END OF SCRIPT
   ============================================================ */
